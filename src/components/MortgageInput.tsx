import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Calculator } from '@phosphor-icons/react';
import type { MortgageParams } from '@/lib/mortgage-types';

interface MortgageInputProps {
  params: MortgageParams;
  onParamsChange: (params: MortgageParams) => void;
}

export function MortgageInput({ params, onParamsChange }: MortgageInputProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateField = (field: string, value: number | string) => {
    const newErrors = { ...errors };
    
    switch (field) {
      case 'loanAmount':
        if (typeof value === 'number' && (value <= 0 || value > 10000000)) {
          newErrors[field] = 'Loan amount must be between $1 and $10M';
        } else {
          delete newErrors[field];
        }
        break;
      case 'interestRate':
        if (typeof value === 'number' && (value <= 0 || value > 30)) {
          newErrors[field] = 'Interest rate must be between 0.1% and 30%';
        } else {
          delete newErrors[field];
        }
        break;
      case 'termYears':
        if (typeof value === 'number' && (value < 1 || value > 50)) {
          newErrors[field] = 'Term must be between 1 and 50 years';
        } else {
          delete newErrors[field];
        }
        break;
      case 'propertyTax':
        if (typeof value === 'number' && value < 0) {
          newErrors[field] = 'Property tax cannot be negative';
        } else {
          delete newErrors[field];
        }
        break;
      case 'propertyTaxIncrease':
        if (typeof value === 'number' && (value < 0 || value > 20)) {
          newErrors[field] = 'Tax increase must be between 0% and 20%';
        } else {
          delete newErrors[field];
        }
        break;
      case 'insurance':
        if (typeof value === 'number' && value < 0) {
          newErrors[field] = 'Insurance cannot be negative';
        } else {
          delete newErrors[field];
        }
        break;
    }
    
    setErrors(newErrors);
  };

  const updateParam = (field: keyof MortgageParams, value: string | number) => {
    const numericValue = typeof value === 'string' ? parseFloat(value) || 0 : value;
    
    if (field !== 'startDate' && field !== 'paymentFrequency') {
      validateField(field, numericValue);
    }
    
    onParamsChange({
      ...params,
      [field]: field === 'startDate' || field === 'paymentFrequency' ? value : numericValue
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" />
          Mortgage Parameters
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="loan-amount">Loan Amount</Label>
          <Input
            id="loan-amount"
            type="number"
            value={params.loanAmount}
            onChange={(e) => updateParam('loanAmount', e.target.value)}
            placeholder="500000"
            className={errors.loanAmount ? 'border-destructive' : ''}
          />
          {errors.loanAmount && (
            <p className="text-sm text-destructive">{errors.loanAmount}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="interest-rate">Interest Rate (%)</Label>
          <Input
            id="interest-rate"
            type="number"
            step="0.001"
            value={params.interestRate}
            onChange={(e) => updateParam('interestRate', e.target.value)}
            placeholder="6.5"
            className={errors.interestRate ? 'border-destructive' : ''}
          />
          {errors.interestRate && (
            <p className="text-sm text-destructive">{errors.interestRate}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="term-years">Term (Years)</Label>
          <Input
            id="term-years"
            type="number"
            value={params.termYears}
            onChange={(e) => updateParam('termYears', e.target.value)}
            placeholder="30"
            className={errors.termYears ? 'border-destructive' : ''}
          />
          {errors.termYears && (
            <p className="text-sm text-destructive">{errors.termYears}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="property-tax">Annual Property Tax</Label>
          <Input
            id="property-tax"
            type="number"
            value={params.propertyTax}
            onChange={(e) => updateParam('propertyTax', e.target.value)}
            placeholder="12000"
            className={errors.propertyTax ? 'border-destructive' : ''}
          />
          {errors.propertyTax && (
            <p className="text-sm text-destructive">{errors.propertyTax}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="tax-increase">Property Tax Increase (%/year)</Label>
          <Input
            id="tax-increase"
            type="number"
            step="0.1"
            value={params.propertyTaxIncrease}
            onChange={(e) => updateParam('propertyTaxIncrease', e.target.value)}
            placeholder="2.5"
            className={errors.propertyTaxIncrease ? 'border-destructive' : ''}
          />
          {errors.propertyTaxIncrease && (
            <p className="text-sm text-destructive">{errors.propertyTaxIncrease}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="insurance">Annual Insurance</Label>
          <Input
            id="insurance"
            type="number"
            value={params.insurance}
            onChange={(e) => updateParam('insurance', e.target.value)}
            placeholder="1200"
            className={errors.insurance ? 'border-destructive' : ''}
          />
          {errors.insurance && (
            <p className="text-sm text-destructive">{errors.insurance}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="start-date">Start Date</Label>
          <Input
            id="start-date"
            type="date"
            value={params.startDate}
            onChange={(e) => updateParam('startDate', e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="payment-frequency">Payment Frequency</Label>
          <Select 
            value={params.paymentFrequency} 
            onValueChange={(value: 'monthly' | 'biweekly') => updateParam('paymentFrequency', value)}
          >
            <SelectTrigger id="payment-frequency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="biweekly">Bi-weekly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}