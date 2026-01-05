
import React, { useState } from 'react';
import { Transaction, TransactionType, Category, Account, AccountType, Member } from '../types';
import { X, Tag, CreditCard, ArrowRightLeft, MoveRight, User } from 'lucide-react';

interface Props {
  accounts: Account[];
  categories: Category[];
  members: Member[];
  currencySymbol: string;
  initialData?: Transaction;
  onSubmit: (tx: Omit<Transaction, 'id'>) => void;
  onClose: () => void;
}

const TransactionForm: React.FC<Props> = ({ accounts, categories, members, currencySymbol, initialData, onSubmit, onClose }) => {
  const [type, setType] = useState<TransactionType>(initialData?.type || TransactionType.EXPENSE);
  const [amount, setAmount] = useState(initialData?.amount.toString() || '');
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || categories[0]?.id || '');
  const [memberId, setMemberId] = useState(initialData?.memberId || members[0]?.id || '');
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
    
    onSubmit({
      amount: parseFloat(amount),
      type,
      categoryId: type === TransactionType.TRANSFER ? 'cat_other' : categoryId,
      memberId: type === TransactionType.TRANSFER ? undefined : memberId,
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
        <h2 className="text-xl font-black text-gray-900 tracking-tight">{initialData ? 'Edit' : 'Record'}</h2>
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
        <div className="bg-gray-50 p-4 rounded-3xl border border-gray-100">
          <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Amount</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center text-gray-400 font-black text-2xl">
              {currencySymbol}
            </div>
            <input
              type="number"
              required
              step="0.01"
              autoFocus
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full pl-10 pr-4 py-2 bg-transparent outline-none text-4xl font-black tracking-tighter text-gray-900"
            />
          </div>
        </div>

        {type !== TransactionType.TRANSFER && (
          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Spending For...</label>
            <div className="flex flex-wrap gap-2">
              {members.map(m => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMemberId(m.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${
                    memberId === m.id 
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                    : 'bg-white border-gray-100 text-gray-500 hover:border-indigo-100'
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Account</label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none text-sm font-bold"
            >
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>{acc.name}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Date</label>
            <input 
              type="date" 
              required 
              value={date} 
              onChange={(e) => setDate(e.target.value)} 
              className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none text-sm font-bold" 
            />
          </div>
        </div>

        {type === TransactionType.TRANSFER && (
          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">To Account</label>
            <select
              value={destinationAccountId}
              onChange={(e) => setDestinationAccountId(e.target.value)}
              className="w-full px-4 py-3 bg-indigo-50 border border-indigo-100 rounded-xl outline-none text-sm font-bold text-indigo-700"
            >
              {accounts.filter(a => a.id !== accountId).map(acc => (
                <option key={acc.id} value={acc.id}>{acc.name}</option>
              ))}
            </select>
          </div>
        )}

        {type !== TransactionType.TRANSFER && (
          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Category</label>
            <select 
              value={categoryId} 
              onChange={(e) => setCategoryId(e.target.value)} 
              className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none text-sm font-bold"
            >
              {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Description</label>
          <input 
            type="text" 
            required 
            value={description} 
            onChange={(e) => setDescription(e.target.value)} 
            placeholder="What was this for?" 
            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none text-sm font-bold" 
          />
        </div>

        <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-indigo-100 transition-all active:scale-[0.98] mt-4 uppercase tracking-widest text-xs">
          Confirm {type.toLowerCase()}
        </button>
      </form>
    </div>
  );
};

export default TransactionForm;
