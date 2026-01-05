
import React, { useState } from 'react';
import { Account, AccountType } from '../types';
import { X, Trash2 } from 'lucide-react';

interface Props {
  currencySymbol: string;
  initialData?: Account;
  onSubmit: (acc: Omit<Account, 'id'>) => void;
  onDelete?: () => void;
  onClose: () => void;
}

const AccountForm: React.FC<Props> = ({ currencySymbol, initialData, onSubmit, onDelete, onClose }) => {
  const [name, setName] = useState(initialData?.name || '');
  const [type, setType] = useState<AccountType>(initialData?.type || AccountType.BANK);
  const [balance, setBalance] = useState(initialData?.balance.toString() || '0');
  const [limit, setLimit] = useState(initialData?.limit?.toString() || '');
  const [interestRate, setInterestRate] = useState(initialData?.interestRate?.toString() || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !balance) return;
    onSubmit({
      name,
      type,
      balance: parseFloat(balance),
      currency: initialData?.currency || 'USD',
      limit: limit ? parseFloat(limit) : undefined,
      interestRate: interestRate ? parseFloat(interestRate) : undefined
    });
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-bold text-gray-800">{initialData ? 'Edit' : 'Add New'} Account</h2>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <X size={20} className="text-gray-400" />
        </button>
      </div>

      <div className="flex p-1 bg-gray-100 rounded-xl mb-6 overflow-x-auto">
        {Object.values(AccountType).map(t => (
          <button key={t} type="button" onClick={() => setType(t)} className={`flex-1 min-w-[100px] py-2 text-[10px] font-bold uppercase rounded-lg transition-all ${type === t ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {t.replace('_', ' ')}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Account Name</label>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. HDFC Salary, AMEX Platinum" className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Current Balance</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">{currencySymbol}</span>
            <input type="number" required step="0.01" value={balance} onChange={(e) => setBalance(e.target.value)} className="w-full pl-8 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-semibold" />
          </div>
        </div>

        {(type === AccountType.CREDIT_CARD || type === AccountType.LOAN) && (
          <div className="grid grid-cols-2 gap-4">
            {type === AccountType.CREDIT_CARD && (
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Credit Limit</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">{currencySymbol}</span>
                  <input type="number" value={limit} onChange={(e) => setLimit(e.target.value)} className="w-full pl-6 pr-4 py-3 bg-amber-50 border border-amber-100 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none" />
                </div>
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Interest Rate (%)</label>
              <input type="number" step="0.1" value={interestRate} onChange={(e) => setInterestRate(e.target.value)} placeholder="12.5" className="w-full px-4 py-3 bg-rose-50 border border-rose-100 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none" />
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-4">
          {initialData && onDelete && (
            <button type="button" onClick={() => { if (confirm('Delete this account?')) onDelete(); }} className="flex-shrink-0 p-4 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors"><Trash2 size={20} /></button>
          )}
          <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all active:scale-[0.98]">
            {initialData ? 'Update Account' : 'Create Account'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AccountForm;
