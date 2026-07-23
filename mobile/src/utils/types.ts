export type DebtDirection = 'receivable' | 'payable';
export type DebtType = 'cash' | 'product' | 'service';
export type DebtStatus = 'open' | 'partial' | 'settled' | 'overdue';
export type DebtCategory = 'personal' | 'family' | 'business';
export type ScoreTier = 'excellent' | 'good' | 'average' | 'risky';
export type SyncStatus = 'synced' | 'pending' | 'conflict';

export interface Person {
  id: string;
  name: string;
  phone?: string;
  normalizedName?: string;
  debtScore: number;
  scoreTier?: ScoreTier;
  createdAt: string;
  updatedAt: string;
  syncStatus: SyncStatus;
  version: number;
  deletedAt?: string;
}

export interface Debt {
  id: string;
  personId: string;
  personName?: string;
  personPhone?: string;
  direction: DebtDirection;
  debtType: DebtType;
  category: DebtCategory;
  amount?: number;
  currencyCode: string;
  quantity?: number;
  unitPrice?: number;
  productName?: string;
  serviceDescription?: string;
  outstandingAmount: number;
  status: DebtStatus;
  dueDate: string;
  notes?: string;
  location?: Record<string, unknown>;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  syncStatus: SyncStatus;
  version: number;
  deletedAt?: string;
}

export interface Payment {
  id: string;
  debtId: string;
  amount: number;
  currencyCode: string;
  paymentDate: string;
  note?: string;
  createdAt: string;
  syncStatus: SyncStatus;
  deletedAt?: string;
}

export interface Activity {
  id: string;
  entityType: 'debt' | 'person';
  entityId: string;
  activityType: string;
  payload?: string;
  createdAt: string;
}

export interface Reminder {
  id: string;
  debtId: string;
  remindAt: string;
  type: string;
  fired: boolean;
  createdAt: string;
}

export interface Attachment {
  id: string;
  debtId: string;
  fileType: string;
  localUri: string;
  fileSize?: number;
  syncStatus: SyncStatus;
  createdAt: string;
}

export interface DashboardData {
  totalReceivable: number;
  totalPayable: number;
  netPosition: number;
  overdueCount: number;
  overdue: Debt[];
  dueToday: Debt[];
  recentDebts: Debt[];
}

export interface ReportData {
  period: string;
  totalCollected: number;
  totalBorrowed: number;
  netPosition: number;
  bestPayer: { name: string; collected: number } | null;
  worstPayer: { name: string; collected: number } | null;
  topDebtors: Array<{ name: string; amount: number; dueDate: string }>;
  averageRepaymentTime: number;
  paymentCount: number;
}

export interface User {
  id: string;
  email: string;
  displayName?: string;
  locale: string;
  currencyCode: string;
}
