import React, { useEffect, useState } from 'react';
import { useKV } from '@github/spark/hooks';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calculator } from '@phosphor-icons/react';
import { MortgageInput } from '@/components/MortgageInput';
import { MortgageSummary } from '@/components/MortgageSummary';
import { MortgageCharts } from '@/components/MortgageCharts';
import { PaymentSchedule } from '@/components/PaymentSchedule';
import { ExtraPayments } from '@/components/ExtraPayments';
import { TargetPayoffModeler } from '@/components/TargetPayoffModeler';
import { CalculationValidator } from '@/components/CalculationValidator';
import { ScenarioComparison } from '@/components/ScenarioComparison';
import { calculateMortgage } from '@/lib/mortgage-calculator';
import type { MortgageParams, ExtraPayment, MortgageAnalysis } from '@/lib/mortgage-types';

function App() {
  const [mortgageParams, setMortgageParams] = useKV<MortgageParams>('mortgage-params', {
    loanAmount: 500000,
    interestRate: 6.5,
    termYears: 30,
    propertyTax: 12000,
    propertyTaxIncrease: 2.5,
    insurance: 1200,
    startDate: new Date().toISOString().split('T')[0],
    paymentFrequency: 'monthly'
  });

  const [extraPayments, setExtraPayments] = useKV<ExtraPayment[]>('extra-payments', []);
  const [analysis, setAnalysis] = useState<MortgageAnalysis | null>(null);
  const [baselineAnalysis, setBaselineAnalysis] = useState<MortgageAnalysis | null>(null);

  useEffect(() => {
    // Calculate baseline (no extra payments)
    const baseline = calculateMortgage(mortgageParams, []);
    setBaselineAnalysis(baseline);

    // Calculate with extra payments
    const withExtras = calculateMortgage(mortgageParams, extraPayments);
    setAnalysis(withExtras);
  }, [mortgageParams, extraPayments]);

  if (!analysis || !baselineAnalysis) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Calculator className="w-6 h-6 animate-spin" />
          <span>Calculating mortgage...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
            <Calculator className="w-10 h-10 text-primary" />
            Mortgage Calculator Pro
          </h1>
          <p className="text-muted-foreground text-lg">
            Comprehensive mortgage analysis with payment scheduling and savings optimization
          </p>
        </div>

        <div className="space-y-6">
          <CalculationValidator 
            analysis={analysis} 
            params={mortgageParams}
          />
          
          <MortgageInput 
            params={mortgageParams} 
            onParamsChange={setMortgageParams} 
          />

          <MortgageSummary 
            analysis={analysis} 
            params={mortgageParams}
            baselineAnalysis={extraPayments.length > 0 ? baselineAnalysis : undefined}
          />

          <ExtraPayments
            extraPayments={extraPayments}
            onExtraPaymentsChange={setExtraPayments}
            totalPayments={baselineAnalysis.totalPayments}
          />

          <TargetPayoffModeler
            params={mortgageParams}
            extraPayments={extraPayments}
            onAddExtraPayment={(payment) => setExtraPayments((current) => [...current, payment])}
          />

          <Tabs defaultValue="charts" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="charts">Charts & Analysis</TabsTrigger>
              <TabsTrigger value="schedule">Payment Schedule</TabsTrigger>
              <TabsTrigger value="comparison">Scenario Comparison</TabsTrigger>
            </TabsList>
            
            <TabsContent value="charts" className="space-y-6">
              <MortgageCharts 
                payments={analysis.payments}
                totalInterest={analysis.totalInterest}
                loanAmount={mortgageParams.loanAmount}
              />
            </TabsContent>
            
            <TabsContent value="schedule" className="space-y-6">
              <PaymentSchedule payments={analysis.payments} />
            </TabsContent>
            
            <TabsContent value="comparison" className="space-y-6">
              <ScenarioComparison 
                baseParams={mortgageParams}
                baseExtraPayments={extraPayments}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

export default App;