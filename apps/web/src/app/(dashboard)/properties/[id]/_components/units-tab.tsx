'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UnitForm } from './unit-form';

interface Unit {
  id: string;
  unit_number: string | null;
  bedrooms: number;
  bathrooms: number;
  square_feet: number | null;
  rent_amount: number;
  is_available: boolean;
  notes: string | null;
}

interface UnitsTabProps {
  propertyId: string;
  units: Unit[];
}

export function UnitsTab({ propertyId, units }: UnitsTabProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [editUnit, setEditUnit] = useState<Unit | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Unit
        </Button>
      </div>

      {units.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No units yet. Add a unit to get started.</p>
      ) : (
        <div className="rounded-md border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Unit</th>
                <th className="px-4 py-3 text-left font-medium">Beds / Baths</th>
                <th className="px-4 py-3 text-left font-medium">Sq Ft</th>
                <th className="px-4 py-3 text-left font-medium">Rent / mo</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {units.map((unit) => (
                <tr key={unit.id} className="hover:bg-muted/20">
                  <td className="px-4 py-3 font-medium">
                    {unit.unit_number ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {unit.bedrooms} bd / {unit.bathrooms} ba
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {unit.square_feet ? `${unit.square_feet.toLocaleString()} sqft` : '—'}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    ${unit.rent_amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={unit.is_available ? 'secondary' : 'default'}>
                      {unit.is_available ? 'Vacant' : 'Occupied'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditUnit(unit)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Link href={`/leases/new?unit_id=${unit.id}`} className="text-xs text-primary hover:underline">
                        New Lease
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <UnitForm open={addOpen} onOpenChange={setAddOpen} propertyId={propertyId} />
      {editUnit && (
        <UnitForm
          open={!!editUnit}
          onOpenChange={(o) => { if (!o) setEditUnit(null); }}
          propertyId={propertyId}
          unit={editUnit}
        />
      )}
    </div>
  );
}
