
import React, { useState } from 'react';
import { User, UserSettings, FinanceState, Category, Member } from '../types';
import { CURRENCY_OPTIONS } from '../constants';
import { 
  User as UserIcon, Globe, HardDrive, RefreshCw, Save, LogOut,
  ShieldCheck, Tags, Plus, Trash2, Users
} from 'lucide-react';

interface Props {
  user: User;
  settings: UserSettings;
  state: FinanceState;
  syncStatus: string;
  syncError: string | null;
  onSettingsChange: (settings: UserSettings) => void;
  onUpdateProfile: (user: User) => void;
  onUpdateCategories: (categories: Category[]) => void;
  onUpdateMembers: (members: Member[]) => void;
  onImport: (state: FinanceState) => void;
  onSyncNow: () => void;
  onLogout: () => void;
}

const SettingsView: React.FC<Props> = ({ 
  user, settings, state, syncStatus, onSettingsChange, 
  onUpdateProfile, onUpdateCategories, onUpdateMembers, onSyncNow, onLogout 
}) => {
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#6366f1');
  const [newMemName, setNewMemName] = useState('');

  const handleAddCategory = () => {
    if (!newCatName.trim()) return;
    const newCat: Category = {
      id: 'cat_' + Math.random().toString(36).substr(2, 9),
      name: newCatName.trim(),
      color: newCatColor
    };
    onUpdateCategories([...state.categories, newCat]);
    setNewCatName('');
  };

  const handleAddMember = () => {
    if (!newMemName.trim()) return;
    const newMem: Member = {
      id: 'mem_' + Math.random().toString(36).substr(2, 9),
      name: newMemName.trim()
    };
    onUpdateMembers([...state.members, newMem]);
    setNewMemName('');
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Category Manager */}
        <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl"><Tags size={24} /></div>
            <h3 className="text-xl font-black text-gray-900 tracking-tight">Categories</h3>
          </div>
          <div className="flex gap-3 mb-8">
            <input type="text" value={newCatName} onChange={e => setNewCatName(e.target.value)} placeholder="New label..." className="flex-1 px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none text-sm font-bold" />
            <input type="color" value={newCatColor} onChange={e => setNewCatColor(e.target.value)} className="w-12 h-12 p-1 bg-gray-50 border border-gray-100 rounded-2xl cursor-pointer" />
            <button onClick={handleAddCategory} className="p-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-colors"><Plus size={20} /></button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {state.categories.map(cat => (
              <div key={cat.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-100 group">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }}></div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-600">{cat.name}</span>
                </div>
                {!cat.isSystem && (
                  <button onClick={() => onUpdateCategories(state.categories.filter(c => c.id !== cat.id))} className="text-gray-300 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={12} /></button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Family Manager */}
        <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl"><Users size={24} /></div>
            <h3 className="text-xl font-black text-gray-900 tracking-tight">Family Members</h3>
          </div>
          <div className="flex gap-3 mb-8">
            <input type="text" value={newMemName} onChange={e => setNewMemName(e.target.value)} placeholder="Member name (e.g. Daughter)..." className="flex-1 px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none text-sm font-bold" />
            <button onClick={handleAddMember} className="p-3 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-colors"><Plus size={20} /></button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {state.members.map(mem => (
              <div key={mem.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-100 group">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-600">{mem.name}</span>
                <button onClick={() => onUpdateMembers(state.members.filter(m => m.id !== mem.id))} className="text-gray-300 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl"><LogOut size={24} /></div>
          <div>
            <h4 className="text-lg font-black text-gray-900 tracking-tight">Security & Session</h4>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Sign out of this device</p>
          </div>
        </div>
        <button onClick={onLogout} className="px-8 py-3 bg-rose-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-rose-100">Terminate Session</button>
      </div>
    </div>
  );
};

export default SettingsView;
