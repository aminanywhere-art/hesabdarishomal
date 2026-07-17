import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Fix handleProfileSubmit
old_profile = """  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(db, {
      fullName: profileName,
      storeName: profileStore,
      city: profileCity,
      avatarBase64: profileAvatar,
      enableInventory: profileEnableInventory,
      currency: profileCurrency,
    });
    setDb(getDB());"""

new_profile = """  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;
    
    // Check for currency change
    const oldCurrency = db.profile?.currency || "تومان";
    if (oldCurrency !== profileCurrency && db.transactions) {
      if (oldCurrency === "تومان" && profileCurrency === "ریال") {
        db.transactions = db.transactions.map(tx => ({
          ...tx,
          amount: tx.amount * 10
        }));
      } else if (oldCurrency === "ریال" && profileCurrency === "تومان") {
        db.transactions = db.transactions.map(tx => ({
          ...tx,
          amount: tx.amount / 10
        }));
      }
    }
    
    updateProfile(db, {
      fullName: profileName,
      storeName: profileStore,
      city: profileCity,
      avatarBase64: profileAvatar,
      enableInventory: profileEnableInventory,
      currency: profileCurrency,
    });
    setDb(getDB());"""

code = code.replace(old_profile, new_profile)

with open('src/App.tsx', 'w') as f:
    f.write(code)

