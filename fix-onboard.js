import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Add states
content = content.replace(
  'const [isOnboarding, setIsOnboarding] = useState(false);\n  const [isLoading, setIsLoading] = useState(true);',
  `const [isOnboarding, setIsOnboarding] = useState(false);\n  const [isLoading, setIsLoading] = useState(true);\n  const [onboardingStep, setOnboardingStep] = useState(1);\n  const [activationCode, setActivationCode] = useState('');\n  const [onboardingProfile, setOnboardingProfile] = useState({ fullName: '', storeName: '', city: '' });`
);

// 2. Replace onboarding block
const oldOnboarding = /if \(isOnboarding\) \{\s*return \(\s*<div className="flex flex-col h-screen bg-\[\#F0F2F5\].*?\}\s*<\/div>\s*\);\s*\}/s;

const newOnboarding = `if (isOnboarding) {
    return (
      <div className="flex flex-col h-screen bg-[#F0F2F5] items-center justify-center p-4 md:p-8 font-sans overflow-y-auto" dir="rtl">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-3xl mx-auto mb-6 shadow-md shadow-blue-600/20">ح</div>
            <h1 className="text-3xl font-bold text-slate-800 mb-3">به حسابدار ساده خوش آمدید</h1>
            <p className="text-slate-600 text-lg max-w-2xl mx-auto">
              {onboardingStep === 1 ? 'برای ورود به سیستم، کد فعال‌سازی خود را وارد کنید.' :
               onboardingStep === 2 ? 'لطفاً اطلاعات کاربری و کسب‌وکار خود را تکمیل کنید.' :
               'برای شروع، لطفاً حوزه کاری خود را مشخص کنید تا سیستم مختص شما آماده شود.'}
            </p>
          </div>

          {onboardingStep === 1 && (
            <div className="max-w-md mx-auto bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm animate-in fade-in slide-in-from-bottom-8">
              <h3 className="text-xl font-bold text-slate-800 mb-6 text-center">تایید شماره موبایل</h3>
              <div className="flex flex-col gap-4">
                <input 
                  type="text" 
                  placeholder="کد ۵ رقمی (مثال: 12345)" 
                  value={activationCode}
                  onChange={e => setActivationCode(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center text-xl tracking-[0.5em] font-mono focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                  dir="ltr"
                />
                <button 
                  onClick={() => {
                    if (activationCode === '12345') {
                      setOnboardingStep(2);
                    } else {
                      alert('کد وارد شده صحیح نیست. (راهنمایی: 12345)');
                    }
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-md active:scale-95 text-lg w-full"
                >
                  تایید و ادامه
                </button>
              </div>
            </div>
          )}

          {onboardingStep === 2 && (
            <div className="max-w-md mx-auto bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm animate-in fade-in slide-in-from-bottom-8">
              <h3 className="text-xl font-bold text-slate-800 mb-6 text-center">تکمیل اطلاعات</h3>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-bold text-slate-600">نام و نام خانوادگی</label>
                  <input type="text" value={onboardingProfile.fullName} onChange={e => setOnboardingProfile({...onboardingProfile, fullName: e.target.value})} className="bg-slate-50 border border-slate-200 rounded-2xl p-3 focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-bold text-slate-600">نام کسب‌وکار</label>
                  <input type="text" value={onboardingProfile.storeName} onChange={e => setOnboardingProfile({...onboardingProfile, storeName: e.target.value})} className="bg-slate-50 border border-slate-200 rounded-2xl p-3 focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-bold text-slate-600">شهر</label>
                  <input type="text" value={onboardingProfile.city} onChange={e => setOnboardingProfile({...onboardingProfile, city: e.target.value})} className="bg-slate-50 border border-slate-200 rounded-2xl p-3 focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <button 
                  onClick={() => {
                    if (onboardingProfile.fullName && onboardingProfile.storeName) {
                      setOnboardingStep(3);
                    } else {
                      alert('لطفاً اطلاعات را کامل کنید');
                    }
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-md active:scale-95 text-lg w-full mt-2"
                >
                  ادامه
                </button>
              </div>
            </div>
          )}

          {onboardingStep === 3 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
              <button 
                onClick={() => { 
                  const newDb = initDBWithBusiness('shop'); 
                  updateProfile(newDb, { ...onboardingProfile, avatarBase64: '', enableInventory: false });
                  setDb(newDb); 
                  setIsOnboarding(false); 
                }}
                className="bg-white p-6 rounded-3xl border-2 border-slate-100 hover:border-blue-500 hover:shadow-lg transition-all text-right group flex items-start gap-5 shadow-sm"
              >
                <div className="p-4 bg-emerald-100 text-emerald-600 rounded-xl group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-white transition-all">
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
                  updateProfile(newDb, { ...onboardingProfile, avatarBase64: '', enableInventory: false });
                  setDb(newDb); 
                  setIsOnboarding(false); 
                }}
                className="bg-white p-6 rounded-3xl border-2 border-slate-100 hover:border-blue-500 hover:shadow-lg transition-all text-right group flex items-start gap-5 shadow-sm"
              >
                <div className="p-4 bg-orange-100 text-orange-600 rounded-xl group-hover:scale-110 group-hover:bg-orange-500 group-hover:text-white transition-all">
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
                  updateProfile(newDb, { ...onboardingProfile, avatarBase64: '', enableInventory: false });
                  setDb(newDb); 
                  setIsOnboarding(false); 
                }}
                className="bg-white p-6 rounded-3xl border-2 border-slate-100 hover:border-blue-500 hover:shadow-lg transition-all text-right group flex items-start gap-5 shadow-sm"
              >
                <div className="p-4 bg-blue-100 text-blue-600 rounded-xl group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all">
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
                  updateProfile(newDb, { ...onboardingProfile, avatarBase64: '', enableInventory: false });
                  setDb(newDb); 
                  setIsOnboarding(false); 
                }}
                className="bg-white p-6 rounded-3xl border-2 border-slate-100 hover:border-blue-500 hover:shadow-lg transition-all text-right group flex items-start gap-5 shadow-sm"
              >
                <div className="p-4 bg-purple-100 text-purple-600 rounded-xl group-hover:scale-110 group-hover:bg-purple-500 group-hover:text-white transition-all">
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
  }`;

content = content.replace(oldOnboarding, newOnboarding);
fs.writeFileSync('src/App.tsx', content);
