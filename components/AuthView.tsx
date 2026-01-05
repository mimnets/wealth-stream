
import React, { useState } from 'react';
import { User } from '../types';
import { 
  ShieldCheck, HardDrive, Lock, 
  CheckCircle2, Globe, AlertCircle, Sparkles, Shield, RefreshCw, KeyRound
} from 'lucide-react';

interface Props {
  onLogin: (user: User, token?: string) => void;
  isReauth?: boolean;
}

declare var google: any;

const CLIENT_ID = '525330216724-vl77glelkgd9g3jhr6gt00avn70hakko.apps.googleusercontent.com';

const AuthView: React.FC<Props> = ({ onLogin, isReauth }) => {
  const [error, setError] = useState<{message: string, detail?: string} | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFullAuth = () => {
    setIsLoading(true);
    setError(null);

    try {
      const client = google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: 'openid email profile https://www.googleapis.com/auth/drive.file',
        callback: async (tokenResponse: any) => {
          if (tokenResponse.error) {
            setError({ 
              message: "Authentication Failed", 
              detail: tokenResponse.error_description || tokenResponse.error 
            });
            setIsLoading(false);
            return;
          }

          try {
            const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
            });
            
            if (!userInfoResponse.ok) throw new Error("Failed to fetch profile");
            
            const userInfo = await userInfoResponse.json();

            const newUser: User = {
              id: userInfo.sub,
              name: userInfo.name,
              email: userInfo.email,
              photoUrl: userInfo.picture
            };

            onLogin(newUser, tokenResponse.access_token);
          } catch (err: any) {
            setError({ 
              message: "Profile Sync Failed", 
              detail: "Successfully connected but couldn't retrieve your profile info." 
            });
            setIsLoading(false);
          }
        },
      });

      client.requestAccessToken();
    } catch (err: any) {
      console.error(err);
      setError({ 
        message: "Initialization Error", 
        detail: "Google Identity Services could not be initialized. Please refresh the page." 
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] flex flex-col md:flex-row font-sans selection:bg-indigo-100 overflow-hidden">
      <div className="md:flex-1 bg-slate-950 p-12 lg:p-24 flex flex-col justify-center text-white relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-500/10 rounded-full blur-[140px]"></div>
        </div>

        <div className="max-w-lg relative z-10">
          <div className="flex items-center gap-4 mb-20">
            <div className="w-14 h-14 bg-indigo-600 rounded-[22px] flex items-center justify-center text-white shadow-2xl shadow-indigo-500/20">
              <span className="text-3xl font-black italic">W</span>
            </div>
            <h1 className="text-3xl font-black tracking-tighter">WealthStream</h1>
          </div>
          
          <h2 className="text-6xl lg:text-7xl font-black leading-[1] mb-10 tracking-tighter">
            Your Money.<br/>
            Your Drive.<br/>
            <span className="text-indigo-400">One Login.</span>
          </h2>
          
          <p className="text-xl text-slate-400 mb-16 leading-relaxed font-medium">
            WealthStream is a zero-database tracker. We securely bridge your browser to your private Google Drive file. No third parties, no tracking.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-3">
              <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-indigo-400"><HardDrive size={20} /></div>
              <h4 className="text-sm font-bold">Direct Cloud Storage</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Save expenses directly to your personal Drive as private JSON data.</p>
            </div>
            <div className="space-y-3">
              <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-emerald-400"><ShieldCheck size={20} /></div>
              <h4 className="text-sm font-bold">Encrypted & Private</h4>
              <p className="text-xs text-slate-500 leading-relaxed">We never see your passwords or bank details. Data stays with you.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="md:w-[550px] lg:w-[700px] bg-white p-8 lg:p-24 flex flex-col justify-center relative">
        <div className="w-full max-w-sm mx-auto">
          {error && (
            <div className="mb-8 p-5 bg-rose-50 border-2 border-rose-100 rounded-[24px] animate-in fade-in zoom-in-95">
              <div className="flex gap-3 text-rose-600">
                <AlertCircle size={20} className="shrink-0" />
                <div>
                  <div className="text-sm font-black">{error.message}</div>
                  <div className="text-[10px] font-medium mt-1 leading-tight opacity-80">{error.detail}</div>
                </div>
              </div>
            </div>
          )}

          <div className="mb-12">
            <h3 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">
              {isReauth ? 'Session Expired' : 'Secure Access'}
            </h3>
            <p className="text-gray-400 font-medium leading-relaxed">
              {isReauth 
                ? 'Your Google Drive connection has timed out. Please reconnect to continue syncing your data.' 
                : 'Sign in with Google to authorize your private financial vault on Google Drive.'}
            </p>
          </div>

          <div className="space-y-8">
            <button 
              onClick={handleFullAuth}
              disabled={isLoading}
              className={`group w-full relative py-5 border-2 rounded-[32px] font-black transition-all flex items-center justify-center gap-4 text-sm active:scale-[0.98] shadow-sm disabled:opacity-50 overflow-hidden ${
                isReauth 
                ? 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700' 
                : 'bg-white border-gray-100 hover:border-indigo-100 hover:bg-indigo-50/50'
              }`}
            >
              {isLoading ? (
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 border-2 rounded-full animate-spin ${isReauth ? 'border-white/30 border-t-white' : 'border-indigo-600 border-t-transparent'}`}></div>
                  <span>Connecting...</span>
                </div>
              ) : (
                <>
                  {isReauth ? <KeyRound size={20} /> : <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" alt="Google" className="w-6 h-6" />}
                  {isReauth ? 'Reconnect My Drive' : 'Continue with Google'}
                  <div className="absolute right-6 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1">
                    <Sparkles size={18} className={isReauth ? 'text-indigo-200' : 'text-indigo-400'} />
                  </div>
                </>
              )}
            </button>

            <div className="space-y-4 pt-4">
              <div className="flex items-center gap-4 text-gray-400">
                <div className="flex-1 h-px bg-gray-100"></div>
                <span className="text-[10px] font-black uppercase tracking-widest">Included Permissions</span>
                <div className="flex-1 h-px bg-gray-100"></div>
              </div>

              <div className="space-y-3">
                <PermissionBadge icon={<Globe size={14}/>} label="Account Identity" detail="Verified email & profile" />
                <PermissionBadge icon={<HardDrive size={14}/>} label="Drive Access" detail="wealthstream_backup.json only" />
                <PermissionBadge icon={<Shield size={14}/>} label="Privacy First" detail="No 3rd party database access" />
              </div>
            </div>
          </div>

          <div className="mt-24 p-6 bg-emerald-50 rounded-[32px] border border-emerald-100">
            <div className="flex gap-4">
              <div className="p-3 bg-white text-emerald-600 rounded-2xl shadow-sm h-fit"><CheckCircle2 size={20} /></div>
              <div>
                <p className="text-xs font-black text-emerald-900 mb-1 uppercase tracking-tight">Cloud Verified</p>
                <p className="text-[10px] text-emerald-600/70 font-medium leading-relaxed">
                  WealthStream will create a single private file in your Drive. We never see your other files.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const PermissionBadge = ({ icon, label, detail }: { icon: React.ReactNode, label: string, detail: string }) => (
  <div className="flex items-center gap-4 p-4 bg-gray-50/50 border border-gray-100 rounded-2xl">
    <div className="text-indigo-600">{icon}</div>
    <div>
      <div className="text-[11px] font-bold text-gray-900">{label}</div>
      <div className="text-[10px] text-gray-400">{detail}</div>
    </div>
  </div>
);

export default AuthView;
