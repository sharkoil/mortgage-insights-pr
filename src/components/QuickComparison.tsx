import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calculator, TrendingUp, Calendar } from '@phosphor-icons/react';

interface ComparisonMetric {
  label: string;
  value: string;
  icon: React.ReactNode;
  isBest?: boolean;
}

interface QuickComparisonProps {
  scenarios: Array<{
    name: string;
    monthlyPayment: number;
    totalInterest: number;
    payoffDate: Date;
    totalCost: number;
  }>;
}

export function QuickComparison({ scenarios }: QuickComparisonProps) {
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

  const getBestScenarioIndex = (metric: 'totalCost' | 'totalInterest' | 'payoffDate') => {
    return scenarios.reduce((bestIndex, current, index) => {
      const best = scenarios[bestIndex];
      switch (metric) {
        case 'totalCost':
          return current.totalCost < best.totalCost ? index : bestIndex;
        case 'totalInterest':
          return current.totalInterest < best.totalInterest ? index : bestIndex;
        case 'payoffDate':
          return current.payoffDate < best.payoffDate ? index : bestIndex;
        default:
          return bestIndex;
      }
    }, 0);
  };

  if (scenarios.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <Calculator className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No scenarios to compare</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {scenarios.map((scenario, index) => {
        const metrics: ComparisonMetric[] = [
          {
            label: 'Monthly Payment',
            value: formatCurrency(scenario.monthlyPayment),
            icon: <Calculator className="w-4 h-4" />
          },
          {
            label: 'Total Interest',
            value: formatCurrency(scenario.totalInterest),
            icon: <TrendingUp className="w-4 h-4" />,
            isBest: getBestScenarioIndex('totalInterest') === index
          },
          {
            label: 'Payoff Date',
            value: formatDate(scenario.payoffDate),
            icon: <Calendar className="w-4 h-4" />,
            isBest: getBestScenarioIndex('payoffDate') === index
          },
          {
            label: 'Total Cost',
            value: formatCurrency(scenario.totalCost),
            icon: <TrendingUp className="w-4 h-4" />,
            isBest: getBestScenarioIndex('totalCost') === index
          }
        ];

        return (
          <Card key={index}>
            <CardHeader>
              <CardTitle className="text-lg">{scenario.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {metrics.map((metric, metricIndex) => (
                <div key={metricIndex} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground flex items-center gap-2">
                    {metric.icon}
                    {metric.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{metric.value}</span>
                    {metric.isBest && (
                      <Badge variant="default" className="text-xs">Best</Badge>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}