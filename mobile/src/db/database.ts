import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('smartremind.db');
    await initSchema(db);
  }
  return db;
}

async function initSchema(database: SQLite.SQLiteDatabase) {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS people (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT,
      normalized_name TEXT,
      debt_score INTEGER DEFAULT 50,
      score_tier TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      sync_status TEXT DEFAULT 'pending',
      version INTEGER DEFAULT 1,
      deleted_at TEXT
    );

    CREATE TABLE IF NOT EXISTS debts (
      id TEXT PRIMARY KEY,
      person_id TEXT NOT NULL,
      direction TEXT NOT NULL,
      debt_type TEXT NOT NULL,
      category TEXT DEFAULT 'personal',
      amount REAL,
      currency_code TEXT DEFAULT 'USD',
      quantity REAL,
      unit_price REAL,
      product_name TEXT,
      service_description TEXT,
      outstanding_amount REAL NOT NULL,
      status TEXT DEFAULT 'open',
      due_date TEXT NOT NULL,
      notes TEXT,
      location TEXT,
      tags TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      sync_status TEXT DEFAULT 'pending',
      version INTEGER DEFAULT 1,
      deleted_at TEXT,
      FOREIGN KEY (person_id) REFERENCES people(id)
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      debt_id TEXT NOT NULL,
      amount REAL NOT NULL,
      currency_code TEXT DEFAULT 'USD',
      payment_date TEXT NOT NULL,
      note TEXT,
      created_at TEXT NOT NULL,
      sync_status TEXT DEFAULT 'pending',
      deleted_at TEXT,
      FOREIGN KEY (debt_id) REFERENCES debts(id)
    );

    CREATE TABLE IF NOT EXISTS activities (
      id TEXT PRIMARY KEY,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      activity_type TEXT NOT NULL,
      payload TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id TEXT PRIMARY KEY,
      debt_id TEXT NOT NULL,
      remind_at TEXT NOT NULL,
      type TEXT NOT NULL,
      fired INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (debt_id) REFERENCES debts(id)
    );

    CREATE TABLE IF NOT EXISTS attachments (
      id TEXT PRIMARY KEY,
      debt_id TEXT NOT NULL,
      file_type TEXT NOT NULL,
      local_uri TEXT NOT NULL,
      file_size INTEGER,
      sync_status TEXT DEFAULT 'pending',
      created_at TEXT NOT NULL,
      FOREIGN KEY (debt_id) REFERENCES debts(id)
    );

    CREATE TABLE IF NOT EXISTS sync_queue (
      id TEXT PRIMARY KEY,
      entity TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_debts_person ON debts(person_id);
    CREATE INDEX IF NOT EXISTS idx_debts_due_date ON debts(due_date);
    CREATE INDEX IF NOT EXISTS idx_debts_status ON debts(status);
    CREATE INDEX IF NOT EXISTS idx_payments_debt ON payments(debt_id);
    CREATE INDEX IF NOT EXISTS idx_people_name ON people(normalized_name);
  `);
}

export async function resetDatabase() {
  const database = await getDatabase();
  await database.execAsync(`
    DELETE FROM sync_queue;
    DELETE FROM attachments;
    DELETE FROM reminders;
    DELETE FROM activities;
    DELETE FROM payments;
    DELETE FROM debts;
    DELETE FROM people;
  `);
}
