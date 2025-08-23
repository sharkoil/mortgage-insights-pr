import type { MortgageParams, ExtraPayment, PaymentDetail, MortgageAnalysis } from './mortgage-types';

export function calculateMortgage(
  params: MortgageParams,
  extraPayments: ExtraPayment[] = []
): MortgageAnalysis {
  const {
    loanAmount,
    interestRate,
    termYears,
    propertyTax,
    propertyTaxIncrease,
    insurance,
    startDate,
    paymentFrequency
  } = params;

  const paymentsPerYear = paymentFrequency === 'monthly' ? 12 : 26;
  const periodicRate = interestRate / 100 / paymentsPerYear;
  const totalPayments = termYears * paymentsPerYear;
  
  // Calculate base payment (principal + interest only)
  const monthlyPI = loanAmount * 
    (periodicRate * Math.pow(1 + periodicRate, totalPayments)) /
    (Math.pow(1 + periodicRate, totalPayments) - 1);

  let remainingBalance = loanAmount;
  let cumulativeInterest = 0;
  let cumulativePrincipal = 0;
  const payments: PaymentDetail[] = [];
  const start = new Date(startDate);

  for (let i = 1; i <= totalPayments && remainingBalance > 0.01; i++) {
    // Calculate payment date
    const paymentDate = new Date(start);
    if (paymentFrequency === 'monthly') {
      paymentDate.setMonth(start.getMonth() + i - 1);
    } else {
      paymentDate.setDate(start.getDate() + (i - 1) * 14);
    }

    // Calculate interest payment
    const interestPayment = remainingBalance * periodicRate;
    
    // Calculate principal payment
    let principalPayment = Math.min(monthlyPI - interestPayment, remainingBalance);
    
    // Calculate property tax for this period (with annual increase)
    const yearsElapsed = Math.floor((i - 1) / paymentsPerYear);
    const adjustedPropertyTax = propertyTax * Math.pow(1 + propertyTaxIncrease / 100, yearsElapsed);
    const periodicPropertyTax = adjustedPropertyTax / paymentsPerYear;
    
    // Calculate extra principal payments
    let extraPrincipal = 0;
    extraPayments.forEach(extra => {
      if (extra.type === 'one-time' && extra.startPayment === i) {
        extraPrincipal += extra.amount;
      } else if (
        extra.type === 'recurring' &&
        i >= extra.startPayment &&
        (!extra.endPayment || i <= extra.endPayment)
      ) {
        extraPrincipal += extra.amount;
      }
    });
    
    // Apply extra principal (but don't exceed remaining balance)
    extraPrincipal = Math.min(extraPrincipal, remainingBalance - principalPayment);
    principalPayment += extraPrincipal;
    
    // Update balances
    remainingBalance -= principalPayment;
    cumulativeInterest += interestPayment;
    cumulativePrincipal += principalPayment;
    
    const totalPayment = principalPayment + interestPayment + periodicPropertyTax + insurance / paymentsPerYear;
    
    payments.push({
      paymentNumber: i,
      date: paymentDate.toISOString().split('T')[0],
      principalPayment: principalPayment - extraPrincipal,
      interestPayment,
      propertyTax: periodicPropertyTax,
      insurance: insurance / paymentsPerYear,
      extraPrincipal,
      totalPayment,
      remainingBalance: Math.max(0, remainingBalance),
      cumulativeInterest,
      cumulativePrincipal
    });
  }

  const lastPayment = payments[payments.length - 1];
  const totalCost = cumulativeInterest + loanAmount + 
    (propertyTax * termYears) + (insurance * termYears);

  return {
    payments,
    totalInterest: cumulativeInterest,
    totalPayments: payments.length,
    totalCost,
    payoffDate: lastPayment?.date || '',
    interestSavings: 0,
    timeSavings: ''
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCurrencyDetailed(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPercent(rate: number): string {
  return `${rate.toFixed(3)}%`;
}