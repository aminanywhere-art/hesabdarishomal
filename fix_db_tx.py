import re

with open('src/db.ts', 'r') as f:
    content = f.read()

# Add closedYears to initDBWithBusiness
content = content.replace("transactions: [],\n    tafsilis: []", "transactions: [],\n    tafsilis: [],\n    closedYears: [1401, 1402]")
content = content.replace("transactions: []", "transactions: [],\n    closedYears: [1401, 1402]")

# Update addTransaction
old_addTx = """export const addTransaction = (
  db: GL_Business_DB, 
  type: 'receive' | 'pay' | 'transfer', 
  amount: number, 
  debitAccountId: string, 
  creditAccountId: string, 
  description: string
): string => {
  if (!db.transactions) db.transactions = []; // Ensure it exists for old DB versions
  const id = `T-${Date.now()}`;
  db.transactions.push({
    id,
    date: Date.now(),
    type,
    amount,
    debitAccountId,
    creditAccountId,
    description
  });
  saveDB(db);
  return id;
};"""

new_addTx = """export const addTransaction = (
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
};"""

content = content.replace(old_addTx, new_addTx)

old_updTx = """export const updateTransaction = (
  db: GL_Business_DB,
  id: string,
  type: 'receive' | 'pay' | 'transfer',
  amount: number,
  debitAccountId: string,
  creditAccountId: string,
  description: string
): void => {
  if (!db.transactions) return;
  const tx = db.transactions.find(t => t.id === id);
  if (tx) {
    tx.type = type;
    tx.amount = amount;
    tx.debitAccountId = debitAccountId;
    tx.creditAccountId = creditAccountId;
    tx.description = description;
    saveDB(db);
  }
};"""

new_updTx = """export const updateTransaction = (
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
};"""

content = content.replace(old_updTx, new_updTx)

with open('src/db.ts', 'w') as f:
    f.write(content)
