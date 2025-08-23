import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { TrendingUp, PieChart as PieChartIcon, BarChart3 } from '@phosphor-icons/react';
import type { PaymentDetail } from '@/lib/mortgage-types';
import { formatCurrency, formatCurrencyDetailed } from '@/lib/mortgage-calculator';

interface MortgageChartsProps {
  payments: PaymentDetail[];
  totalInterest: number;
  loanAmount: number;
}

export function MortgageCharts({ payments, totalInterest, loanAmount }: MortgageChartsProps) {
  // Prepare data for balance over time chart
  const balanceData = payments
    .filter((_, index) => index % Math.max(1, Math.floor(payments.length / 100)) === 0)
    .map(payment => ({
      payment: payment.paymentNumber,
      date: new Date(payment.date).getFullYear(),
      balance: payment.remainingBalance,
      cumulativePrincipal: payment.cumulativePrincipal,
      cumulativeInterest: payment.cumulativeInterest
    }));

  // Prepare data for payment composition chart (yearly aggregation)
  const yearlyData: Record<number, any> = {};
  payments.forEach(payment => {
    const year = new Date(payment.date).getFullYear();
    if (!yearlyData[year]) {
      yearlyData[year] = {
        year,
        principal: 0,
        interest: 0,
        propertyTax: 0,
        insurance: 0,
        extraPrincipal: 0
      };
    }
    yearlyData[year].principal += payment.principalPayment;
    yearlyData[year].interest += payment.interestPayment;
    yearlyData[year].propertyTax += payment.propertyTax;
    yearlyData[year].insurance += payment.insurance;
    yearlyData[year].extraPrincipal += payment.extraPrincipal;
  });

  const paymentCompositionData = Object.values(yearlyData);

  // Prepare data for pie chart
  const totalPropertyTax = payments.reduce((sum, p) => sum + p.propertyTax, 0);
  const totalInsurance = payments.reduce((sum, p) => sum + p.insurance, 0);
  const totalExtraPrincipal = payments.reduce((sum, p) => sum + p.extraPrincipal, 0);

  const pieData = [
    { name: 'Principal', value: loanAmount, color: '#3b82f6' },
    { name: 'Interest', value: totalInterest, color: '#ef4444' },
    { name: 'Property Tax', value: totalPropertyTax, color: '#f59e0b' },
    { name: 'Insurance', value: totalInsurance, color: '#10b981' },
  ];

  if (totalExtraPrincipal > 0) {
    pieData.push({ name: 'Extra Principal', value: totalExtraPrincipal, color: '#8b5cf6' });
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg shadow-lg p-3">
          <p className="font-semibold">{`Payment #${label}`}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {`${entry.dataKey}: ${formatCurrencyDetailed(entry.value)}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const PieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-card border border-border rounded-lg shadow-lg p-3">
          <p className="font-semibold">{data.name}</p>
          <p style={{ color: data.payload.color }}>
            {formatCurrency(data.value)} ({((data.value / pieData.reduce((sum, item) => sum + item.value, 0)) * 100).toFixed(1)}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Mortgage Analysis Charts
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="balance" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="balance">Loan Balance</TabsTrigger>
            <TabsTrigger value="composition">Payment Breakdown</TabsTrigger>
            <TabsTrigger value="distribution">Cost Distribution</TabsTrigger>
          </TabsList>

          <TabsContent value="balance" className="space-y-4">
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={balanceData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="payment" 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `#${value}`}
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => formatCurrency(value)}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="balance"
                    stackId="1"
                    stroke="#ef4444"
                    fill="#ef4444"
                    fillOpacity={0.6}
                    name="Remaining Balance"
                  />
                  <Area
                    type="monotone"
                    dataKey="cumulativePrincipal"
                    stackId="2"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.6}
                    name="Principal Paid"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="composition" className="space-y-4">
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={paymentCompositionData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="year" 
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => formatCurrency(value)}
                  />
                  <Tooltip 
                    formatter={(value: number) => formatCurrencyDetailed(value)}
                    labelFormatter={(label) => `Year ${label}`}
                  />
                  <Legend />
                  <Bar dataKey="principal" stackId="a" fill="#3b82f6" name="Principal" />
                  <Bar dataKey="interest" stackId="a" fill="#ef4444" name="Interest" />
                  <Bar dataKey="propertyTax" stackId="a" fill="#f59e0b" name="Property Tax" />
                  <Bar dataKey="insurance" stackId="a" fill="#10b981" name="Insurance" />
                  {totalExtraPrincipal > 0 && (
                    <Bar dataKey="extraPrincipal" stackId="a" fill="#8b5cf6" name="Extra Principal" />
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>

          <TabsContent value="distribution" className="space-y-4">
            <div className="h-[400px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              {pieData.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div 
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-medium">{item.name}:</span>
                  <span>{formatCurrency(item.value)}</span>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}