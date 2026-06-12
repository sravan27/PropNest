import { redirect } from 'next/navigation';
import { createServerClient } from '@/lib/supabase/server';
import { NewLeaseWizard } from './_components/new-lease-wizard';

interface PropertyRow {
  id: string;
  name: string;
  address_line1: string;
  city: string;
  state: string;
  units: { id: string; unit_number: string | null; rent_amount: number | null; is_available: boolean }[];
}

export default async function NewLeasePage() {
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

  const { data: properties } = await supabase
    .from('properties')
    .select('id, name, address_line1, city, state, units(id, unit_number, rent_amount, is_available)')
    .eq('organization_id', membership.organization_id)
    .order('name') as { data: PropertyRow[] | null };

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">New Lease</h1>
      <NewLeaseWizard
        organizationId={membership.organization_id}
        properties={properties ?? []}
      />
    </div>
  );
}
