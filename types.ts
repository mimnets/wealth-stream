
export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
  TRANSFER = 'TRANSFER'
}

export interface Category {
  id: string;
  name: string;
  color: string;
  isSystem?: boolean;
}

export interface Member {
  id: string;
  name: string;
  icon?: string;
}

export enum AccountType {
  CASH = 'CASH',
  BANK = 'BANK',
  CREDIT_CARD = 'CREDIT_CARD',
  LOAN = 'LOAN'
}

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
  limit?: number; 
  interestRate?: number; 
  lastStatementDate?: string;
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  type: TransactionType;
  categoryId: string; 
  memberId?: string; // New: References Member.id
  description: string;
  accountId: string; 
  destinationAccountId?: string; 
  fee?: number; 
}

export interface UserSettings {
  currencySymbol: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  photoUrl?: string;
}

export interface FinanceState {
  accounts: Account[];
  transactions: Transaction[];
  categories: Category[];
  members: Member[]; // New: Family members
  settings: UserSettings;
}
