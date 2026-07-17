import { GL_Business_DB, Group, Ledger, Subsidiary, BusinessType } from './types';

const DB_KEY = 'GL_Business_DB';

// ۵ گروه استاندارد حسابداری با برچسب‌های ساده‌سازی شده برای کاربر نهایی
const defaultGroups: Group[] = [
  { id: 1, internalName: 'Assets', label: 'دارایی ها' },
  { id: 2, internalName: 'Liabilities', label: 'بدهی ها' },
  { id: 3, internalName: 'Equity', label: 'سرمایه' },
  { id: 4, internalName: 'Revenue', label: 'درآمدها' },
  { id: 5, internalName: 'Expenses', label: 'هزینه ها' },
];

export const getDB = (): GL_Business_DB | null => {
  try {
    const data = localStorage.getItem(DB_KEY);
    if (data) {
      const parsedDB = JSON.parse(data) as GL_Business_DB;
      if (parsedDB && parsedDB.businessType) {
        if (!parsedDB.tafsilis) parsedDB.tafsilis = [];
        return parsedDB;
      }
    }
  } catch (e) {
    console.error('Error reading DB:', e);
  }
  
  return null;
};

export const clearDB = () => {
  localStorage.removeItem(DB_KEY);
};

export const initDBWithBusiness = (businessType: BusinessType): GL_Business_DB => {
  const initialDB: GL_Business_DB = {
    businessType,
    groups: defaultGroups,
    ledgers: [],
    subsidiaries: [],
    transactions: [],
    closedYears: [1401, 1402],
    tafsilis: [],
    products: [],
    invoices: [],
    purchaseInvoices: []
  };

  const ledgers: Omit<Ledger, 'id'>[] = [];
  
  if (businessType === 'shop') {
     ledgers.push({ groupId: 1, name: 'موجودی کالای مغازه' });
     ledgers.push({ groupId: 1, name: 'صندوق و بانک' });
     ledgers.push({ groupId: 4, name: 'فروش کالا' });
  } else if (businessType === 'restaurant') {
     ledgers.push({ groupId: 1, name: 'موجودی مواد اولیه غذایی' });
     ledgers.push({ groupId: 1, name: 'صندوق و بانک' });
     ledgers.push({ groupId: 4, name: 'فروش غذا و نوشیدنی' });
  } else if (businessType === 'service') {
     ledgers.push({ groupId: 1, name: 'تجهیزات خدماتی' });
     ledgers.push({ groupId: 1, name: 'صندوق و بانک' });
     ledgers.push({ groupId: 4, name: 'درآمد خدمات' });
  } else if (businessType === 'production') {
     ledgers.push({ groupId: 1, name: 'موجودی مواد اولیه' });
     ledgers.push({ groupId: 1, name: 'ماشین‌آلات تولید' });
     ledgers.push({ groupId: 4, name: 'فروش محصولات' });
  }

  // حساب‌های مشترک برای همه
  ledgers.push({ groupId: 2, name: 'بدهی به تامین‌کنندگان' });
  ledgers.push({ groupId: 3, name: 'سرمایه اولیه' });
  ledgers.push({ groupId: 5, name: 'هزینه های جاری (آب، برق، اجاره)' });

  initialDB.ledgers = ledgers.map((l, index) => ({
     id: `L-INIT-${index}`,
     groupId: l.groupId,
     name: l.name
  }));

  saveDB(initialDB);
  return initialDB;
};

export const saveDB = (db: GL_Business_DB) => {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
};

export const addLedger = (db: GL_Business_DB, groupId: 1|2|3|4|5, name: string, code?: string): string => {
  const id = `L-${Date.now()}`;
  const newLedger: Ledger = { id, groupId: Number(groupId) as any, name, code };
  db.ledgers.push(newLedger);
  saveDB(db);
  return id;
};

export const addSubsidiary = (db: GL_Business_DB, ledgerId: string, name: string): string => {
  const id = `S-${Date.now()}`;
  const newSub: Subsidiary = { id, ledgerId, name, createdAt: Date.now() };
  db.subsidiaries.push(newSub);
  saveDB(db);
  return id;
};

export const addTransaction = (
  db: GL_Business_DB, 
  type: 'receive' | 'pay' | 'transfer', 
  amount: number, 
  debitAccountId: string, 
  creditAccountId: string, 
  description: string,
  date?: string | number
): string => {
  if (!db.transactions) db.transactions = []; // Ensure it exists for old DB versions
  const id = `T-${Date.now()}`;
  db.transactions.push({
    id,
    date: date || Date.now(),
    type,
    amount,
    debitAccountId,
    creditAccountId,
    description
  });
  saveDB(db);
  return id;
};

export const deleteTransaction = (db: GL_Business_DB, transactionId: string): void => {
  if (!db.transactions) return;
  db.transactions = db.transactions.filter(t => t.id !== transactionId);
  saveDB(db);
};

export const updateTransaction = (
  db: GL_Business_DB,
  id: string,
  type: 'receive' | 'pay' | 'transfer',
  amount: number,
  debitAccountId: string,
  creditAccountId: string,
  description: string,
  date?: string | number
): void => {
  if (!db.transactions) return;
  const tx = db.transactions.find(t => t.id === id);
  if (tx) {
    tx.type = type;
    tx.amount = amount;
    tx.debitAccountId = debitAccountId;
    tx.creditAccountId = creditAccountId;
    tx.description = description;
    if (date) tx.date = date;
    saveDB(db);
  }
};

export const updateSubsidiary = (db: GL_Business_DB, id: string, name: string): void => {
  const sub = db.subsidiaries.find(s => s.id === id);
  if (sub) {
    sub.name = name;
    saveDB(db);
  }
};

export const deleteSubsidiary = (db: GL_Business_DB, id: string): void => {
  db.subsidiaries = db.subsidiaries.filter(s => s.id !== id);
  saveDB(db);
};

export const updateProfile = (db: GL_Business_DB, profile: any): void => {
  db.profile = profile;
  saveDB(db);
};


export const addInventoryItem = (db: GL_Business_DB, name: string, unit: string, quantity: number, minQuantity?: number): string => {
  if (!db.inventory) db.inventory = [];
  const id = `INV-${Date.now()}`;
  db.inventory.push({ id, name, unit, quantity, minQuantity, createdAt: Date.now() });
  saveDB(db);
  return id;
};

export const updateInventoryQuantity = (db: GL_Business_DB, id: string, amount: number): void => {
  if (!db.inventory) return;
  const item = db.inventory.find(i => i.id === id);
  if (item) {
    item.quantity += amount;
    saveDB(db);
  }
};

export const addTafsili = (db: GL_Business_DB, subsidiaryId: string, name: string): string => {
  if (!db.tafsilis) db.tafsilis = [];
  const id = `TAF-${Date.now()}`;
  db.tafsilis.push({ id, subsidiaryId, name });
  saveDB(db);
  return id;
};
