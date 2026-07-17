import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# 1. Add states
state_injection = """  const [isLocked, setIsLocked] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginCode, setLoginCode] = useState("");
  const [loginError, setLoginError] = useState("");"""
code = code.replace("  const [isLocked, setIsLocked] = useState(false);", state_injection)

# 2. Add checking to useEffect
effect_replace = """    const database = getDB();
    const sessionLogged = sessionStorage.getItem("isLoggedIn") === "true";
    setIsLoggedIn(sessionLogged);"""
code = code.replace("    const database = getDB();", effect_replace)


# 3. Add handleLogout function
reset_func = """  const handleLogout = () => {
    if (window.confirm("آیا از حساب کاربری خود خارج می‌شوید؟")) {
      sessionStorage.removeItem("isLoggedIn");
      setIsLoggedIn(false);
    }
  };

  const handleReset = () => {"""
code = code.replace("  const handleReset = () => {", reset_func)

# 4. Inject login UI before isOnboarding
login_ui = """  if (isOnboarding) {
    return (
      <div
        className="flex flex-col h-screen bg-[#F0F2F5] items-center justify-center p-4 md:p-8 font-sans overflow-y-auto"
        dir="rtl"
      >
        <div className="max-w-4xl w-full">"""

login_injection = """  if (!isOnboarding && !isLoggedIn) {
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
  }

  if (isOnboarding) {
    return (
      <div
        className="flex flex-col h-screen bg-[#F0F2F5] items-center justify-center p-4 md:p-8 font-sans overflow-y-auto"
        dir="rtl"
      >
        <div className="max-w-4xl w-full">"""

code = code.replace(login_ui, login_injection)

# 5. Add Logout button before Reset button
logout_button = """                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full bg-orange-50 hover:bg-orange-100 text-orange-600 border border-orange-100 font-bold py-3 px-4 rounded-xl text-sm transition-all flex items-center justify-between group mt-4"
                      >
                        <div className="flex items-center gap-2">
                          <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
                          خروج از حساب کاربری
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={handleReset}"""

code = code.replace("""                      <button
                        type="button"
                        onClick={handleReset}""", logout_button)

# Also import LogOut from lucide-react if not imported
if "LogOut" not in code:
    code = code.replace("AlertTriangle,", "AlertTriangle, LogOut,")
    
with open('src/App.tsx', 'w') as f:
    f.write(code)
