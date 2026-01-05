
import React from 'react';
import { FinanceState, TransactionType } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';

interface Props {
  state: FinanceState;
}

const Analytics: React.FC<Props> = ({ state }) => {
  const memberColors = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#06b6d4'];

  const spendingByMember = state.members.map((m, idx) => {
    const total = state.transactions
      .filter(t => t.type === TransactionType.EXPENSE && t.memberId === m.id)
      .reduce((sum, t) => sum + t.amount, 0);
    return { name: m.name, value: total, color: memberColors[idx % memberColors.length] };
  }).filter(m => m.value > 0);

  const expenseByCategory = state.transactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((acc: any[], t) => {
      const category = state.categories.find(c => c.id === t.categoryId);
      const name = category?.name || 'Other';
      const existing = acc.find(item => item.name === name);
      if (existing) {
        existing.value += t.amount;
      } else {
        acc.push({ name, value: t.amount, color: category?.color || '#94a3b8' });
      }
      return acc;
    }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-20">
      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 h-[450px]">
        <div className="mb-8">
          <h3 className="text-xl font-black text-gray-900 tracking-tight">Family Distribution</h3>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Spending per Person</p>
        </div>
        <ResponsiveContainer width="100%" height="70%">
          <PieChart>
            <Pie
              data={spendingByMember}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={8}
              dataKey="value"
            >
              {spendingByMember.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }} 
              formatter={(val: number) => [`${state.settings.currencySymbol}${val.toLocaleString()}`, 'Total Spent']}
            />
            <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-gray-100 h-[450px]">
        <div className="mb-8">
          <h3 className="text-xl font-black text-gray-900 tracking-tight">Top Categories</h3>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Usage Breakdown</p>
        </div>
        <ResponsiveContainer width="100%" height="70%">
          <BarChart data={expenseByCategory.sort((a, b) => b.value - a.value).slice(0, 6)}>
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
            <YAxis hide />
            <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }} />
            <Bar dataKey="value" radius={[12, 12, 12, 12]}>
              {expenseByCategory.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Analytics;
