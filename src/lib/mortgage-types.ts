export interface MortgageParams {
  loanAmount: number;
  interestRate: number;
  termYears: number;
  propertyTax: number;
  propertyTaxIncrease: number;
  insurance: number;
  startDate: string;
  paymentFrequency: 'monthly' | 'biweekly';
}

export interface ExtraPayment {
  id: string;
  amount: number;
  startPayment: number;
  endPayment?: number;
  type: 'one-time' | 'recurring';
}

export interface PaymentDetail {
  paymentNumber: number;
  date: string;
  principalPayment: number;
  interestPayment: number;
  propertyTax: number;
  insurance: number;
  extraPrincipal: number;
  totalPayment: number;
  remainingBalance: number;
  cumulativeInterest: number;
  cumulativePrincipal: number;
}

export interface MortgageAnalysis {
  payments: PaymentDetail[];
  totalInterest: number;
  totalPayments: number;
  totalCost: number;
  payoffDate: string;
  interestSavings?: number;
  timeSavings?: string;
}