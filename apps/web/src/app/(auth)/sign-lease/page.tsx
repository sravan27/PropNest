'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';

function SignLeaseContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const supabase = getSupabaseBrowserClient();

  const [signature, setSignature] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signupRequired, setSignupRequired] = useState(false);
  const [signed, setSigned] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/sign-lease`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(session?.access_token
              ? { Authorization: `Bearer ${session.access_token}` }
              : {}),
          },
          body: JSON.stringify({ token, signature: signature.trim() }),
        },
      );

      const body = await res.json();
      setLoading(false);

      if (!res.ok) {
        if (res.status === 404) {
          setSignupRequired(true);
          return;
        }
        setError(body.error || 'Failed to sign lease');
        return;
      }

      setSigned(true);
    } catch {
      setLoading(false);
      setError('Unable to sign lease. Please try again later.');
    }
  }

  if (!token) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Invalid link</CardTitle>
          <CardDescription>No signing token was provided. Please use the link from your invitation.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (signupRequired) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Create an account first</CardTitle>
          <CardDescription>
            You need a PropNest account to sign this lease. Create one, then return to this link.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/signup">
            <Button className="w-full">Create account</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (signed) {
    return (
      <Card>
        <CardHeader className="items-center text-center">
          <CheckCircle2 className="mb-2 h-10 w-10 text-primary" />
          <CardTitle>Lease signed!</CardTitle>
          <CardDescription>
            Your lease is now active. Log in to view your lease details and pay rent.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/login">
            <Button className="w-full">Go to login</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign your lease</CardTitle>
        <CardDescription>
          Review the lease agreement your landlord sent you, then sign below by typing your full legal name.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="space-y-2">
            <Label htmlFor="signature">Full Legal Name</Label>
            <Input
              id="signature"
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              placeholder="Jane A. Doe"
              required
            />
          </div>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-input"
            />
            <span className="text-muted-foreground">
              I have read and agree to the terms of the lease agreement. I understand that typing my name above
              constitutes a legal electronic signature.
            </span>
          </label>
          <Button type="submit" className="w-full" disabled={!agreed || !signature.trim() || loading}>
            {loading ? 'Signing...' : 'Sign Lease'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default function SignLeasePage() {
  return (
    <Suspense
      fallback={
        <Card>
          <CardHeader>
            <CardTitle>Loading...</CardTitle>
          </CardHeader>
        </Card>
      }
    >
      <SignLeaseContent />
    </Suspense>
  );
}
