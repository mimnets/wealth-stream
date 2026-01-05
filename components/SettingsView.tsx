
import React, { useState } from 'react';
import { User, UserSettings, FinanceState } from '../types';
import { CURRENCY_OPTIONS } from '../constants';
import { 
  User as UserIcon, Globe, Shield, Bell, LogOut, 
  Download, Upload, HardDrive, RefreshCw, Save, Camera,
  AlertCircle, ChevronRight, Copy, ExternalLink, ShieldCheck
} from 'lucide-react';

interface Props {
  user: User;
  settings: UserSettings;
  state: FinanceState;
  syncStatus: string;
  syncError: string | null;
  onSettingsChange: (settings: UserSettings) => void;
  onUpdateProfile: (user: User) => void;
  onImport: (state: FinanceState) => void;
  onSyncNow: () => void;
  onLogout: () => void;
}

const SettingsView: React.FC<Props> = ({ 
  user, settings, state, syncStatus, syncError, onSettingsChange, 
  onUpdateProfile, onImport, onSyncNow, onLogout 
}) => {
  const [profileName, setProfileName] = useState(user.name);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const handleSaveProfile = () => {
    onUpdateProfile({ ...user, name: profileName });
    setIsEditingProfile(false);
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `wealthstream_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
              <button 
                onClick={() => isEditingProfile ? handleSaveProfile() : setIsEditingProfile(true)}
                className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
              >
                {isEditingProfile ? <Save size={20} /> : <UserIcon size={20} />}
              </button>
            </div>
            
            <div className="text-center">
              <div className="relative inline-block mb-6">
                <div className="w-24 h-24 rounded-full border-4 border-indigo-50 overflow-hidden bg-indigo-100 flex items-center justify-center font-black text-3xl text-indigo-600 shadow-inner">
                  {user.photoUrl ? <img src={user.photoUrl} alt={user.name} className="w-full h-full object-cover" /> : user.name.charAt(0)}
                </div>
              </div>

              {isEditingProfile ? (
                <input 
                  type="text" 
                  value={profileName} 
                  onChange={e => setProfileName(e.target.value)}
                  className="w-full text-center font-bold border-b border-indigo-200 focus:outline-none mb-6"
                />
              ) : (
                <>
                  <h3 className="text-xl font-bold text-gray-900">{user.name}</h3>
                  <p className="text-sm text-gray-500 mb-6">{user.email}</p>
                </>
              )}
              
              <button onClick={onLogout} className="flex items-center justify-center gap-2 w-full py-3 bg-rose-50 text-rose-600 rounded-2xl font-bold text-sm hover:bg-rose-100 transition-colors">
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Download size={18} className="text-indigo-600" /> Local Backup
            </h3>
            <button 
              onClick={handleExport}
              className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-2xl transition-all group"
            >
              <div className="flex items-center gap-3">
                <Save size={18} />
                <span className="text-sm font-semibold">Offline Export</span>
              </div>
              <div className="text-[10px] font-bold text-gray-400">JSON</div>
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><HardDrive size={20} /></div>
                <h3 className="text-xl font-bold text-gray-900">Personal Drive Sync</h3>
              </div>
              <button 
                onClick={onSyncNow}
                disabled={syncStatus === 'syncing'}
                className={`p-2 rounded-xl transition-all ${syncStatus === 'syncing' ? 'bg-gray-100 text-gray-300' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'}`}
              >
                <RefreshCw size={18} className={syncStatus === 'syncing' ? 'animate-spin' : ''} />
              </button>
            </div>

            <div className="p-6 bg-slate-900 rounded-[32px] border border-slate-800 text-white relative overflow-hidden">
              <div className="absolute -right-4 -bottom-4 opacity-10">
                <HardDrive size={160} />
              </div>
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest text-indigo-300">
                    <ShieldCheck size={12} /> Privacy Locked
                  </div>
                  <span className="text-xs font-bold text-slate-400">Google Drive: Active</span>
                </div>
                
                <h4 className="text-lg font-bold mb-2">Private Data Storage</h4>
                <p className="text-xs text-slate-400 leading-relaxed mb-6 max-w-sm">
                  Your data is stored in your personal Google Drive account. Only you have access to this file. WealthStream simply acts as a secure lens to manage your records.
                </p>

                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${syncStatus === 'error' ? 'bg-rose-500' : 'bg-emerald-500'} shadow-lg shadow-emerald-500/20`}></div>
                  <span className="text-[10px] font-black uppercase text-slate-300 tracking-widest">
                    Status: {syncStatus === 'idle' ? 'Cloud Verified' : syncStatus.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
            
            {syncError && (
              <div className="mt-4 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600">
                <AlertCircle size={18} />
                <span className="text-xs font-bold">{syncError}</span>
              </div>
            )}
          </div>

          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Globe size={20} /></div>
              <h3 className="text-xl font-bold text-gray-900">Regional Settings</h3>
            </div>

            <div>
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Display Currency</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {CURRENCY_OPTIONS.map((opt) => (
                  <button
                    key={opt.symbol}
                    onClick={() => onSettingsChange({ ...settings, currencySymbol: opt.symbol })}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${
                      settings.currencySymbol === opt.symbol 
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-600 shadow-md ring-4 ring-indigo-50' 
                      : 'border-gray-50 bg-white text-gray-500 hover:border-gray-100'
                    }`}
                  >
                    <span className="text-2xl font-bold mb-1">{opt.symbol}</span>
                    <span className="text-[9px] uppercase font-black tracking-tight">{opt.label.split('(')[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
