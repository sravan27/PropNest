'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';

interface UnitFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propertyId: string;
  unit?: {
    id: string;
    unit_number: string | null;
    bedrooms: number;
    bathrooms: number;
    square_feet: number | null;
    rent_amount: number;
    notes: string | null;
  };
}

export function UnitForm({ open, onOpenChange, propertyId, unit }: UnitFormProps) {
  const router = useRouter();
  const supabase = getSupabaseBrowserClient();
  const isEditing = !!unit;

  const [unitNumber, setUnitNumber] = useState(unit?.unit_number ?? '');
  const [bedrooms, setBedrooms] = useState(String(unit?.bedrooms ?? 1));
  const [bathrooms, setBathrooms] = useState(String(unit?.bathrooms ?? 1));
  const [sqft, setSqft] = useState(String(unit?.square_feet ?? ''));
  const [rentAmount, setRentAmount] = useState(String(unit?.rent_amount ?? ''));
  const [notes, setNotes] = useState(unit?.notes ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const payload = {
      unit_number: unitNumber.trim() || null,
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      square_feet: sqft ? Number(sqft) : null,
      rent_amount: Number(rentAmount),
      notes: notes.trim() || null,
    };

    const { error: dbError } = isEditing
      ? await supabase.from('units').update(payload).eq('id', unit.id)
      : await supabase.from('units').insert({ ...payload, property_id: propertyId });

    setLoading(false);

    if (dbError) {
      setError(dbError.message);
      return;
    }

    onOpenChange(false);
    router.refresh();
  }

  function handleOpenChange(open: boolean) {
    if (!open) {
      setError(null);
      if (!isEditing) {
        setUnitNumber(''); setBedrooms('1'); setBathrooms('1');
        setSqft(''); setRentAmount(''); setNotes('');
      }
    }
    onOpenChange(open);
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{isEditing ? 'Edit Unit' : 'Add Unit'}</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="space-y-2">
            <Label htmlFor="unit-number">Unit Number <span className="text-muted-foreground">(optional)</span></Label>
            <Input id="unit-number" value={unitNumber} onChange={(e) => setUnitNumber(e.target.value)} placeholder="1A, 2B, or leave blank for single-family" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="bedrooms">Bedrooms</Label>
              <Input id="bedrooms" type="number" min="0" max="99" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bathrooms">Bathrooms</Label>
              <Input id="bathrooms" type="number" min="0" max="99" step="0.5" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sqft">Square Feet <span className="text-muted-foreground">(optional)</span></Label>
            <Input id="sqft" type="number" min="0" value={sqft} onChange={(e) => setSqft(e.target.value)} placeholder="850" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="rent">Monthly Rent ($)</Label>
            <Input id="rent" type="number" min="0" step="0.01" value={rentAmount} onChange={(e) => setRentAmount(e.target.value)} placeholder="1800" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="unit-notes">Notes <span className="text-muted-foreground">(optional)</span></Label>
            <Textarea id="unit-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any notes about this unit..." rows={3} />
          </div>
          <SheetFooter className="mt-6">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? (isEditing ? 'Saving...' : 'Adding...') : (isEditing ? 'Save Changes' : 'Add Unit')}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
