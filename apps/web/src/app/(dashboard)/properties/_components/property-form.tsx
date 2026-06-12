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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

interface PropertyFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organizationId: string;
  property?: {
    id: string;
    name: string;
    address_line1: string;
    address_line2: string | null;
    city: string;
    state: string;
    zip: string;
    notes: string | null;
  };
}

export function PropertyForm({ open, onOpenChange, organizationId, property }: PropertyFormProps) {
  const router = useRouter();
  const supabase = getSupabaseBrowserClient();
  const isEditing = !!property;

  const [name, setName] = useState(property?.name ?? '');
  const [address1, setAddress1] = useState(property?.address_line1 ?? '');
  const [address2, setAddress2] = useState(property?.address_line2 ?? '');
  const [city, setCity] = useState(property?.city ?? '');
  const [state, setState] = useState(property?.state ?? '');
  const [zip, setZip] = useState(property?.zip ?? '');
  const [notes, setNotes] = useState(property?.notes ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const payload = {
      name: name.trim(),
      address_line1: address1.trim(),
      address_line2: address2.trim() || null,
      city: city.trim(),
      state: state.trim(),
      zip: zip.trim(),
      notes: notes.trim() || null,
    };

    const { error: dbError } = isEditing
      ? await supabase.from('properties').update(payload).eq('id', property.id)
      : await supabase.from('properties').insert({ ...payload, organization_id: organizationId });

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
        setName(''); setAddress1(''); setAddress2('');
        setCity(''); setState(''); setZip(''); setNotes('');
      }
    }
    onOpenChange(open);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Property' : 'Add Property'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="space-y-2">
            <Label htmlFor="name">Property Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="12 Oak Street" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address1">Street Address</Label>
            <Input id="address1" value={address1} onChange={(e) => setAddress1(e.target.value)} placeholder="12 Oak Street" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address2">Suite / Unit / Apt <span className="text-muted-foreground">(optional)</span></Label>
            <Input id="address2" value={address2} onChange={(e) => setAddress2(e.target.value)} placeholder="Suite 100" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2 col-span-1">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="San Francisco" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Input id="state" value={state} onChange={(e) => setState(e.target.value)} placeholder="CA" maxLength={2} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="zip">ZIP</Label>
              <Input id="zip" value={zip} onChange={(e) => setZip(e.target.value)} placeholder="94102" required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes <span className="text-muted-foreground">(optional)</span></Label>
            <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any notes about the property..." rows={3} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? (isEditing ? 'Saving...' : 'Adding...') : (isEditing ? 'Save Changes' : 'Add Property')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
