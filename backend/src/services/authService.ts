import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../utils/prisma';
import { signAccessToken, signRefreshToken } from '../utils/jwt';
import { calculateDebtScore, getScoreTier, PersonMetrics } from './aiService';

const BCRYPT_ROUNDS = 12;

export async function registerUser(data: {
  email: string;
  password: string;
  displayName?: string;
  locale?: string;
  currencyCode?: string;
}) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new Error('EMAIL_EXISTS');

  const passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);
  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      displayName: data.displayName,
      locale: data.locale || 'en',
      currencyCode: data.currencyCode || 'USD',
    },
  });

  const tokens = {
    accessToken: signAccessToken({ userId: user.id, email: user.email }),
    refreshToken: signRefreshToken({ userId: user.id, email: user.email }),
  };

  return { user: sanitizeUser(user), ...tokens };
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.deletedAt) throw new Error('INVALID_CREDENTIALS');

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new Error('INVALID_CREDENTIALS');

  return {
    user: sanitizeUser(user),
    accessToken: signAccessToken({ userId: user.id, email: user.email }),
    refreshToken: signRefreshToken({ userId: user.id, email: user.email }),
  };
}

export async function requestPasswordReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { sent: true };

  const token = uuidv4();
  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      token,
      expiresAt: new Date(Date.now() + 3600000),
    },
  });

  return { sent: true, token };
}

export async function resetPassword(token: string, newPassword: string) {
  const resetToken = await prisma.passwordResetToken.findUnique({ where: { token } });
  if (!resetToken || resetToken.used || resetToken.expiresAt < new Date()) {
    throw new Error('INVALID_TOKEN');
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetToken.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { used: true },
    }),
  ]);

  return { success: true };
}

export async function deleteAccount(userId: string) {
  await prisma.user.update({
    where: { id: userId },
    data: { deletedAt: new Date() },
  });
  return { success: true };
}

export async function computePersonMetrics(userId: string, personId: string): Promise<PersonMetrics> {
  const debts = await prisma.debt.findMany({
    where: { userId, personId, deletedAt: null },
    include: { payments: { where: { deletedAt: null } } },
  });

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
    const outstanding = Number(debt.outstandingAmount);
    totalOutstanding += outstanding;

    if (debt.status === 'settled') {
      settled++;
      const lastPayment = debt.payments.sort(
        (a, b) => b.paymentDate.getTime() - a.paymentDate.getTime()
      )[0];
      if (lastPayment && lastPayment.paymentDate <= debt.dueDate) onTime++;
    } else {
      openCount++;
      totalOpenDays += Math.max(0, (now.getTime() - debt.createdAt.getTime()) / 86400000);
      if (now > debt.dueDate) {
        lateCount++;
        totalLate += Math.ceil((now.getTime() - debt.dueDate.getTime()) / 86400000);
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

export async function updatePersonScore(userId: string, personId: string) {
  const metrics = await computePersonMetrics(userId, personId);
  const score = calculateDebtScore(metrics);
  const tier = getScoreTier(score);

  await prisma.person.update({
    where: { id: personId },
    data: { debtScore: score, scoreTier: tier },
  });

  return { score, tier, metrics };
}

function sanitizeUser(user: {
  id: string;
  email: string;
  displayName: string | null;
  locale: string;
  currencyCode: string;
  createdAt: Date;
}) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    locale: user.locale,
    currencyCode: user.currencyCode,
    createdAt: user.createdAt,
  };
}
