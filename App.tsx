
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { FinanceState, Account, Transaction, AccountType, TransactionType, Category, Member, User } from './types';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import AccountManager from './components/AccountManager';
import TransactionForm from './components/TransactionForm';
import AccountForm from './components/AccountForm';
import Analytics from './components/Analytics';
import AIChat from './components/AIChat';
import SettingsView from './components/SettingsView';
import AuthView from './components/AuthView';
import { NAV_ITEMS, INITIAL_CATEGORIES, INITIAL_MEMBERS } from './constants';
import { findBackupFile, loadFromDrive, saveToDrive, DriveError } from './googleDrive';
import { Plus, Menu, X, LogOut, CloudOff, RefreshCw, ShieldCheck, HardDrive, KeyRound, AlertTriangle } from 'lucide-react';

const INITIAL_STATE: FinanceState = {
  accounts: [
    { id: '1', name: 'Main Cash', type: AccountType.CASH, balance: 0, currency: 'USD' },
    { id: '2', name: 'Main Bank Account', type: AccountType.BANK, balance: 0, currency: 'USD' },
  ],
  transactions: [],
  categories: INITIAL_CATEGORIES,
  members: INITIAL_MEMBERS,
  settings: {
    currencySymbol: '$'
  }
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('wealthstream_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [accessToken, setAccessToken] = useState<string | null>(() => localStorage.getItem('google_drive_token'));
  const [state, setState] = useState<FinanceState>(INITIAL_STATE);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error' | 'local' | 'expired'>('idle');
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);
  const [driveFileId, setDriveFileId] = useState<string | null>(null);

  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [showAccountForm, setShowAccountForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);

  const isInitializing = useRef(false);

  const performDriveSync = useCallback(async (dataToSync: FinanceState) => {
    if (!accessToken) {
      setSyncStatus('local');
      return;
    }
    
    setSyncStatus('syncing');
    setLastSyncError(null);
    try {
      const result = await saveToDrive(accessToken, dataToSync, driveFileId || undefined);
      if (!driveFileId && result.id) {
        setDriveFileId(result.id);
      }
      setSyncStatus('success');
      setTimeout(() => setSyncStatus('idle'), 3000);
    } catch (err: any) {
      console.error("Drive Sync Error:", err);
      if (err.status === 401 || err.message?.toLowerCase().includes('credential')) {
        setSyncStatus('expired');
        setAccessToken(null);
        localStorage.removeItem('google_drive_token');
      } else {
        setSyncStatus('error');
        setLastSyncError(err.message || 'Failed to sync with Google Drive');
      }
    }
  }, [accessToken, driveFileId]);

  useEffect(() => {
    if (user && accessToken && !isInitializing.current) {
      isInitializing.current = true;
      const loadData = async () => {
        setSyncStatus('syncing');
        try {
          const file = await findBackupFile(accessToken);
          if (file) {
            setDriveFileId(file.id);
            const data = await loadFromDrive(accessToken, file.id);
            if (data) {
              const mergedCategories = INITIAL_CATEGORIES.map(sys => {
                const existing = (data.categories || []).find((c: Category) => c.id === sys.id);
                return existing || sys;
              });
              const customOnly = (data.categories || []).filter((c: Category) => !c.isSystem);
              const mergedMembers = data.members || INITIAL_MEMBERS;
              setState({ ...data, categories: [...mergedCategories, ...customOnly], members: mergedMembers });
            }
          } else {
            await saveToDrive(accessToken, state);
          }
          setSyncStatus('success');
        } catch (err: any) {
          console.error("Init Load Error:", err);
          if (err.status === 401 || err.message?.toLowerCase().includes('credential')) {
            setSyncStatus('expired');
            setAccessToken(null);
            localStorage.removeItem('google_drive_token');
          } else {
            setSyncStatus('error');
            setLastSyncError(err.message);
          }
        } finally {
          setTimeout(() => setSyncStatus('idle'), 2000);
        }
      };
      loadData();
    }
  }, [user, accessToken]);

  const handleLogin = (newUser: User, token?: string) => {
    setUser(newUser);
    localStorage.setItem('wealthstream_user', JSON.stringify(newUser));
    if (token) {
      setAccessToken(token);
      localStorage.setItem('google_drive_token', token);
      setSyncStatus('idle');
      isInitializing.current = false;
    }
  };

  const handleLogout = () => {
    setUser(null);
    setAccessToken(null);
    setDriveFileId(null);
    isInitializing.current = false;
    localStorage.removeItem('wealthstream_user');
    localStorage.removeItem('google_drive_token');
    setActiveTab('dashboard');
    setState(INITIAL_STATE);
  };

  const updateStateAndSync = (newState: FinanceState) => {
    setState(newState);
    performDriveSync(newState);
  };

  const addTransaction = (txData: Omit<Transaction, 'id'>) => {
    const newTx = { ...txData, id: Math.random().toString(36).substr(2, 9) };
    const updatedAccounts = state.accounts.map(acc => {
      if (acc.id === txData.accountId) {
        if (txData.type === TransactionType.EXPENSE) return { ...acc, balance: acc.balance - (txData.amount + (txData.fee || 0)) };
        if (txData.type === TransactionType.INCOME) return { ...acc, balance: acc.balance + txData.amount };
        if (txData.type === TransactionType.TRANSFER) return { ...acc, balance: acc.balance - (txData.amount + (txData.fee || 0)) };
      }
      if (txData.type === TransactionType.TRANSFER && acc.id === txData.destinationAccountId) {
        return { ...acc, balance: acc.balance + txData.amount };
      }
      return acc;
    });
    updateStateAndSync({ ...state, accounts: updatedAccounts, transactions: [newTx, ...state.transactions] });
    setShowTransactionForm(false);
  };

  const updateTransaction = (id: string, txData: Omit<Transaction, 'id'>) => {
    const oldTx = state.transactions.find(t => t.id === id);
    if (!oldTx) return;
    let tempAccounts = state.accounts.map(acc => {
      if (acc.id === oldTx.accountId) {
        if (oldTx.type === TransactionType.EXPENSE) return { ...acc, balance: acc.balance + (oldTx.amount + (oldTx.fee || 0)) };
        if (oldTx.type === TransactionType.INCOME) return { ...acc, balance: acc.balance - oldTx.amount };
        if (oldTx.type === TransactionType.TRANSFER) return { ...acc, balance: acc.balance + (oldTx.amount + (oldTx.fee || 0)) };
      }
      if (oldTx.type === TransactionType.TRANSFER && acc.id === oldTx.destinationAccountId) return { ...acc, balance: acc.balance - oldTx.amount };
      return acc;
    });
    const updatedAccounts = tempAccounts.map(acc => {
      if (acc.id === txData.accountId) {
        if (txData.type === TransactionType.EXPENSE) return { ...acc, balance: acc.balance - (txData.amount + (txData.fee || 0)) };
        if (txData.type === TransactionType.INCOME) return { ...acc, balance: acc.balance + txData.amount };
        if (txData.type === TransactionType.TRANSFER) return { ...acc, balance: acc.balance - (txData.amount + (txData.fee || 0)) };
      }
      if (txData.type === TransactionType.TRANSFER && acc.id === txData.destinationAccountId) return { ...acc, balance: acc.balance + txData.amount };
      return acc;
    });
    updateStateAndSync({ ...state, accounts: updatedAccounts, transactions: state.transactions.map(t => t.id === id ? { ...txData, id } : t) });
    setEditingTransaction(null);
  };

  const deleteTransaction = (id: string) => {
    const tx = state.transactions.find(t => t.id === id);
    if (!tx) return;
    const updatedAccounts = state.accounts.map(acc => {
      if (acc.id === tx.accountId) {
        if (tx.type === TransactionType.EXPENSE) return { ...acc, balance: acc.balance + (tx.amount + (tx.fee || 0)) };
        if (tx.type === TransactionType.INCOME) return { ...acc, balance: acc.balance - tx.amount };
        if (tx.type === TransactionType.TRANSFER) return { ...acc, balance: acc.balance + (tx.amount + (tx.fee || 0)) };
      }
      if (tx.type === TransactionType.TRANSFER && acc.id === tx.destinationAccountId) return { ...acc, balance: acc.balance - tx.amount };
      return acc;
    });
    updateStateAndSync({ ...state, accounts: updatedAccounts, transactions: state.transactions.filter(t => t.id !== id) });
  };

  const upsertAccount = (accData: Omit<Account, 'id'>, id?: string) => {
    let newState;
    if (id) {
      newState = { ...state, accounts: state.accounts.map(acc => acc.id === id ? { ...accData, id } : acc) };
    } else {
      const newAcc = { ...accData, id: Math.random().toString(36).substr(2, 9) };
      newState = { ...state, accounts: [...state.accounts, newAcc] };
    }
    updateStateAndSync(newState);
    setShowAccountForm(false);
    setEditingAccount(null);
  };

  const deleteAccount = (id: string) => {
    const linkedTxs = state.transactions.filter(t => t.accountId === id || t.destinationAccountId === id);
    if (linkedTxs.length > 0) { alert("Cannot delete account with existing transactions."); return; }
    updateStateAndSync({ ...state, accounts: state.accounts.filter(acc => acc.id !== id) });
    setEditingAccount(null);
  };

  if (!user) {
    return <AuthView onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-[#FDFDFF] overflow-hidden font-sans">
      <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden fixed bottom-6 left-6 z-50 bg-indigo-600 text-white p-4 rounded-3xl shadow-2xl transition-all active:scale-95">
        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <aside className={`fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-gray-100 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full p-6">
          <div className="flex items-center gap-3 mb-12 px-4">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-indigo-100">W</div>
            <h1 className="text-xl font-black text-gray-900 tracking-tighter">WealthStream</h1>
          </div>
          <nav className="flex-1 space-y-2">
            {NAV_ITEMS.map((item) => (
              <button key={item.id} onClick={() => { setActiveTab(item.id); setIsSidebarOpen(false); }} className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all font-bold ${activeTab === item.id ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-900'}`}>
                {item.icon}
                <span className="text-sm">{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="mt-auto space-y-4">
            <button onClick={() => setShowTransactionForm(true)} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-indigo-100 transition-all active:scale-[0.98]">
              <Plus size={20} strokeWidth={3} /> Quick Add
            </button>
            <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-3 text-gray-300 hover:text-rose-600 transition-all text-xs font-black uppercase tracking-widest">
              <LogOut size={16} /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-6">
            <h2 className="text-2xl font-black text-gray-900 capitalize tracking-tighter">{activeTab}</h2>
            
            <button 
              onClick={() => syncStatus === 'expired' && setShowAccountForm(false) /* Trigger Reauth logic */}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
              syncStatus === 'syncing' ? 'bg-blue-50 text-blue-600' : 
              syncStatus === 'success' ? 'bg-emerald-50 text-emerald-600' : 
              syncStatus === 'local' ? 'bg-gray-100 text-gray-400' : 
              syncStatus === 'expired' ? 'bg-rose-600 text-white shadow-lg animate-bounce' :
              'bg-amber-50 text-amber-600'
            }`}>
              {syncStatus === 'syncing' ? <RefreshCw size={12} className="animate-spin" /> : 
               syncStatus === 'expired' ? <KeyRound size={12} /> : 
               syncStatus === 'local' ? <CloudOff size={12} /> : <HardDrive size={12} />}
              {syncStatus === 'local' ? 'Local Mode' : syncStatus === 'expired' ? 'Click to Reconnect Drive' : `Drive: ${syncStatus.toUpperCase()}`}
            </button>
          </div>
          
          <div className="flex items-center gap-5">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-black text-gray-900">{user.name}</div>
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center justify-end gap-1">
                <ShieldCheck size={10} className="text-emerald-500" /> Secure Profile
              </div>
            </div>
            <div className="w-12 h-12 rounded-2xl border-2 border-indigo-50 overflow-hidden bg-indigo-100 flex items-center justify-center font-black text-indigo-600 shadow-sm">
              {user.photoUrl ? <img src={user.photoUrl} alt={user.name} className="w-full h-full object-cover" /> : user.name.charAt(0)}
            </div>
          </div>
        </header>

        {syncStatus === 'expired' && (
          <div className="bg-rose-600 p-3 text-white text-xs font-bold text-center flex items-center justify-center gap-4 animate-in slide-in-from-top duration-300">
            <AlertTriangle size={14} />
            Google Drive session expired. Re-authenticate to resume cloud syncing.
            <button 
              onClick={() => setActiveTab('reauth')} 
              className="bg-white text-rose-600 px-4 py-1 rounded-full uppercase tracking-widest text-[10px]"
            >
              Reconnect Now
            </button>
          </div>
        )}
        
        <div className="flex-1 overflow-y-auto p-4 lg:p-10">
          <div className="max-w-6xl mx-auto">
            {activeTab === 'reauth' && <AuthView onLogin={handleLogin} isReauth={true} />}
            {activeTab === 'dashboard' && <Dashboard state={state} onAddClick={() => setShowTransactionForm(true)} />}
            {activeTab === 'transactions' && <TransactionList transactions={state.transactions} accounts={state.accounts} categories={state.categories} members={state.members} currencySymbol={state.settings.currencySymbol} onEdit={setEditingTransaction} onDelete={deleteTransaction} />}
            {activeTab === 'accounts' && <AccountManager accounts={state.accounts} transactions={state.transactions} currencySymbol={state.settings.currencySymbol} type={AccountType.BANK} onAdd={() => setShowAccountForm(true)} onEdit={setEditingAccount} />}
            {activeTab === 'cards' && <AccountManager accounts={state.accounts} transactions={state.transactions} currencySymbol={state.settings.currencySymbol} type={AccountType.CREDIT_CARD} onAdd={() => setShowAccountForm(true)} onEdit={setEditingAccount} />}
            {activeTab === 'analytics' && <Analytics state={state} />}
            {activeTab === 'ai' && <AIChat state={state} onAddTransaction={addTransaction} />}
            {activeTab === 'settings' && (
              <SettingsView 
                user={user} 
                settings={state.settings} 
                state={state} 
                syncStatus={syncStatus} 
                syncError={lastSyncError}
                onSettingsChange={(s) => updateStateAndSync({ ...state, settings: s })} 
                onUpdateProfile={setUser} 
                onUpdateCategories={(cats) => updateStateAndSync({ ...state, categories: cats })}
                onUpdateMembers={(mems) => updateStateAndSync({ ...state, members: mems })}
                onImport={(data) => updateStateAndSync(data)} 
                onSyncNow={() => performDriveSync(state)} 
                onLogout={handleLogout} 
              />
            )}
          </div>
        </div>
      </main>

      {(showTransactionForm || editingTransaction) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md transition-all">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <TransactionForm 
              accounts={state.accounts} 
              categories={state.categories} 
              members={state.members}
              currencySymbol={state.settings.currencySymbol} 
              initialData={editingTransaction || undefined} 
              onSubmit={(data) => editingTransaction ? updateTransaction(editingTransaction.id, data) : addTransaction(data)} 
              onClose={() => { setShowTransactionForm(false); setEditingTransaction(null); }} 
            />
          </div>
        </div>
      )}

      {(showAccountForm || editingAccount) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md transition-all">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <AccountForm currencySymbol={state.settings.currencySymbol} initialData={editingAccount || undefined} onSubmit={(data) => upsertAccount(data, editingAccount?.id)} onDelete={editingAccount ? () => deleteAccount(editingAccount.id) : undefined} onClose={() => { setShowAccountForm(false); setEditingAccount(null); }} />
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
