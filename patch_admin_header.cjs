const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const oldH1 = /<h1 className="font-bold text-base md:text-lg tracking-tight">\s*\{db\.profile\?\.storeName \|\| "حسابدار ساده من"\}\s*<\/h1>/;
const newH1 = `<h1 onClick={handleLogoClick} className="font-bold text-base md:text-lg tracking-tight cursor-pointer select-none">
                {db.profile?.storeName || "حسابدار ساده من"}
              </h1>`;
content = content.replace(oldH1, newH1);

const oldProfile = /<p className="text-slate-500 text-xs mt-0\.5">\s*\{db\.profile\?\.fullName \|\| "کسب‌وکار من"\}\s*<\/p>/;
const newProfile = `<p className="text-slate-500 text-xs mt-0.5">
                {db.profile?.fullName || "کسب‌وکار من"}
              </p>
              {isAdminMode && (
                <button
                  onClick={() => setIsAdminMode(false)}
                  className="mt-1 bg-red-100 text-red-600 hover:bg-red-200 px-2 py-0.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 shadow-sm"
                >
                  🔒 خروج از مدیریت
                </button>
              )}`;
content = content.replace(oldProfile, newProfile);

fs.writeFileSync('src/App.tsx', content);
