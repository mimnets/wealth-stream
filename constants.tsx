
import React from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  CreditCard, 
  Building2, 
  TrendingUp, 
  TrendingDown,
  Wallet,
  BrainCircuit,
  PieChart,
  Settings
} from 'lucide-react';

export const CATEGORY_COLORS: Record<string, string> = {
  Salary: '#10b981',
  Family: '#3b82f6',
  Education: '#8b5cf6',
  Medical: '#ef4444',
  Groceries: '#f59e0b',
  Utilities: '#6366f1',
  Transport: '#06b6d4',
  Entertainment: '#ec4899',
  'Loan Repayment': '#64748b',
  'Credit Card Bill': '#475569',
  'Processing Fees': '#f43f5e',
  Other: '#94a3b8'
};

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { id: 'transactions', label: 'History', icon: <Receipt size={20} /> },
  { id: 'accounts', label: 'Accounts', icon: <Building2 size={20} /> },
  { id: 'cards', label: 'Cards & Loans', icon: <CreditCard size={20} /> },
  { id: 'analytics', label: 'Insights', icon: <PieChart size={20} /> },
  { id: 'ai', label: 'AI Assistant', icon: <BrainCircuit size={20} /> },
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
