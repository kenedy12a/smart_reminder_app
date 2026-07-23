import type { ScoreTier } from '../utils/types';

export interface PersonMetrics {
  onTimeSettleRate: number;
  avgDaysLate: number;
  settledRatio: number;
  avgOpenDays: number;
  completedCycles: number;
  totalOutstanding: number;
  latePaymentCount: number;
  totalDebts: number;
}

export function calculateDebtScore(metrics: PersonMetrics): number {
  const consistency = metrics.onTimeSettleRate;
  const lateness = 1 - Math.min(metrics.avgDaysLate / 30, 1);
  const settlement = metrics.settledRatio;
  const agePenalty = 1 - Math.min(metrics.avgOpenDays / 90, 1);
  const depth = Math.min(metrics.completedCycles / 10, 1);

  const raw =
    consistency * 30 +
    lateness * 25 +
    settlement * 20 +
    agePenalty * 15 +
    depth * 10;

  return Math.round(Math.max(0, Math.min(100, raw)));
}

export function getScoreTier(score: number): ScoreTier {
  if (score >= 80) return 'excellent';
  if (score >= 60) return 'good';
  if (score >= 40) return 'average';
  return 'risky';
}

export function predictRepaymentProbability(score: number, daysOverdue: number): number {
  const baseProb = score / 100;
  const overduePenalty = Math.min(daysOverdue * 0.02, 0.4);
  return Math.max(0.05, Math.min(0.99, baseProb - overduePenalty));
}

export function suggestReminderTiming(daysUntilDue: number, score: number): string {
  if (daysUntilDue <= 0) return 'immediate';
  if (score < 40) return daysUntilDue > 3 ? '3_days_before' : '1_day_before';
  if (score < 60) return '1_day_before';
  return 'on_due_date';
}

export function generateRecommendations(
  score: number,
  overdueCount: number,
  totalOutstanding: number
): string[] {
  const recs: string[] = [];
  if (overdueCount > 0) {
    recs.push(`You have ${overdueCount} overdue debt(s). Prioritize follow-up today.`);
  }
  if (score < 40) {
    recs.push('This person has a risky payment history. Consider requesting partial payments upfront.');
  }
  if (totalOutstanding > 10000) {
    recs.push('Large outstanding balance detected. Set up a payment plan with clear milestones.');
  }
  if (recs.length === 0) {
    recs.push('Payment behavior looks healthy. A friendly reminder before the due date should suffice.');
  }
  return recs;
}

export function computePersonMetrics(
  debts: Array<{
    status: string;
    outstandingAmount: number;
    dueDate: string;
    createdAt: string;
    payments: Array<{ paymentDate: string }>;
  }>
): PersonMetrics {
  if (debts.length === 0) {
    return {
      onTimeSettleRate: 0.5,
      avgDaysLate: 0,
      settledRatio: 0,
      avgOpenDays: 0,
      completedCycles: 0,
      totalOutstanding: 0,
      latePaymentCount: 0,
      totalDebts: 0,
    };
  }

  let onTime = 0;
  let settled = 0;
  let totalLate = 0;
  let lateCount = 0;
  let totalOpenDays = 0;
  let openCount = 0;
  let totalOutstanding = 0;
  const now = new Date();

  for (const debt of debts) {
    totalOutstanding += debt.outstandingAmount;

    if (debt.status === 'settled') {
      settled++;
      const lastPayment = debt.payments.sort(
        (a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime()
      )[0];
      if (lastPayment && new Date(lastPayment.paymentDate) <= new Date(debt.dueDate)) onTime++;
    } else {
      openCount++;
      totalOpenDays += Math.max(0, (now.getTime() - new Date(debt.createdAt).getTime()) / 86400000);
      if (now > new Date(debt.dueDate)) {
        lateCount++;
        totalLate += Math.ceil((now.getTime() - new Date(debt.dueDate).getTime()) / 86400000);
      }
    }
  }

  return {
    onTimeSettleRate: settled > 0 ? onTime / settled : 0.5,
    avgDaysLate: lateCount > 0 ? totalLate / lateCount : 0,
    settledRatio: debts.length > 0 ? settled / debts.length : 0,
    avgOpenDays: openCount > 0 ? totalOpenDays / openCount : 0,
    completedCycles: settled,
    totalOutstanding,
    latePaymentCount: lateCount,
    totalDebts: debts.length,
  };
}

export function detectChronicLatePayers(
  people: Array<{ name: string; lateCount: number; totalDebts: number }>
): string[] {
  return people
    .filter((p) => p.totalDebts >= 2 && p.lateCount / p.totalDebts >= 0.5)
    .map((p) => p.name);
}

export function generateInsight(
  dashboard: { netPosition: number; overdueCount: number },
  topDebtor?: { name: string; amount: number }
): string {
  if (dashboard.overdueCount > 0) {
    return `You have ${dashboard.overdueCount} overdue debt(s). Consider sending reminders today.`;
  }
  if (topDebtor && topDebtor.amount > 0) {
    return `Focus on collecting from ${topDebtor.name} — highest outstanding balance.`;
  }
  if (dashboard.netPosition > 0) {
    return 'Your net position is positive. Keep up the good collection habits!';
  }
  return 'Track new debts to get personalized AI insights.';
}
