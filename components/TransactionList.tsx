
import React, { useState } from 'react';
import { Transaction, TransactionType, Account, Category } from '../types';
import { Search, Download, ArrowUpRight, ArrowDownLeft, Pencil, Trash2, ArrowRightLeft } from 'lucide-react';
import { CATEGORY_COLORS } from '../constants';

interface Props {
  transactions: Transaction[];
  accounts: Account[];
  currencySymbol: string;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

const TransactionList: React.FC<Props> = ({ transactions, accounts, currencySymbol, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const filtered = transactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         t.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || t.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const getAccountName = (id: string) => accounts.find(a => a.id === id)?.name || 'Unknown';

  const exportToCSV = () => {
    const headers = ['Date', 'Description', 'Category', 'From Account', 'To Account', 'Type', 'Amount', 'Fee'];
    const rows = filtered.map(t => [
      new Date(t.date).toLocaleDateString(),
      t.description,
      t.category,
      getAccountName(t.accountId),
      t.destinationAccountId ? getAccountName(t.destinationAccountId) : 'N/A',
      t.type,
      t.amount,
      t.fee || 0
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "finance_history.csv");
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" placeholder="Search transactions..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm" />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="flex-1 md:flex-none px-4 py-3 bg-white border border-gray-200 rounded-xl outline-none text-sm font-medium shadow-sm">
            <option value="all">All Categories</option>
            {Object.values(Category).map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
          <button onClick={exportToCSV} className="px-4 py-3 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-xl font-medium flex items-center gap-2 transition-colors">
            <Download size={18} /> Export
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Details</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Account(s)</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Amount</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(t => (
                <tr key={t.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-800">{t.description}</div>
                    {t.fee && <div className="text-xs text-rose-400 font-medium">Fee: {currencySymbol}{t.fee}</div>}
                  </td>
                  <td className="px-6 py-4">
                    {t.type === TransactionType.TRANSFER ? (
                      <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight bg-blue-50 text-blue-600">Transfer</span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight" style={{ backgroundColor: `${CATEGORY_COLORS[t.category]}20`, color: CATEGORY_COLORS[t.category] }}>{t.category}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {t.type === TransactionType.TRANSFER ? (
                      <div className="flex items-center gap-2">
                        <span className="text-gray-900 font-medium">{getAccountName(t.accountId)}</span>
                        <ArrowRightLeft size={12} className="text-gray-300" />
                        <span className="text-indigo-600 font-medium">{getAccountName(t.destinationAccountId || '')}</span>
                      </div>
                    ) : (
                      getAccountName(t.accountId)
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className={`text-sm font-bold flex items-center justify-end gap-1 ${
                      t.type === TransactionType.INCOME ? 'text-emerald-600' : 
                      t.type === TransactionType.TRANSFER ? 'text-blue-600' : 'text-rose-600'
                    }`}>
                      {t.type === TransactionType.INCOME ? <ArrowDownLeft size={14} /> : 
                       t.type === TransactionType.TRANSFER ? <ArrowRightLeft size={14} /> : 
                       <ArrowUpRight size={14} />}
                      {currencySymbol}{t.amount.toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => onEdit(t)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"><Pencil size={16} /></button>
                      <button onClick={() => { if (confirm('Delete this transaction?')) onDelete(t.id); }} className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="p-20 text-center text-gray-500 font-medium">No transactions found</div>}
        </div>
      </div>
    </div>
  );
};

export default TransactionList;
