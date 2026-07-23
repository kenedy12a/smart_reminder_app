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

export type ScoreTier = 'excellent' | 'good' | 'average' | 'risky';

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

export function explainTrend(
  collectedThisMonth: number,
  collectedLastMonth: number,
  locale: string
): string {
  const diff = collectedThisMonth - collectedLastMonth;
  const pct = collectedLastMonth > 0 ? Math.round((diff / collectedLastMonth) * 100) : 0;
  if (diff > 0) {
    return locale === 'fr'
      ? `Vous avez collecté ${pct}% de plus ce mois-ci.`
      : locale === 'rw'
        ? `Wakusanyije byinshi ${pct}% uku kwezi gushize.`
        : `You collected ${pct}% more this month than last month.`;
  }
  if (diff < 0) {
    return locale === 'fr'
      ? `Les collections ont baissé de ${Math.abs(pct)}% ce mois-ci.`
      : locale === 'rw'
        ? `Ukusanya kwagabanutseho ${Math.abs(pct)}% uku kwezi.`
        : `Collections dropped ${Math.abs(pct)}% compared to last month.`;
  }
  return locale === 'fr'
    ? 'Les collections sont stables ce mois-ci.'
    : locale === 'rw'
      ? 'Ukusanya ntiguhindutse uku kwezi.'
      : 'Collections are steady this month.';
}

export function detectChronicLatePayers(
  people: Array<{ name: string; lateCount: number; totalDebts: number }>
): string[] {
  return people
    .filter((p) => p.totalDebts >= 2 && p.lateCount / p.totalDebts >= 0.5)
    .map((p) => p.name);
}
