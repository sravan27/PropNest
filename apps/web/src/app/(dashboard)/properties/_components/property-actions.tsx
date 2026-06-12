'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PropertyForm } from './property-form';

interface PropertyActionsProps {
  organizationId: string;
}

export function PropertyActions({ organizationId }: PropertyActionsProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="mr-2 h-4 w-4" />
        Add Property
      </Button>
      <PropertyForm open={open} onOpenChange={setOpen} organizationId={organizationId} />
    </>
  );
}
