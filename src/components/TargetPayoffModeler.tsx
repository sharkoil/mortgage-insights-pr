import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Calculator, Target, TrendUp, Clock } from '@phosphor-icons/react';
import { calculateTargetPayoffAmount, formatCurrency } from '@/lib/mortgage-calculator';
import type { MortgageParams, ExtraPayment } from '@/lib/mortgage-types';

interface TargetPayoffModelerProps {
  params: MortgageParams;
  extraPayments: ExtraPayment[];
  onAddExtraPayment: (payment: ExtraPayment) => void;
}

export function TargetPayoffModeler({ params, extraPayments, onAddExtraPayment }: TargetPayoffModelerProps) {
  const [targetYear, setTargetYear] = useState('');
  const [targetMonth, setTargetMonth] = useState('');
  const [result, setResult] = useState<{
    additionalPrincipal: number;
    feasible: boolean;
    targetPaymentNumber: number;
    targetDate: string;
  } | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const currentYear = new Date().getFullYear();
  const loanStartYear = new Date(params.startDate).getFullYear();
  const maxYear = loanStartYear + params.termYears;

  const calculateTargetPayoff = () => {
    if (!targetYear || !targetMonth) return;

    setIsCalculating(true);
    
    // Create target date - use first day of target month
    const targetDate = `${targetYear}-${targetMonth.padStart(2, '0')}-01`;
    
    try {
      const calculation = calculateTargetPayoffAmount(params, targetDate, extraPayments);
      setResult({
        ...calculation,
        targetDate
      });
    } catch (error) {
      console.error('Error calculating target payoff:', error);
      setResult(null);
    }
    
    setIsCalculating(false);
  };

  const addAsExtraPayment = () => {
    if (!result || !result.feasible) return;

    const newPayment: ExtraPayment = {
      id: Date.now().toString(),
      amount: result.additionalPrincipal,
      startPayment: 1, // Start from first payment
      type: 'recurring'
    };

    onAddExtraPayment(newPayment);
  };

  // Reset result when params change
  useEffect(() => {
    setResult(null);
  }, [params, extraPayments]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" />
          Target Payoff Modeler
        </CardTitle>
        <CardDescription>
          Calculate the additional monthly principal needed to pay off your mortgage by a specific date
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="target-year">Target Year</Label>
            <Input
              id="target-year"
              type="number"
              placeholder="2030"
              value={targetYear}
              onChange={(e) => setTargetYear(e.target.value)}
              min={loanStartYear + 1}
              max={maxYear}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="target-month">Target Month</Label>
            <select
              id="target-month"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              value={targetMonth}
              onChange={(e) => setTargetMonth(e.target.value)}
            >
              <option value="">Select month</option>
              <option value="1">January</option>
              <option value="2">February</option>
              <option value="3">March</option>
              <option value="4">April</option>
              <option value="5">May</option>
              <option value="6">June</option>
              <option value="7">July</option>
              <option value="8">August</option>
              <option value="9">September</option>
              <option value="10">October</option>
              <option value="11">November</option>
              <option value="12">December</option>
            </select>
          </div>
          
          <div className="flex items-end">
            <Button 
              onClick={calculateTargetPayoff}
              disabled={!targetYear || !targetMonth || isCalculating}
              className="w-full"
            >
              {isCalculating ? (
                <>
                  <Calculator className="w-4 h-4 mr-2 animate-spin" />
                  Calculating...
                </>
              ) : (
                <>
                  <Calculator className="w-4 h-4 mr-2" />
                  Calculate
                </>
              )}
            </Button>
          </div>
        </div>

        {result && (
          <div className="space-y-4">
            {result.feasible ? (
              <>
                <Alert className="border-primary/20 bg-primary/5">
                  <TrendUp className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-2">
                      <div className="font-medium">Target Analysis Complete</div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <strong>Additional Monthly Principal:</strong><br />
                          <span className="text-2xl font-bold text-primary">
                            {formatCurrency(result.additionalPrincipal)}
                          </span>
                        </div>
                        <div>
                          <strong>Target Payoff:</strong><br />
                          <span className="text-lg font-semibold">
                            {new Date(result.targetDate).toLocaleDateString('en-US', { 
                              year: 'numeric', 
                              month: 'long' 
                            })}
                          </span>
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Payment #{result.targetPaymentNumber} • 
                        {params.paymentFrequency === 'monthly' ? ' Monthly' : ' Bi-weekly'} payments
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>

                <div className="flex justify-center">
                  <Button 
                    onClick={addAsExtraPayment}
                    className="w-full md:w-auto"
                    variant="default"
                  >
                    <TrendUp className="w-4 h-4 mr-2" />
                    Apply This Extra Payment
                  </Button>
                </div>
              </>
            ) : (
              <Alert variant="destructive">
                <Clock className="h-4 w-4" />
                <AlertDescription>
                  The target date is not feasible. Please select a date that's at least one payment period after your loan start date.
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        <div className="text-xs text-muted-foreground space-y-1">
          <p>• This calculator determines the additional monthly principal payment needed to reach your target payoff date.</p>
          <p>• The calculation includes existing extra payments you've already configured.</p>
          <p>• Target date should be realistic based on your loan terms and financial capacity.</p>
        </div>
      </CardContent>
    </Card>
  );
}