import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ArrowDown, ArrowUp, Minus } from '@phosphor-icons/react';
import type { MortgageAnalysis } from '@/lib/mortgage-types';

interface ScenarioComparisonTableProps {
  scenarios: Array<{
    id: string;
    name: string;
    analysis: MortgageAnalysis;
  }>;
}

export function ScenarioComparisonTable({ scenarios }: ScenarioComparisonTableProps) {
  if (scenarios.length === 0) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const calculateMonthsDifference = (date1: Date, date2: Date) => {
    const diffTime = Math.abs(date1.getTime() - date2.getTime());
    return Math.round(diffTime / (1000 * 60 * 60 * 24 * 30.44)); // Average days in a month
  };

  // Use first scenario as baseline for comparisons
  const baseline = scenarios[0];

  const getDifferenceIndicator = (current: number, baseline: number, isDateComparison = false) => {
    const diff = isDateComparison ? 
      calculateMonthsDifference(new Date(current), new Date(baseline)) :
      current - baseline;
    
    if (Math.abs(diff) < (isDateComparison ? 1 : 100)) {
      return { icon: <Minus className="w-3 h-3" />, text: "Same", color: "text-muted-foreground" };
    }
    
    const isBetter = isDateComparison ? diff < 0 : diff < 0;
    const color = isBetter ? "text-green-600" : "text-red-600";
    const icon = isBetter ? <ArrowDown className="w-3 h-3" /> : <ArrowUp className="w-3 h-3" />;
    const text = isDateComparison ? 
      `${Math.abs(diff)} months ${isBetter ? 'earlier' : 'later'}` :
      `${formatCurrency(Math.abs(diff))} ${isBetter ? 'less' : 'more'}`;
    
    return { icon, text, color };
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Detailed Scenario Comparison</CardTitle>
        <p className="text-sm text-muted-foreground">
          Comparing against "{baseline.name}" as baseline
        </p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 font-medium">Metric</th>
                {scenarios.map((scenario) => (
                  <th key={scenario.id} className="text-left py-3 px-4 font-medium">
                    {scenario.name}
                    {scenario.id === baseline.id && (
                      <Badge variant="secondary" className="ml-2 text-xs">Baseline</Badge>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-3 font-medium">Monthly Payment</td>
                {scenarios.map((scenario) => {
                  const diff = getDifferenceIndicator(
                    scenario.analysis.monthlyPayment, 
                    baseline.analysis.monthlyPayment
                  );
                  return (
                    <td key={scenario.id} className="py-3 px-4">
                      <div>{formatCurrency(scenario.analysis.monthlyPayment)}</div>
                      {scenario.id !== baseline.id && (
                        <div className={`text-xs flex items-center gap-1 ${diff.color}`}>
                          {diff.icon}
                          {diff.text}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
              
              <tr className="border-b">
                <td className="py-3 font-medium">Total Interest</td>
                {scenarios.map((scenario) => {
                  const diff = getDifferenceIndicator(
                    scenario.analysis.totalInterest, 
                    baseline.analysis.totalInterest
                  );
                  return (
                    <td key={scenario.id} className="py-3 px-4">
                      <div>{formatCurrency(scenario.analysis.totalInterest)}</div>
                      {scenario.id !== baseline.id && (
                        <div className={`text-xs flex items-center gap-1 ${diff.color}`}>
                          {diff.icon}
                          {diff.text}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
              
              <tr className="border-b">
                <td className="py-3 font-medium">Total Cost</td>
                {scenarios.map((scenario) => {
                  const diff = getDifferenceIndicator(
                    scenario.analysis.totalCost, 
                    baseline.analysis.totalCost
                  );
                  return (
                    <td key={scenario.id} className="py-3 px-4">
                      <div>{formatCurrency(scenario.analysis.totalCost)}</div>
                      {scenario.id !== baseline.id && (
                        <div className={`text-xs flex items-center gap-1 ${diff.color}`}>
                          {diff.icon}
                          {diff.text}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
              
              <tr className="border-b">
                <td className="py-3 font-medium">Payoff Date</td>
                {scenarios.map((scenario) => {
                  const diff = getDifferenceIndicator(
                    scenario.analysis.payoffDate.getTime(), 
                    baseline.analysis.payoffDate.getTime(),
                    true
                  );
                  return (
                    <td key={scenario.id} className="py-3 px-4">
                      <div>{formatDate(scenario.analysis.payoffDate)}</div>
                      {scenario.id !== baseline.id && (
                        <div className={`text-xs flex items-center gap-1 ${diff.color}`}>
                          {diff.icon}
                          {diff.text}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
              
              <tr>
                <td className="py-3 font-medium">Total Payments</td>
                {scenarios.map((scenario) => (
                  <td key={scenario.id} className="py-3 px-4">
                    {scenario.analysis.totalPayments}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        
        {/* Interest Savings Visualization */}
        <div className="mt-6">
          <h4 className="font-medium mb-4">Interest Savings Comparison</h4>
          <div className="space-y-3">
            {scenarios.slice(1).map((scenario) => {
              const savings = baseline.analysis.totalInterest - scenario.analysis.totalInterest;
              const savingsPercentage = (savings / baseline.analysis.totalInterest) * 100;
              const isPositive = savings > 0;
              
              return (
                <div key={scenario.id} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{scenario.name} vs {baseline.name}</span>
                    <span className={isPositive ? "text-green-600" : "text-red-600"}>
                      {isPositive ? 'Saves' : 'Costs'} {formatCurrency(Math.abs(savings))} 
                      ({Math.abs(savingsPercentage).toFixed(1)}%)
                    </span>
                  </div>
                  <Progress 
                    value={Math.min(Math.abs(savingsPercentage), 100)} 
                    className="h-2"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}