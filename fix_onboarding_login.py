import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Replace the onboarding step 1 UI with the new phone number UI
old_onboarding_step_1 = """          {onboardingStep === 1 && (
            <div className="max-w-md mx-auto bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm animate-in fade-in slide-in-from-bottom-8">
              <h3 className="text-xl font-bold text-slate-800 mb-6 text-center">
                تایید شماره موبایل
              </h3>
              <div className="flex flex-col gap-4">
                <input
                  type="text"
                  placeholder="کد ۵ رقمی (مثال: 12345)"
                  value={activationCode}
                  onChange={(e) => setActivationCode(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center text-xl tracking-[0.5em] font-mono focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                  dir="ltr"
                />
                <button
                  onClick={() => {
                    if (activationCode === "12345") {
                      setOnboardingStep(2);
                    } else {
                      setActivationError(
                        "کد وارد شده صحیح نیست. (راهنمایی: 12345)",
                      );
                    }
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-xl text-lg transition-all shadow-md active:scale-95"
                >
                  تایید و ادامه
                </button>
                {activationError && (
                  <p className="text-red-500 text-sm font-bold text-center mt-2">
                    {activationError}
                  </p>
                )}
              </div>
            </div>
          )}"""

new_onboarding_step_1 = """          {onboardingStep === 1 && (
            <div className="max-w-md mx-auto bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm animate-in fade-in slide-in-from-bottom-8">
              <h3 className="text-xl font-bold text-slate-800 mb-6 text-center">
                تایید شماره موبایل
              </h3>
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
                      value={activationCode}
                      onChange={(e) => {
                        setActivationCode(e.target.value);
                        setActivationError("");
                      }}
                      className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center text-xl tracking-[0.5em] font-mono focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                      dir="ltr"
                    />
                    <button
                      onClick={() => {
                        if (activationCode === "12345") {
                          setOnboardingStep(2);
                        } else {
                          setActivationError(
                            "کد وارد شده صحیح نیست. (راهنمایی: 12345)"
                          );
                        }
                      }}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-xl text-lg transition-all shadow-md active:scale-95"
                    >
                      تایید و ادامه
                    </button>
                    <button
                      onClick={() => {
                        setLoginStep(1);
                        setActivationCode("");
                        setActivationError("");
                      }}
                      className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-xl transition-all"
                    >
                      تغییر شماره موبایل
                    </button>
                  </>
                )}
                {(activationError || loginError) && (
                  <p className="text-red-500 text-sm font-bold text-center mt-2">
                    {activationError || loginError}
                  </p>
                )}
              </div>
            </div>
          )}"""

code = code.replace(old_onboarding_step_1, new_onboarding_step_1)

with open('src/App.tsx', 'w') as f:
    f.write(code)

