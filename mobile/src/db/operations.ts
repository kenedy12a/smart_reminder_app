import { getDatabase } from './database';
import { generateId, normalizeName, isOverdue } from '../utils/helpers';
import type { Person, Debt, Payment, Activity, DashboardData, SyncStatus } from '../utils/types';

function now(): string {
  return new Date().toISOString();
}

function mapPerson(row: Record<string, unknown>): Person {
  return {
    id: row.id as string,
    name: row.name as string,
    phone: row.phone as string | undefined,
    normalizedName: row.normalized_name as string | undefined,
    debtScore: row.debt_score as number,
    scoreTier: row.score_tier as Person['scoreTier'],
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    syncStatus: row.sync_status as SyncStatus,
    version: row.version as number,
    deletedAt: row.deleted_at as string | undefined,
  };
}

function mapDebt(row: Record<string, unknown>): Debt {
  return {
    id: row.id as string,
    personId: row.person_id as string,
    personName: row.person_name as string | undefined,
    personPhone: row.person_phone as string | undefined,
    direction: row.direction as Debt['direction'],
    debtType: row.debt_type as Debt['debtType'],
    category: row.category as Debt['category'],
    amount: row.amount as number | undefined,
    currencyCode: row.currency_code as string,
    quantity: row.quantity as number | undefined,
    unitPrice: row.unit_price as number | undefined,
    productName: row.product_name as string | undefined,
    serviceDescription: row.service_description as string | undefined,
    outstandingAmount: row.outstanding_amount as number,
    status: row.status as Debt['status'],
    dueDate: row.due_date as string,
    notes: row.notes as string | undefined,
    location: row.location ? JSON.parse(row.location as string) : undefined,
    tags: row.tags ? JSON.parse(row.tags as string) : [],
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    syncStatus: row.sync_status as SyncStatus,
    version: row.version as number,
    deletedAt: row.deleted_at as string | undefined,
  };
}

function mapPayment(row: Record<string, unknown>): Payment {
  return {
    id: row.id as string,
    debtId: row.debt_id as string,
    amount: row.amount as number,
    currencyCode: row.currency_code as string,
    paymentDate: row.payment_date as string,
    note: row.note as string | undefined,
    createdAt: row.created_at as string,
    syncStatus: row.sync_status as SyncStatus,
    deletedAt: row.deleted_at as string | undefined,
  };
}

async function queueSync(entity: string, entityId: string, payload: object) {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT INTO sync_queue (id, entity, entity_id, payload, created_at) VALUES (?, ?, ?, ?, ?)',
    [generateId(), entity, entityId, JSON.stringify(payload), now()]
  );
}

async function logActivity(entityType: string, entityId: string, activityType: string, payload?: Record<string, unknown>) {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT INTO activities (id, entity_type, entity_id, activity_type, payload, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [generateId(), entityType, entityId, activityType, payload ? JSON.stringify(payload) : null, now()]
  );
}

export async function getPeople(): Promise<Person[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync('SELECT * FROM people WHERE deleted_at IS NULL ORDER BY name ASC');
  return rows.map((r) => mapPerson(r as Record<string, unknown>));
}

export async function getPerson(id: string): Promise<Person | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync('SELECT * FROM people WHERE id = ? AND deleted_at IS NULL', [id]);
  return row ? mapPerson(row as Record<string, unknown>) : null;
}

export async function createPerson(data: { name: string; phone?: string }): Promise<Person> {
  const db = await getDatabase();
  const id = generateId();
  const ts = now();
  const person: Person = {
    id,
    name: data.name,
    phone: data.phone,
    normalizedName: normalizeName(data.name),
    debtScore: 50,
    createdAt: ts,
    updatedAt: ts,
    syncStatus: 'pending',
    version: 1,
  };

  await db.runAsync(
    `INSERT INTO people (id, name, phone, normalized_name, debt_score, created_at, updated_at, sync_status, version)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, person.name, person.phone ?? null, person.normalizedName ?? null, 50, ts, ts, 'pending', 1]
  );

  await queueSync('person', id, person);
  await logActivity('person', id, 'created');
  return person;
}

export async function updatePerson(id: string, data: Partial<{ name: string; phone: string }>): Promise<void> {
  const db = await getDatabase();
  const ts = now();
  const person = await getPerson(id);
  if (!person) return;

  await db.runAsync(
    `UPDATE people SET name = ?, phone = ?, normalized_name = ?, updated_at = ?, sync_status = 'pending', version = version + 1
     WHERE id = ?`,
    [
      data.name || person.name,
      data.phone ?? person.phone ?? null,
      normalizeName(data.name || person.name),
      ts,
      id,
    ]
  );

  await queueSync('person', id, { ...person, ...data, updatedAt: ts });
  await logActivity('person', id, 'updated');
}

export async function deletePerson(id: string): Promise<void> {
  const db = await getDatabase();
  const ts = now();
  await db.runAsync(
    'UPDATE people SET deleted_at = ?, sync_status = \'pending\', updated_at = ? WHERE id = ?',
    [ts, ts, id]
  );
  await queueSync('person', id, { deleted: true });
}

export async function getDebts(filters?: {
  status?: string;
  direction?: string;
  personId?: string;
}): Promise<Debt[]> {
  const db = await getDatabase();
  let sql = `
    SELECT d.*, p.name as person_name, p.phone as person_phone
    FROM debts d
    JOIN people p ON d.person_id = p.id
    WHERE d.deleted_at IS NULL AND p.deleted_at IS NULL
  `;
  const params: (string | number | null)[] = [];

  if (filters?.status) {
    sql += ' AND d.status = ?';
    params.push(filters.status);
  }
  if (filters?.direction) {
    sql += ' AND d.direction = ?';
    params.push(filters.direction);
  }
  if (filters?.personId) {
    sql += ' AND d.person_id = ?';
    params.push(filters.personId);
  }

  sql += ' ORDER BY d.due_date ASC';
  const rows = await db.getAllAsync(sql, params as (string | number | null)[]);
  return rows.map((r) => mapDebt(r as Record<string, unknown>));
}

export async function getDebt(id: string): Promise<Debt | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync(
    `SELECT d.*, p.name as person_name, p.phone as person_phone
     FROM debts d JOIN people p ON d.person_id = p.id
     WHERE d.id = ? AND d.deleted_at IS NULL`,
    [id]
  );
  return row ? mapDebt(row as Record<string, unknown>) : null;
}

export async function createDebt(data: Omit<Debt, 'id' | 'createdAt' | 'updatedAt' | 'syncStatus' | 'version'>): Promise<Debt> {
  const db = await getDatabase();
  const id = generateId();
  const ts = now();
  let status = data.status;
  if (isOverdue(data.dueDate) && data.outstandingAmount > 0) status = 'overdue';

  const debt: Debt = {
    ...data,
    id,
    status,
    createdAt: ts,
    updatedAt: ts,
    syncStatus: 'pending',
    version: 1,
  };

  await db.runAsync(
    `INSERT INTO debts (id, person_id, direction, debt_type, category, amount, currency_code,
      quantity, unit_price, product_name, service_description, outstanding_amount, status,
      due_date, notes, location, tags, created_at, updated_at, sync_status, version)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id, debt.personId, debt.direction, debt.debtType, debt.category,
      debt.amount ?? null, debt.currencyCode, debt.quantity ?? null, debt.unitPrice ?? null,
      debt.productName ?? null, debt.serviceDescription ?? null, debt.outstandingAmount, debt.status,
      debt.dueDate, debt.notes ?? null, debt.location ? JSON.stringify(debt.location) : null,
      JSON.stringify(debt.tags), ts, ts, 'pending', 1,
    ]
  );

  await queueSync('debt', id, debt);
  await logActivity('debt', id, 'created', { debtType: debt.debtType });
  return debt;
}

export async function updateDebt(id: string, data: Partial<Debt>): Promise<void> {
  const db = await getDatabase();
  const existing = await getDebt(id);
  if (!existing) return;
  const ts = now();
  const merged = { ...existing, ...data, updatedAt: ts };

  if (merged.outstandingAmount > 0 && isOverdue(merged.dueDate) && merged.status !== 'settled') {
    merged.status = 'overdue';
  }

  await db.runAsync(
    `UPDATE debts SET direction = ?, debt_type = ?, category = ?, amount = ?, currency_code = ?,
      quantity = ?, unit_price = ?, product_name = ?, service_description = ?,
      outstanding_amount = ?, status = ?, due_date = ?, notes = ?, tags = ?,
      updated_at = ?, sync_status = 'pending', version = version + 1 WHERE id = ?`,
    [
      merged.direction, merged.debtType, merged.category, merged.amount ?? null, merged.currencyCode,
      merged.quantity ?? null, merged.unitPrice ?? null, merged.productName ?? null,
      merged.serviceDescription ?? null, merged.outstandingAmount, merged.status, merged.dueDate,
      merged.notes ?? null, JSON.stringify(merged.tags), ts, id,
    ]
  );

  await queueSync('debt', id, merged);
  await logActivity('debt', id, 'updated');
}

export async function deleteDebt(id: string): Promise<void> {
  const db = await getDatabase();
  const ts = now();
  await db.runAsync(
    'UPDATE debts SET deleted_at = ?, sync_status = \'pending\', updated_at = ? WHERE id = ?',
    [ts, ts, id]
  );
  await queueSync('debt', id, { deleted: true });
  await logActivity('debt', id, 'deleted');
}

export async function recordPayment(
  debtId: string,
  data: { amount: number; currencyCode?: string; paymentDate?: string; note?: string }
): Promise<{ payment: Payment; newOutstanding: number; status: string }> {
  const db = await getDatabase();
  const debt = await getDebt(debtId);
  if (!debt) throw new Error('NOT_FOUND');

  const id = generateId();
  const ts = now();
  const payment: Payment = {
    id,
    debtId,
    amount: data.amount,
    currencyCode: data.currencyCode || debt.currencyCode,
    paymentDate: data.paymentDate || ts,
    note: data.note,
    createdAt: ts,
    syncStatus: 'pending',
  };

  await db.runAsync(
    'INSERT INTO payments (id, debt_id, amount, currency_code, payment_date, note, created_at, sync_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, debtId, payment.amount, payment.currencyCode, payment.paymentDate, payment.note || null, ts, 'pending']
  );

  const newOutstanding = Math.max(0, debt.outstandingAmount - data.amount);
  const status = newOutstanding === 0 ? 'settled' : 'partial';

  await db.runAsync(
    'UPDATE debts SET outstanding_amount = ?, status = ?, updated_at = ?, sync_status = \'pending\', version = version + 1 WHERE id = ?',
    [newOutstanding, status, ts, debtId]
  );

  await queueSync('payment', id, payment);
  await logActivity('debt', debtId, 'payment_recorded', { amount: data.amount, newOutstanding });

  return { payment, newOutstanding, status };
}

export async function getPayments(debtId: string): Promise<Payment[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync(
    'SELECT * FROM payments WHERE debt_id = ? AND deleted_at IS NULL ORDER BY payment_date DESC',
    [debtId]
  );
  return rows.map((r) => mapPayment(r as Record<string, unknown>));
}

export async function searchDebts(query: string, filters?: {
  debtType?: string;
  category?: string;
  direction?: string;
  status?: string;
}): Promise<Debt[]> {
  const db = await getDatabase();
  const q = `%${query.toLowerCase()}%`;
  let sql = `
    SELECT d.*, p.name as person_name, p.phone as person_phone
    FROM debts d JOIN people p ON d.person_id = p.id
    WHERE d.deleted_at IS NULL AND p.deleted_at IS NULL
    AND (LOWER(p.name) LIKE ? OR p.phone LIKE ? OR LOWER(d.notes) LIKE ?
      OR LOWER(d.product_name) LIKE ? OR LOWER(d.service_description) LIKE ? OR d.tags LIKE ?)
  `;
  const params: string[] = [q, q, q, q, q, q];

  if (filters?.debtType) { sql += ' AND d.debt_type = ?'; params.push(filters.debtType); }
  if (filters?.category) { sql += ' AND d.category = ?'; params.push(filters.category); }
  if (filters?.direction) { sql += ' AND d.direction = ?'; params.push(filters.direction); }
  if (filters?.status) { sql += ' AND d.status = ?'; params.push(filters.status); }

  sql += ' ORDER BY d.due_date ASC LIMIT 50';
  const rows = await db.getAllAsync(sql, params as (string | number | null)[]);
  return rows.map((r) => mapDebt(r as Record<string, unknown>));
}

export async function getDashboard(): Promise<DashboardData> {
  const debts = await getDebts();
  const active = debts.filter((d) => d.status !== 'settled');

  let totalReceivable = 0;
  let totalPayable = 0;
  const overdue: Debt[] = [];
  const dueToday: Debt[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const d of active) {
    if (d.direction === 'receivable') totalReceivable += d.outstandingAmount;
    else totalPayable += d.outstandingAmount;

    const due = new Date(d.dueDate);
    if (due < today) overdue.push(d);
    else if (due.getTime() === today.getTime()) dueToday.push(d);
  }

  const recentDebts = debts
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return {
    totalReceivable,
    totalPayable,
    netPosition: totalReceivable - totalPayable,
    overdueCount: overdue.length,
    overdue,
    dueToday,
    recentDebts,
  };
}

export async function getActivities(entityType?: string, entityId?: string): Promise<Activity[]> {
  const db = await getDatabase();
  let sql = 'SELECT * FROM activities';
  const params: (string | number | null)[] = [];

  if (entityType && entityId) {
    sql += ' WHERE entity_type = ? AND entity_id = ?';
    params.push(entityType, entityId);
  } else if (entityType) {
    sql += ' WHERE entity_type = ?';
    params.push(entityType);
  }

  sql += ' ORDER BY created_at DESC LIMIT 100';
  const rows = await db.getAllAsync(sql, params as (string | number | null)[]);
  return rows.map((r) => ({
    id: (r as Record<string, unknown>).id as string,
    entityType: (r as Record<string, unknown>).entity_type as Activity['entityType'],
    entityId: (r as Record<string, unknown>).entity_id as string,
    activityType: (r as Record<string, unknown>).activity_type as string,
    payload: (r as Record<string, unknown>).payload as string | undefined,
    createdAt: (r as Record<string, unknown>).created_at as string,
  }));
}

export async function getSetting(key: string): Promise<string | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync('SELECT value FROM settings WHERE key = ?', [key]);
  return row ? (row as Record<string, unknown>).value as string : null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
    [key, value]
  );
}

export async function getPendingSyncCount(): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync('SELECT COUNT(*) as count FROM sync_queue');
  return (row as Record<string, unknown>)?.count as number || 0;
}

export async function getSyncQueue(): Promise<Array<{ id: string; entity: string; entityId: string; payload: string }>> {
  const db = await getDatabase();
  const rows = await db.getAllAsync('SELECT * FROM sync_queue ORDER BY created_at ASC');
  return rows.map((r) => ({
    id: (r as Record<string, unknown>).id as string,
    entity: (r as Record<string, unknown>).entity as string,
    entityId: (r as Record<string, unknown>).entity_id as string,
    payload: (r as Record<string, unknown>).payload as string,
  }));
}

export async function clearSyncQueueItem(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM sync_queue WHERE id = ?', [id]);
}

export async function updatePersonScore(personId: string, score: number, tier: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE people SET debt_score = ?, score_tier = ?, updated_at = ? WHERE id = ?',
    [score, tier, now(), personId]
  );
}
