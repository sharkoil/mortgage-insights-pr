import type { MortgageParams, ExtraPayment, PaymentDetail, MortgageAnalysis } from './mortgage-types';

/**
 * Calculate the next payment date for a mortgage
 */
function calculatePaymentDate(startDate: Date, paymentNumber: number, frequency: 'monthly' | 'biweekly'): Date {
  if (frequency === 'monthly') {
    // Simple: add months
    const result = new Date(startDate);
    result.setMonth(startDate.getMonth() + paymentNumber - 1);
    return result;
  } else {
    // Bi-weekly: add 14 days for each payment
    const result = new Date(startDate);
    result.setDate(startDate.getDate() + (paymentNumber - 1) * 14);
    return result;
  }
}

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
  const totalScheduledPayments = termYears * paymentsPerYear;
  
  // Calculate standard monthly payment using standard mortgage formula
  const monthlyPI = loanAmount * 
    (periodicRate * Math.pow(1 + periodicRate, totalScheduledPayments)) /
    (Math.pow(1 + periodicRate, totalScheduledPayments) - 1);

  let remainingBalance = loanAmount;
  let cumulativeInterest = 0;
  let cumulativePrincipal = 0;
  const payments: PaymentDetail[] = [];
  const start = new Date(startDate);

  let paymentNumber = 1;

  // Continue until loan is paid off
  while (remainingBalance > 0.01 && paymentNumber <= totalScheduledPayments * 2) { // Safety cap
    // Calculate payment date
    const paymentDate = calculatePaymentDate(start, paymentNumber, paymentFrequency);

    // Calculate interest on remaining balance
    const interestPayment = remainingBalance * periodicRate;
    
    // Calculate standard principal payment
    let principalPayment = monthlyPI - interestPayment;
    
    // Don't pay more principal than remaining balance
    principalPayment = Math.min(principalPayment, remainingBalance);
    
    // Calculate property tax for this period (with annual increase)
    const yearsElapsed = Math.floor((paymentNumber - 1) / paymentsPerYear);
    const adjustedPropertyTax = propertyTax * Math.pow(1 + propertyTaxIncrease / 100, yearsElapsed);
    const periodicPropertyTax = adjustedPropertyTax / paymentsPerYear;
    
    // Calculate extra principal payments
    let extraPrincipal = 0;
    extraPayments.forEach(extra => {
      if (extra.type === 'one-time' && extra.startPayment === paymentNumber) {
        extraPrincipal += extra.amount;
      } else if (
        extra.type === 'recurring' &&
        paymentNumber >= extra.startPayment &&
        (!extra.endPayment || paymentNumber <= extra.endPayment)
      ) {
        extraPrincipal += extra.amount;
      }
    });
    
    // Don't exceed remaining balance with extra payments
    extraPrincipal = Math.min(extraPrincipal, remainingBalance - principalPayment);
    const totalPrincipalPayment = principalPayment + extraPrincipal;
    
    // Update running totals
    remainingBalance -= totalPrincipalPayment;
    cumulativeInterest += interestPayment;
    cumulativePrincipal += totalPrincipalPayment;
    
    const totalPayment = totalPrincipalPayment + interestPayment + periodicPropertyTax + insurance / paymentsPerYear;
    
    payments.push({
      paymentNumber,
      date: paymentDate.toISOString().split('T')[0],
      principalPayment,
      interestPayment,
      propertyTax: periodicPropertyTax,
      insurance: insurance / paymentsPerYear,
      extraPrincipal,
      totalPayment,
      remainingBalance: Math.max(0, remainingBalance),
      cumulativeInterest,
      cumulativePrincipal
    });

    paymentNumber++;
  }

  const lastPayment = payments[payments.length - 1];
  
  // Calculate totals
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

/**
 * Validate mortgage calculation results
 */
export function validateMortgageCalculation(
  params: MortgageParams,
  analysis: MortgageAnalysis
): { isValid: boolean; expectedPayoffYear: number; expectedPayoffMonth: number; errors: string[] } {
  const errors: string[] = [];
  const startDate = new Date(params.startDate);
  const expectedPayoffYear = startDate.getFullYear() + params.termYears;
  const expectedPayoffMonth = startDate.getMonth() + 1; // Convert to 1-based month
  const expectedTotalPayments = params.termYears * (params.paymentFrequency === 'monthly' ? 12 : 26);
  
  const actualPayoffDate = new Date(analysis.payoffDate);
  const actualPayoffYear = actualPayoffDate.getFullYear();
  const actualPayoffMonth = actualPayoffDate.getMonth() + 1;
  
  // Check total payments
  if (Math.abs(analysis.totalPayments - expectedTotalPayments) > 1) {
    errors.push(`Expected ${expectedTotalPayments} payments, got ${analysis.totalPayments}`);
  }
  
  // Check payoff year
  if (actualPayoffYear !== expectedPayoffYear) {
    errors.push(`Expected payoff year ${expectedPayoffYear}, got ${actualPayoffYear}`);
  }
  
  // Check payoff month (allow 1 month variance for end-of-month effects)
  if (Math.abs(actualPayoffMonth - expectedPayoffMonth) > 1) {
    errors.push(`Expected payoff month ${expectedPayoffMonth}, got ${actualPayoffMonth}`);
  }
  
  // Check that final balance is essentially zero
  const finalBalance = analysis.payments[analysis.payments.length - 1]?.remainingBalance || 0;
  if (finalBalance > 1) {
    errors.push(`Final balance should be ~$0, got $${finalBalance.toFixed(2)}`);
  }
  
  return {
    isValid: errors.length === 0,
    expectedPayoffYear,
    expectedPayoffMonth,
    errors
  };
}

export function calculateTargetPayoffAmount(
  params: MortgageParams,
  targetDate: string,
  extraPayments: ExtraPayment[] = []
): { additionalPrincipal: number; feasible: boolean; targetPaymentNumber: number } {
  const start = new Date(params.startDate);
  const target = new Date(targetDate);
  
  // Calculate how many payments between start and target
  let targetPaymentNumber: number;
  if (params.paymentFrequency === 'monthly') {
    const monthsDiff = (target.getFullYear() - start.getFullYear()) * 12 + 
                      (target.getMonth() - start.getMonth());
    targetPaymentNumber = Math.max(1, monthsDiff + 1);
  } else {
    const daysDiff = Math.floor((target.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    targetPaymentNumber = Math.max(1, Math.floor(daysDiff / 14) + 1);
  }

  // Feasibility check
  if (targetPaymentNumber < 1) {
    return { additionalPrincipal: 0, feasible: false, targetPaymentNumber: 0 };
  }

  // Binary search for the additional principal needed
  let low = 0;
  let high = params.loanAmount;
  let result = 0;
  const tolerance = 1;

  while (high - low > tolerance) {
    const mid = (low + high) / 2;
    
    // Test with this additional principal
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
  const totalScheduledPayments = termYears * paymentsPerYear;
  
  // Calculate standard payment
  const monthlyPI = loanAmount * 
    (periodicRate * Math.pow(1 + periodicRate, totalScheduledPayments)) /
    (Math.pow(1 + periodicRate, totalScheduledPayments) - 1);

  let remainingBalance = loanAmount;
  let cumulativeInterest = 0;
  let cumulativePrincipal = 0;
  const payments: PaymentDetail[] = [];
  const start = new Date(startDate);

  let paymentNumber = 1;

  while (remainingBalance > 0.01 && paymentNumber <= totalScheduledPayments * 2) {
    const paymentDate = calculatePaymentDate(start, paymentNumber, paymentFrequency);

    const interestPayment = remainingBalance * periodicRate;
    let principalPayment = monthlyPI - interestPayment;
    principalPayment = Math.min(principalPayment, remainingBalance);
    
    const yearsElapsed = Math.floor((paymentNumber - 1) / paymentsPerYear);
    const adjustedPropertyTax = propertyTax * Math.pow(1 + propertyTaxIncrease / 100, yearsElapsed);
    const periodicPropertyTax = adjustedPropertyTax / paymentsPerYear;
    
    // Add existing extra payments
    let extraPrincipal = 0;
    extraPayments.forEach(extra => {
      if (extra.type === 'one-time' && extra.startPayment === paymentNumber) {
        extraPrincipal += extra.amount;
      } else if (
        extra.type === 'recurring' &&
        paymentNumber >= extra.startPayment &&
        (!extra.endPayment || paymentNumber <= extra.endPayment)
      ) {
        extraPrincipal += extra.amount;
      }
    });
    
    // Add the additional monthly principal
    extraPrincipal += additionalMonthlyPrincipal;
    
    // Don't exceed remaining balance
    extraPrincipal = Math.min(extraPrincipal, remainingBalance - principalPayment);
    const totalPrincipalPayment = principalPayment + extraPrincipal;
    
    remainingBalance -= totalPrincipalPayment;
    cumulativeInterest += interestPayment;
    cumulativePrincipal += totalPrincipalPayment;
    
    const totalPayment = totalPrincipalPayment + interestPayment + periodicPropertyTax + insurance / paymentsPerYear;
    
    payments.push({
      paymentNumber,
      date: paymentDate.toISOString().split('T')[0],
      principalPayment,
      interestPayment,
      propertyTax: periodicPropertyTax,
      insurance: insurance / paymentsPerYear,
      extraPrincipal,
      totalPayment,
      remainingBalance: Math.max(0, remainingBalance),
      cumulativeInterest,
      cumulativePrincipal
    });

    paymentNumber++;
  }

  const lastPayment = payments[payments.length - 1];
  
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