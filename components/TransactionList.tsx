
import React, { useState } from 'react';
import { Transaction, TransactionType, Account, Category, Member } from '../types';
import { Search, Download, ArrowUpRight, ArrowDownLeft, Pencil, Trash2, ArrowRightLeft, User } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  members: Member[];
  currencySymbol: string;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

const TransactionList: React.FC<Props> = ({ transactions, accounts, categories, members, currencySymbol, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMemberId, setFilterMemberId] = useState<string>('all');

  const filtered = transactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMember = filterMemberId === 'all' || t.memberId === filterMemberId;
    return matchesSearch && matchesMember;
  });

  const getAccountName = (id: string) => accounts.find(a => a.id === id)?.name || 'Unknown';
  const getCategory = (id: string) => categories.find(c => c.id === id) || { name: 'Other', color: '#94a3b8' };
  const getMember = (id?: string) => members.find(m => m.id === id) || { name: 'Self' };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search notes..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl outline-none shadow-sm font-bold text-sm" 
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <select 
            value={filterMemberId} 
            onChange={(e) => setFilterMemberId(e.target.value)} 
            className="flex-1 md:flex-none px-4 py-3 bg-white border border-gray-200 rounded-xl outline-none text-xs font-black uppercase tracking-widest shadow-sm"
          >
            <option value="all">Everyone</option>
            {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Spent For</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Details</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Category</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Amount</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(t => {
                const category = getCategory(t.categoryId);
                const member = getMember(t.memberId);
                return (
                  <tr key={t.id} className="hover:bg-gray-50/30 transition-colors group">
                    <td className="px-6 py-4 text-xs font-bold text-gray-400">
                      {new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">
                      {t.type !== TransactionType.TRANSFER && (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                            <User size={12} />
                          </div>
                          <span className="text-xs font-black text-gray-900 uppercase tracking-tighter">{member.name}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-xs font-bold text-gray-800">{t.description}</div>
                      <div className="text-[10px] text-gray-400 font-medium">{getAccountName(t.accountId)}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest" style={{ backgroundColor: `${category.color}15`, color: category.color }}>
                        {category.name}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className={`text-sm font-black ${
                        t.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {t.type === TransactionType.INCOME ? '+' : '-'}{currencySymbol}{t.amount.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => onEdit(t)} className="p-2 text-gray-400 hover:text-indigo-600 rounded-lg"><Pencil size={14} /></button>
                        <button onClick={() => onDelete(t.id)} className="p-2 text-gray-400 hover:text-rose-600 rounded-lg"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TransactionList;
