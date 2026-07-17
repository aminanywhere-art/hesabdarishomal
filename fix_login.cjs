const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const badLoginPart = `            <p className="text-slate-500">
              {loginStep === 1
                ? "برای ورود، شماره موبایل خود را وارد کنید."
                : \`کد فعال‌سازی به شماره \${phoneNumber} ارسال شد.\`}
            </p>
          </div>
                  </>
                ) : (
              <>
                <input`;

const goodLoginPart = `            <p className="text-slate-500">
              {loginStep === 1
                ? "برای ورود، شماره موبایل خود را وارد کنید."
                : \`کد فعال‌سازی به شماره \${phoneNumber} ارسال شد.\`}
            </p>
          </div>
          {loginStep === 1 ? (
              <>
                <input
                  type="tel"
                  placeholder="شماره موبایل (مثال: 09123456789)"
                  value={phoneNumber}
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    setLoginError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      document.getElementById('btn-login-step1')?.click();
                    }
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center text-xl tracking-widest focus:ring-2 focus:ring-blue-500 outline-none transition-colors mb-4"
                  dir="ltr"
                />
                <button
                  onClick={() => {
                    if (phoneNumber.length >= 10) {
                      setLoginStep(2);
                      setLoginCode("");
                    } else {
                      setLoginError("شماره موبایل نامعتبر است.");
                    }
                  }}
                  id="btn-login-step1"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-xl text-lg transition-all shadow-md active:scale-95"
                >
                  دریافت کد ورود
                </button>
              </>
            ) : (
              <>
                <input`;

content = content.replace(badLoginPart, goodLoginPart);
fs.writeFileSync('src/App.tsx', content);
