import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  displayName: z.string().min(1).max(100).optional(),
  locale: z.enum(['en', 'rw', 'fr']).optional(),
  currencyCode: z.string().length(3).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8).max(128),
});

export const personSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2).max(100),
  phone: z.string().max(20).optional().nullable(),
});

export const debtSchema = z.object({
  id: z.string().uuid().optional(),
  personId: z.string().uuid(),
  direction: z.enum(['receivable', 'payable']),
  debtType: z.enum(['cash', 'product', 'service']),
  category: z.enum(['personal', 'family', 'business']).default('personal'),
  amount: z.number().positive().optional(),
  currencyCode: z.string().length(3).default('USD'),
  quantity: z.number().positive().optional(),
  unitPrice: z.number().positive().optional(),
  productName: z.string().max(200).optional(),
  serviceDescription: z.string().optional(),
  outstandingAmount: z.number().nonnegative(),
  status: z.enum(['open', 'partial', 'settled', 'overdue']).default('open'),
  dueDate: z.string(),
  notes: z.string().optional().nullable(),
  location: z.record(z.unknown()).optional().nullable(),
  tags: z.array(z.string()).default([]),
  deviceId: z.string().optional(),
  version: z.number().int().optional(),
});

export const paymentSchema = z.object({
  amount: z.number().positive(),
  currencyCode: z.string().length(3).default('USD'),
  paymentDate: z.string().optional(),
  note: z.string().optional().nullable(),
  deviceId: z.string().optional(),
});

export const syncPushSchema = z.object({
  changes: z.array(
    z.object({
      entity: z.enum(['person', 'debt', 'payment']),
      id: z.string().uuid(),
      version: z.number().int(),
      updatedAt: z.string(),
      deviceId: z.string().optional(),
      payload: z.record(z.unknown()),
    })
  ),
});

export const deviceTokenSchema = z.object({
  token: z.string().min(1),
  platform: z.enum(['ios', 'android']),
});
