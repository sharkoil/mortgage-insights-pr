import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, AlertTriangle } from '@phosphor-icons/react';
import type { MortgageAnalysis, MortgageParams } from '@/lib/mortgage-types';
import { validateMortgageCalculation } from '@/lib/mortgage-calculator';

interface CalculationValidatorProps {
  analysis: MortgageAnalysis;
  params: MortgageParams;
}

export function CalculationValidator({ analysis, params }: CalculationValidatorProps) {
  const validation = validateMortgageCalculation(params, analysis);
  
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Card className="border-2" style={{ 
      borderColor: validation.isValid ? 'green' : 'red',
      backgroundColor: validation.isValid ? 'rgba(0, 255, 0, 0.05)' : 'rgba(255, 0, 0, 0.05)'
    }}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg">Calculation Validation</CardTitle>
        {validation.isValid ? (
          <CheckCircle className="h-6 w-6 text-green-600" weight="fill" />
        ) : (
          <XCircle className="h-6 w-6 text-red-600" weight="fill" />
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Calculation Status:</span>
            <Badge variant={validation.isValid ? "default" : "destructive"}>
              {validation.isValid ? "CORRECT" : "INCORRECT"}
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Expected Payoff:</p>
              <p className="font-semibold">
                {new Date(params.startDate).toLocaleDateString('en-US', { month: 'long' })} {validation.expectedPayoffYear}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Actual Payoff:</p>
              <p className="font-semibold">{formatDate(analysis.payoffDate)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Expected Payments:</p>
              <p className="font-semibold">
                {params.termYears * (params.paymentFrequency === 'monthly' ? 12 : 26)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Actual Payments:</p>
              <p className="font-semibold">{analysis.totalPayments}</p>
            </div>
          </div>
          
          {!validation.isValid && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <span className="text-sm font-medium text-red-800">Validation Errors:</span>
              </div>
              <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
                {validation.errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          )}
          
          <div className="text-xs text-muted-foreground mt-4">
            <p><strong>Test Case:</strong> $188,500 at 2.75% for 20 years starting June 2021 should payoff in May 2041 with exactly 240 payments.</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}