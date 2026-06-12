import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { corsResponse, jsonResponse, errorResponse, methodNotAllowed } from '../_shared/cors.ts';
import { getAuthenticatedUser, getServiceClient } from '../_shared/auth.ts';
import { verifyInviteToken } from '../_shared/invite-token.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') return corsResponse(req);
  if (req.method !== 'POST') return methodNotAllowed();

  try {
    const { token, signature } = await req.json();

    if (!token || typeof token !== 'string') {
      return errorResponse(req, 'Missing token', 400);
    }
    if (!signature || typeof signature !== 'string' || signature.trim().length === 0) {
      return errorResponse(req, 'Missing signature', 400);
    }

    const payload = await verifyInviteToken(token);
    if (!payload || payload.type !== 'tenant_invite' || !payload.lease_id) {
      return errorResponse(req, 'Invalid or expired token', 400);
    }

    const { lease_id, email } = payload;
    const supabase = getServiceClient();

    // If authenticated, verify email matches
    const user = await getAuthenticatedUser(req);
    if (user && user.email !== email) {
      return errorResponse(req, 'Token does not match authenticated user', 403);
    }

    // Resolve user_id from email if not authenticated
    let userId: string;
    if (user) {
      userId = user.id;
    } else {
      const lookupRes = await fetch(
        `${Deno.env.get('SUPABASE_URL')}/auth/v1/admin/users?filter=${encodeURIComponent(email)}&per_page=1`,
        {
          headers: {
            Authorization: `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
            apikey: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
          },
        },
      );
      const lookupData = await lookupRes.json();
      const existingUser = lookupData?.users?.[0];
      if (!existingUser || existingUser.email !== email) {
        return errorResponse(req, 'User not found — please sign up first', 404);
      }
      userId = existingUser.id;
    }

    const now = new Date().toISOString();

    // Accept the tenant invite
    const { error: tenantError } = await supabase
      .from('lease_tenants')
      .update({ accepted_at: now })
      .eq('lease_id', lease_id)
      .eq('user_id', userId)
      .is('accepted_at', null);

    if (tenantError) {
      return errorResponse(req, tenantError.message, 500);
    }

    // Activate the lease + record signature
    const { error: leaseError } = await supabase
      .from('leases')
      .update({ status: 'active', signed_at: now })
      .eq('id', lease_id)
      .eq('status', 'draft');

    if (leaseError) {
      return errorResponse(req, leaseError.message, 500);
    }

    // Write audit log entry
    await supabase.from('audit_log').insert({
      actor_id: userId,
      action: 'lease.signed',
      entity_type: 'lease',
      entity_id: lease_id,
      new_data: { signed_at: now, signature_name: signature.trim() },
    });

    return jsonResponse(req, { lease_id, signed_at: now });
  } catch (err) {
    return errorResponse(req, (err as Error).message, 500);
  }
});
