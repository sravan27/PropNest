'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface Property {
  id: string;
  name: string;
  address_line1: string;
  city: string;
  state: string;
  units: { id: string; unit_number: string | null; rent_amount: number | null; is_available: boolean }[];
}

interface Step1Props {
  properties: Property[];
  selectedPropertyId: string;
  selectedUnitId: string;
  onPropertyChange: (id: string) => void;
  onUnitChange: (id: string) => void;
}

export function Step1Unit({ properties, selectedPropertyId, selectedUnitId, onPropertyChange, onUnitChange }: Step1Props) {
  const selectedProperty = properties.find((p) => p.id === selectedPropertyId);
  const availableUnits = selectedProperty?.units.filter((u) => u.is_available) ?? [];

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-1">Select Property &amp; Unit</h2>
        <p className="text-sm text-muted-foreground">Choose which unit this lease is for. Only vacant units are shown.</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="property">Property</Label>
          <Select value={selectedPropertyId} onValueChange={(v) => { onPropertyChange(v ?? ''); onUnitChange(''); }}>
            <SelectTrigger id="property">
              <SelectValue placeholder="Select a property..." />
            </SelectTrigger>
            <SelectContent>
              {properties.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name} — {p.address_line1}, {p.city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedPropertyId && (
          <div className="space-y-2">
            <Label htmlFor="unit">Unit</Label>
            {availableUnits.length === 0 ? (
              <p className="text-sm text-muted-foreground py-2">No vacant units in this property.</p>
            ) : (
              <Select value={selectedUnitId} onValueChange={(v) => onUnitChange(v ?? '')}>
                <SelectTrigger id="unit">
                  <SelectValue placeholder="Select a unit..." />
                </SelectTrigger>
                <SelectContent>
                  {availableUnits.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.unit_number ? `Unit ${u.unit_number}` : 'Main unit'}
                      {u.rent_amount != null && ` — $${u.rent_amount.toLocaleString()}/mo`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        )}

        {selectedUnitId && selectedProperty && (
          <div className="rounded-lg border bg-muted/30 p-4 text-sm space-y-1">
            <p className="font-medium">{selectedProperty.name}</p>
            <p className="text-muted-foreground">{selectedProperty.address_line1}, {selectedProperty.city}, {selectedProperty.state}</p>
            {(() => {
              const u = selectedProperty.units.find((u) => u.id === selectedUnitId);
              return u?.rent_amount != null ? <p className="font-medium text-primary mt-1">${u.rent_amount.toLocaleString()}/mo asking rent</p> : null;
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
