
import React from 'react';
import { Account, AccountType, Transaction } from '../types';
import { Landmark, CreditCard, PiggyBank, Briefcase, Plus, ArrowUpRight, Pencil } from 'lucide-react';

interface Props {
  accounts: Account[];
  transactions: Transaction[];
  type: AccountType;
  currencySymbol: string;
  onAdd: () => void;
  onEdit: (acc: Account) => void;
}

const AccountManager: React.FC<Props> = ({ accounts, transactions, type, currencySymbol, onAdd, onEdit }) => {
  const filteredAccounts = accounts.filter(a => 
    type === AccountType.BANK ? (a.type === AccountType.BANK || a.type === AccountType.CASH) : 
    (a.type === AccountType.CREDIT_CARD || a.type === AccountType.LOAN)
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            {type === AccountType.BANK ? 'Bank & Cash' : 'Cards & Loans'}
          </h2>
          <p className="text-gray-500 text-sm mt-1">Manage your {type.toLowerCase().replace('_', ' ')} accounts and track usage.</p>
        </div>
        <button onClick={onAdd} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition-all shadow-sm">
          <Plus size={18} /> Add New
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredAccounts.map(acc => {
          const accountTxs = transactions.filter(t => t.accountId === acc.id).slice(0, 3);
          const usage = acc.limit ? (Math.abs(acc.balance) / acc.limit) * 100 : 0;

          return (
            <div key={acc.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <div className={`p-3 rounded-2xl ${
                    acc.type === AccountType.CASH ? 'bg-emerald-50 text-emerald-600' :
                    acc.type === AccountType.BANK ? 'bg-indigo-50 text-indigo-600' :
                    acc.type === AccountType.CREDIT_CARD ? 'bg-amber-50 text-amber-600' :
                    'bg-slate-50 text-slate-600'
                  }`}>
                    {acc.type === AccountType.CASH ? <PiggyBank size={24} /> :
                     acc.type === AccountType.BANK ? <Landmark size={24} /> :
                     acc.type === AccountType.CREDIT_CARD ? <CreditCard size={24} /> :
                     <Briefcase size={24} />}
                  </div>
                  <button onClick={() => onEdit(acc)} className="text-gray-400 hover:text-indigo-600 p-2 hover:bg-indigo-50 rounded-lg transition-colors">
                    <Pencil size={18} />
                  </button>
                </div>

                <div className="mb-6">
                  <div className="text-xs text-gray-400 uppercase tracking-widest font-bold mb-1">{acc.name}</div>
                  <div className={`text-3xl font-bold ${acc.balance < 0 ? 'text-rose-600' : 'text-gray-900'}`}>
                    {currencySymbol}{Math.abs(acc.balance).toLocaleString()}
                  </div>
                </div>

                {acc.limit && acc.type === AccountType.CREDIT_CARD && (
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-gray-500">Utilization</span>
                      <span className={usage > 80 ? 'text-rose-600' : 'text-indigo-600'}>{usage.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-1000 ${usage > 80 ? 'bg-rose-500' : usage > 50 ? 'bg-amber-500' : 'bg-indigo-500'}`} style={{ width: `${Math.min(usage, 100)}%` }}></div>
                    </div>
                    <div className="flex justify-between text-[10px] text-gray-400 font-bold uppercase">
                      <span>Spent: {currencySymbol}{Math.abs(acc.balance).toLocaleString()}</span>
                      <span>Limit: {currencySymbol}{acc.limit.toLocaleString()}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-auto border-t border-gray-50 bg-gray-50/50 px-6 py-4">
                <div className="text-xs font-bold text-gray-400 uppercase mb-3 flex items-center gap-2">Recent Activity <ArrowUpRight size={12} /></div>
                <div className="space-y-3">
                  {accountTxs.map(tx => (
                    <div key={tx.id} className="flex justify-between text-sm">
                      <span className="text-gray-600 truncate mr-4">{tx.description}</span>
                      <span className={`font-bold ${tx.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {currencySymbol}{tx.amount.toLocaleString()}
                      </span>
                    </div>
                  ))}
                  {accountTxs.length === 0 && <div className="text-xs text-gray-400 italic py-2">No recent activity</div>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AccountManager;
