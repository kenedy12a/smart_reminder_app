import { Prisma } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { updatePersonScore } from './authService';
import {
  calculateDebtScore,
  generateRecommendations,
  getScoreTier,
  predictRepaymentProbability,
  suggestReminderTiming,
} from './aiService';

export async function getPeople(userId: string) {
  return prisma.person.findMany({
    where: { userId, deletedAt: null },
    include: {
      debts: {
        where: { deletedAt: null },
        select: { id: true, outstandingAmount: true, status: true, direction: true },
      },
    },
    orderBy: { name: 'asc' },
  });
}

export async function createPerson(userId: string, data: { name: string; phone?: string | null }) {
  return prisma.person.create({
    data: {
      userId,
      name: data.name,
      phone: data.phone,
      normalizedName: data.name.toLowerCase().trim(),
    },
  });
}

export async function updatePerson(
  userId: string,
  id: string,
  data: { name?: string; phone?: string | null }
) {
  return prisma.person.update({
    where: { id, userId },
    data: {
      ...data,
      normalizedName: data.name ? data.name.toLowerCase().trim() : undefined,
      version: { increment: 1 },
    },
  });
}

export async function deletePerson(userId: string, id: string) {
  return prisma.person.update({
    where: { id, userId },
    data: { deletedAt: new Date() },
  });
}

export async function getDebts(userId: string, filters?: { status?: string; direction?: string }) {
  return prisma.debt.findMany({
    where: {
      userId,
      deletedAt: null,
      ...(filters?.status && { status: filters.status }),
      ...(filters?.direction && { direction: filters.direction }),
    },
    include: {
      person: { select: { id: true, name: true, phone: true, debtScore: true, scoreTier: true } },
      payments: { where: { deletedAt: null }, orderBy: { paymentDate: 'desc' } },
    },
    orderBy: [{ dueDate: 'asc' }],
  });
}

export async function getDebt(userId: string, id: string) {
  const debt = await prisma.debt.findFirst({
    where: { id, userId, deletedAt: null },
    include: {
      person: true,
      payments: { where: { deletedAt: null }, orderBy: { paymentDate: 'desc' } },
      attachments: true,
      reminders: true,
    },
  });
  if (!debt) throw new Error('NOT_FOUND');
  return debt;
}

export async function createDebt(userId: string, data: Record<string, unknown>) {
  const debt = await prisma.debt.create({
    data: {
      userId,
      personId: data.personId as string,
      direction: data.direction as string,
      debtType: data.debtType as string,
      category: (data.category as string) || 'personal',
      amount: data.amount != null ? new Prisma.Decimal(data.amount as number) : null,
      currencyCode: (data.currencyCode as string) || 'USD',
      quantity: data.quantity != null ? new Prisma.Decimal(data.quantity as number) : null,
      unitPrice: data.unitPrice != null ? new Prisma.Decimal(data.unitPrice as number) : null,
      productName: data.productName as string | undefined,
      serviceDescription: data.serviceDescription as string | undefined,
      outstandingAmount: new Prisma.Decimal(data.outstandingAmount as number),
      status: (data.status as string) || 'open',
      dueDate: new Date(data.dueDate as string),
      notes: data.notes as string | undefined,
      location: data.location as Prisma.InputJsonValue,
      tags: ((data.tags as string[]) || []) as Prisma.InputJsonValue,
      deviceId: data.deviceId as string | undefined,
    },
    include: { person: true },
  });

  await logActivity(userId, 'debt', debt.id, 'created', { debtType: debt.debtType });
  await updatePersonScore(userId, debt.personId);
  return debt;
}

export async function updateDebt(userId: string, id: string, data: Record<string, unknown>) {
  const updateData: Prisma.DebtUpdateInput = { version: { increment: 1 } };
  if (data.direction) updateData.direction = data.direction as string;
  if (data.debtType) updateData.debtType = data.debtType as string;
  if (data.category) updateData.category = data.category as string;
  if (data.amount != null) updateData.amount = new Prisma.Decimal(data.amount as number);
  if (data.outstandingAmount != null) {
    updateData.outstandingAmount = new Prisma.Decimal(data.outstandingAmount as number);
  }
  if (data.status) updateData.status = data.status as string;
  if (data.dueDate) updateData.dueDate = new Date(data.dueDate as string);
  if (data.notes !== undefined) updateData.notes = data.notes as string | null;
  if (data.tags) updateData.tags = data.tags as Prisma.InputJsonValue;

  const debt = await prisma.debt.update({
    where: { id, userId },
    data: updateData,
    include: { person: true, payments: true },
  });

  await logActivity(userId, 'debt', id, 'updated', {});
  await updatePersonScore(userId, debt.personId);
  return debt;
}

export async function deleteDebt(userId: string, id: string) {
  const debt = await prisma.debt.update({
    where: { id, userId },
    data: { deletedAt: new Date() },
  });
  await logActivity(userId, 'debt', id, 'deleted', {});
  return debt;
}

export async function recordPayment(
  userId: string,
  debtId: string,
  data: { amount: number; currencyCode?: string; paymentDate?: string; note?: string | null }
) {
  const debt = await prisma.debt.findFirst({ where: { id: debtId, userId, deletedAt: null } });
  if (!debt) throw new Error('NOT_FOUND');

  const payment = await prisma.payment.create({
    data: {
      debtId,
      userId,
      amount: new Prisma.Decimal(data.amount),
      currencyCode: data.currencyCode || debt.currencyCode,
      paymentDate: data.paymentDate ? new Date(data.paymentDate) : new Date(),
      note: data.note,
    },
  });

  const newOutstanding = Math.max(0, Number(debt.outstandingAmount) - data.amount);
  const status = newOutstanding === 0 ? 'settled' : 'partial';

  await prisma.debt.update({
    where: { id: debtId },
    data: {
      outstandingAmount: new Prisma.Decimal(newOutstanding),
      status,
      version: { increment: 1 },
    },
  });

  await logActivity(userId, 'debt', debtId, 'payment_recorded', {
    amount: data.amount,
    newOutstanding,
  });
  await updatePersonScore(userId, debt.personId);

  return { payment, newOutstanding, status };
}

export async function searchDebts(
  userId: string,
  query: string,
  filters?: { debtType?: string; category?: string; direction?: string; status?: string }
) {
  const q = query.toLowerCase().trim();
  return prisma.debt.findMany({
    where: {
      userId,
      deletedAt: null,
      ...(filters?.debtType && { debtType: filters.debtType }),
      ...(filters?.category && { category: filters.category }),
      ...(filters?.direction && { direction: filters.direction }),
      ...(filters?.status && { status: filters.status }),
      OR: [
        { person: { name: { contains: q } } },
        { person: { phone: { contains: q } } },
        { notes: { contains: q } },
        { productName: { contains: q } },
        { serviceDescription: { contains: q } },
      ],
    },
    include: { person: true },
    take: 50,
  });
}

export async function getDashboard(userId: string) {
  const debts = await prisma.debt.findMany({
    where: { userId, deletedAt: null, status: { not: 'settled' } },
    include: { person: true },
  });

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  let totalReceivable = 0;
  let totalPayable = 0;
  const overdue: typeof debts = [];
  const dueToday: typeof debts = [];

  for (const d of debts) {
    const outstanding = Number(d.outstandingAmount);
    if (d.direction === 'receivable') totalReceivable += outstanding;
    else totalPayable += outstanding;

    const due = new Date(d.dueDate);
    if (due < today) overdue.push(d);
    else if (due.getTime() === today.getTime()) dueToday.push(d);
  }

  const recent = await prisma.debt.findMany({
    where: { userId, deletedAt: null },
    include: { person: true },
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  return {
    totalReceivable,
    totalPayable,
    netPosition: totalReceivable - totalPayable,
    overdueCount: overdue.length,
    overdue,
    dueToday,
    recentDebts: recent,
  };
}

export async function getReport(userId: string, period: 'daily' | 'weekly' | 'monthly' | 'yearly') {
  const now = new Date();
  let startDate: Date;

  switch (period) {
    case 'daily':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case 'weekly':
      startDate = new Date(now.getTime() - 7 * 86400000);
      break;
    case 'monthly':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'yearly':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
  }

  const payments = await prisma.payment.findMany({
    where: { userId, deletedAt: null, paymentDate: { gte: startDate } },
    include: { debt: { include: { person: true } } },
  });

  const debts = await prisma.debt.findMany({
    where: { userId, deletedAt: null },
    include: { person: true, payments: { where: { deletedAt: null } } },
  });

  let totalCollected = 0;
  let totalBorrowed = 0;
  const personPayments: Record<string, { name: string; collected: number; paid: number }> = {};

  for (const p of payments) {
    const amt = Number(p.amount);
    if (p.debt.direction === 'receivable') {
      totalCollected += amt;
      const pid = p.debt.personId;
      if (!personPayments[pid]) personPayments[pid] = { name: p.debt.person.name, collected: 0, paid: 0 };
      personPayments[pid].collected += amt;
    } else {
      totalBorrowed += amt;
      const pid = p.debt.personId;
      if (!personPayments[pid]) personPayments[pid] = { name: p.debt.person.name, collected: 0, paid: 0 };
      personPayments[pid].paid += amt;
    }
  }

  const payerStats = Object.values(personPayments);
  const bestPayer = payerStats.sort((a, b) => b.collected - a.collected)[0];
  const worstPayer = payerStats.sort((a, b) => a.collected - b.collected)[0];

  const topDebtors = debts
    .filter((d) => d.direction === 'receivable' && d.status !== 'settled')
    .sort((a, b) => Number(b.outstandingAmount) - Number(a.outstandingAmount))
    .slice(0, 5)
    .map((d) => ({
      name: d.person.name,
      amount: Number(d.outstandingAmount),
      dueDate: d.dueDate,
    }));

  let totalRepaymentDays = 0;
  let repaymentCount = 0;
  for (const d of debts) {
    if (d.status === 'settled' && d.payments.length > 0) {
      const lastPay = d.payments.sort((a, b) => b.paymentDate.getTime() - a.paymentDate.getTime())[0];
      totalRepaymentDays += Math.ceil(
        (lastPay.paymentDate.getTime() - d.createdAt.getTime()) / 86400000
      );
      repaymentCount++;
    }
  }

  return {
    period,
    totalCollected,
    totalBorrowed,
    netPosition: totalCollected - totalBorrowed,
    bestPayer: bestPayer || null,
    worstPayer: worstPayer || null,
    topDebtors,
    averageRepaymentTime: repaymentCount > 0 ? Math.round(totalRepaymentDays / repaymentCount) : 0,
    paymentCount: payments.length,
  };
}

export async function getPersonScore(userId: string, personId: string) {
  const person = await prisma.person.findFirst({ where: { id: personId, userId } });
  if (!person) throw new Error('NOT_FOUND');

  const { score, tier, metrics } = await updatePersonScore(userId, personId);
  const overdueDebts = await prisma.debt.count({
    where: {
      userId,
      personId,
      deletedAt: null,
      status: { not: 'settled' },
      dueDate: { lt: new Date() },
    },
  });

  const recommendations = generateRecommendations(score, overdueDebts, metrics.totalOutstanding);
  const repaymentProbability = predictRepaymentProbability(score, metrics.avgDaysLate);

  return { score, tier, metrics, recommendations, repaymentProbability };
}

export async function getCalendarEvents(userId: string, year: number, month: number) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  const debts = await prisma.debt.findMany({
    where: { userId, deletedAt: null, dueDate: { gte: start, lte: end } },
    include: { person: true },
  });

  const payments = await prisma.payment.findMany({
    where: { userId, deletedAt: null, paymentDate: { gte: start, lte: end } },
    include: { debt: { include: { person: true } } },
  });

  const reminders = await prisma.reminder.findMany({
    where: {
      debt: { userId },
      remindAt: { gte: start, lte: end },
    },
    include: { debt: { include: { person: true } } },
  });

  return { debts, payments, reminders };
}

export async function getActivities(userId: string, entityType?: string, entityId?: string) {
  return prisma.activity.findMany({
    where: {
      userId,
      ...(entityType && { entityType }),
      ...(entityId && { entityId }),
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
}

async function logActivity(
  userId: string,
  entityType: string,
  entityId: string,
  activityType: string,
  payload: Record<string, unknown>
) {
  await prisma.activity.create({
    data: { userId, entityType, entityId, activityType, payload: payload as Prisma.InputJsonValue },
  });
}

export { suggestReminderTiming, calculateDebtScore, getScoreTier };
