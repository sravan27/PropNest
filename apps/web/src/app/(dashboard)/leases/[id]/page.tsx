import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, Download } from 'lucide-react';
import { createServerClient } from '@/lib/supabase/server';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { LeaseStatusActions } from './_components/lease-status-actions';

interface Props {
  params: Promise<{ id: string }>;
}

interface LeaseRow {
  id: string;
  status: string;
  start_date: string;
  end_date: string | null;
  rent_amount: number;
  security_deposit: number | null;
  rent_due_day: number;
  grace_period_days: number;
  late_fee_type: string;
  late_fee_amount: number | null;
  signed_at: string | null;
  document_url: string | null;
  notes: string | null;
  created_at: string;
  units: {
    id: string;
    unit_number: string | null;
    bedrooms: number | null;
    bathrooms: number | null;
    properties: {
      id: string;
      name: string;
      address_line1: string;
      address_line2: string | null;
      city: string;
      state: string;
      zip: string;
    } | null;
  } | null;
  lease_tenants: {
    id: string;
    is_primary: boolean;
    invited_at: string | null;
    accepted_at: string | null;
    profiles: { full_name: string | null } | null;
  }[];
}

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  active: 'default',
  draft: 'secondary',
  expired: 'outline',
  terminated: 'destructive',
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export default async function LeaseDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: membership } = await supabase
    .from('organization_members')
    .select('role, organization_id')
    .eq('user_id', user.id)
    .not('accepted_at', 'is', null)
    .single();

  if (!membership) redirect('/');

  const { data: lease } = await supabase
    .from('leases')
    .select(`
      id, status, start_date, end_date, rent_amount, security_deposit,
      rent_due_day, grace_period_days, late_fee_type, late_fee_amount,
      signed_at, document_url, notes, created_at,
      units(
        id, unit_number, bedrooms, bathrooms,
        properties(id, name, address_line1, address_line2, city, state, zip)
      ),
      lease_tenants(
        id, is_primary, invited_at, accepted_at,
        profiles(full_name)
      )
    `)
    .eq('id', id)
    .single() as { data: LeaseRow | null };

  if (!lease) notFound();

  const unit = lease.units;
  const property = unit?.properties;
  const tenants = lease.lease_tenants ?? [];

  // document_url stores a storage path; the bucket is private, so generate a signed URL
  let documentUrl: string | null = lease.document_url;
  if (documentUrl && !documentUrl.startsWith('http')) {
    const { data: signed } = await supabase.storage
      .from('documents')
      .createSignedUrl(documentUrl, 60 * 60);
    documentUrl = signed?.signedUrl ?? null;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <Link href="/leases" className="mb-2 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4" />
          Leases
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold">
                {property?.name}
                {unit?.unit_number && ` — Unit ${unit.unit_number}`}
              </h1>
              <Badge variant={STATUS_VARIANTS[lease.status] ?? 'secondary'} className="capitalize">
                {lease.status}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              {property?.address_line1}{property?.address_line2 ? `, ${property.address_line2}` : ''}, {property?.city}, {property?.state} {property?.zip}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <LeaseStatusActions leaseId={id} status={lease.status} />
            {documentUrl && (
              <a href={documentUrl} target="_blank" rel="noreferrer">
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Download Lease
                </Button>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Lease Terms</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Start Date</span><span>{formatDate(lease.start_date)}</span></div>
            <Separator />
            <div className="flex justify-between"><span className="text-muted-foreground">End Date</span><span>{lease.end_date ? formatDate(lease.end_date) : 'Month-to-month'}</span></div>
            <Separator />
            <div className="flex justify-between"><span className="text-muted-foreground">Monthly Rent</span><span className="font-semibold">${lease.rent_amount.toLocaleString()}</span></div>
            <Separator />
            <div className="flex justify-between"><span className="text-muted-foreground">Due Day</span><span>{lease.rent_due_day}{['st','nd','rd','th'][(lease.rent_due_day - 1) % 10 < 3 ? (lease.rent_due_day - 1) % 10 : 3]} of month</span></div>
            <Separator />
            <div className="flex justify-between"><span className="text-muted-foreground">Grace Period</span><span>{lease.grace_period_days} days</span></div>
            <Separator />
            <div className="flex justify-between"><span className="text-muted-foreground">Late Fee</span>
              <span>
                {lease.late_fee_amount
                  ? lease.late_fee_type === 'flat'
                    ? `$${lease.late_fee_amount}`
                    : `${lease.late_fee_amount}%`
                  : '—'}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between"><span className="text-muted-foreground">Security Deposit</span><span>{lease.security_deposit ? `$${lease.security_deposit.toLocaleString()}` : '—'}</span></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Tenants</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {tenants.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tenants added yet.</p>
            ) : (
              tenants.map((t) => (
                <div key={t.id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium">{t.profiles?.full_name ?? 'Invited user'}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.is_primary && 'Primary · '}
                      {t.accepted_at ? `Accepted ${formatDate(t.accepted_at)}` : 'Pending acceptance'}
                    </p>
                  </div>
                  {t.accepted_at
                    ? <Badge variant="default" className="text-xs">Active</Badge>
                    : <Badge variant="secondary" className="text-xs">Pending</Badge>
                  }
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {lease.signed_at && (
          <Card>
            <CardHeader><CardTitle className="text-sm">Signing</CardTitle></CardHeader>
            <CardContent className="text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Signed</span><span>{formatDate(lease.signed_at)}</span></div>
            </CardContent>
          </Card>
        )}

        {lease.notes && (
          <Card>
            <CardHeader><CardTitle className="text-sm">Notes</CardTitle></CardHeader>
            <CardContent className="text-sm text-muted-foreground">{lease.notes}</CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
