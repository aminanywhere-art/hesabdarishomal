import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Imports
lucide_imports = "Info, LayoutDashboard, TrendingUp, TrendingDown, Wallet, CreditCard, Activity, ChevronDown, ChevronUp, FolderOpen, Tag, PlusCircle, CheckCircle2, Store, Utensils, Wrench, Factory, RotateCcw, ArrowRightLeft, Trash2, Edit, User, LogOut, Download, Camera, X, Package, Plus, Minus, ArrowRight, Lock, Settings, Shield, Type, Upload, Database, AlertTriangle"
code = re.sub(r'import \{[^}]+\} from \'lucide-react\';', f'import {{ {lucide_imports} }} from \'lucide-react\';', code)

# 2. Add states
states_injection = """
  const [activeProfileTab, setActiveProfileTab] = useState<'profile' | 'settings'>('profile');
  const [settingsTextSize, setSettingsTextSize] = useState<'small' | 'standard' | 'large'>('standard');
  const [settingsAppLock, setSettingsAppLock] = useState(false);
  const [settingsPinCode, setSettingsPinCode] = useState('');
  
  const [isLocked, setIsLocked] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);
"""
code = code.replace("const [profileCurrency, setProfileCurrency] = useState('تومان');", "const [profileCurrency, setProfileCurrency] = useState('تومان');\n" + states_injection)

# 3. Load settings in useEffect
use_effect_load = """
        setProfileEnableInventory(database.profile.enableInventory || false);
        setProfileCurrency(database.profile.currency || 'تومان');
      }
      if (database.settings) {
        setSettingsTextSize(database.settings.textSize || 'standard');
        setSettingsAppLock(database.settings.appLock || false);
        setSettingsPinCode(database.settings.pinCode || '');
        if (database.settings.appLock && database.settings.pinCode) {
          setIsLocked(true);
        }
      }
"""
code = code.replace("""
        setProfileEnableInventory(database.profile.enableInventory || false);
        setProfileCurrency(database.profile.currency || 'تومان');
      }
""", use_effect_load)

# 4. UseEffect for text size
text_size_effect = """
  useEffect(() => {
    if (settingsTextSize === 'small') {
      document.documentElement.style.fontSize = '14px';
    } else if (settingsTextSize === 'large') {
      document.documentElement.style.fontSize = '18px';
    } else {
      document.documentElement.style.fontSize = '16px';
    }
  }, [settingsTextSize]);
"""
code = code.replace("useEffect(() => {", text_size_effect + "\n  useEffect(() => {", 1)


# 5. Handlers
handlers = """
  const handleSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;
    
    if (settingsAppLock && settingsPinCode.length !== 4) {
      alert("پین کد باید ۴ رقم باشد.");
      return;
    }
    
    const newDb = { ...db };
    newDb.settings = {
      textSize: settingsTextSize,
      appLock: settingsAppLock,
      pinCode: settingsPinCode
    };
    newDb.profile = {
      ...(newDb.profile || { fullName: '', storeName: '', city: '', avatarBase64: '' }),
      currency: profileCurrency
    };

    localStorage.setItem('gl_business_db', JSON.stringify(newDb));
    setDb(newDb);
    setProfileSuccessMsg('تنظیمات با موفقیت ذخیره شد!');
    setTimeout(() => setProfileSuccessMsg(''), 3000);
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const json = JSON.parse(event.target?.result as string);
          if (json && json.groups && json.ledgers) {
            localStorage.setItem('gl_business_db', JSON.stringify(json));
            window.location.reload();
          } else {
            alert('فایل نامعتبر است.');
          }
        } catch (error) {
          alert('خطا در خواندن فایل.');
        }
      };
      reader.readAsText(file);
    }
  };
"""
code = code.replace("const handleProfileSubmit = (e: React.FormEvent) => {", handlers + "\n  const handleProfileSubmit = (e: React.FormEvent) => {")

# 6. Lock screen
lock_screen = """
  if (isLocked) {
    return (
      <div className="flex flex-col h-screen items-center justify-center bg-[#F0F2F5] font-sans" dir="rtl">
        <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-sm flex flex-col items-center animate-in zoom-in-95">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-800 mb-2">قفل برنامه</h2>
          <p className="text-sm font-medium text-slate-500 mb-8 text-center">لطفاً پین‌کد ۴ رقمی خود را وارد کنید</p>
          
          <input 
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            value={enteredPin}
            onChange={(e) => {
              const val = e.target.value.replace(/\\D/g, '');
              setEnteredPin(val);
              setPinError(false);
              if (val.length === 4) {
                if (val === settingsPinCode) {
                  setIsLocked(false);
                  setEnteredPin('');
                } else {
                  setPinError(true);
                  setEnteredPin('');
                }
              }
            }}
            className={`w-full bg-slate-50 border-2 ${pinError ? 'border-red-500 text-red-600' : 'border-slate-200 text-slate-800'} rounded-2xl p-4 text-center text-3xl tracking-[1em] font-mono focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-sm`}
            placeholder="••••"
            autoFocus
          />
          {pinError && <p className="text-red-500 text-sm font-bold mt-4 animate-bounce">پین‌کد اشتباه است!</p>}
        </div>
      </div>
    );
  }

  if (isOnboarding) {
"""
code = code.replace("if (isOnboarding) {", lock_screen)


# 7. Modal redesign with tabs
old_modal_header = """<div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50">
              <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                پروفایل کاربری
              </h2>
              <button onClick={() => setIsProfileModalOpen(false)} className="text-slate-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-xl">
                <X className="w-5 h-5" />
              </button>
            </div>"""

new_modal_header = """<div className="flex flex-col border-b border-slate-100 bg-slate-50">
              <div className="flex justify-between items-center p-5 pb-3">
                <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-600" />
                  مدیریت حساب
                </h2>
                <button onClick={() => setIsProfileModalOpen(false)} className="text-slate-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-xl">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex px-5 gap-4">
                <button 
                  onClick={() => setActiveProfileTab('profile')}
                  className={`pb-3 text-sm font-bold transition-colors relative ${activeProfileTab === 'profile' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  پروفایل من
                  {activeProfileTab === 'profile' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full"></div>}
                </button>
                <button 
                  onClick={() => setActiveProfileTab('settings')}
                  className={`pb-3 text-sm font-bold transition-colors relative ${activeProfileTab === 'settings' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  تنظیمات برنامه
                  {activeProfileTab === 'settings' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full"></div>}
                </button>
              </div>
            </div>"""
code = code.replace(old_modal_header, new_modal_header)


# Remove old currency block from Profile form
currency_ui_old = """              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-600">واحد پول</label>
                <div className="relative">
                  <select value={profileCurrency} onChange={e => setProfileCurrency(e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-800">
                    <option value="تومان">تومان</option>
                    <option value="ریال">ریال</option>
                  </select>
                </div>
              </div>
"""
code = code.replace(currency_ui_old, "")

# Conditional render inside Modal body
profile_form_start = """<form onSubmit={handleProfileSubmit} className="flex flex-col flex-1 overflow-hidden"><div className="overflow-y-auto flex-1 p-4 pb-10 flex flex-col gap-5">"""
code = code.replace(profile_form_start, """{activeProfileTab === 'profile' ? (<form onSubmit={handleProfileSubmit} className="flex flex-col flex-1 overflow-hidden"><div className="overflow-y-auto flex-1 p-4 pb-10 flex flex-col gap-5">""")


settings_ui = """</form>) : (
  <form onSubmit={handleSettingsSubmit} className="flex flex-col flex-1 overflow-hidden">
    <div className="overflow-y-auto flex-1 p-4 pb-10 flex flex-col gap-6">
      
      {/* Preferences Section */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
        <h3 className="text-xs font-black text-slate-400 mb-4 flex items-center gap-1.5"><Type className="w-4 h-4"/> شخصی‌سازی</h3>
        
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-700">واحد پول</label>
            <div className="relative">
              <select value={profileCurrency} onChange={e => setProfileCurrency(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-800">
                <option value="تومان">تومان</option>
                <option value="ریال">ریال</option>
              </select>
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-700">اندازه متن</label>
            <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200">
              <button type="button" onClick={() => setSettingsTextSize('small')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${settingsTextSize === 'small' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>کوچک</button>
              <button type="button" onClick={() => setSettingsTextSize('standard')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${settingsTextSize === 'standard' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>استاندارد</button>
              <button type="button" onClick={() => setSettingsTextSize('large')} className={`flex-1 py-2 rounded-lg text-base font-bold transition-all ${settingsTextSize === 'large' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>بزرگ</button>
            </div>
          </div>
        </div>
      </div>

      {/* Security Section */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
        <h3 className="text-xs font-black text-slate-400 mb-4 flex items-center gap-1.5"><Shield className="w-4 h-4"/> امنیت</h3>
        
        <label className="flex justify-between items-center cursor-pointer">
          <div>
            <p className="text-sm font-bold text-slate-800">قفل برنامه (پین‌کد)</p>
            <p className="text-xs text-slate-500 mt-1">هنگام ورود به برنامه رمز عبور بخواه</p>
          </div>
          <div className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors ${settingsAppLock ? 'bg-blue-600' : 'bg-slate-300'}`}>
            <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${settingsAppLock ? '-translate-x-5' : 'translate-x-0'}`}></div>
          </div>
          <input type="checkbox" className="hidden" checked={settingsAppLock} onChange={e => {
            setSettingsAppLock(e.target.checked);
            if (!e.target.checked) setSettingsPinCode('');
          }} />
        </label>
        
        {settingsAppLock && (
          <div className="mt-4 pt-4 border-t border-slate-100 animate-in slide-in-from-top-2">
            <label className="text-xs font-bold text-slate-700 mb-2 block">پین‌کد ۴ رقمی</label>
            <input 
              type="password" 
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={4}
              value={settingsPinCode} 
              onChange={e => setSettingsPinCode(e.target.value.replace(/\\D/g, ''))} 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-center text-xl tracking-[0.5em] font-mono focus:ring-2 focus:ring-blue-500 outline-none text-slate-800" 
              placeholder="••••"
              required
            />
          </div>
        )}
      </div>

      {/* Data Management Section */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
        <h3 className="text-xs font-black text-slate-400 mb-4 flex items-center gap-1.5"><Database className="w-4 h-4"/> مدیریت داده‌ها</h3>
        
        <div className="flex flex-col gap-3">
          <button type="button" onClick={handleBackup} className="w-full bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold py-3 px-4 rounded-xl text-sm transition-all flex items-center justify-between group">
            <div className="flex items-center gap-2">
              <Download className="w-4 h-4 text-blue-500 group-hover:scale-110 transition-transform" />
              پشتیبان‌گیری (دانلود فایل)
            </div>
            <ArrowRight className="w-4 h-4 opacity-50" />
          </button>
          
          <label className="w-full bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold py-3 px-4 rounded-xl text-sm transition-all flex items-center justify-between group cursor-pointer">
            <div className="flex items-center gap-2">
              <Upload className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
              بازیابی اطلاعات (Restore)
              <input type="file" accept=".json" className="hidden" onChange={handleRestore} />
            </div>
            <ArrowRight className="w-4 h-4 opacity-50" />
          </label>
          
          <button type="button" onClick={handleReset} className="w-full bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 font-bold py-3 px-4 rounded-xl text-sm transition-all flex items-center justify-between group mt-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 group-hover:scale-110 transition-transform" />
              حذف کامل اطلاعات (ریست کارخانه)
            </div>
          </button>
        </div>
      </div>

    </div>
    
    <div className="p-4 border-t border-slate-100 flex gap-2 bg-slate-50 pt-3">
      <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition-all shadow-md active:scale-95 flex items-center justify-center gap-2">
        <CheckCircle2 className="w-5 h-5" />
        ذخیره تنظیمات
      </button>
    </div>
    {profileSuccessMsg && <p className="text-xs font-bold text-emerald-600 text-center pb-2 bg-slate-50 -mt-2">{profileSuccessMsg}</p>}
  </form>
)}
"""

old_profile_footer = """<div className="p-4 border-t border-slate-100 flex gap-2 bg-slate-50 pt-2">
                <button type="button" onClick={handleBackup} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-sm active:scale-95 flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" />
                  پشتیبان‌گیری
                </button>
                <button type="button" onClick={handleReset} className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-sm active:scale-95 flex items-center justify-center gap-2">
                  <LogOut className="w-4 h-4" />
                  خروج و ریست
                </button>
              </div>
            </form>"""
code = code.replace(old_profile_footer, "</form>" + settings_ui)


with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(code)

print("done")
