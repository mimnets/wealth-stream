
export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
  TRANSFER = 'TRANSFER'
}

export enum Category {
  SALARY = 'Salary',
  FAMILY = 'Family',
  EDUCATION = 'Education',
  MEDICAL = 'Medical',
  GROCERIES = 'Groceries',
  UTILITIES = 'Utilities',
  TRANSPORT = 'Transport',
  ENTERTAINMENT = 'Entertainment',
  LOAN_REPAYMENT = 'Loan Repayment',
  CC_BILL = 'Credit Card Bill',
  FEES = 'Processing Fees',
  OTHER = 'Other'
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
  limit?: number; // For CC
  interestRate?: number; // For Loans/CC
  lastStatementDate?: string;
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  type: TransactionType;
  category: Category;
  description: string;
  accountId: string; // The account the money is coming from/going to
  destinationAccountId?: string; // For transfers
  fee?: number; // Processing fees or interest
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
  settings: UserSettings;
}
