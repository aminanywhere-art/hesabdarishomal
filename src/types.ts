export type GroupId = 1 | 2 | 3 | 4 | 5;

export type BusinessType = 'shop' | 'restaurant' | 'service' | 'production';

export interface Group {
  id: GroupId;
  internalName: string;
  label: string;
}

export interface Ledger {
  id: string;
  groupId: GroupId;
  name: string;
  code?: string;
}

export interface Subsidiary {
  id: string;
  ledgerId: string;
  name: string;
  createdAt: number;
}

export type TransactionType = 'receive' | 'pay' | 'transfer' | 'journal';

export interface JournalRow {
  accountId: string;
  debit: number;
  credit: number;
}

export interface Transaction {
  id: string;
  date: number | string;
  type: TransactionType;
  amount: number;
  debitAccountId: string;
  creditAccountId: string;
  description: string;
  rows?: JournalRow[];
}

export interface UserProfile {
  fullName: string;
  storeName: string;
  city: string;
  avatarBase64: string;
  enableInventory?: boolean;
  currency?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  minQuantity?: number;
  createdAt: number;
}


export interface AppSettings {
  textSize: 'small' | 'standard' | 'large';
  appLock: boolean;
  pinCode: string;
}


export interface Tafsili {
  id: string;
  subsidiaryId: string;
  name: string;
}


export interface Product {
  id: string;
  code: string;
  name: string;
  price: number;
  stock?: number;
  unit?: string;
}

export interface InvoiceItem {
  productId: string;
  qty: number;
  price: number;
  stock?: number;
  unit?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  date: string;
  items: InvoiceItem[];
  totalAmount: number;
}

export interface Check {
  id: string;
  type: 'received' | 'paid';
  amount: number;
  date: string;
  bank: string;
  checkNumber: string;
  status: 'in-hand' | 'cashed' | 'returned';
  alertDays: number;
}

export interface CustomAccount {
  id: string;
  name: string;
  category: string;
  level?: string;
  rootCategory?: string;
  parentId?: string | null;
}

export interface GL_Business_DB {

  businessType: BusinessType;
  groups: Group[];
  ledgers: Ledger[];
  subsidiaries: Subsidiary[];
  transactions: Transaction[];
  profile?: UserProfile;
  inventory?: InventoryItem[];
  settings?: AppSettings;
  tafsilis?: Tafsili[];
  closedYears?: number[];
  products?: Product[];
  invoices?: Invoice[];
  purchaseInvoices?: Invoice[];
  customAccounts?: CustomAccount[];
  checks?: Check[];
}
