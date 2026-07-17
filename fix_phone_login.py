import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# 1. Add states for phone login
state_injection = """  const [isLocked, setIsLocked] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginStep, setLoginStep] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loginCode, setLoginCode] = useState("");
  const [loginError, setLoginError] = useState("");"""
code = code.replace("""  const [isLocked, setIsLocked] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginCode, setLoginCode] = useState("");
  const [loginError, setLoginError] = useState("");""", state_injection)

# 2. Update the login UI
old_login_ui = """  if (!isOnboarding && !isLoggedIn) {
    return (
      <div
        className="flex flex-col h-screen bg-[#F0F2F5] items-center justify-center p-4 md:p-8 font-sans overflow-y-auto"
        dir="rtl"
      >
        <div className="max-w-md mx-auto w-full bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm animate-in fade-in slide-in-from-bottom-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-3xl mx-auto mb-6 shadow-md shadow-blue-600/20">
              ح
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              ورود به حساب کاربری
            </h2>
            <p className="text-slate-500">برای ورود، کد فعال‌سازی خود را وارد کنید.</p>
          </div>
          <div className="flex flex-col gap-4">
            <input
              type="text"
              placeholder="کد فعال‌سازی (مثال: 12345)"
              value={loginCode}
              onChange={(e) => {
                setLoginCode(e.target.value);
                setLoginError("");
              }}
              className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center text-xl tracking-[0.5em] font-mono focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
              dir="ltr"
            />
            <button
              onClick={() => {
                if (loginCode === "12345") {
                  sessionStorage.setItem("isLoggedIn", "true");
                  setIsLoggedIn(true);
                } else {
                  setLoginError("کد وارد شده نامعتبر است.");
                }
              }}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-xl text-lg transition-all shadow-md active:scale-95"
            >
              ورود به برنامه
            </button>
            {loginError && (
              <p className="text-red-500 text-sm font-bold text-center mt-2">
                {loginError}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }"""

new_login_ui = """  if (!isOnboarding && !isLoggedIn) {
    return (
      <div
        className="flex flex-col h-screen bg-[#F0F2F5] items-center justify-center p-4 md:p-8 font-sans overflow-y-auto"
        dir="rtl"
      >
        <div className="max-w-md mx-auto w-full bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm animate-in fade-in slide-in-from-bottom-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-3xl mx-auto mb-6 shadow-md shadow-blue-600/20">
              ح
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              ورود به حساب کاربری
            </h2>
            <p className="text-slate-500">
              {loginStep === 1
                ? "برای ورود، شماره موبایل خود را وارد کنید."
                : `کد فعال‌سازی به شماره ${phoneNumber} ارسال شد.`}
            </p>
          </div>
          <div className="flex flex-col gap-4">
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
                  className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center text-xl font-mono focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                  dir="ltr"
                />
                <button
                  onClick={() => {
                    if (phoneNumber.length >= 10) {
                      setLoginStep(2);
                      setLoginError("");
                    } else {
                      setLoginError("شماره موبایل نامعتبر است.");
                    }
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-xl text-lg transition-all shadow-md active:scale-95"
                >
                  دریافت کد تایید
                </button>
              </>
            ) : (
              <>
                <input
                  type="text"
                  placeholder="کد فعال‌سازی (مثال: 12345)"
                  value={loginCode}
                  onChange={(e) => {
                    setLoginCode(e.target.value);
                    setLoginError("");
                  }}
                  className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center text-xl tracking-[0.5em] font-mono focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                  dir="ltr"
                />
                <button
                  onClick={() => {
                    if (loginCode === "12345") {
                      sessionStorage.setItem("isLoggedIn", "true");
                      setIsLoggedIn(true);
                      setLoginStep(1);
                      setLoginCode("");
                    } else {
                      setLoginError("کد وارد شده نامعتبر است.");
                    }
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-xl text-lg transition-all shadow-md active:scale-95"
                >
                  ورود به برنامه
                </button>
                <button
                  onClick={() => {
                    setLoginStep(1);
                    setLoginCode("");
                    setLoginError("");
                  }}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl transition-all"
                >
                  تغییر شماره موبایل
                </button>
              </>
            )}
            {loginError && (
              <p className="text-red-500 text-sm font-bold text-center mt-2">
                {loginError}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }"""
code = code.replace(old_login_ui, new_login_ui)

with open('src/App.tsx', 'w') as f:
    f.write(code)
