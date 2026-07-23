import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import * as debtService from '../services/debtService';
import { explainTrend } from '../services/aiService';
import { prisma } from '../utils/prisma';

function paramId(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

export async function getDashboard(req: AuthRequest, res: Response) {
  const data = await debtService.getDashboard(req.userId!);
  res.json(data);
}

export async function getPeople(req: AuthRequest, res: Response) {
  const data = await debtService.getPeople(req.userId!);
  res.json(data);
}

export async function createPerson(req: AuthRequest, res: Response) {
  const data = await debtService.createPerson(req.userId!, req.body);
  res.status(201).json(data);
}

export async function updatePerson(req: AuthRequest, res: Response) {
  const data = await debtService.updatePerson(req.userId!, paramId(req.params.id), req.body);
  res.json(data);
}

export async function deletePerson(req: AuthRequest, res: Response) {
  await debtService.deletePerson(req.userId!, paramId(req.params.id));
  res.json({ success: true });
}

export async function getDebts(req: AuthRequest, res: Response) {
  const data = await debtService.getDebts(req.userId!, {
    status: req.query.status as string,
    direction: req.query.direction as string,
  });
  res.json(data);
}

export async function getDebt(req: AuthRequest, res: Response) {
  try {
    const data = await debtService.getDebt(req.userId!, paramId(req.params.id));
    res.json(data);
  } catch {
    res.status(404).json({ error: 'NOT_FOUND' });
  }
}

export async function createDebt(req: AuthRequest, res: Response) {
  const data = await debtService.createDebt(req.userId!, req.body);
  res.status(201).json(data);
}

export async function updateDebt(req: AuthRequest, res: Response) {
  const data = await debtService.updateDebt(req.userId!, paramId(req.params.id), req.body);
  res.json(data);
}

export async function deleteDebt(req: AuthRequest, res: Response) {
  await debtService.deleteDebt(req.userId!, paramId(req.params.id));
  res.json({ success: true });
}

export async function recordPayment(req: AuthRequest, res: Response) {
  try {
    const data = await debtService.recordPayment(req.userId!, paramId(req.params.id), req.body);
    res.status(201).json(data);
  } catch {
    res.status(404).json({ error: 'NOT_FOUND' });
  }
}

export async function search(req: AuthRequest, res: Response) {
  const data = await debtService.searchDebts(req.userId!, (req.query.q as string) || '', {
    debtType: req.query.debtType as string,
    category: req.query.category as string,
    direction: req.query.direction as string,
    status: req.query.status as string,
  });
  res.json(data);
}

export async function getReport(req: AuthRequest, res: Response) {
  const period = (req.params.period as 'daily' | 'weekly' | 'monthly' | 'yearly') || 'monthly';
  const data = await debtService.getReport(req.userId!, period);
  res.json(data);
}

export async function getPersonScore(req: AuthRequest, res: Response) {
  try {
    const data = await debtService.getPersonScore(req.userId!, paramId(req.params.id));
    res.json(data);
  } catch {
    res.status(404).json({ error: 'NOT_FOUND' });
  }
}

export async function getCalendar(req: AuthRequest, res: Response) {
  const year = parseInt(req.query.year as string) || new Date().getFullYear();
  const month = parseInt(req.query.month as string) || new Date().getMonth() + 1;
  const data = await debtService.getCalendarEvents(req.userId!, year, month);
  res.json(data);
}

export async function getActivities(req: AuthRequest, res: Response) {
  const data = await debtService.getActivities(
    req.userId!,
    req.query.entityType as string,
    req.query.entityId as string
  );
  res.json(data);
}

export async function getInsights(req: AuthRequest, res: Response) {
  const monthly = await debtService.getReport(req.userId!, 'monthly');
  const user = await prisma.user.findUnique({ where: { id: req.userId! } });
  const locale = user?.locale || 'en';

  const now = new Date();
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

  const lastMonthPayments = await prisma.payment.findMany({
    where: {
      userId: req.userId!,
      deletedAt: null,
      paymentDate: { gte: lastMonthStart, lte: lastMonthEnd },
    },
    include: { debt: true },
  });

  let lastMonthCollected = 0;
  for (const p of lastMonthPayments) {
    if (p.debt.direction === 'receivable') lastMonthCollected += Number(p.amount);
  }

  const trend = explainTrend(monthly.totalCollected, lastMonthCollected, locale);

  res.json({
    trend,
    topDebtors: monthly.topDebtors,
    recommendations: monthly.topDebtors.length > 0
      ? [`Focus on collecting from ${monthly.topDebtors[0].name} — highest outstanding balance.`]
      : ['No outstanding debts. Great financial position!'],
    netPosition: monthly.netPosition,
  });
}

export async function registerDevice(req: AuthRequest, res: Response) {
  const { token, platform } = req.body;
  await prisma.deviceToken.upsert({
    where: { userId_token: { userId: req.userId!, token } },
    create: { userId: req.userId!, token, platform },
    update: { platform },
  });
  res.json({ success: true });
}
