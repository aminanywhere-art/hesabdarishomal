import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

// Update state imports and variables
if (!content.includes('const [onboardingStep, setOnboardingStep]')) {
  content = content.replace(
    'const [isOnboarding, setIsOnboarding] = useState(false);',
    `const [isOnboarding, setIsOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [activationCode, setActivationCode] = useState("");
  const [activationError, setActivationError] = useState("");
  const [onboardFullName, setOnboardFullName] = useState("");
  const [onboardStoreName, setOnboardStoreName] = useState("");
  const [onboardCity, setOnboardCity] = useState("");`
  );
}

// Replace the onboarding UI
const onboardingOldStart = 'if (isOnboarding) {';
const onboardingOldEnd = 'if (!db) return null;';

const oldOnboardingRegex = /if \(isOnboarding\) \{[\s\S]*?\}\s*if \(\!db\) return null;/;

const newOnboarding = `if (isOnboarding) {
    return (
      <div className="flex flex-col h-screen bg-[#F0F2F5] items-center justify-center p-4 md:p-8 font-sans overflow-y-auto" dir="rtl">
        <div className="max-w-4xl w-full py-8">
          <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-3xl mx-auto mb-6 shadow-md shadow-blue-600/20">ح</div>
            <h1 className="text-3xl font-bold text-slate-800 mb-3">به حسابدار ساده خوش آمدید</h1>
            <p className="text-slate-600 text-lg max-w-2xl mx-auto">
              {onboardingStep === 1 && "برای شروع لطفاً کد فعال‌سازی خود را وارد کنید."}
              {onboardingStep === 2 && "لطفاً اطلاعات کاربری خود را تکمیل کنید."}
              {onboardingStep === 3 && "برای شروع، لطفاً حوزه کاری خود را مشخص کنید تا حساب‌ها و دسته‌بندی‌ها را مختص کسب‌و‌کار شما آماده کنیم."}
            </p>
          </div>

          {onboardingStep === 1 && (
            <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm max-w-md mx-auto animate-in fade-in slide-in-from-bottom-8">
              <h2 className="text-xl font-bold text-slate-800 mb-6 text-center">کد فعال‌سازی</h2>
              <div className="flex flex-col gap-4">
                <input 
                  type="text" 
                  value={activationCode}
                  onChange={e => { setActivationCode(e.target.value); setActivationError(""); }}
                  placeholder="مثال: 12345"
                  className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center text-2xl tracking-widest font-bold focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 transition-colors"
                  dir="ltr"
                  maxLength={5}
                />
                {activationError && <p className="text-red-500 text-sm text-center font-bold">{activationError}</p>}
                <button 
                  onClick={() => {
                    if (activationCode === "12345") setOnboardingStep(2);
                    else setActivationError("کد وارد شده نامعتبر است.");
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl text-lg transition-all shadow-md active:scale-95 mt-2"
                >
                  تایید و ادامه
                </button>
              </div>
            </div>
          )}

          {onboardingStep === 2 && (
            <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm max-w-md mx-auto animate-in fade-in slide-in-from-bottom-8">
              <h2 className="text-xl font-bold text-slate-800 mb-6 text-center">اطلاعات شما</h2>
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-slate-600">نام و نام خانوادگی</label>
                  <input type="text" value={onboardFullName} onChange={e => setOnboardFullName(e.target.value)} className="bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-slate-600">نام کسب و کار</label>
                  <input type="text" value={onboardStoreName} onChange={e => setOnboardStoreName(e.target.value)} className="bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 transition-colors" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-slate-600">شهر (اختیاری)</label>
                  <input type="text" value={onboardCity} onChange={e => setOnboardCity(e.target.value)} className="bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 transition-colors" />
                </div>
                <button 
                  onClick={() => {
                    if (onboardFullName && onboardStoreName) setOnboardingStep(3);
                  }}
                  disabled={!onboardFullName || !onboardStoreName}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-4 rounded-2xl text-lg transition-all shadow-md active:scale-95 mt-2"
                >
                  مرحله بعد
                </button>
              </div>
            </div>
          )}

          {onboardingStep === 3 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
              <button 
                onClick={() => { 
                  const newDb = initDBWithBusiness('shop');
                  newDb.profile = { fullName: onboardFullName, storeName: onboardStoreName, city: onboardCity, avatarBase64: "", enableInventory: false };
                  updateProfile(newDb, newDb.profile);
                  setDb(newDb); 
                  setIsOnboarding(false); 
                }}
                className="bg-white p-6 rounded-[2rem] border-2 border-slate-100 hover:border-blue-500 hover:shadow-lg transition-all text-right group flex items-start gap-5 shadow-sm"
              >
                <div className="p-4 bg-emerald-100 text-emerald-600 rounded-2xl group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                  <Store className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">فروشگاهی / مغازه</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">سوپرمارکت، پوشاک، لوازم خانگی و سایر مشاغلی که کالا می‌فروشند.</p>
                </div>
              </button>

              <button 
                onClick={() => { 
                  const newDb = initDBWithBusiness('restaurant');
                  newDb.profile = { fullName: onboardFullName, storeName: onboardStoreName, city: onboardCity, avatarBase64: "", enableInventory: false };
                  updateProfile(newDb, newDb.profile);
                  setDb(newDb); 
                  setIsOnboarding(false); 
                }}
                className="bg-white p-6 rounded-[2rem] border-2 border-slate-100 hover:border-blue-500 hover:shadow-lg transition-all text-right group flex items-start gap-5 shadow-sm"
              >
                <div className="p-4 bg-orange-100 text-orange-600 rounded-2xl group-hover:scale-110 group-hover:bg-orange-500 group-hover:text-white transition-all">
                  <Utensils className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">رستوران / کافه</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">رستوران‌ها، فست‌فودها، کافی‌شاپ‌ها و تهیه غذا.</p>
                </div>
              </button>

              <button 
                onClick={() => { 
                  const newDb = initDBWithBusiness('service');
                  newDb.profile = { fullName: onboardFullName, storeName: onboardStoreName, city: onboardCity, avatarBase64: "", enableInventory: false };
                  updateProfile(newDb, newDb.profile);
                  setDb(newDb); 
                  setIsOnboarding(false); 
                }}
                className="bg-white p-6 rounded-[2rem] border-2 border-slate-100 hover:border-blue-500 hover:shadow-lg transition-all text-right group flex items-start gap-5 shadow-sm"
              >
                <div className="p-4 bg-blue-100 text-blue-600 rounded-2xl group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <Wrench className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">خدماتی</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">آرایشگاه، تعمیرگاه، شرکت‌های خدماتی و مشاوره‌ای.</p>
                </div>
              </button>

              <button 
                onClick={() => { 
                  const newDb = initDBWithBusiness('production');
                  newDb.profile = { fullName: onboardFullName, storeName: onboardStoreName, city: onboardCity, avatarBase64: "", enableInventory: false };
                  updateProfile(newDb, newDb.profile);
                  setDb(newDb); 
                  setIsOnboarding(false); 
                }}
                className="bg-white p-6 rounded-[2rem] border-2 border-slate-100 hover:border-blue-500 hover:shadow-lg transition-all text-right group flex items-start gap-5 shadow-sm"
              >
                <div className="p-4 bg-purple-100 text-purple-600 rounded-2xl group-hover:scale-110 group-hover:bg-purple-500 group-hover:text-white transition-all">
                  <Factory className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">کارگاه تولیدی</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">کارگاه‌های خیاطی، نجاری، تولیدی کفش و سایر صنایع کوچک.</p>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!db) return null;`;

content = content.replace(oldOnboardingRegex, newOnboarding);

// Make sure updateProfile is imported
if (!content.includes('import { Info, getDB, addLedger, addSubsidiary, initDBWithBusiness, clearDB, addTransaction, deleteTransaction, updateSubsidiary, deleteSubsidiary, updateTransaction, updateProfile')) {
  // It is already imported at the top, I can see it in a previous grep
}

fs.writeFileSync('src/App.tsx', content);
