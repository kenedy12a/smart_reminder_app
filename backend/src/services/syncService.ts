import { Prisma } from '@prisma/client';
import { prisma } from '../utils/prisma';

interface SyncChange {
  entity: 'person' | 'debt' | 'payment';
  id: string;
  version: number;
  updatedAt: string;
  deviceId?: string;
  payload: Record<string, unknown>;
}

export async function pushChanges(userId: string, changes: SyncChange[]) {
  const conflicts: SyncChange[] = [];
  const applied: string[] = [];

  for (const change of changes) {
    try {
      const result = await applyChange(userId, change);
      if (result === 'conflict') conflicts.push(change);
      else applied.push(change.id);
    } catch {
      conflicts.push(change);
    }
  }

  await prisma.syncCursor.upsert({
    where: { userId },
    create: { userId, lastPushedAt: new Date() },
    update: { lastPushedAt: new Date() },
  });

  return { applied, conflicts };
}

async function applyChange(userId: string, change: SyncChange): Promise<'ok' | 'conflict'> {
  switch (change.entity) {
    case 'person':
      return applyPersonChange(userId, change);
    case 'debt':
      return applyDebtChange(userId, change);
    case 'payment':
      return applyPaymentChange(userId, change);
    default:
      return 'conflict';
  }
}

async function applyPersonChange(userId: string, change: SyncChange): Promise<'ok' | 'conflict'> {
  const existing = await prisma.person.findFirst({ where: { id: change.id, userId } });
  const p = change.payload;

  if (existing && existing.version > change.version) return 'conflict';

  if (existing) {
    await prisma.person.update({
      where: { id: change.id },
      data: {
        name: (p.name as string) || existing.name,
        phone: (p.phone as string) ?? existing.phone,
        normalizedName: ((p.name as string) || existing.name).toLowerCase().trim(),
        version: change.version,
        deviceId: change.deviceId,
        deletedAt: p.deleted ? new Date() : null,
      },
    });
  } else {
    await prisma.person.create({
      data: {
        id: change.id,
        userId,
        name: p.name as string,
        phone: p.phone as string | undefined,
        normalizedName: (p.name as string).toLowerCase().trim(),
        version: change.version,
        deviceId: change.deviceId,
      },
    });
  }
  return 'ok';
}

async function applyDebtChange(userId: string, change: SyncChange): Promise<'ok' | 'conflict'> {
  const existing = await prisma.debt.findFirst({ where: { id: change.id, userId } });
  const p = change.payload;

  if (existing && existing.version > change.version) return 'conflict';

  const data = {
    userId,
    personId: p.personId as string,
    direction: p.direction as string,
    debtType: p.debtType as string,
    category: (p.category as string) || 'personal',
    amount: p.amount != null ? new Prisma.Decimal(p.amount as number) : null,
    currencyCode: (p.currencyCode as string) || 'USD',
    outstandingAmount: new Prisma.Decimal(p.outstandingAmount as number),
    status: (p.status as string) || 'open',
    dueDate: new Date(p.dueDate as string),
    notes: p.notes as string | undefined,
    tags: ((p.tags as string[]) || []) as Prisma.InputJsonValue,
    version: change.version,
    deviceId: change.deviceId,
    deletedAt: p.deleted ? new Date() : null,
  };

  if (existing) {
    await prisma.debt.update({ where: { id: change.id }, data });
  } else {
    await prisma.debt.create({ data: { id: change.id, ...data } });
  }
  return 'ok';
}

async function applyPaymentChange(userId: string, change: SyncChange): Promise<'ok' | 'conflict'> {
  const existing = await prisma.payment.findFirst({ where: { id: change.id } });
  if (existing) return 'ok';

  const p = change.payload;
  await prisma.payment.create({
    data: {
      id: change.id,
      debtId: p.debtId as string,
      userId,
      amount: new Prisma.Decimal(p.amount as number),
      currencyCode: (p.currencyCode as string) || 'USD',
      paymentDate: p.paymentDate ? new Date(p.paymentDate as string) : new Date(),
      note: p.note as string | undefined,
      deviceId: change.deviceId,
    },
  });
  return 'ok';
}

export async function pullChanges(userId: string, since?: string) {
  const sinceDate = since ? new Date(since) : new Date(0);

  const [people, debts, payments] = await Promise.all([
    prisma.person.findMany({
      where: { userId, updatedAt: { gt: sinceDate } },
    }),
    prisma.debt.findMany({
      where: { userId, updatedAt: { gt: sinceDate } },
      include: { payments: { where: { deletedAt: null } } },
    }),
    prisma.payment.findMany({
      where: { userId, createdAt: { gt: sinceDate } },
    }),
  ]);

  await prisma.syncCursor.upsert({
    where: { userId },
    create: { userId, lastPulledAt: new Date() },
    update: { lastPulledAt: new Date() },
  });

  return { people, debts, payments, serverTime: new Date().toISOString() };
}

export async function getSyncStatus(userId: string) {
  const cursor = await prisma.syncCursor.findUnique({ where: { userId } });
  return {
    lastPulledAt: cursor?.lastPulledAt,
    lastPushedAt: cursor?.lastPushedAt,
    serverTime: new Date().toISOString(),
  };
}
