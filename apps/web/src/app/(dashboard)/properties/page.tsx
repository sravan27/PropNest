import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createServerClient } from '@/lib/supabase/server';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building2 } from 'lucide-react';
import { PropertyActions } from './_components/property-actions';

interface PropertyRow {
  id: string;
  name: string;
  address_line1: string;
  city: string;
  state: string;
  zip: string;
  units: { id: string; is_available: boolean }[];
}

export default async function PropertiesPage() {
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
    .select('id, name, address_line1, city, state, zip, units(id, is_available)')
    .eq('organization_id', membership.organization_id)
    .order('name') as { data: PropertyRow[] | null };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Properties</h1>
          <p className="text-muted-foreground">{properties?.length ?? 0} properties in your portfolio</p>
        </div>
        <PropertyActions organizationId={membership.organization_id} />
      </div>

      {(!properties || properties.length === 0) ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Building2 className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="font-medium">No properties yet</p>
            <p className="text-sm text-muted-foreground mt-1">Add your first property to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((property) => {
            const totalUnits = property.units.length;
            const vacantUnits = property.units.filter((u) => u.is_available).length;
            const occupiedUnits = totalUnits - vacantUnits;

            return (
              <Link key={property.id} href={`/properties/${property.id}`}>
                <Card className="h-full cursor-pointer transition-shadow hover:shadow-md">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{property.name}</p>
                        <p className="text-sm text-muted-foreground truncate">
                          {property.address_line1}, {property.city}, {property.state} {property.zip}
                        </p>
                      </div>
                      <Badge variant={vacantUnits > 0 ? 'secondary' : 'default'} className="shrink-0">
                        {vacantUnits > 0 ? `${vacantUnits} vacant` : 'Fully occupied'}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 border-t pt-3 text-center text-sm">
                      <div>
                        <p className="font-semibold">{totalUnits}</p>
                        <p className="text-muted-foreground text-xs">Units</p>
                      </div>
                      <div>
                        <p className="font-semibold">{occupiedUnits}</p>
                        <p className="text-muted-foreground text-xs">Occupied</p>
                      </div>
                      <div>
                        <p className="font-semibold">{vacantUnits}</p>
                        <p className="text-muted-foreground text-xs">Vacant</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
