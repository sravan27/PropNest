'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

interface LeaseStatusActionsProps {
  leaseId: string;
  status: string;
}

type Action = 'activate' | 'terminate' | 'expire';

const ACTION_CONFIG: Record<Action, { label: string; confirmLabel: string; description: string; newStatus: 'active' | 'terminated' | 'expired' }> = {
  activate: {
    label: 'Activate Lease',
    confirmLabel: 'Activate',
    description: 'This will mark the lease as active. Make sure the tenant has signed before activating.',
    newStatus: 'active',
  },
  terminate: {
    label: 'Terminate Lease',
    confirmLabel: 'Terminate',
    description: 'This will terminate the lease early. This action cannot be undone.',
    newStatus: 'terminated',
  },
  expire: {
    label: 'Mark as Expired',
    confirmLabel: 'Mark Expired',
    description: 'This will mark the lease as expired. Use this when the lease term has ended.',
    newStatus: 'expired',
  },
};

export function LeaseStatusActions({ leaseId, status }: LeaseStatusActionsProps) {
  const router = useRouter();
  const supabase = getSupabaseBrowserClient();
  const [pendingAction, setPendingAction] = useState<Action | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    if (!pendingAction) return;
    setError(null);
    setLoading(true);

    const { error: dbError } = await supabase
      .from('leases')
      .update({ status: ACTION_CONFIG[pendingAction].newStatus })
      .eq('id', leaseId);

    setLoading(false);

    if (dbError) {
      setError(dbError.message);
      return;
    }

    setPendingAction(null);
    router.refresh();
  }

  const availableActions: Action[] = [];
  if (status === 'draft') availableActions.push('activate');
  if (status === 'active') availableActions.push('terminate', 'expire');

  if (availableActions.length === 0) return null;

  const config = pendingAction ? ACTION_CONFIG[pendingAction] : null;

  return (
    <>
      <div className="flex gap-2">
        {availableActions.map((action) => (
          <Button
            key={action}
            variant={action === 'activate' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setPendingAction(action)}
          >
            {ACTION_CONFIG[action].label}
          </Button>
        ))}
      </div>

      <Dialog open={!!pendingAction} onOpenChange={(o) => { if (!o) setPendingAction(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{config?.label}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{config?.description}</p>
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingAction(null)}>Cancel</Button>
            <Button
              variant={pendingAction === 'activate' ? 'default' : 'destructive'}
              onClick={handleConfirm}
              disabled={loading}
            >
              {loading ? 'Updating...' : config?.confirmLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
