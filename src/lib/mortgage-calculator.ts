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
      // Add months properly by calculating from the start date
      const monthsToAdd = i - 1;
      const newYear = start.getFullYear() + Math.floor((start.getMonth() + monthsToAdd) / 12);
      const newMonth = (start.getMonth() + monthsToAdd) % 12;
      paymentDate.setFullYear(newYear, newMonth, start.getDate());
      
      // Handle edge case where the target day doesn't exist in the target month
      if (paymentDate.getMonth() !== newMonth) {
        paymentDate.setDate(0); // Go to last day of previous month
      }
    } else {
      // For bi-weekly payments, add exactly 14 days each time
      paymentDate.setTime(start.getTime() + (i - 1) * 14 * 24 * 60 * 60 * 1000);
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
  
  // Calculate actual total cost from all payments
  const totalPropertyTaxPaid = payments.reduce((sum, payment) => sum + payment.propertyTax, 0);
  const totalInsurancePaid = payments.reduce((sum, payment) => sum + payment.insurance, 0);
  const totalCost = cumulativeInterest + loanAmount + totalPropertyTaxPaid + totalInsurancePaid;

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

export function calculateTargetPayoffAmount(
  params: MortgageParams,
  targetDate: string,
  extraPayments: ExtraPayment[] = []
): { additionalPrincipal: number; feasible: boolean; targetPaymentNumber: number } {
  const {
    loanAmount,
    interestRate,
    paymentFrequency,
    startDate
  } = params;

  const paymentsPerYear = paymentFrequency === 'monthly' ? 12 : 26;
  const periodicRate = interestRate / 100 / paymentsPerYear;
  
  // Calculate target payment number
  const start = new Date(startDate);
  const target = new Date(targetDate);
  
  let targetPaymentNumber: number;
  if (paymentFrequency === 'monthly') {
    const monthsDiff = (target.getFullYear() - start.getFullYear()) * 12 + 
                      (target.getMonth() - start.getMonth());
    targetPaymentNumber = Math.max(1, monthsDiff + 1);
  } else {
    const daysDiff = Math.floor((target.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    targetPaymentNumber = Math.max(1, Math.floor(daysDiff / 14) + 1);
  }

  // Check if target is feasible (must be at least 1 payment)
  if (targetPaymentNumber < 1) {
    return { additionalPrincipal: 0, feasible: false, targetPaymentNumber: 0 };
  }

  // Calculate standard payment
  const totalPayments = params.termYears * paymentsPerYear;
  const monthlyPI = loanAmount * 
    (periodicRate * Math.pow(1 + periodicRate, totalPayments)) /
    (Math.pow(1 + periodicRate, totalPayments) - 1);

  // Binary search for the additional principal amount
  let low = 0;
  let high = loanAmount; // Maximum possible additional payment
  let result = 0;
  const tolerance = 1; // $1 tolerance

  while (high - low > tolerance) {
    const mid = (low + high) / 2;
    
    // Test this additional principal amount
    const testAnalysis = calculateMortgageWithAdditionalPrincipal(
      params, 
      mid, 
      extraPayments
    );
    
    if (testAnalysis.totalPayments <= targetPaymentNumber) {
      result = mid;
      high = mid;
    } else {
      low = mid;
    }
  }

  return {
    additionalPrincipal: Math.ceil(result),
    feasible: true,
    targetPaymentNumber
  };
}

function calculateMortgageWithAdditionalPrincipal(
  params: MortgageParams,
  additionalMonthlyPrincipal: number,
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
      // Add months properly by calculating from the start date
      const monthsToAdd = i - 1;
      const newYear = start.getFullYear() + Math.floor((start.getMonth() + monthsToAdd) / 12);
      const newMonth = (start.getMonth() + monthsToAdd) % 12;
      paymentDate.setFullYear(newYear, newMonth, start.getDate());
      
      // Handle edge case where the target day doesn't exist in the target month
      if (paymentDate.getMonth() !== newMonth) {
        paymentDate.setDate(0); // Go to last day of previous month
      }
    } else {
      // For bi-weekly payments, add exactly 14 days each time
      paymentDate.setTime(start.getTime() + (i - 1) * 14 * 24 * 60 * 60 * 1000);
    }

    // Calculate interest payment
    const interestPayment = remainingBalance * periodicRate;
    
    // Calculate principal payment
    let principalPayment = Math.min(monthlyPI - interestPayment, remainingBalance);
    
    // Calculate property tax for this period (with annual increase)
    const yearsElapsed = Math.floor((i - 1) / paymentsPerYear);
    const adjustedPropertyTax = propertyTax * Math.pow(1 + propertyTaxIncrease / 100, yearsElapsed);
    const periodicPropertyTax = adjustedPropertyTax / paymentsPerYear;
    
    // Calculate extra principal payments (existing ones)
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
    
    // Add the additional monthly principal
    extraPrincipal += additionalMonthlyPrincipal;
    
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
  
  // Calculate actual total cost from all payments
  const totalPropertyTaxPaid = payments.reduce((sum, payment) => sum + payment.propertyTax, 0);
  const totalInsurancePaid = payments.reduce((sum, payment) => sum + payment.insurance, 0);
  const totalCost = cumulativeInterest + loanAmount + totalPropertyTaxPaid + totalInsurancePaid;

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