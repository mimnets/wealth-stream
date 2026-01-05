
import React from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  CreditCard, 
  Building2, 
  PieChart,
  Settings,
  Users
} from 'lucide-react';
import { Category, Member } from './types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat_salary', name: 'Salary', color: '#10b981', isSystem: true },
  { id: 'cat_family', name: 'Family', color: '#3b82f6', isSystem: true },
  { id: 'cat_edu', name: 'Education', color: '#8b5cf6', isSystem: true },
  { id: 'cat_med', name: 'Medical', color: '#ef4444', isSystem: true },
  { id: 'cat_groc', name: 'Groceries', color: '#f59e0b', isSystem: true },
  { id: 'cat_util', name: 'Utilities', color: '#6366f1', isSystem: true },
  { id: 'cat_transp', name: 'Transport', color: '#06b6d4', isSystem: true },
  { id: 'cat_ent', name: 'Entertainment', color: '#ec4899', isSystem: true },
  { id: 'cat_loan', name: 'Loan Repayment', color: '#64748b', isSystem: true },
  { id: 'cat_cc', name: 'Credit Card Bill', color: '#475569', isSystem: true },
  { id: 'cat_fees', name: 'Processing Fees', color: '#f43f5e', isSystem: true },
  { id: 'cat_other', name: 'Other', color: '#94a3b8', isSystem: true }
];

export const INITIAL_MEMBERS: Member[] = [
  { id: 'mem_self', name: 'Myself' },
  { id: 'mem_spouse', name: 'Spouse' },
  { id: 'mem_kids', name: 'Kids' },
  { id: 'mem_parents', name: 'Parents' }
];

export const CATEGORY_COLORS: Record<string, string> = INITIAL_CATEGORIES.reduce((acc, cat) => ({
  ...acc,
  [cat.id]: cat.color
}), {});

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { id: 'transactions', label: 'History', icon: <Receipt size={20} /> },
  { id: 'accounts', label: 'Accounts', icon: <Building2 size={20} /> },
  { id: 'cards', label: 'Cards & Loans', icon: <CreditCard size={20} /> },
  { id: 'analytics', label: 'Insights', icon: <PieChart size={20} /> },
  { id: 'settings', label: 'Settings', icon: <Settings size={20} /> },
];

export const CURRENCY_OPTIONS = [
  { label: 'US Dollar ($)', symbol: '$' },
  { label: 'Euro (€)', symbol: '€' },
  { label: 'British Pound (£)', symbol: '£' },
  { label: 'Indian Rupee (₹)', symbol: '₹' },
  { label: 'Yen (¥)', symbol: '¥' },
  { label: 'Taka (৳)', symbol: '৳' },
];
