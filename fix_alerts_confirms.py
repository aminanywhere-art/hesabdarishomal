import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# 1. Add new states
state_injection = """  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [onboardError, setOnboardError] = useState("");
  const [txError, setTxError] = useState("");
  const [restoreError, setRestoreError] = useState("");"""
code = code.replace("  const [txToDelete, setTxToDelete] = useState<string | null>(null);", state_injection + "\n  const [txToDelete, setTxToDelete] = useState<string | null>(null);")

# 2. Fix onboarding step 2 alert
old_onboard_step_2 = """                  onClick={() => {
                    if (onboardFullName && onboardStoreName) {
                      setOnboardingStep(3);
                    } else {
                      alert("لطفاً اطلاعات را کامل کنید");
                    }
                  }}"""
new_onboard_step_2 = """                  onClick={() => {
                    if (onboardFullName && onboardStoreName) {
                      setOnboardingStep(3);
                      setOnboardError("");
                    } else {
                      setOnboardError("لطفاً اطلاعات را کامل کنید");
                    }
                  }}"""
code = code.replace(old_onboard_step_2, new_onboard_step_2)

# Also add onboardError display
old_onboard_step_2_ui = """                <button
                  onClick={() => {"""
new_onboard_step_2_ui = """                {onboardError && (
                  <p className="text-red-500 text-sm font-bold text-center mt-1">
                    {onboardError}
                  </p>
                )}
                <button
                  onClick={() => {"""
code = code.replace(old_onboard_step_2_ui, new_onboard_step_2_ui)

# 3. Fix tx submit alert
code = code.replace('alert("لطفاً مبلغ معتبری وارد کنید.");', 'setTxError("لطفاً مبلغ معتبری وارد کنید.");')

# Add txError display
old_tx_submit_ui = """                    <button
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition-all shadow-md active:scale-95"
                    >
                      ثبت تراکنش
                    </button>"""
new_tx_submit_ui = """                    {txError && (
                      <p className="text-red-500 text-sm font-bold text-center -mt-1 mb-1">
                        {txError}
                      </p>
                    )}
                    <button
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition-all shadow-md active:scale-95"
                    >
                      ثبت تراکنش
                    </button>"""
code = code.replace(old_tx_submit_ui, new_tx_submit_ui)

# Also clear txError on success
code = code.replace('setTxSuccessMsg("تراکنش با موفقیت ثبت شد!");', 'setTxSuccessMsg("تراکنش با موفقیت ثبت شد!");\n      setTxError("");')


# 4. Fix settings AppLock alert
old_settings_submit = """  const handleSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;
    if (settingsAppLock && settingsPinCode.length !== 4) {
      alert("پین کد باید ۴ رقم باشد.");
      return;
    }"""
new_settings_submit = """  const handleSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;
    if (settingsAppLock && settingsPinCode.length !== 4) {
      setSettingsError("پین کد باید ۴ رقم باشد.");
      return;
    }
    setSettingsError("");"""
code = code.replace(old_settings_submit, new_settings_submit)

# Add settingsError display
old_settings_ui = """                        )}
                      </div>
                    </div>"""
new_settings_ui = """                        )}
                        {settingsError && (
                          <p className="text-red-500 text-sm font-bold mt-2">
                            {settingsError}
                          </p>
                        )}
                      </div>
                    </div>"""
# Need to be precise where to put it. Let's find the pinCode input block.
old_pin_input = """                            onChange={(e) =>
                              setSettingsPinCode(
                                e.target.value.replace(/\D/g, ""),
                              )
                            }
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-center text-lg tracking-[0.5em] font-mono focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                            dir="ltr"
                          />
                        )}
                      </div>"""
new_pin_input = """                            onChange={(e) =>
                              setSettingsPinCode(
                                e.target.value.replace(/\D/g, ""),
                              )
                            }
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-center text-lg tracking-[0.5em] font-mono focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                            dir="ltr"
                          />
                        )}
                        {settingsError && (
                          <p className="text-red-500 text-sm font-bold mt-2">
                            {settingsError}
                          </p>
                        )}
                      </div>"""
code = code.replace(old_pin_input, new_pin_input)

# 5. Fix restore alert
code = code.replace('alert("فایل نامعتبر است.");', 'setRestoreError("فایل نامعتبر است.");\n            setTimeout(() => setRestoreError(""), 3000);')
code = code.replace('alert("خطا در خواندن فایل.");', 'setRestoreError("خطا در خواندن فایل.");\n          setTimeout(() => setRestoreError(""), 3000);')

old_restore_ui = """                      <label className="w-full bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold py-3 px-4 rounded-xl text-sm transition-all flex items-center justify-between group cursor-pointer">
                        <div className="flex items-center gap-2">
                          <Upload className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
                          بازیابی اطلاعات (Restore)"""
new_restore_ui = """                      {restoreError && (
                        <p className="text-red-500 text-xs font-bold text-center mt-1 mb-1">{restoreError}</p>
                      )}
                      <label className="w-full bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold py-3 px-4 rounded-xl text-sm transition-all flex items-center justify-between group cursor-pointer">
                        <div className="flex items-center gap-2">
                          <Upload className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
                          بازیابی اطلاعات (Restore)"""
code = code.replace(old_restore_ui, new_restore_ui)

# 6. Fix handleLogout and handleReset 
old_handle_logout = """  const handleLogout = () => {
    if (window.confirm("آیا از حساب کاربری خود خارج می‌شوید؟")) {
      sessionStorage.removeItem("isLoggedIn");
      setIsLoggedIn(false);
    }
  };

  const handleReset = () => {
    if (
      window.confirm(
        "آیا مطمئن هستید؟ با خروج از حساب تمامی اطلاعات شما حذف خواهد شد.",
      )
    ) {
      localStorage.removeItem("GL_Business_DB");
      localStorage.removeItem("gl_business_db");
      window.location.reload();
    }
  };"""
new_handle_logout = """  const handleLogout = () => {
    setIsLogoutConfirmOpen(true);
  };

  const executeLogout = () => {
    sessionStorage.removeItem("isLoggedIn");
    setIsLoggedIn(false);
    setIsLogoutConfirmOpen(false);
    window.location.reload();
  };

  const handleReset = () => {
    setIsResetConfirmOpen(true);
  };

  const executeReset = () => {
    localStorage.removeItem("GL_Business_DB");
    localStorage.removeItem("gl_business_db");
    window.location.reload();
  };"""
code = code.replace(old_handle_logout, new_handle_logout)

# 7. Add modals for Logout and Reset
modals_ui = """
      {/* مودال خروج از حساب */}
      {isLogoutConfirmOpen && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative">
            <h3 className="font-bold text-lg text-slate-800 mb-2">خروج از حساب</h3>
            <p className="text-sm text-slate-600 mb-6">آیا از حساب کاربری خود خارج می‌شوید؟</p>
            <div className="flex gap-3">
              <button onClick={() => setIsLogoutConfirmOpen(false)} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold">انصراف</button>
              <button onClick={executeLogout} className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold">بله، خارج شو</button>
            </div>
          </div>
        </div>
      )}

      {/* مودال حذف کامل اطلاعات */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative">
            <h3 className="font-bold text-lg text-slate-800 mb-2">حذف کامل اطلاعات</h3>
            <p className="text-sm text-red-600 mb-6 leading-relaxed">آیا مطمئن هستید؟ با انجام این کار، <strong>تمامی اطلاعات</strong> شما برای همیشه حذف خواهد شد.</p>
            <div className="flex gap-3">
              <button onClick={() => setIsResetConfirmOpen(false)} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold">انصراف</button>
              <button onClick={executeReset} className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold">بله، حذف کن</button>
            </div>
          </div>
        </div>
      )}
"""
target_insertion = "    </div>\n  );\n}"
code = code.replace(target_insertion, modals_ui + "\n" + target_insertion)

with open('src/App.tsx', 'w') as f:
    f.write(code)

