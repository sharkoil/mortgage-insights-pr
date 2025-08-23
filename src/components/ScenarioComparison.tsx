import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Plus, Trash2, Calculator, DollarSign, Calendar, TrendingDown, Copy } from '@phosphor-icons/react';
import { MortgageInput } from './MortgageInput';
import { ScenarioComparisonTable } from './ScenarioComparisonTable';
import { calculateMortgage } from '@/lib/mortgage-calculator';
import type { MortgageParams, ExtraPayment, MortgageAnalysis } from '@/lib/mortgage-types';

interface Scenario {
  id: string;
  name: string;
  params: MortgageParams;
  extraPayments: ExtraPayment[];
  analysis?: MortgageAnalysis;
}

interface ScenarioComparisonProps {
  baseParams: MortgageParams;
  baseExtraPayments: ExtraPayment[];
}

export function ScenarioComparison({ baseParams, baseExtraPayments }: ScenarioComparisonProps) {
  const [scenarios, setScenarios] = useState<Scenario[]>([
    {
      id: 'base',
      name: 'Current Scenario',
      params: baseParams,
      extraPayments: baseExtraPayments
    }
  ]);

  const [editingScenario, setEditingScenario] = useState<string | null>(null);

  // Update base scenario when props change
  React.useEffect(() => {
    setScenarios(current => 
      current.map(scenario => 
        scenario.id === 'base' 
          ? { ...scenario, params: baseParams, extraPayments: baseExtraPayments }
          : scenario
      )
    );
  }, [baseParams, baseExtraPayments]);

  // Calculate analysis for all scenarios
  const scenariosWithAnalysis = useMemo(() => {
    return scenarios.map(scenario => ({
      ...scenario,
      analysis: calculateMortgage(scenario.params, scenario.extraPayments)
    }));
  }, [scenarios]);

  const addNewScenario = () => {
    const newScenario: Scenario = {
      id: `scenario-${Date.now()}`,
      name: `Scenario ${scenarios.length}`,
      params: { ...baseParams },
      extraPayments: [...baseExtraPayments]
    };
    setScenarios([...scenarios, newScenario]);
  };

  const addPresetScenario = (type: 'lower-rate' | 'shorter-term' | 'higher-payment') => {
    let newParams = { ...baseParams };
    let name = '';
    
    switch (type) {
      case 'lower-rate':
        newParams.interestRate = Math.max(1, baseParams.interestRate - 1);
        name = `Lower Rate (${newParams.interestRate}%)`;
        break;
      case 'shorter-term':
        newParams.termYears = Math.max(10, baseParams.termYears - 5);
        name = `Shorter Term (${newParams.termYears}yr)`;
        break;
      case 'higher-payment':
        name = 'Higher Payment (+$200)';
        break;
    }
    
    const newScenario: Scenario = {
      id: `preset-${type}-${Date.now()}`,
      name,
      params: newParams,
      extraPayments: type === 'higher-payment' 
        ? [...baseExtraPayments, { 
            id: `extra-${Date.now()}`, 
            amount: 200, 
            frequency: 'monthly', 
            startPayment: 1 
          }]
        : [...baseExtraPayments]
    };
    setScenarios([...scenarios, newScenario]);
  };

  const removeScenario = (id: string) => {
    if (id === 'base') return; // Don't allow removing base scenario
    setScenarios(scenarios.filter(s => s.id !== id));
  };

  const duplicateScenario = (id: string) => {
    const original = scenarios.find(s => s.id === id);
    if (!original) return;
    
    const duplicate: Scenario = {
      id: `copy-${Date.now()}`,
      name: `${original.name} (Copy)`,
      params: { ...original.params },
      extraPayments: [...original.extraPayments]
    };
    setScenarios([...scenarios, duplicate]);
  };

  const updateScenario = (id: string, updates: Partial<Scenario>) => {
    setScenarios(scenarios.map(s => 
      s.id === id ? { ...s, ...updates } : s
    ));
  };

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

  const getBestScenario = (metric: 'totalCost' | 'totalInterest' | 'payoffDate') => {
    const validScenarios = scenariosWithAnalysis.filter(s => s.analysis);
    if (validScenarios.length === 0) return null;
    
    return validScenarios.reduce((best, current) => {
      if (!current.analysis || !best.analysis) return current;
      
      switch (metric) {
        case 'totalCost':
          return current.analysis.totalCost < best.analysis.totalCost ? current : best;
        case 'totalInterest':
          return current.analysis.totalInterest < best.analysis.totalInterest ? current : best;
        case 'payoffDate':
          return current.analysis.payoffDate < best.analysis.payoffDate ? current : best;
        default:
          return best;
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground flex items-center gap-2">
            <Calculator className="w-6 h-6 text-primary" />
            Scenario Comparison
          </h2>
          <p className="text-muted-foreground">
            Compare different loan scenarios side-by-side to find the best option
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={addNewScenario} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Custom Scenario
          </Button>
          <Button 
            variant="outline" 
            onClick={() => addPresetScenario('lower-rate')}
            className="flex items-center gap-2"
            size="sm"
          >
            Lower Rate
          </Button>
          <Button 
            variant="outline" 
            onClick={() => addPresetScenario('shorter-term')}
            className="flex items-center gap-2"
            size="sm"
          >
            Shorter Term
          </Button>
          <Button 
            variant="outline" 
            onClick={() => addPresetScenario('higher-payment')}
            className="flex items-center gap-2"
            size="sm"
          >
            +$200/month
          </Button>
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {scenariosWithAnalysis.map((scenario) => (
          <Card key={scenario.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {scenario.name}
                  {scenario.id === 'base' && (
                    <Badge variant="secondary" className="ml-2">Current</Badge>
                  )}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => duplicateScenario(scenario.id)}
                    title="Copy scenario"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditingScenario(scenario.id)}
                  >
                    Edit
                  </Button>
                  {scenario.id !== 'base' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeScenario(scenario.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {scenario.analysis && (
                <>
                  {/* Key Metrics */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        Monthly Payment
                      </span>
                      <span className="font-medium">
                        {formatCurrency(scenario.analysis.monthlyPayment)}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Payoff Date
                      </span>
                      <span className="font-medium">
                        {formatDate(scenario.analysis.payoffDate)}
                        {getBestScenario('payoffDate')?.id === scenario.id && (
                          <Badge variant="default" className="ml-2">Best</Badge>
                        )}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground flex items-center gap-2">
                        <TrendingDown className="w-4 h-4" />
                        Total Interest
                      </span>
                      <span className="font-medium">
                        {formatCurrency(scenario.analysis.totalInterest)}
                        {getBestScenario('totalInterest')?.id === scenario.id && (
                          <Badge variant="default" className="ml-2">Best</Badge>
                        )}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        Total Cost
                      </span>
                      <span className="font-medium">
                        {formatCurrency(scenario.analysis.totalCost)}
                        {getBestScenario('totalCost')?.id === scenario.id && (
                          <Badge variant="default" className="ml-2">Best</Badge>
                        )}
                      </span>
                    </div>
                  </div>

                  <Separator />

                  {/* Loan Details */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Loan Amount:</span>
                      <span>{formatCurrency(scenario.params.loanAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Interest Rate:</span>
                      <span>{scenario.params.interestRate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Term:</span>
                      <span>{scenario.params.termYears} years</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Frequency:</span>
                      <span className="capitalize">{scenario.params.paymentFrequency}</span>
                    </div>
                    {scenario.extraPayments.length > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Extra Payments:</span>
                        <span>{scenario.extraPayments.length}</span>
                      </div>
                    )}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Comparison Summary */}
      {scenariosWithAnalysis.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Best Options Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Lowest Total Cost</div>
                <div className="font-semibold text-lg">
                  {getBestScenario('totalCost')?.name || 'N/A'}
                </div>
                <div className="text-sm text-primary">
                  {getBestScenario('totalCost')?.analysis && 
                    formatCurrency(getBestScenario('totalCost')!.analysis!.totalCost)
                  }
                </div>
              </div>
              
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Lowest Total Interest</div>
                <div className="font-semibold text-lg">
                  {getBestScenario('totalInterest')?.name || 'N/A'}
                </div>
                <div className="text-sm text-primary">
                  {getBestScenario('totalInterest')?.analysis && 
                    formatCurrency(getBestScenario('totalInterest')!.analysis!.totalInterest)
                  }
                </div>
              </div>
              
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">Earliest Payoff</div>
                <div className="font-semibold text-lg">
                  {getBestScenario('payoffDate')?.name || 'N/A'}
                </div>
                <div className="text-sm text-primary">
                  {getBestScenario('payoffDate')?.analysis && 
                    formatDate(getBestScenario('payoffDate')!.analysis!.payoffDate)
                  }
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detailed Comparison Table */}
      {scenariosWithAnalysis.length > 1 && scenariosWithAnalysis.every(s => s.analysis) && (
        <ScenarioComparisonTable 
          scenarios={scenariosWithAnalysis.filter(s => s.analysis).map(s => ({
            id: s.id,
            name: s.name,
            analysis: s.analysis!
          }))}
        />
      )}

      {/* Edit Scenario Modal/Panel */}
      {editingScenario && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle>
              Edit {scenarios.find(s => s.id === editingScenario)?.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Scenario Name</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3 py-2 border border-input rounded-md"
                  value={scenarios.find(s => s.id === editingScenario)?.name || ''}
                  onChange={(e) => updateScenario(editingScenario, { name: e.target.value })}
                />
              </div>
              
              <MortgageInput
                params={scenarios.find(s => s.id === editingScenario)?.params || baseParams}
                onParamsChange={(params) => updateScenario(editingScenario, { params })}
              />
              
              <div className="flex gap-3">
                <Button onClick={() => setEditingScenario(null)}>
                  Done Editing
                </Button>
                <Button variant="outline" onClick={() => setEditingScenario(null)}>
                  Cancel
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}