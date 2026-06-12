import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createServerClient } from '@/lib/supabase/server';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FileText, Plus } from 'lucide-react';

interface LeaseRow {
  id: string;
  status: string;
  start_date: string;
  end_date: string | null;
  rent_amount: number;
  signed_at: string | null;
  units: {
    unit_number: string | null;
    properties: { name: string; address_line1: string; city: string; state: string } | null;
  } | null;
  lease_tenants: {
    is_primary: boolean;
    accepted_at: string | null;
    profiles: { full_name: string | null } | null;
    users: { email: string } | null;
  }[];
}

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  active: 'default',
  draft: 'secondary',
  expired: 'outline',
  terminated: 'destructive',
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isExpiringSoon(endDate: string | null) {
  if (!endDate) return false;
  const days = Math.ceil((new Date(endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return days > 0 && days <= 60;
}

export default async function LeasesPage() {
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

  const { data: leases } = await supabase
    .from('leases')
    .select(`
      id, status, start_date, end_date, rent_amount, signed_at,
      units(unit_number, properties(name, address_line1, city, state)),
      lease_tenants(is_primary, accepted_at, profiles(full_name))
    `)
    .order('created_at', { ascending: false }) as { data: LeaseRow[] | null };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Leases</h1>
          <p className="text-muted-foreground">{leases?.length ?? 0} total leases</p>
        </div>
        <Link href="/leases/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Lease
          </Button>
        </Link>
      </div>

      {(!leases || leases.length === 0) ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <FileText className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="font-medium">No leases yet</p>
            <p className="text-sm text-muted-foreground mt-1">Create your first lease to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-md border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Tenant</th>
                <th className="px-4 py-3 text-left font-medium">Property &amp; Unit</th>
                <th className="px-4 py-3 text-left font-medium">Rent</th>
                <th className="px-4 py-3 text-left font-medium">Lease Period</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {leases.map((lease) => {
                const primary = lease.lease_tenants?.find((t) => t.is_primary) ?? lease.lease_tenants?.[0];
                const tenantName = primary?.profiles?.full_name ?? 'Invited';
                const unit = lease.units;
                const property = unit?.properties;
                const expiring = isExpiringSoon(lease.end_date);

                return (
                  <tr key={lease.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">{tenantName}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {property?.name}
                      {unit?.unit_number && <span className="ml-1">· Unit {unit.unit_number}</span>}
                    </td>
                    <td className="px-4 py-3 font-medium">${lease.rent_amount.toLocaleString()}/mo</td>
                    <td className="px-4 py-3">
                      <div className={expiring ? 'text-amber-600 font-medium' : 'text-muted-foreground'}>
                        {formatDate(lease.start_date)}
                        {lease.end_date ? ` – ${formatDate(lease.end_date)}` : ' · Month-to-month'}
                        {expiring && ' ⚠'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_VARIANTS[lease.status] ?? 'secondary'} className="capitalize">
                        {lease.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/leases/${lease.id}`} className="text-xs text-primary hover:underline">
                        View →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
