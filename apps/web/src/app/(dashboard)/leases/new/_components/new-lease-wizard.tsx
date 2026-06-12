'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Copy } from 'lucide-react';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { WizardShell } from './wizard-shell';
import { Step1Unit } from './step-1-unit';
import { Step2Tenant } from './step-2-tenant';
import { Step3Terms, type LeaseTerms } from './step-3-terms';
import { Step4Document } from './step-4-document';
import { Step5Review } from './step-5-review';

interface Property {
  id: string;
  name: string;
  address_line1: string;
  city: string;
  state: string;
  units: { id: string; unit_number: string | null; rent_amount: number | null; is_available: boolean }[];
}

interface NewLeaseWizardProps {
  organizationId: string;
  properties: Property[];
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEFAULT_TERMS: LeaseTerms = {
  startDate: '',
  endDate: '',
  monthToMonth: false,
  rentAmount: '',
  securityDeposit: '',
  rentDueDay: '1',
  gracePeriodDays: '5',
  lateFeeType: 'flat',
  lateFeeAmount: '',
};

export function NewLeaseWizard({ organizationId, properties }: NewLeaseWizardProps) {
  const supabase = getSupabaseBrowserClient();

  const [step, setStep] = useState(1);
  const [propertyId, setPropertyId] = useState('');
  const [unitId, setUnitId] = useState('');
  const [tenantEmail, setTenantEmail] = useState('');
  const [terms, setTerms] = useState<LeaseTerms>(DEFAULT_TERMS);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ leaseId: string; inviteToken: string | null } | null>(null);
  const [copied, setCopied] = useState(false);

  const selectedProperty = properties.find((p) => p.id === propertyId);
  const selectedUnit = selectedProperty?.units.find((u) => u.id === unitId);

  function handleUnitChange(id: string) {
    setUnitId(id);
    const unit = selectedProperty?.units.find((u) => u.id === id);
    if (unit?.rent_amount && !terms.rentAmount) {
      setTerms((t) => ({ ...t, rentAmount: String(unit.rent_amount) }));
    }
  }

  function canContinue(): boolean {
    switch (step) {
      case 1:
        return !!unitId;
      case 2:
        return EMAIL_RE.test(tenantEmail.trim());
      case 3:
        if (!terms.startDate || !terms.rentAmount || Number(terms.rentAmount) <= 0) return false;
        if (!terms.monthToMonth && (!terms.endDate || terms.endDate <= terms.startDate)) return false;
        return true;
      default:
        return true;
    }
  }

  async function handleSubmit() {
    setError(null);
    setLoading(true);

    const { data: lease, error: insertError } = await supabase
      .from('leases')
      .insert({
        unit_id: unitId,
        status: 'draft',
        start_date: terms.startDate,
        end_date: terms.monthToMonth ? null : terms.endDate,
        rent_amount: Number(terms.rentAmount),
        security_deposit: terms.securityDeposit ? Number(terms.securityDeposit) : null,
        rent_due_day: Number(terms.rentDueDay),
        grace_period_days: Number(terms.gracePeriodDays),
        late_fee_type: terms.lateFeeType,
        late_fee_amount: terms.lateFeeAmount ? Number(terms.lateFeeAmount) : null,
      })
      .select('id')
      .single();

    if (insertError || !lease) {
      setError(insertError?.message ?? 'Failed to create lease');
      setLoading(false);
      return;
    }

    if (file) {
      const path = `${organizationId}/leases/${lease.id}/${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(path, file);

      if (uploadError) {
        setError(`Lease created, but document upload failed: ${uploadError.message}`);
        setResult({ leaseId: lease.id, inviteToken: null });
        setLoading(false);
        return;
      }

      await supabase.from('leases').update({ document_url: path }).eq('id', lease.id);
    }

    const { data: { session } } = await supabase.auth.getSession();
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/invite-tenant`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : {}),
        },
        body: JSON.stringify({
          lease_id: lease.id,
          email: tenantEmail.trim(),
          is_primary: true,
        }),
      },
    );

    const body = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(`Lease created, but tenant invite failed: ${body.error || 'Unknown error'}`);
      setResult({ leaseId: lease.id, inviteToken: null });
      return;
    }

    setResult({ leaseId: lease.id, inviteToken: body.invite_token ?? null });
  }

  async function handleCopy(link: string) {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (result) {
    const signLink = result.inviteToken
      ? `${window.location.origin}/sign-lease?token=${result.inviteToken}`
      : null;

    return (
      <Card>
        <CardContent className="flex flex-col items-center py-12 text-center">
          <CheckCircle2 className="mb-3 h-10 w-10 text-primary" />
          <h2 className="text-lg font-semibold">Lease created</h2>
          {error ? (
            <Alert variant="destructive" className="mt-4 max-w-md text-left">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">
              We&apos;ve emailed {tenantEmail.trim()} an invitation. You can also share the signing link directly:
            </p>
          )}
          {signLink && (
            <div className="mt-4 flex w-full max-w-md items-center gap-2">
              <Input readOnly value={signLink} className="text-xs" />
              <Button variant="outline" size="sm" onClick={() => handleCopy(signLink)}>
                <Copy className="mr-1 h-3.5 w-3.5" />
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </div>
          )}
          <Link href={`/leases/${result.leaseId}`} className="mt-6">
            <Button>View Lease</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <WizardShell
      step={step}
      onBack={step > 1 ? () => { setError(null); setStep(step - 1); } : undefined}
      onNext={step < 5 ? () => setStep(step + 1) : handleSubmit}
      nextLabel={step === 5 ? 'Create Lease & Send Invite' : 'Continue'}
      nextDisabled={!canContinue()}
      loading={loading}
    >
      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {step === 1 && (
        <Step1Unit
          properties={properties}
          selectedPropertyId={propertyId}
          selectedUnitId={unitId}
          onPropertyChange={setPropertyId}
          onUnitChange={handleUnitChange}
        />
      )}
      {step === 2 && <Step2Tenant email={tenantEmail} onEmailChange={setTenantEmail} />}
      {step === 3 && <Step3Terms terms={terms} onChange={setTerms} />}
      {step === 4 && <Step4Document file={file} onFileChange={setFile} />}
      {step === 5 && (
        <Step5Review
          property={selectedProperty}
          unit={selectedUnit}
          tenantEmail={tenantEmail.trim()}
          terms={terms}
          fileName={file?.name ?? null}
        />
      )}
    </WizardShell>
  );
}
