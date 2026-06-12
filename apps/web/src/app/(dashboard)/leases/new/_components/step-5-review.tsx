'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { LeaseTerms } from './step-3-terms';

interface Step5Props {
  property?: { name: string; address_line1: string; city: string; state: string };
  unit?: { unit_number: string | null };
  tenantEmail: string;
  terms: LeaseTerms;
  fileName: string | null;
}

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

export function Step5Review({ property, unit, tenantEmail, terms, fileName }: Step5Props) {
  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-1">Review &amp; Send</h2>
        <p className="text-sm text-muted-foreground">
          Confirm the details below. The lease will be created as a draft and the tenant will be invited to sign.
        </p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-sm">Property &amp; Tenant</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <Row
            label="Unit"
            value={`${property?.name ?? ''}${unit?.unit_number ? ` — Unit ${unit.unit_number}` : ''}`}
          />
          <Separator />
          <Row label="Address" value={`${property?.address_line1}, ${property?.city}, ${property?.state}`} />
          <Separator />
          <Row label="Tenant" value={tenantEmail} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm">Terms</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <Row label="Start Date" value={formatDate(terms.startDate)} />
          <Separator />
          <Row label="End Date" value={terms.monthToMonth ? 'Month-to-month' : formatDate(terms.endDate)} />
          <Separator />
          <Row label="Monthly Rent" value={`$${Number(terms.rentAmount).toLocaleString()}`} />
          <Separator />
          <Row
            label="Security Deposit"
            value={terms.securityDeposit ? `$${Number(terms.securityDeposit).toLocaleString()}` : '—'}
          />
          <Separator />
          <Row label="Rent Due" value={`Day ${terms.rentDueDay} of the month`} />
          <Separator />
          <Row label="Grace Period" value={`${terms.gracePeriodDays} days`} />
          <Separator />
          <Row
            label="Late Fee"
            value={
              terms.lateFeeAmount
                ? terms.lateFeeType === 'flat'
                  ? `$${terms.lateFeeAmount}`
                  : `${terms.lateFeeAmount}% of rent`
                : 'None'
            }
          />
          <Separator />
          <Row label="Document" value={fileName ?? 'None attached'} />
        </CardContent>
      </Card>
    </div>
  );
}
