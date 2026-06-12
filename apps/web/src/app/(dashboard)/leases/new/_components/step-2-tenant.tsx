'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Step2Props {
  email: string;
  onEmailChange: (email: string) => void;
}

export function Step2Tenant({ email, onEmailChange }: Step2Props) {
  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-1">Invite Tenant</h2>
        <p className="text-sm text-muted-foreground">
          Enter the tenant&apos;s email address. They&apos;ll receive an invitation to review and sign the lease.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tenant-email">Tenant Email</Label>
        <Input
          id="tenant-email"
          type="email"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder="tenant@example.com"
        />
        <p className="text-xs text-muted-foreground">
          If they don&apos;t have a PropNest account yet, they&apos;ll be prompted to create one.
        </p>
      </div>
    </div>
  );
}
