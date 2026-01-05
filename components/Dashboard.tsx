
import React from 'react';
import { FinanceState, AccountType, TransactionType } from '../types';
import { TrendingUp, TrendingDown, CreditCard, Wallet, Landmark, ArrowRight, Receipt } from 'lucide-react';

interface Props {
  state: FinanceState;
  onAddClick: () => void;
}

const Dashboard: React.FC<Props> = ({ state, onAddClick }) => {
  const { currencySymbol } = state.settings;

  const totalBalance = state.accounts
    .filter(a => a.type !== AccountType.LOAN && a.type !== AccountType.CREDIT_CARD)
    .reduce((sum, acc) => sum + acc.balance, 0);

  const totalDebt = Math.abs(state.accounts
    .filter(a => a.type === AccountType.LOAN || a.type === AccountType.CREDIT_CARD)
    .reduce((sum, acc) => sum + acc.balance, 0));

  const currentMonth = new Date().getMonth();
  const currentMonthTxs = state.transactions.filter(t => new Date(t.date).getMonth() === currentMonth);
  
  const monthIncome = currentMonthTxs
    .filter(t => t.type === TransactionType.INCOME)
    .reduce((sum, t) => sum + t.amount, 0);

  const monthExpense = currentMonthTxs
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((sum, t) => sum + t.amount + (t.fee || 0), 0);

  return (
    <div className="space-y-8 pb-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><Wallet size={24} /></div>
            <span className="text-sm font-medium text-gray-500">Total Net Worth</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{currencySymbol}{(totalBalance - totalDebt).toLocaleString()}</div>
          <div className="mt-2 text-xs text-gray-400">Combined liquid assets minus debt</div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><TrendingUp size={24} /></div>
            <span className="text-sm font-medium text-gray-500">Monthly Income</span>
          </div>
          <div className="text-2xl font-bold text-emerald-600">+{currencySymbol}{monthIncome.toLocaleString()}</div>
          <div className="mt-2 text-xs text-emerald-500">This month to date</div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-rose-50 text-rose-600 rounded-xl"><TrendingDown size={24} /></div>
            <span className="text-sm font-medium text-gray-500">Monthly Expenses</span>
          </div>
          <div className="text-2xl font-bold text-rose-600">-{currencySymbol}{monthExpense.toLocaleString()}</div>
          <div className="mt-2 text-xs text-rose-500">Includes processing fees</div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl"><CreditCard size={24} /></div>
            <span className="text-sm font-medium text-gray-500">Total Liabilities</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{currencySymbol}{totalDebt.toLocaleString()}</div>
          <div className="mt-2 text-xs text-rose-500">CC & Loan Balances</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">Your Accounts</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {state.accounts.map(acc => (
              <div key={acc.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:border-indigo-200 transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2 rounded-lg ${
                    acc.type === AccountType.CASH ? 'bg-emerald-50 text-emerald-600' :
                    acc.type === AccountType.BANK ? 'bg-indigo-50 text-indigo-600' :
                    acc.type === AccountType.CREDIT_CARD ? 'bg-amber-50 text-amber-600' :
                    'bg-slate-50 text-slate-600'
                  }`}>
                    {acc.type === AccountType.CASH ? <Wallet size={20} /> :
                     acc.type === AccountType.BANK ? <Landmark size={20} /> :
                     acc.type === AccountType.CREDIT_CARD ? <CreditCard size={20} /> :
                     <Receipt size={20} />}
                  </div>
                  <span className={`text-sm font-bold ${acc.balance >= 0 ? 'text-gray-900' : 'text-rose-600'}`}>
                    {currencySymbol}{acc.balance.toLocaleString()}
                  </span>
                </div>
                <div className="text-sm font-medium text-gray-800">{acc.name}</div>
                <div className="text-xs text-gray-400 uppercase tracking-wider mt-1">{acc.type.replace('_', ' ')}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">Recent Activity</h3>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
            {state.transactions.slice(0, 5).map(tx => (
              <div key={tx.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                    tx.type === TransactionType.INCOME ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                  }`}>
                    {tx.type === TransactionType.INCOME ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-800 truncate max-w-[120px]">{tx.description}</div>
                    <div className="text-xs text-gray-400">{tx.category}</div>
                  </div>
                </div>
                <div className={`text-sm font-bold ${
                  tx.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-rose-600'
                }`}>
                  {tx.type === TransactionType.INCOME ? '+' : '-'}{currencySymbol}{tx.amount.toLocaleString()}
                </div>
              </div>
            ))}
            {state.transactions.length === 0 && (
              <div className="p-8 text-center text-gray-400 text-sm">No transactions yet</div>
            )}
            <div className="p-3">
              <button onClick={onAddClick} className="w-full py-2 bg-gray-50 hover:bg-gray-100 text-indigo-600 text-sm font-medium rounded-xl transition-colors">
                Add Transaction
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
