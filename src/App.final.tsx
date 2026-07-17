import React, { useState, useEffect } from "react";
export function numberToPersianWords(number) {
  if (number === 0) return "صفر";
  if (!number) return "";
  const ones = ["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"];
  const tens = [
  "",
  "ده",
  "بیست",
  "سی",
  "چهل",
  "پنجاه",
  "شصت",
  "هفتاد",
  "هشتاد",
  "نود",
  ];
  const hundreds = [
  "",
  "صد",
  "دویست",
  "سیصد",
  "چهارصد",
  "پانصد",
  "ششصد",
  "هفتصد",
  "هشتصد",
  "نهصد",
  ];
  const scales = ["", "هزار", "میلیون", "میلیارد", "تریلیون"];
  const elevenToNineteen = [
  "ده",
  "یازده",
  "دوازده",
  "سیزده",
  "چهارده",
  "پانزده",
  "شانزده",
  "هفده",
  "هجده",
  "نوزده",
  ];
  function convertLessThanOneThousand(n) {
  if (n === 0) return "";
  let res = "";
  const h = Math.floor(n / 100);
  const remainder = n % 100;
  if (h > 0) res += hundreds[h] + " و ";
  if (remainder >= 10 && remainder <= 19) {
    res += elevenToNineteen[remainder - 10] + " و ";
  } else {
    const t = Math.floor(remainder / 10);
    const o = remainder % 10;
    if (t > 0) res += tens[t] + " و ";
    if (o > 0) res += ones[o] + " و ";
  }
  return res.slice(0, -3);
  }
  let result = "";
  let scaleIdx = 0;
  let num = Math.abs(parseInt(number));
  while (num > 0) {
  const chunk = num % 1000;
  if (chunk > 0) {
    const chunkStr = convertLessThanOneThousand(chunk);
    const scaleStr = scales[scaleIdx] ? " " + scales[scaleIdx] : "";
    result = chunkStr + scaleStr + (result ? " و " + result : "");
  }
  num = Math.floor(num / 1000);
  scaleIdx++;
  }
  return result;
}
import {
  getDB,
  addLedger,
  addSubsidiary,
  initDBWithBusiness,
  clearDB,
  addTransaction,
  deleteTransaction,
  updateSubsidiary,
  deleteSubsidiary,
  updateTransaction,
  updateProfile,
  addInventoryItem,
  updateInventoryQuantity,
} from "./db";
import {
  GL_Business_DB,
  GroupId,
  BusinessType,
  TransactionType,
} from "./types";
import {
  Info,
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  Wallet,
  CreditCard,
  Activity,
  ChevronDown,
  ChevronUp,
  FolderOpen,
  Tag,
  PlusCircle,
  CheckCircle2,
  Store,
  Utensils,
  Wrench,
  Factory,
  RotateCcw,
  ArrowRightLeft,
  Trash2,
  Edit,
  User,
  LogOut,
  Download,
  Camera,
  X,
  Package,
  Plus,
  Minus,
  ArrowRight,
  Lock,
  Settings,
  Shield,
  Type,
  Upload,
  Database,
  AlertTriangle,
} from "lucide-react";
function useDashboardStats(db: GL_Business_DB | null) {
  const [stats, setStats] = useState({
  cashBalance: 0,
  netProfit: 0,
  receivables: 0,
  payables: 0,
  totalIncome: 0,
  totalExpense: 0,
  profitRatio: 0,
  });
  useEffect(() => {
  if (!db) return;
  let cashBalance = 0;
  let netProfit = 0;
  let receivables = 0;
  let payables = 0;
  let totalIncome = 0;
  let totalExpense = 0;
  const accMap = new Map<
    string,
    { groupId: number; name: string; ledgerName: string }
  >();
  db.subsidiaries.forEach((sub) => {
    const ledger = db.ledgers.find((l) => l.id === sub.ledgerId);
    if (ledger) {
    accMap.set(sub.id, {
      groupId: ledger.groupId,
      name: sub.name,
      ledgerName: ledger.name,
    });
    }
  });
  const balances = new Map<string, { debit: number; credit: number }>();
  db.subsidiaries.forEach((s) => balances.set(s.id, { debit: 0, credit: 0 }));
  (db.transactions || []).forEach((tx) => {
    if (balances.has(tx.debitAccountId)) {
    balances.get(tx.debitAccountId)!.debit += tx.amount;
    }
    if (balances.has(tx.creditAccountId)) {
    balances.get(tx.creditAccountId)!.credit += tx.amount;
    }
  });
  balances.forEach((bal, accId) => {
    const acc = accMap.get(accId);
    if (!acc) return;
    const { groupId, name, ledgerName } = acc;
    if (groupId === 1) {
    const balance = bal.debit - bal.credit;
    if (
      ledgerName.includes("صندوق") ||
      ledgerName.includes("بانک") ||
      name.includes("صندوق") ||
      name.includes("بانک")
    ) {
      cashBalance += balance;
    } else if (
      ledgerName.includes("طلب") ||
      ledgerName.includes("دریافتنی") ||
      ledgerName.includes("بدهکاران")
    ) {
      receivables += balance;
    }
    } else if (groupId === 2) {
    const balance = bal.credit - bal.debit;
    payables += balance;
    } else if (groupId === 4) {
    const balance = bal.credit - bal.debit;
    totalIncome += balance;
    } else if (groupId === 5) {
    const balance = bal.debit - bal.credit;
    totalExpense += balance;
    }
  });
  netProfit = totalIncome - totalExpense;
  let profitRatio = 0;
  if (totalIncome > 0) {
    profitRatio = Math.max(0, Math.min(100, (netProfit / totalIncome) * 100));
  } else if (totalExpense > 0) {
    profitRatio = 0;
  } else {
    profitRatio = 50;
  }
  setStats({
    cashBalance,
    netProfit,
    receivables,
    payables,
    totalIncome,
    totalExpense,
    profitRatio,
  });
  }, [db, db?.transactions, db?.subsidiaries]);
  return stats;
}
export default function App() {
  const [db, setDb] = useState<GL_Business_DB | null>(null);
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [activationCode, setActivationCode] = useState("");
  const [activationError, setActivationError] = useState("");
  const [onboardFullName, setOnboardFullName] = useState("");
  const [onboardStoreName, setOnboardStoreName] = useState("");
  const [onboardCity, setOnboardCity] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState<
  "dashboard" | "accounts" | "transactions" | "inventory"
  >("dashboard");
  const [invSearch, setInvSearch] = useState("");
  const [invName, setInvName] = useState("");
  const [invUnit, setInvUnit] = useState("");
  const [invQty, setInvQty] = useState("");
  const [invMinQty, setInvMinQty] = useState("");
  const [invSuccessMsg, setInvSuccessMsg] = useState("");
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [groupId, setGroupId] = useState<GroupId | "">("");
  const [ledgerId, setLedgerId] = useState<string>("");
  const [newLedgerName, setNewLedgerName] = useState<string>("");
  const [subName, setSubName] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState("");
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [expandedGroup, setExpandedGroup] = useState<GroupId | null>(null);
  const [txTab, setTxTab] = useState<TransactionType>("receive");
  const [txAmount, setTxAmount] = useState<string>("");
  const [txDebitId, setTxDebitId] = useState<string>("");
  const [txCreditId, setTxCreditId] = useState<string>("");
  const [txDescription, setTxDescription] = useState<string>("");
  const [txSuccessMsg, setTxSuccessMsg] = useState("");
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [profileName, setProfileName] = useState("");
  const [profileStore, setProfileStore] = useState("");
  const [profileCity, setProfileCity] = useState("");
  const [profileAvatar, setProfileAvatar] = useState("");
  const [profileSuccessMsg, setProfileSuccessMsg] = useState("");
  const [profileEnableInventory, setProfileEnableInventory] = useState(false);
  const [profileCurrency, setProfileCurrency] = useState("تومان");
  const [activeProfileTab, setActiveProfileTab] = useState<
  "profile" | "settings"
  >("profile");
  const [settingsTextSize, setSettingsTextSize] = useState<
  "small" | "standard" | "large"
  >("standard");
  const [settingsAppLock, setSettingsAppLock] = useState(false);
  const [settingsPinCode, setSettingsPinCode] = useState("");
  const [isLocked, setIsLocked] = useState(false);
  const [enteredPin, setEnteredPin] = useState("");
  const [pinError, setPinError] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const minSwipeDistance = 50;
  const onTouchStart = (e: React.TouchEvent) => {
  setTouchEnd(null);
  setTouchStart(e.targetTouches[0].clientX);
  };
  const onTouchMove = (e: React.TouchEvent) => {
  setTouchEnd(e.targetTouches[0].clientX);
  };
  const onTouchEnd = () => {
  if (!touchStart || !touchEnd) return;
  const distance = touchStart - touchEnd;
  const isLeftSwipe = distance > minSwipeDistance;
  const isRightSwipe = distance < -minSwipeDistance;
  if (isLeftSwipe || isRightSwipe) {
    const views = profileEnableInventory
    ? ["dashboard", "accounts", "transactions", "inventory"]
    : ["dashboard", "accounts", "transactions"];
    const currentIndex = views.indexOf(activeView);
    if (isRightSwipe && currentIndex < views.length - 1) {
    setActiveView(views[currentIndex + 1] as any);
    }
    if (isLeftSwipe && currentIndex > 0) {
    setActiveView(views[currentIndex - 1] as any);
    }
  }
  };
  const dashboardStats = useDashboardStats(db);
  useEffect(() => {
  if (settingsTextSize === "small") {
    document.documentElement.style.fontSize = "14px";
  } else if (settingsTextSize === "large") {
    document.documentElement.style.fontSize = "18px";
  } else {
    document.documentElement.style.fontSize = "16px";
  }
  }, [settingsTextSize]);
  useEffect(() => {
  const database = getDB();
  if (!database) {
    setIsOnboarding(true);
  } else {
    setDb(database);
    if (database.profile) {
    setProfileName(database.profile.fullName || "");
    setProfileStore(database.profile.storeName || "");
    setProfileCity(database.profile.city || "");
    setProfileAvatar(database.profile.avatarBase64 || "");
    setProfileEnableInventory(database.profile.enableInventory || false);
    setProfileCurrency(database.profile.currency || "تومان");
    }
    if (database.settings) {
    setSettingsTextSize(database.settings.textSize || "standard");
    setSettingsAppLock(database.settings.appLock || false);
    setSettingsPinCode(database.settings.pinCode || "");
    if (database.settings.appLock && database.settings.pinCode) {
      setIsLocked(true);
    }
    }
  }
  setIsLoading(false);
  }, []);
  if (isLoading)
  return (
    <div className="p-8 text-center text-slate-500">در حال راه‌اندازی...</div>
  );
  if (isLocked) {
  return (
    <div
    className="flex flex-col h-screen items-center justify-center bg-[#F0F2F5] font-sans"
    dir="rtl"
    >
    <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-sm flex flex-col items-center animate-in zoom-in-95">
      <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
      <Lock className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-black text-slate-800 mb-2">
      قفل برنامه
      </h2>
      <p className="text-sm font-medium text-slate-500 mb-8 text-center">
      لطفاً پین‌کد ۴ رقمی خود را وارد کنید
      </p>
      <input
      type="password"
      inputMode="numeric"
      pattern="[0-9]*"
      maxLength={4}
      value={enteredPin}
      onChange={(e) => {
        const val = e.target.value.replace(/\D/g, "");
        setEnteredPin(val);
        setPinError(false);
        if (val.length === 4) {
        if (val === settingsPinCode) {
          setIsLocked(false);
          setEnteredPin("");
        } else {
          setPinError(true);
          setEnteredPin("");
        }
        }
      }}
      className={`w-full bg-slate-50 border-2 ${pinError ? "border-red-500 text-red-600" : "border-slate-200 text-slate-800"} rounded-2xl p-4 text-center text-3xl tracking-[1em] font-mono focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-sm`}
      placeholder="••••"
      autoFocus
      />
      {pinError && (
      <p className="text-red-500 text-sm font-bold mt-4 animate-bounce">
        پین‌کد اشتباه است!
      </p>
      )}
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
    <div className="max-w-4xl w-full">
      <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-3xl mx-auto mb-6 shadow-md shadow-blue-600/20">
        ح
      </div>
      <h1 className="text-3xl font-bold text-slate-800 mb-3">
        به حسابدار ساده خوش آمدید
      </h1>
      <p className="text-slate-600 text-lg max-w-2xl mx-auto">
        {onboardingStep === 1
        ? "برای ورود به سیستم، کد فعال‌سازی خود را وارد کنید."
        : onboardingStep === 2
          ? "لطفاً اطلاعات کاربری و کسب‌وکار خود را تکمیل کنید."
          : "برای شروع، لطفاً حوزه کاری خود را مشخص کنید تا سیستم مختص شما آماده شود."}
      </p>
      </div>
      {onboardingStep === 1 && (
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
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-md active:scale-95 text-lg w-full"
        >
          تایید و ادامه
        </button>
        {activationError && (
          <p className="text-red-500 text-sm text-center font-bold">
          {activationError}
          </p>
        )}
        </div>
      </div>
      )}
      {onboardingStep === 2 && (
      <div className="max-w-md mx-auto bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm animate-in fade-in slide-in-from-bottom-8">
        <h3 className="text-xl font-bold text-slate-800 mb-6 text-center">
        تکمیل اطلاعات
        </h3>
        <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-bold text-slate-600">
          نام و نام خانوادگی
          </label>
          <input
          type="text"
          value={onboardFullName}
          onChange={(e) => setOnboardFullName(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-2xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-bold text-slate-600">
          نام کسب‌وکار
          </label>
          <input
          type="text"
          value={onboardStoreName}
          onChange={(e) => setOnboardStoreName(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-2xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-bold text-slate-600">
          شهر
          </label>
          <input
          type="text"
          value={onboardCity}
          onChange={(e) => setOnboardCity(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-2xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
        <button
          onClick={() => {
          if (onboardFullName && onboardStoreName) {
            setOnboardingStep(3);
          } else {
            alert("لطفاً اطلاعات را کامل کنید");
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
          const newDb = initDBWithBusiness("shop");
          updateProfile(newDb, {
          fullName: onboardFullName,
          storeName: onboardStoreName,
          city: onboardCity,
          avatarBase64: "",
          enableInventory: true,
          });
          setDb(newDb);
          setIsOnboarding(false);
        }}
        className="bg-white p-6 rounded-3xl border-2 border-slate-100 hover:border-emerald-500 hover:shadow-lg transition-all text-right group flex items-start gap-5 shadow-sm"
        >
        <div className="p-4 bg-emerald-100 text-emerald-600 rounded-xl group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-white transition-all">
          <Store className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">
          فروشگاهی / مغازه
          </h3>
          <p className="text-slate-500 text-sm leading-relaxed">
          سوپرمارکت، پوشاک، لوازم خانگی و سایر مشاغلی که کالا
          می‌فروشند.
          </p>
        </div>
        </button>
        <button
        onClick={() => {
          const newDb = initDBWithBusiness("restaurant");
          updateProfile(newDb, {
          fullName: onboardFullName,
          storeName: onboardStoreName,
          city: onboardCity,
          avatarBase64: "",
          enableInventory: true,
          });
          setDb(newDb);
          setIsOnboarding(false);
        }}
        className="bg-white p-6 rounded-3xl border-2 border-slate-100 hover:border-orange-500 hover:shadow-lg transition-all text-right group flex items-start gap-5 shadow-sm"
        >
        <div className="p-4 bg-orange-100 text-orange-600 rounded-xl group-hover:scale-110 group-hover:bg-orange-500 group-hover:text-white transition-all">
          <Utensils className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">
          رستوران / کافه
          </h3>
          <p className="text-slate-500 text-sm leading-relaxed">
          رستوران‌ها، فست‌فودها، کافی‌شاپ‌ها و تهیه غذا.
          </p>
        </div>
        </button>
        <button
        onClick={() => {
          const newDb = initDBWithBusiness("service");
          updateProfile(newDb, {
          fullName: onboardFullName,
          storeName: onboardStoreName,
          city: onboardCity,
          avatarBase64: "",
          enableInventory: false,
          });
          setDb(newDb);
          setIsOnboarding(false);
        }}
        className="bg-white p-6 rounded-3xl border-2 border-slate-100 hover:border-blue-500 hover:shadow-lg transition-all text-right group flex items-start gap-5 shadow-sm"
        >
        <div className="p-4 bg-blue-100 text-blue-600 rounded-xl group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all">
          <Wrench className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">
          خدماتی
          </h3>
          <p className="text-slate-500 text-sm leading-relaxed">
          آرایشگاه، تعمیرگاه، شرکت‌های خدماتی و مشاوره‌ای.
          </p>
        </div>
        </button>
        <button
        onClick={() => {
          const newDb = initDBWithBusiness("production");
          updateProfile(newDb, {
          fullName: onboardFullName,
          storeName: onboardStoreName,
          city: onboardCity,
          avatarBase64: "",
          enableInventory: true,
          });
          setDb(newDb);
          setIsOnboarding(false);
        }}
        className="bg-white p-6 rounded-3xl border-2 border-slate-100 hover:border-purple-500 hover:shadow-lg transition-all text-right group flex items-start gap-5 shadow-sm"
        >
        <div className="p-4 bg-purple-100 text-purple-600 rounded-xl group-hover:scale-110 group-hover:bg-purple-500 group-hover:text-white transition-all">
          <Factory className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">
          کارگاه تولیدی
          </h3>
          <p className="text-slate-500 text-sm leading-relaxed">
          کارگاه‌های خیاطی، نجاری، تولیدی کفش و سایر صنایع کوچک.
          </p>
        </div>
        </button>
      </div>
      )}
    </div>
    </div>
  );
  }
  if (!db) return null;
  const ledgersForGroup = groupId
  ? db.ledgers.filter((l) => l.groupId === groupId)
  : [];
  const getDynamicPlaceholder = () => {
  if (groupId === 1) {
    const selectedLedger = db.ledgers.find((l) => l.id === ledgerId);
    const name = selectedLedger?.name || newLedgerName || "";
    if (name.includes("نقد") || name.includes("صندوق")) {
    return "مثلاً: دخل مغازه، گاوصندوق";
    }
    if (name.includes("بانک") || name.includes("کارتخوان")) {
    return "مثلاً: کارتخوان ملت، حساب سیبا";
    }
    if (name.includes("مشتری") || name.includes("طلب")) {
    return "مثلاً: علی احمدی (عمده‌فروش)، طلب از شرکت X";
    }
    if (name.includes("موجودی") || name.includes("کالا")) {
    return "مثلاً: موجودی نوشابه، قطعات یدکی";
    }
  }
  if (groupId === 2) return "مثلاً: بدهی به حسن آقا، وام بانک ملی";
  if (groupId === 5) return "مثلاً: قبض برق، اجاره مغازه، حقوق کارگر";
  if (groupId === 4) return "مثلاً: فروش روزانه، درآمد تعمیرات";
  return "مثلاً: حقوق پایه";
  };
  const handleSaveAccount = (e: React.FormEvent) => {
  e.preventDefault();
  if (!groupId || !subName.trim() || !db) return;
  if (editingSubId) {
    db.subsidiaries = db.subsidiaries.map(sub => 
    sub.id === editingSubId ? { ...sub, name: subName.trim(), ledgerId: ledgerId } : sub
    );
    localStorage.setItem("gl_business_db", JSON.stringify(db));
    setEditingSubId(null);
  } else {
    let finalLedgerId = ledgerId;
    if (ledgerId === "NEW") {
    if (!newLedgerName.trim()) return;
    finalLedgerId = addLedger(db, groupId as GroupId, newLedgerName.trim());
    } else if (!ledgerId) {
    return;
    }
    addSubsidiary(db, finalLedgerId, subName.trim());
  }
  setDb({ ...db });
  setSubName("");
  setLedgerId("");
  setNewLedgerName("");
  setSuccessMsg("آیتم با موفقیت ثبت شد!");
  setTimeout(() => setSuccessMsg(""), 3000);
  };
  const handleEditSubAccount = (sub: any) => {
  setEditingSubId(sub.id);
  setSubName(sub.name);
  setLedgerId(sub.ledgerId);
  const ledger = db?.ledgers.find((l) => l.id === sub.ledgerId);
  if (ledger) {
    setGroupId(ledger.groupId);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleDeleteSubAccount = (subId: string) => {
  if (window.confirm("آیا از حذف این حساب مطمئن هستید؟")) {
    if (db) {
    db.subsidiaries = db.subsidiaries.filter(sub => sub.id !== subId);
    localStorage.setItem("gl_business_db", JSON.stringify(db));
    setDb({ ...db });
    }
  }
  };
  const getSubAccountGroupId = (subId: string) => {
  const sub = db?.subsidiaries.find(s => s.id === subId);
  if (!sub) return null;
  const ledger = db?.ledgers.find(l => l.id === sub.ledgerId);
  return ledger ? ledger.groupId : null;
  };
  const handleTxSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  if (!txAmount || !txDebitId || !txCreditId) return;
  if (editingTxId) {
    updateTransaction(
    db,
    editingTxId,
    txTab,
    Number(txAmount),
    txDebitId,
    txCreditId,
    txDescription.trim(),
    );
    setEditingTxId(null);
  } else {
    addTransaction(
    db,
    txTab,
    Number(txAmount),
    txDebitId,
    txCreditId,
    txDescription.trim(),
    );
  }
  setDb(getDB());
  setTxAmount("");
  setTxDebitId("");
  setTxCreditId("");
  setTxDescription("");
  setTxSuccessMsg("تراکنش با موفقیت ثبت شد!");
  setTimeout(() => setTxSuccessMsg(""), 3000);
  };
  const handleDeleteTx = (id: string) => {
  if (window.confirm("آیا از حذف این تراکنش اطمینان دارید؟")) {
    deleteTransaction(db, id);
    setDb(getDB());
  }
  };
  const handleEditTx = (id: string) => {
  const tx = db.transactions.find((t) => t.id === id);
  if (tx) {
    setTxTab(tx.type);
    setTxAmount(tx.amount.toString());
    setTxDebitId(tx.debitAccountId);
    setTxCreditId(tx.creditAccountId);
    setTxDescription(tx.description || "");
    setEditingTxId(tx.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
  };
  const handleBackup = () => {
  const dataStr =
    "data:text/json;charset=utf-8," +
    encodeURIComponent(localStorage.getItem("gl_business_db") || "{}");
  const downloadAnchorNode = document.createElement("a");
  downloadAnchorNode.setAttribute("href", dataStr);
  downloadAnchorNode.setAttribute("download", "backup_gl_business.json");
  document.body.appendChild(downloadAnchorNode);
  downloadAnchorNode.click();
  downloadAnchorNode.remove();
  };
  const handleSettingsSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  if (!db) return;
  if (settingsAppLock && settingsPinCode.length !== 4) {
    alert("پین کد باید ۴ رقم باشد.");
    return;
  }
  const newDb = { ...db };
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
  setDb(newDb);
  setProfileSuccessMsg("تنظیمات با موفقیت ذخیره شد!");
  setTimeout(() => setProfileSuccessMsg(""), 3000);
  };
  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (event) => {
    try {
      const json = JSON.parse(event.target?.result as string);
      if (json && json.groups && json.ledgers) {
      localStorage.setItem("gl_business_db", JSON.stringify(json));
      window.location.reload();
      } else {
      alert("فایل نامعتبر است.");
      }
    } catch (error) {
      alert("خطا در خواندن فایل.");
    }
    };
    reader.readAsText(file);
  }
  };
  const handleProfileSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  updateProfile(db, {
    fullName: profileName,
    storeName: profileStore,
    city: profileCity,
    avatarBase64: profileAvatar,
    enableInventory: profileEnableInventory,
    currency: profileCurrency,
  });
  setDb(getDB());
  setProfileSuccessMsg("اطلاعات پروفایل ذخیره شد!");
  setTimeout(() => setProfileSuccessMsg(""), 3000);
  };
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (file) {
    const reader = new FileReader();
    reader.onloadend = () => {
    setProfileAvatar(reader.result as string);
    };
    reader.readAsDataURL(file);
  }
  };
  const getSubName = (id: string) => {
  const sub = db.subsidiaries.find((s) => s.id === id);
  return sub ? sub.name : "حساب نامشخص";
  };
  return (
  <div className="flex flex-col h-screen bg-[#F0F2F5] font-sans" dir="rtl">
    {/* Header */}
    <header className="bg-blue-600 text-white shrink-0 shadow-md relative z-20">
    <div className="flex justify-between items-center px-4 md:px-6 py-3 md:py-4">
      <div className="flex items-center gap-3">
      <div className="w-10 h-10 md:w-12 md:h-12 bg-white/20 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-inner border border-white/20 overflow-hidden">
        {profileAvatar ? (
        <img
          src={profileAvatar}
          className="w-full h-full object-cover"
          alt="avatar"
        />
        ) : (
        "ح"
        )}
      </div>
      <div>
        <h1 className="font-bold text-base md:text-lg tracking-tight">
        {db.profile?.storeName || "حسابدار ساده من"}
        </h1>
        <p className="text-blue-200 text-xs mt-0.5">
        {db.profile?.fullName || "کسب‌وکار من"}
        </p>
      </div>
      </div>
      <div className="flex items-center gap-2">
      <button
        onClick={() => setIsProfileModalOpen(true)}
        className="p-2 md:p-2.5 hover:bg-white/10 rounded-xl transition-all border border-transparent hover:border-white/20"
        title="پروفایل کاربری"
      >
        <User className="w-5 h-5 md:w-6 md:h-6" />
      </button>
      </div>
    </div>
    </header>
    {/* Main Content (Full Page Scroll) */}
    <main
    className="flex-1 overflow-y-auto flex flex-col md:flex-row overflow-x-hidden"
    onTouchStart={onTouchStart}
    onTouchMove={onTouchMove}
    onTouchEnd={onTouchEnd}
    >
    {/* Sidebar (Form) */}
    <aside className="w-full md:w-80 bg-white border-l border-slate-100 text-slate-800 p-4 md:p-6 flex flex-col justify-start gap-4 md:gap-6 shrink-0 shadow-sm z-10">
      {/* Navigation Tabs */}
      <div className="flex bg-slate-100 p-1 rounded-2xl shrink-0 flex-wrap">
      <button
        onClick={() => setActiveView("dashboard")}
        className={`flex-1 min-w-[80px] py-2.5 px-2 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${activeView === "dashboard" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
      >
        <LayoutDashboard className="w-4 h-4 hidden sm:block" />
        داشبورد
      </button>
      <button
        onClick={() => setActiveView("accounts")}
        className={`flex-1 min-w-[80px] py-2.5 px-2 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${activeView === "accounts" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
      >
        <FolderOpen className="w-4 h-4 hidden sm:block" />
        حساب‌ها
      </button>
      <button
        onClick={() => setActiveView("transactions")}
        className={`flex-1 min-w-[80px] py-2.5 px-2 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${activeView === "transactions" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
      >
        <ArrowRightLeft className="w-4 h-4 hidden sm:block" />
        تراکنش‌ها
      </button>
      {db.profile?.enableInventory && (
        <button
        onClick={() => setActiveView("inventory")}
        className={`flex-1 min-w-[80px] py-2.5 px-2 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${activeView === "inventory" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
        >
        <Package className="w-4 h-4 hidden sm:block" />
        انبار من
        </button>
      )}
      </div>
      {activeView === "dashboard" && (
      <div className="bg-blue-50/50 rounded-2xl p-4 border border-blue-100 flex flex-col items-center justify-center text-center gap-3">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-500">
        <Activity className="w-8 h-8" />
        </div>
        <p className="text-sm text-blue-800 font-bold leading-relaxed">
        برای ثبت تراکنش یا تعریف حساب جدید، از منوی بالا استفاده کنید.
        </p>
      </div>
      )}
      {activeView === "accounts" && (
      <div className="bg-white p-4 md:p-5 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-700">
          {editingSubId ? "ویرایش حساب" : "تعریف حساب جدید"}
        </h3>
        {editingSubId && (
          <button
          onClick={() => {
            setEditingSubId(null);
            setSubName("");
          }}
          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
          >
          انصراف
          </button>
        )}
        </div>
        <form
        onSubmit={handleSaveAccount}
        className="flex flex-col gap-4"
        >
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-slate-600">
          گروه حساب
          </label>
          <div className="relative">
          <select
            value={groupId}
            onChange={(e) => {
            setGroupId(
              e.target.value === ""
              ? ""
              : (Number(e.target.value) as GroupId),
            );
            setLedgerId("");
            }}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 font-medium"
          >
            <option value="">انتخاب کنید...</option>
            {db.groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
            ))}
          </select>
          <ChevronDown className="absolute left-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
        {groupId && (
          <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-2">
          <label className="text-xs font-bold text-slate-600">
            دسته حساب (کل)
          </label>
          <div className="relative">
            <select
            value={ledgerId}
            onChange={(e) => setLedgerId(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 font-medium"
            >
            <option value="">انتخاب کنید...</option>
            {ledgersForGroup.map((l) => (
              <option key={l.id} value={l.id}>
              {l.name}
              </option>
            ))}
            <option value="NEW">+ تعریف دسته جدید...</option>
            </select>
            <ChevronDown className="absolute left-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
          </div>
        )}
        {ledgerId === "NEW" && (
          <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-2">
          <label className="text-xs font-bold text-slate-600">
            نام دسته جدید
          </label>
          <input
            type="text"
            value={newLedgerName}
            onChange={(e) => setNewLedgerName(e.target.value)}
            placeholder="مثلاً: هزینه‌های پرسنل"
            className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
          />
          </div>
        )}
        {((ledgerId && ledgerId !== "NEW") || newLedgerName) && (
          <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-2">
          <label className="text-xs font-bold text-slate-600">
            نام حساب (معین)
          </label>
          <input
            type="text"
            value={subName}
            onChange={(e) => setSubName(e.target.value)}
            placeholder={getDynamicPlaceholder()}
            className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
          />
          </div>
        )}
        <button
          type="submit"
          disabled={!groupId || !subName}
          className={`mt-2 text-white font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 ${editingSubId ? "bg-orange-500 hover:bg-orange-600" : "bg-blue-600 hover:bg-blue-700"}`}
        >
          {editingSubId ? (
          <Edit className="w-4 h-4" />
          ) : (
          <PlusCircle className="w-4 h-4" />
          )}
          {editingSubId ? "ویرایش حساب" : "ذخیره حساب"}
        </button>
        {successMsg && (
          <p className="text-xs font-bold text-emerald-600 text-center animate-pulse mt-2">
          {successMsg}
          </p>
        )}
        </form>
      </div>
      )}
      {activeView === "inventory" && (
      <div className="bg-slate-50 border border-slate-100 p-4 md:p-5 rounded-2xl">
        <h3 className="text-sm font-bold text-slate-700 mb-4">
        تعریف کالای جدید
        </h3>
        <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!invName || !invUnit || !invQty) return;
          addInventoryItem(
          db,
          invName,
          invUnit,
          Number(invQty),
          invMinQty ? Number(invMinQty) : undefined,
          );
          setDb(getDB());
          setInvName("");
          setInvUnit("");
          setInvQty("");
          setInvMinQty("");
          setInvSuccessMsg("کالا با موفقیت به انبار اضافه شد!");
          setTimeout(() => setInvSuccessMsg(""), 3000);
        }}
        className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end"
        >
        <div className="md:col-span-2 flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-600">
          نام کالا
          </label>
          <input
          type="text"
          value={invName}
          onChange={(e) => setInvName(e.target.value)}
          placeholder="مثلاً: سیمان تیپ ۲"
          className="bg-white border border-slate-200 rounded-xl p-2.5 md:p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-600">
          واحد
          </label>
          <input
          type="text"
          value={invUnit}
          onChange={(e) => setInvUnit(e.target.value)}
          placeholder="مثلاً: پاکت"
          className="bg-white border border-slate-200 rounded-xl p-2.5 md:p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-600">
          موجودی اولیه
          </label>
          <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={
            invQty
            ? Number(
              invQty.toString().replace(/,/g, ""),
              ).toLocaleString()
            : ""
          }
          onChange={(e) => {
            const val = e.target.value.replace(/,/g, "");
            if (!isNaN(Number(val))) setInvQty(val);
          }}
          placeholder="0"
          className="bg-white border border-slate-200 rounded-xl p-2.5 md:p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          required
          min="0"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-600">
          نقطه سفارش
          </label>
          <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={
            invMinQty
            ? Number(
              invMinQty.toString().replace(/,/g, ""),
              ).toLocaleString()
            : ""
          }
          onChange={(e) => {
            const val = e.target.value.replace(/,/g, "");
            if (!isNaN(Number(val))) setInvMinQty(val);
          }}
          placeholder="حداقل"
          className="bg-white border border-slate-200 rounded-xl p-2.5 md:p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          min="0"
          />
        </div>
        <div className="md:col-span-5 flex items-center justify-between mt-2">
          <p className="text-xs font-bold text-emerald-600">
          {invSuccessMsg}
          </p>
          <button
          type="submit"
          disabled={!invName || !invUnit || !invQty}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl text-sm transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
          >
          <Plus className="w-4 h-4" />
          ثبت کالا
          </button>
        </div>
        </form>
      </div>
      )}
      {activeView === "transactions" && (
      <div className="bg-white p-4 md:p-5 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-700">
          {editingTxId ? "ویرایش تراکنش" : "ثبت تراکنش جدید"}
        </h3>
        {editingTxId && (
          <button
          type="button"
          onClick={() => {
            setEditingTxId(null);
            setTxAmount("");
            setTxDebitId("");
            setTxCreditId("");
            setTxDescription("");
          }}
          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
          >
          انصراف
          </button>
        )}
        </div>
        {db.subsidiaries.length === 0 ? (
        <div className="text-sm text-blue-800 bg-blue-50 p-4 rounded-2xl border border-blue-200 text-right leading-relaxed flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-full shrink-0">
          <Info className="w-5 h-5 text-blue-700" />
          </div>
          <span>
          برای ثبت تراکنش، ابتدا باید حساب‌های خود را در بخش «حساب‌ها»
          تعریف کنید.
          </span>
        </div>
        ) : (
        <form onSubmit={handleTxSubmit} className="flex flex-col gap-3">
          <div className="flex bg-slate-50 border border-slate-100 rounded-2xl p-1 mb-2">
          <button
            type="button"
            onClick={() => setTxTab("receive")}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${txTab === "receive" ? "bg-emerald-500 text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            دریافت
          </button>
          <button
            type="button"
            onClick={() => setTxTab("pay")}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${txTab === "pay" ? "bg-red-500 text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            پرداخت
          </button>
          <button
            type="button"
            onClick={() => setTxTab("transfer")}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${txTab === "transfer" ? "bg-blue-500 text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            انتقال
          </button>
          </div>
          <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-600">
            مبلغ ({db?.profile?.currency || "تومان"})
          </label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={
            txAmount
              ? Number(
                txAmount.toString().replace(/,/g, ""),
              ).toLocaleString()
              : ""
            }
            onChange={(e) => {
            const val = e.target.value.replace(/,/g, "");
            if (!isNaN(Number(val))) setTxAmount(val);
            }}
            placeholder="0"
            className="bg-white border border-slate-200 rounded-xl p-3 text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
            dir="ltr"
            required
          />
          {txAmount && !isNaN(Number(txAmount)) && (
            <p className="text-xs text-slate-500 mt-1">
            {numberToPersianWords(Number(txAmount))}{" "}
            {db?.profile?.currency || "تومان"}
            </p>
          )}
          </div>
          <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-600">
            {txTab === "receive"
            ? "بابت چی؟ (فروش/درآمد)"
            : txTab === "pay"
              ? "بابت چی؟ (هزینه/خرید)"
              : "حساب مبدا (برداشت از)"}
          </label>
          <div className="relative">
            <select
            value={txDebitId}
            onChange={(e) => setTxDebitId(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-700"
            required
            >
            <option value="">انتخاب کنید...</option>
            {db?.subsidiaries
              .filter((s) => txTab === "transfer" ? getSubAccountGroupId(s.id) === 1 : true)
              .map((s) => (
              <option key={s.id} value={s.id}>
              {s.name}
              </option>
            ))}
            </select>
            <ChevronDown className="absolute left-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
          </div>
          <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-600">
            {txTab === "receive"
            ? "به کدام حساب واریز شد؟"
            : txTab === "pay"
              ? "از کدام حساب پرداخت شد؟"
              : "حساب مقصد (واریز به)"}
          </label>
          <div className="relative">
            <select
            value={txCreditId}
            onChange={(e) => setTxCreditId(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-700"
            required
            >
            <option value="">انتخاب کنید...</option>
            {db?.subsidiaries
              .filter((s) => getSubAccountGroupId(s.id) === 1)
              .map((s) => (
              <option key={s.id} value={s.id}>
              {s.name}
              </option>
            ))}
            </select>
            <ChevronDown className="absolute left-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
          </div>
          <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-600">
            توضیحات (اختیاری)
          </label>
          <input
            type="text"
            value={txDescription}
            onChange={(e) => setTxDescription(e.target.value)}
            placeholder="مثلاً: بابت فاکتور شماره ۱۲"
            className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
          />
          </div>
          <button
          type="submit"
          disabled={!txAmount || !txDebitId || !txCreditId}
          className="mt-3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
          >
          {editingTxId ? (
            <Edit className="w-4 h-4" />
          ) : (
            <PlusCircle className="w-4 h-4" />
          )}
          {editingTxId ? "ذخیره تغییرات" : "ثبت تراکنش"}
          </button>
          {txSuccessMsg && (
          <p className="text-xs font-bold text-emerald-600 text-center animate-pulse mt-2">
            {txSuccessMsg}
          </p>
          )}
        </form>
        )}
      </div>
      )}
    </aside>
    {/* Main Content Area */}
    <section className="flex-1 flex flex-col justify-start gap-4 p-4 md:p-5 pb-24 md:pb-5">
      {activeView !== "dashboard" && (
      <div className="shrink-0 animate-in fade-in slide-in-from-right-4">
        <button
        onClick={() => setActiveView("dashboard")}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-bold text-sm bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm hover:shadow-md active:scale-95"
        >
        <ArrowRight className="w-4 h-4" />
        بازگشت به داشبورد
        </button>
      </div>
      )}
      {activeView === "dashboard" && (
      <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
        {/* Cash */}
        <div className="bg-white p-4 md:p-6 rounded-2xl md:rounded-[2rem] shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
            <Wallet className="w-6 h-6" />
          </div>
          </div>
          <p className="text-sm font-bold text-slate-500 mb-1">
          موجودی نقد و بانک
          </p>
          <p
          className="text-lg md:text-2xl font-black text-slate-800 font-mono"
          dir="ltr"
          >
          <span className="text-sm font-bold text-slate-400 ml-1">
            {db?.profile?.currency || "تومان"}
          </span>
          {dashboardStats.cashBalance.toLocaleString()}
          </p>
        </div>
        {/* Net Profit */}
        <div className="bg-white p-4 md:p-6 rounded-2xl md:rounded-[2rem] shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center ${dashboardStats.netProfit >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}
          >
            {dashboardStats.netProfit >= 0 ? (
            <TrendingUp className="w-6 h-6" />
            ) : (
            <TrendingDown className="w-6 h-6" />
            )}
          </div>
          </div>
          <p className="text-sm font-bold text-slate-500 mb-1">
          سود خالص
          </p>
          <p
          className={`text-lg md:text-2xl font-black font-mono ${dashboardStats.netProfit >= 0 ? "text-blue-700" : "text-red-600"}`}
          dir="ltr"
          >
          <span className="text-sm font-bold opacity-50 ml-1">
            {db?.profile?.currency || "تومان"}
          </span>
          {dashboardStats.netProfit.toLocaleString()}
          </p>
        </div>
        {/* Receivables */}
        <div className="bg-white p-4 md:p-6 rounded-2xl md:rounded-[2rem] shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
            <CreditCard className="w-6 h-6" />
          </div>
          </div>
          <p className="text-sm font-bold text-slate-500 mb-1">
          طلب‌های من
          </p>
          <p
          className="text-lg md:text-2xl font-black text-slate-800 font-mono"
          dir="ltr"
          >
          <span className="text-sm font-bold text-slate-400 ml-1">
            {db?.profile?.currency || "تومان"}
          </span>
          {dashboardStats.receivables.toLocaleString()}
          </p>
        </div>
        {/* Payables */}
        <div className="bg-white p-4 md:p-6 rounded-2xl md:rounded-[2rem] shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600">
            <CreditCard className="w-6 h-6" />
          </div>
          </div>
          <p className="text-sm font-bold text-slate-500 mb-1">
          بدهی‌های من
          </p>
          <p
          className="text-lg md:text-2xl font-black text-slate-800 font-mono"
          dir="ltr"
          >
          <span className="text-sm font-bold text-slate-400 ml-1">
            {db?.profile?.currency || "تومان"}
          </span>
          {dashboardStats.payables.toLocaleString()}
          </p>
        </div>
        {/* Income/Expense Chart */}
        <div className="col-span-2 bg-white p-4 md:p-6 rounded-2xl md:rounded-[2rem] shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-all">
          <p className="text-sm font-bold text-slate-500 mb-4">
          نسبت درآمد به هزینه
          </p>
          <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex">
          <div
            className="h-full bg-emerald-500 transition-all duration-1000"
            style={{ width: `${dashboardStats.profitRatio}%` }}
          ></div>
          <div
            className="h-full bg-red-400 transition-all duration-1000"
            style={{ width: `${100 - dashboardStats.profitRatio}%` }}
          ></div>
          </div>
          <div className="flex justify-between mt-3 text-xs font-bold">
          <span className="text-emerald-600 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            درآمد: {dashboardStats.totalIncome.toLocaleString()}
          </span>
          <span className="text-red-500 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-400"></span>
            هزینه: {dashboardStats.totalExpense.toLocaleString()}
          </span>
          </div>
        </div>
        </div>
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-5">
        <h3 className="text-sm font-bold text-slate-700 mb-4 border-b border-slate-100 pb-3">
          تراکنش‌های اخیر
        </h3>
        {db.transactions && (db.transactions || []).length > 0 ? (
          <div className="space-y-3">
          {(db.transactions || [])
            .slice(-3)
            .reverse()
            .map((t) => (
            <div
              key={t.id}
              className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl border border-slate-100"
            >
              <div>
              <p className="text-xs font-bold text-slate-800">
                {getSubName(t.debitAccountId)} &larr;{" "}
                {getSubName(t.creditAccountId)}
              </p>
              <p className="text-[10px] text-slate-500 mt-1">
                {new Date(t.date).toLocaleDateString("fa-IR")}
              </p>
              </div>
              <p className="text-sm font-black font-mono" dir="ltr">
              {t.amount.toLocaleString()}
              </p>
            </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 text-center py-4">
          هیچ تراکنشی ثبت نشده است
          </p>
        )}
        </div>
      </div>
      )}
      {activeView === "accounts" && (
      <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4">
        <div className="flex justify-between items-center px-2">
        <h2 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">
          <FolderOpen className="w-5 h-5 text-blue-600" />
          لیست درختواره حساب‌ها
        </h2>
        <span className="text-[10px] bg-white border border-slate-200 text-slate-500 px-3 py-1 rounded-full font-bold shadow-sm">
          بروزرسانی لحظه‌ای
        </span>
        </div>
        <div className="flex flex-col gap-4" id="accountsTree">
        {db.groups.map((group) => {
          const ledgers = db.ledgers.filter(
          (l) => l.groupId === group.id,
          );
          if (ledgers.length === 0) return null;
          const isExpanded = expandedGroup === group.id;
          return (
          <div
            key={group.id}
            className="bg-white rounded-[2rem] shadow-sm transition-all h-auto"
          >
            <button
            onClick={() =>
              setExpandedGroup(isExpanded ? null : group.id)
            }
            className={`w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors text-right ${isExpanded ? "rounded-t-[2rem]" : "rounded-[2rem]"}`}
            >
            <div className="flex items-center gap-3 font-bold text-slate-800 text-base md:text-lg">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
              {group.label}
            </div>
            <div className="bg-slate-100 p-2 rounded-full">
              {isExpanded ? (
              <ChevronUp className="text-slate-500 w-5 h-5" />
              ) : (
              <ChevronDown className="text-slate-500 w-5 h-5" />
              )}
            </div>
            </button>
            {isExpanded && (
            <div className="p-5 bg-slate-50 border-t border-slate-100 space-y-5 rounded-b-[2rem]">
              {ledgers.map((ledger) => {
              const subs = db.subsidiaries.filter(
                (s) => s.ledgerId === ledger.id,
              );
              return (
                <div
                key={ledger.id}
                className="pr-4 border-r-[3px] border-blue-200"
                >
                <h4 className="font-bold text-slate-700 mb-3 flex items-center gap-2 text-sm md:text-base">
                  <FolderOpen className="w-4 h-4 text-blue-600" />
                  {ledger.name}
                </h4>
                {subs.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-2">
                  {subs.map((sub) => (
                    <div
                    key={sub.id}
                    className="flex justify-between items-center p-3 mb-2 bg-white rounded-xl border border-slate-100 shadow-sm"
                    >
                    <div className="flex items-center gap-2 text-slate-700">
                      <Tag className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-sm font-medium">
                      {sub.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                      onClick={() =>
                        handleEditSubAccount(sub)
                      }
                      className="p-1.5 text-blue-500 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                      title="ویرایش"
                      >
                      <Edit className="w-4 h-4" />
                      </button>
                      <button
                      onClick={() =>
                        handleDeleteSubAccount(sub.id)
                      }
                      className="p-1.5 text-red-500 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                      title="حذف"
                      >
                      <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    </div>
                  ))}
                  </div>
                ) : (
                  <p className="text-sm font-medium text-slate-400 pr-6">
                  بدون آیتم
                  </p>
                )}
                </div>
              );
              })}
            </div>
            )}
          </div>
          );
        })}
        {db.subsidiaries.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-60 min-h-[200px]">
          <div className="text-4xl mb-2">📂</div>
          <p>هنوز حسابی ثبت نشده است</p>
          </div>
        )}
        </div>
      </div>
      )}
      {activeView === "inventory" && (
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col animate-in fade-in slide-in-from-bottom-4">
        <div className="p-4 md:p-5 border-b border-slate-100 bg-white flex flex-col md:flex-row justify-between items-start md:items-center gap-3 shrink-0">
        <h2 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">
          <Package className="w-5 h-5 text-blue-600" />
          لیست کالاها
        </h2>
        <input
          type="text"
          placeholder="جستجوی کالا..."
          value={invSearch}
          onChange={(e) => setInvSearch(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-xl p-2 text-sm w-full md:w-64 focus:ring-2 focus:ring-blue-500 outline-none"
        />
        </div>
        <div className="p-4 md:p-6">
        {db.inventory && db.inventory.length > 0 ? (
          db.inventory.filter((item) =>
          item.name.toLowerCase().includes(invSearch.toLowerCase()),
          ).length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {db.inventory
            .filter((item) =>
              item.name
              .toLowerCase()
              .includes(invSearch.toLowerCase()),
            )
            .slice()
            .reverse()
            .map((item) => (
              <div
              key={item.id}
              className={`border rounded-2xl p-4 flex items-center justify-between hover:border-blue-300 transition-colors shadow-sm ${item.minQuantity !== undefined && item.quantity <= item.minQuantity ? "bg-amber-50 border-amber-200" : "bg-white border-slate-200"}`}
              >
              <div>
                <p className="font-bold text-slate-800 text-sm mb-1">
                {item.name}
                </p>
                <p className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded inline-block">
                {item.unit}
                </p>
              </div>
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 p-1.5 rounded-xl">
                <button
                onClick={() => {
                  updateInventoryQuantity(db, item.id, -1);
                  setDb(getDB());
                }}
                className="w-7 h-7 bg-white rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:text-red-600 hover:border-red-300 transition-colors"
                >
                <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono font-bold text-slate-800 min-w-[20px] text-center">
                {item.quantity}
                </span>
                <button
                onClick={() => {
                  updateInventoryQuantity(db, item.id, 1);
                  setDb(getDB());
                }}
                className="w-7 h-7 bg-white rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:text-emerald-600 hover:border-emerald-300 transition-colors"
                >
                <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              </div>
            ))}
          </div>
          ) : (
          <div className="flex flex-col items-center justify-center text-slate-400 opacity-80 min-h-[150px]">
            <p className="text-sm">کالایی با این نام یافت نشد</p>
          </div>
          )
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-400 opacity-60 min-h-[150px]">
          <div className="text-4xl mb-2">📦</div>
          <p className="text-sm">کالایی ثبت نشده است</p>
          </div>
        )}
        </div>
      </div>
      )}
      {activeView === "transactions" && (
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col animate-in fade-in slide-in-from-bottom-4">
        <div className="p-5 border-b border-slate-100 bg-white flex justify-between items-center shrink-0">
        <h2 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">
          <ArrowRightLeft className="w-5 h-5 text-blue-600" />
          لیست تراکنش‌های اخیر
        </h2>
        </div>
        <div className="p-4 md:p-6">
        {db.transactions && (db.transactions || []).length > 0 ? (
          <div className="overflow-x-auto">
          <table className="w-full text-sm text-right text-slate-600">
            <thead className="text-xs font-bold text-slate-500 bg-slate-50/50">
            <tr>
              <th className="px-5 py-4 rounded-tr-2xl whitespace-nowrap border-b border-slate-100">
              تاریخ ثبت
              </th>
              <th className="px-5 py-4 whitespace-nowrap border-b border-slate-100">
              نوع
              </th>
              <th className="px-5 py-4 whitespace-nowrap border-b border-slate-100">
              مبلغ ({db?.profile?.currency || "تومان"})
              </th>
              <th className="px-5 py-4 whitespace-nowrap border-b border-slate-100">
              بابت / طرف حساب
              </th>
              <th className="px-5 py-4 rounded-tl-2xl whitespace-nowrap w-24 border-b border-slate-100">
              عملیات
              </th>
            </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
            {(db.transactions || [])
              .slice()
              .reverse()
              .map((t) => (
              <tr
                key={t.id}
                className="hover:bg-slate-50/80 transition-colors"
              >
                <td className="px-5 py-5 whitespace-nowrap text-xs font-medium">
                {new Date(t.date).toLocaleDateString("fa-IR")}
                </td>
                <td className="px-5 py-5 whitespace-nowrap">
                {t.type === "receive" && (
                  <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold border border-emerald-100">
                  دریافت
                  </span>
                )}
                {t.type === "pay" && (
                  <span className="px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-bold border border-red-100">
                  پرداخت
                  </span>
                )}
                {t.type === "transfer" && (
                  <span className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold border border-blue-100">
                  انتقال
                  </span>
                )}
                </td>
                <td className="px-5 py-5 whitespace-nowrap font-black text-slate-800 font-mono text-base">
                {t.amount.toLocaleString()}
                </td>
                <td className="px-5 py-5">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span
                  className={`font-bold ${t.type === "pay" ? "text-slate-800" : "text-slate-500"}`}
                  >
                  {getSubName(t.debitAccountId)}
                  </span>
                  <ArrowRightLeft className="w-3.5 h-3.5 text-slate-300" />
                  <span
                  className={`font-bold ${t.type === "receive" ? "text-slate-800" : "text-slate-500"}`}
                  >
                  {getSubName(t.creditAccountId)}
                  </span>
                </div>
                {t.description && (
                  <div className="text-xs font-medium text-slate-400 mt-1.5">
                  {t.description}
                  </div>
                )}
                </td>
                <td className="px-5 py-5 whitespace-nowrap">
                <div className="flex items-center gap-2">
                  <button
                  onClick={() => handleEditTx(t.id)}
                  className="text-blue-500 hover:bg-blue-100 hover:text-blue-700 p-2 rounded-xl transition-colors border border-transparent"
                  title="ویرایش تراکنش"
                  >
                  <Edit className="w-4 h-4" />
                  </button>
                  <button
                  onClick={() => handleDeleteTx(t.id)}
                  className="text-red-500 hover:bg-red-100 hover:text-red-700 p-2 rounded-xl transition-colors border border-transparent"
                  title="حذف تراکنش"
                  >
                  <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                </td>
              </tr>
              ))}
            </tbody>
          </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-60 min-h-[200px]">
          <div className="text-4xl mb-2">💸</div>
          <p>هنوز تراکنشی ثبت نشده است</p>
          </div>
        )}
        </div>
      </div>
      )}
    </section>
    </main>
    {/* Profile Modal */}
    {isProfileModalOpen && (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex justify-center items-end md:items-center p-0 md:p-4">
      <div className="bg-white w-full max-w-md rounded-t-3xl md:rounded-3xl shadow-xl overflow-hidden animate-in zoom-in-95 max-h-[85vh] flex flex-col">
      <div className="flex flex-col border-b border-slate-100 bg-slate-50">
        <div className="flex justify-between items-center p-5 pb-3">
        <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2">
          <User className="w-5 h-5 text-blue-600" />
          مدیریت حساب
        </h2>
        <button
          onClick={() => setIsProfileModalOpen(false)}
          className="text-slate-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-xl"
        >
          <X className="w-5 h-5" />
        </button>
        </div>
        <div className="flex px-5 gap-4">
        <button
          onClick={() => setActiveProfileTab("profile")}
          className={`pb-3 text-sm font-bold transition-colors relative ${activeProfileTab === "profile" ? "text-blue-600" : "text-slate-500 hover:text-slate-700"}`}
        >
          پروفایل من
          {activeProfileTab === "profile" && (
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full"></div>
          )}
        </button>
        <button
          onClick={() => setActiveProfileTab("settings")}
          className={`pb-3 text-sm font-bold transition-colors relative ${activeProfileTab === "settings" ? "text-blue-600" : "text-slate-500 hover:text-slate-700"}`}
        >
          تنظیمات برنامه
          {activeProfileTab === "settings" && (
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full"></div>
          )}
        </button>
        </div>
      </div>
      {activeProfileTab === "profile" ? (
        <form
        onSubmit={handleProfileSubmit}
        className="flex flex-col flex-1 overflow-hidden"
        >
        <div className="overflow-y-auto flex-1 p-4 pb-10 flex flex-col gap-5">
          <div className="flex flex-col items-center mb-2">
          <div className="relative group">
            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 text-3xl font-black border-4 border-white shadow-md overflow-hidden">
            {profileAvatar ? (
              <img
              src={profileAvatar}
              className="w-full h-full object-cover"
              alt="avatar"
              />
            ) : (
              "ح"
            )}
            </div>
            <label className="absolute bottom-0 right-0 w-8 h-8 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center shadow-md cursor-pointer transition-colors border-2 border-white">
            <Camera className="w-4 h-4" />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
            </label>
          </div>
          </div>
          <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-slate-600">
            نام و نام خانوادگی
          </label>
          <input
            type="text"
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
          />
          </div>
          <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-slate-600">
            نام کسب‌وکار
          </label>
          <input
            type="text"
            value={profileStore}
            onChange={(e) => setProfileStore(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
          />
          </div>
          <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-slate-600">
            شهر
          </label>
          <input
            type="text"
            value={profileCity}
            onChange={(e) => setProfileCity(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
          />
          </div>
          <label className="flex items-center gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
          <input
            type="checkbox"
            checked={profileEnableInventory}
            onChange={(e) =>
            setProfileEnableInventory(e.target.checked)
            }
            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
          />
          <div>
            <p className="text-sm font-bold text-slate-800">
            فعال‌سازی سیستم انبارداری
            </p>
            <p className="text-xs text-slate-500 mt-1">
            امکان تعریف کالا و ثبت موجودی
            </p>
          </div>
          </label>
          <button
          type="submit"
          className="mt-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition-all shadow-md active:scale-95 w-full flex items-center justify-center gap-2"
          >
          <CheckCircle2 className="w-5 h-5" />
          ذخیره پروفایل
          </button>
          {profileSuccessMsg && (
          <p className="text-xs font-bold text-emerald-600 text-center">
            {profileSuccessMsg}
          </p>
          )}
        </div>
        </form>
      ) : (
        <form
        onSubmit={handleSettingsSubmit}
        className="flex flex-col flex-1 overflow-hidden"
        >
        <div className="overflow-y-auto flex-1 p-4 pb-10 flex flex-col gap-6">
          {/* Preferences Section */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <h3 className="text-xs font-black text-slate-400 mb-4 flex items-center gap-1.5">
            <Type className="w-4 h-4" /> شخصی‌سازی
          </h3>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-700">
              واحد پول
            </label>
            <div className="relative">
              <select
              value={profileCurrency}
              onChange={(e) => setProfileCurrency(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
              >
              <option value="تومان">تومان</option>
              <option value="ریال">ریال</option>
              </select>
            </div>
            </div>
            <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-700">
              اندازه متن
            </label>
            <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200">
              <button
              type="button"
              onClick={() => setSettingsTextSize("small")}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${settingsTextSize === "small" ? "bg-white shadow-sm text-blue-600" : "text-slate-500 hover:text-slate-700"}`}
              >
              کوچک
              </button>
              <button
              type="button"
              onClick={() => setSettingsTextSize("standard")}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${settingsTextSize === "standard" ? "bg-white shadow-sm text-blue-600" : "text-slate-500 hover:text-slate-700"}`}
              >
              استاندارد
              </button>
              <button
              type="button"
              onClick={() => setSettingsTextSize("large")}
              className={`flex-1 py-2 rounded-lg text-base font-bold transition-all ${settingsTextSize === "large" ? "bg-white shadow-sm text-blue-600" : "text-slate-500 hover:text-slate-700"}`}
              >
              بزرگ
              </button>
            </div>
            </div>
          </div>
          </div>
          {/* Security Section */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <h3 className="text-xs font-black text-slate-400 mb-4 flex items-center gap-1.5">
            <Shield className="w-4 h-4" /> امنیت
          </h3>
          <label className="flex justify-between items-center cursor-pointer">
            <div>
            <p className="text-sm font-bold text-slate-800">
              قفل برنامه (پین‌کد)
            </p>
            <p className="text-xs text-slate-500 mt-1">
              هنگام ورود به برنامه رمز عبور بخواه
            </p>
            </div>
            <div
            className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors ${settingsAppLock ? "bg-blue-600" : "bg-slate-300"}`}
            >
            <div
              className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${settingsAppLock ? "-translate-x-5" : "translate-x-0"}`}
            ></div>
            </div>
            <input
            type="checkbox"
            className="hidden"
            checked={settingsAppLock}
            onChange={(e) => {
              setSettingsAppLock(e.target.checked);
              if (!e.target.checked) setSettingsPinCode("");
            }}
            />
          </label>
          {settingsAppLock && (
            <div className="mt-4 pt-4 border-t border-slate-100 animate-in slide-in-from-top-2">
            <label className="text-xs font-bold text-slate-700 mb-2 block">
              پین‌کد ۴ رقمی
            </label>
            <input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={4}
              value={settingsPinCode}
              onChange={(e) =>
              setSettingsPinCode(
                e.target.value.replace(/\D/g, ""),
              )
              }
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-center text-xl tracking-[0.5em] font-mono focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
              placeholder="••••"
              required
            />
            </div>
          )}
          </div>
          {/* Data Management Section */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <h3 className="text-xs font-black text-slate-400 mb-4 flex items-center gap-1.5">
            <Database className="w-4 h-4" /> مدیریت داده‌ها
          </h3>
          <div className="flex flex-col gap-3">
            <button
            type="button"
            onClick={handleBackup}
            className="w-full bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold py-3 px-4 rounded-xl text-sm transition-all flex items-center justify-between group"
            >
            <div className="flex items-center gap-2">
              <Download className="w-4 h-4 text-blue-500 group-hover:scale-110 transition-transform" />
              پشتیبان‌گیری (دانلود فایل)
            </div>
            <ArrowRight className="w-4 h-4 opacity-50" />
            </button>
            <label className="w-full bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold py-3 px-4 rounded-xl text-sm transition-all flex items-center justify-between group cursor-pointer">
            <div className="flex items-center gap-2">
              <Upload className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
              بازیابی اطلاعات (Restore)
              <input
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleRestore}
              />
            </div>
            <ArrowRight className="w-4 h-4 opacity-50" />
            </label>
            <button
            type="button"
            onClick={handleReset}
            className="w-full bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 font-bold py-3 px-4 rounded-xl text-sm transition-all flex items-center justify-between group mt-2"
            >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 group-hover:scale-110 transition-transform" />
              حذف کامل اطلاعات (ریست کارخانه)
            </div>
            </button>
          </div>
          </div>
        </div>
        <div className="p-4 border-t border-slate-100 flex gap-2 bg-slate-50 pt-3">
          <button
          type="submit"
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
          >
          <CheckCircle2 className="w-5 h-5" />
          ذخیره تنظیمات
          </button>
        </div>
        {profileSuccessMsg && (
          <p className="text-xs font-bold text-emerald-600 text-center pb-2 bg-slate-50 -mt-2">
          {profileSuccessMsg}
          </p>
        )}
        </form>
      )}
      </div>
    </div>
    )}
  </div>
  );
}
