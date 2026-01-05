
import React, { useState } from 'react';
import { Transaction, TransactionType, Category, Account, AccountType } from '../types';
import { X, Tag, CreditCard, Percent, ArrowRightLeft, MoveRight } from 'lucide-react';

interface Props {
  accounts: Account[];
  currencySymbol: string;
  initialData?: Transaction;
  onSubmit: (tx: Omit<Transaction, 'id'>) => void;
  onClose: () => void;
}

const TransactionForm: React.FC<Props> = ({ accounts, currencySymbol, initialData, onSubmit, onClose }) => {
  const [type, setType] = useState<TransactionType>(initialData?.type || TransactionType.EXPENSE);
  const [amount, setAmount] = useState(initialData?.amount.toString() || '');
  const [category, setCategory] = useState<Category>(initialData?.category || Category.GROCERIES);
  const [description, setDescription] = useState(initialData?.description || '');
  const [accountId, setAccountId] = useState(initialData?.accountId || accounts[0]?.id || '');
  const [destinationAccountId, setDestinationAccountId] = useState(initialData?.destinationAccountId || accounts[1]?.id || '');
  const [date, setDate] = useState(initialData ? initialData.date.split('T')[0] : new Date().toISOString().split('T')[0]);
  const [fee, setFee] = useState(initialData?.fee?.toString() || '');

  const selectedAccount = accounts.find(a => a.id === accountId);
  const isCreditCard = selectedAccount?.type === AccountType.CREDIT_CARD;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !accountId) return;
    if (type === TransactionType.TRANSFER && !destinationAccountId) return;
    
    onSubmit({
      amount: parseFloat(amount),
      type,
      category: type === TransactionType.TRANSFER ? Category.OTHER : category,
      description,
      accountId,
      destinationAccountId: type === TransactionType.TRANSFER ? destinationAccountId : undefined,
      date: new Date(date).toISOString(),
      fee: fee ? parseFloat(fee) : undefined
    });
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-bold text-gray-800">{initialData ? 'Edit' : 'New'} Transaction</h2>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <X size={20} className="text-gray-400" />
        </button>
      </div>

      <div className="flex p-1 bg-gray-100 rounded-xl mb-6">
        {Object.values(TransactionType).map(t => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${
              type === t ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            {t.toLowerCase()}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Amount</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 font-bold">
              {currencySymbol}
            </div>
            <input
              type="number"
              required
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-lg font-semibold"
            />
          </div>
        </div>

        <div className={`grid ${type === TransactionType.TRANSFER ? 'grid-cols-1' : 'grid-cols-2'} gap-4`}>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              {type === TransactionType.TRANSFER ? 'From Account' : 'Account'}
            </label>
            <div className="relative">
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none appearance-none text-sm"
              >
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.name} ({currencySymbol}{acc.balance.toLocaleString()})</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400"><CreditCard size={16} /></div>
            </div>
          </div>
          
          {type === TransactionType.TRANSFER && (
            <div className="flex flex-col items-center justify-center -my-2 opacity-30">
              <MoveRight size={20} />
            </div>
          )}

          {type === TransactionType.TRANSFER && (
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">To Account</label>
              <div className="relative">
                <select
                  value={destinationAccountId}
                  onChange={(e) => setDestinationAccountId(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 bg-indigo-50 border border-indigo-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none appearance-none text-sm font-bold text-indigo-700"
                >
                  {accounts.filter(a => a.id !== accountId).map(acc => (
                    <option key={acc.id} value={acc.id}>{acc.name} ({currencySymbol}{acc.balance.toLocaleString()})</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-indigo-400"><ArrowRightLeft size={16} /></div>
              </div>
            </div>
          )}

          {type !== TransactionType.TRANSFER && (
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Date</label>
              <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm" />
            </div>
          )}
        </div>

        {type === TransactionType.TRANSFER && (
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Transfer Date</label>
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm" />
          </div>
        )}

        {type !== TransactionType.TRANSFER && (
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Category</label>
            <div className="relative">
              <select value={category} onChange={(e) => setCategory(e.target.value as Category)} className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none appearance-none text-sm">
                {Object.values(Category).map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400"><Tag size={16} /></div>
            </div>
          </div>
        )}

        {(type === TransactionType.EXPENSE || type === TransactionType.TRANSFER) && (
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              {isCreditCard ? 'Processing Fee' : 'Transaction Fee'}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 font-bold">{currencySymbol}</div>
              <input type="number" step="0.01" value={fee} onChange={(e) => setFee(e.target.value)} placeholder="0.00" className="w-full pl-10 pr-4 py-3 bg-amber-50 border border-amber-100 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm" />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Description</label>
          <input type="text" required value={description} onChange={(e) => setDescription(e.target.value)} placeholder={type === TransactionType.TRANSFER ? "e.g. Credit Card Bill Payment" : "e.g. Dinner with family"} className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm" />
        </div>

        <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all active:scale-[0.98] mt-4">
          {initialData ? 'Update' : 'Confirm'} {type.replace('_', ' ')}
        </button>
      </form>
    </div>
  );
};

export default TransactionForm;
