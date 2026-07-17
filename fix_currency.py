import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Fix handleSettingsSubmit
old_settings = """    const newDb = { ...db };
    newDb.settings = {
      textSize: settingsTextSize,
      appLock: settingsAppLock,
      pinCode: settingsPinCode,
    };
    newDb.profile = {
      ...(newDb.profile || {
        fullName: "",
        storeName: "",
        city: "",
        avatarBase64: "",
      }),
      currency: profileCurrency,
    };
    localStorage.setItem("gl_business_db", JSON.stringify(newDb));
    setDb(newDb);"""

new_settings = """    const newDb = { ...db };
    
    // Check for currency change
    const oldCurrency = db.profile?.currency || "تومان";
    if (oldCurrency !== profileCurrency && newDb.transactions) {
      if (oldCurrency === "تومان" && profileCurrency === "ریال") {
        newDb.transactions = newDb.transactions.map(tx => ({
          ...tx,
          amount: tx.amount * 10
        }));
      } else if (oldCurrency === "ریال" && profileCurrency === "تومان") {
        newDb.transactions = newDb.transactions.map(tx => ({
          ...tx,
          amount: tx.amount / 10
        }));
      }
    }
    
    newDb.settings = {
      textSize: settingsTextSize,
      appLock: settingsAppLock,
      pinCode: settingsPinCode,
    };
    newDb.profile = {
      ...(newDb.profile || {
        fullName: "",
        storeName: "",
        city: "",
        avatarBase64: "",
      }),
      currency: profileCurrency,
    };
    localStorage.setItem("gl_business_db", JSON.stringify(newDb));
    setDb(newDb);"""

code = code.replace(old_settings, new_settings)

with open('src/App.tsx', 'w') as f:
    f.write(code)

