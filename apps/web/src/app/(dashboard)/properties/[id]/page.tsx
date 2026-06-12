import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { createServerClient } from '@/lib/supabase/server';
import { Badge } from '@/components/ui/badge';
import { UnitsTab } from './_components/units-tab';
import { EditPropertyButton } from './_components/edit-property-button';

interface Props {
  params: Promise<{ id: string }>;
}

interface PropertyRow {
  id: string;
  name: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  zip: string;
  notes: string | null;
  units: {
    id: string;
    unit_number: string | null;
    bedrooms: number;
    bathrooms: number;
    square_feet: number | null;
    rent_amount: number;
    is_available: boolean;
    notes: string | null;
  }[];
}

export default async function PropertyDetailPage({ params }: Props) {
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

  const { data: property } = await supabase
    .from('properties')
    .select(`
      id, name, address_line1, address_line2, city, state, zip, notes,
      units(id, unit_number, bedrooms, bathrooms, square_feet, rent_amount, is_available, notes)
    `)
    .eq('id', id)
    .eq('organization_id', membership.organization_id)
    .single() as { data: PropertyRow | null };

  if (!property) notFound();

  const units = property.units ?? [];
  const totalUnits = units.length;
  const vacantUnits = units.filter((u) => u.is_available).length;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/properties" className="mb-2 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4" />
          Properties
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">{property.name}</h1>
            <p className="text-muted-foreground">
              {property.address_line1}
              {property.address_line2 && `, ${property.address_line2}`}
              {` · ${property.city}, ${property.state} ${property.zip}`}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <EditPropertyButton organizationId={membership.organization_id} property={property} />
          </div>
        </div>
      </div>

      <div className="flex gap-4 text-sm">
        <div className="rounded-lg border bg-card px-4 py-3 text-center min-w-[80px]">
          <p className="text-2xl font-bold">{totalUnits}</p>
          <p className="text-muted-foreground text-xs">Units</p>
        </div>
        <div className="rounded-lg border bg-card px-4 py-3 text-center min-w-[80px]">
          <p className="text-2xl font-bold">{totalUnits - vacantUnits}</p>
          <p className="text-muted-foreground text-xs">Occupied</p>
        </div>
        <div className="rounded-lg border bg-card px-4 py-3 text-center min-w-[80px]">
          <p className="text-2xl font-bold">{vacantUnits}</p>
          <p className="text-muted-foreground text-xs">Vacant</p>
        </div>
        {totalUnits > 0 && (
          <div className="rounded-lg border bg-card px-4 py-3 flex items-center">
            <Badge variant={vacantUnits > 0 ? 'secondary' : 'default'}>
              {vacantUnits > 0 ? `${vacantUnits} unit${vacantUnits > 1 ? 's' : ''} available` : 'Fully occupied'}
            </Badge>
          </div>
        )}
      </div>

      <div className="rounded-lg border bg-card p-6">
        <h2 className="text-base font-semibold mb-4">Units</h2>
        <UnitsTab propertyId={id} units={units} />
      </div>

      {property.notes && (
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm font-medium mb-1">Notes</p>
          <p className="text-sm text-muted-foreground">{property.notes}</p>
        </div>
      )}
    </div>
  );
}
