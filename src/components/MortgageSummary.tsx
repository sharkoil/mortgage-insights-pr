import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calculator, Calendar, TrendingDown, DollarSign } from '@phosphor-icons/react';
import type { MortgageAnalysis, MortgageParams } from '@/lib/mortgage-types';
import { formatCurrency, formatPercent } from '@/lib/mortgage-calculator';

interface MortgageSummaryProps {
  analysis: MortgageAnalysis;
  params: MortgageParams;
  baselineAnalysis?: MortgageAnalysis;
}

export function MortgageSummary({ analysis, params, baselineAnalysis }: MortgageSummaryProps) {
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateMonthsDifference = (date1: string, date2: string) => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const months = (d1.getFullYear() - d2.getFullYear()) * 12 + (d1.getMonth() - d2.getMonth());
    return Math.abs(months);
  };

  const paymentsPerYear = params.paymentFrequency === 'monthly' ? 12 : 26;
  const monthlyPayment = analysis.payments[0]?.totalPayment || 0;
  const principalAndInterest = (analysis.payments[0]?.principalPayment || 0) + (analysis.payments[0]?.interestPayment || 0);

  const interestSavings = baselineAnalysis ? baselineAnalysis.totalInterest - analysis.totalInterest : 0;
  const timeSavings = baselineAnalysis ? baselineAnalysis.totalPayments - analysis.totalPayments : 0;
  const timeSavingsMonths = timeSavings / (params.paymentFrequency === 'monthly' ? 1 : 2.17);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Monthly Payment</CardTitle>
          <Calculator className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(monthlyPayment)}</div>
          <p className="text-xs text-muted-foreground mt-1">
            P&I: {formatCurrency(principalAndInterest)}
          </p>
          <p className="text-xs text-muted-foreground">
            Tax: {formatCurrency(analysis.payments[0]?.propertyTax || 0)} | 
            Insurance: {formatCurrency(analysis.payments[0]?.insurance || 0)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Interest</CardTitle>
          <TrendingDown className="h-4 w-4 text-destructive" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-destructive">
            {formatCurrency(analysis.totalInterest)}
          </div>
          {interestSavings > 0 && (
            <div className="flex items-center gap-1 mt-1">
              <Badge variant="secondary" className="text-xs">
                Saves {formatCurrency(interestSavings)}
              </Badge>
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            {((analysis.totalInterest / params.loanAmount) * 100).toFixed(1)}% of loan amount
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Payoff Date</CardTitle>
          <Calendar className="h-4 w-4 text-accent" />
        </CardHeader>
        <CardContent>
          <div className="text-lg font-bold">
            {formatDate(analysis.payoffDate)}
          </div>
          {timeSavings > 0 && (
            <div className="flex items-center gap-1 mt-1">
              <Badge variant="secondary" className="text-xs">
                {Math.floor(timeSavingsMonths / 12)}y {Math.round(timeSavingsMonths % 12)}m faster
              </Badge>
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">
            {analysis.totalPayments} total payments ({analysis.totalPayments / paymentsPerYear} years)
          </p>
          <p className="text-xs text-muted-foreground">
            {params.termYears} year term → should end {new Date(new Date(params.startDate).getFullYear() + params.termYears, new Date(params.startDate).getMonth()).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Cost</CardTitle>
          <DollarSign className="h-4 w-4 text-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCurrency(analysis.totalCost)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Principal: {formatCurrency(params.loanAmount)}
          </p>
          <p className="text-xs text-muted-foreground">
            Interest: {formatCurrency(analysis.totalInterest)}
          </p>
        </CardContent>
      </Card>

      <Card className="md:col-span-2 lg:col-span-4">
        <CardHeader>
          <CardTitle className="text-lg">Loan Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Loan Amount</p>
              <p className="font-semibold">{formatCurrency(params.loanAmount)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Interest Rate</p>
              <p className="font-semibold">{formatPercent(params.interestRate)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Term</p>
              <p className="font-semibold">{params.termYears} years</p>
            </div>
            <div>
              <p className="text-muted-foreground">Payment Frequency</p>
              <p className="font-semibold capitalize">{params.paymentFrequency}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Property Tax (Annual)</p>
              <p className="font-semibold">{formatCurrency(params.propertyTax)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Tax Increase Rate</p>
              <p className="font-semibold">{formatPercent(params.propertyTaxIncrease)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Insurance (Annual)</p>
              <p className="font-semibold">{formatCurrency(params.insurance)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Start Date</p>
              <p className="font-semibold">{formatDate(params.startDate)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}