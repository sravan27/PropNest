'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export interface LeaseTerms {
  startDate: string;
  endDate: string;
  monthToMonth: boolean;
  rentAmount: string;
  securityDeposit: string;
  rentDueDay: string;
  gracePeriodDays: string;
  lateFeeType: 'flat' | 'percent';
  lateFeeAmount: string;
}

interface Step3Props {
  terms: LeaseTerms;
  onChange: (terms: LeaseTerms) => void;
}

const DUE_DAYS = Array.from({ length: 28 }, (_, i) => String(i + 1));

function ordinal(n: number) {
  if (n >= 11 && n <= 13) return 'th';
  return ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th';
}

export function Step3Terms({ terms, onChange }: Step3Props) {
  function set<K extends keyof LeaseTerms>(key: K, value: LeaseTerms[K]) {
    onChange({ ...terms, [key]: value });
  }

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-1">Lease Terms</h2>
        <p className="text-sm text-muted-foreground">Set the dates, rent, and late fee policy for this lease.</p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="start-date">Start Date</Label>
            <Input
              id="start-date"
              type="date"
              value={terms.startDate}
              onChange={(e) => set('startDate', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="end-date">End Date</Label>
            <Input
              id="end-date"
              type="date"
              value={terms.endDate}
              onChange={(e) => set('endDate', e.target.value)}
              disabled={terms.monthToMonth}
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={terms.monthToMonth}
            onChange={(e) => set('monthToMonth', e.target.checked)}
            className="h-4 w-4 rounded border-input"
          />
          Month-to-month (no end date)
        </label>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="rent">Monthly Rent ($)</Label>
            <Input
              id="rent"
              type="number"
              min="0"
              step="0.01"
              value={terms.rentAmount}
              onChange={(e) => set('rentAmount', e.target.value)}
              placeholder="2500"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="deposit">Security Deposit ($) <span className="text-muted-foreground">(optional)</span></Label>
            <Input
              id="deposit"
              type="number"
              min="0"
              step="0.01"
              value={terms.securityDeposit}
              onChange={(e) => set('securityDeposit', e.target.value)}
              placeholder="2500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="due-day">Rent Due Day</Label>
            <Select value={terms.rentDueDay} onValueChange={(v) => set('rentDueDay', v ?? '1')}>
              <SelectTrigger id="due-day">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DUE_DAYS.map((d) => (
                  <SelectItem key={d} value={d}>{d}{ordinal(Number(d))} of the month</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="grace">Grace Period (days)</Label>
            <Input
              id="grace"
              type="number"
              min="0"
              max="30"
              value={terms.gracePeriodDays}
              onChange={(e) => set('gracePeriodDays', e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="late-fee-type">Late Fee Type</Label>
            <Select value={terms.lateFeeType} onValueChange={(v) => set('lateFeeType', (v ?? 'flat') as 'flat' | 'percent')}>
              <SelectTrigger id="late-fee-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="flat">Flat amount</SelectItem>
                <SelectItem value="percent">Percent of rent</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="late-fee">
              Late Fee {terms.lateFeeType === 'flat' ? '($)' : '(%)'} <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="late-fee"
              type="number"
              min="0"
              step="0.01"
              value={terms.lateFeeAmount}
              onChange={(e) => set('lateFeeAmount', e.target.value)}
              placeholder={terms.lateFeeType === 'flat' ? '50' : '5'}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
