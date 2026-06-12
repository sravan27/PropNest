'use client';

import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PropertyForm } from '../../_components/property-form';

interface EditPropertyButtonProps {
  organizationId: string;
  property: {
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

export function EditPropertyButton({ organizationId, property }: EditPropertyButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Pencil className="mr-2 h-4 w-4" />
        Edit Property
      </Button>
      <PropertyForm open={open} onOpenChange={setOpen} organizationId={organizationId} property={property} />
    </>
  );
}
