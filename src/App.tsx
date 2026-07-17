import React, { useState, useEffect, useRef } from "react";
import DatePicker, { DateObject } from "react-multi-date-picker";

import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";


const CustomDatePicker = (props: any) => {
  const dpRef = useRef<any>();
  return (
    <DatePicker ref={dpRef} {...props}>
      <div className="p-2 bg-slate-50 border-t border-slate-100 rounded-b-xl flex justify-center mt-1">
        <button
          type="button"
          className="w-full py-2 bg-indigo-50 text-indigo-700 font-bold text-sm rounded-lg hover:bg-indigo-100 transition-colors"
          onClick={() => {
            const today = new DateObject({ calendar: persian, locale: persian_fa });
            if (props.onChange) {
              props.onChange(today);
            }
            dpRef.current?.closeCalendar();
          }}
        >
          امروز
        </button>
      </div>
    </DatePicker>
  );
};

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
  ChevronDown, ChevronLeft,
  ChevronUp,
  FolderOpen,
  BookOpen,
  FileText,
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
  Receipt,
  ShoppingCart,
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
    (db?.subsidiaries || []).forEach((sub) => {
      const ledger = (db?.ledgers || []).find((l) => l.id === sub.ledgerId);
      if (ledger) {
        accMap.set(sub.id, {
          groupId: ledger.groupId,
          name: sub.name,
          ledgerName: ledger.name,
        });
      }
    });
    const balances = new Map<string, { debit: number; credit: number }>();
    (db?.subsidiaries || []).forEach((s) => balances.set(s.id, { debit: 0, credit: 0 }));
    ['cash', 'bank', 'inventory', 'expense', 'income', 'capital'].forEach(id => balances.set(id, { debit: 0, credit: 0 }));
    if (db.customAccounts) {
      (db?.customAccounts || []).forEach(ca => balances.set(ca.id, { debit: 0, credit: 0 }));
    }
    
    (db.transactions || []).forEach((tx) => {
      if (tx.type === 'journal' && tx.rows) {
        tx.rows.forEach(r => {
          let targetId = r.accountId;
          // اگر آیدی مربوط به تفصیلی باشد، به معین تبدیلش کنیم
          const tafsili = (db.tafsilis || []).find(t => t.id === targetId);
          if (tafsili) {
            targetId = tafsili.subsidiaryId;
          }
          if (balances.has(targetId)) {
            balances.get(targetId)!.debit += Number(r.debit || 0);
            balances.get(targetId)!.credit += Number(r.credit || 0);
          }
        });
      } else {
        let debId = tx.debitAccountId;
        let credId = tx.creditAccountId;
        const debTaf = (db.tafsilis || []).find(t => t.id === debId);
        if (debTaf) debId = debTaf.subsidiaryId;
        const credTaf = (db.tafsilis || []).find(t => t.id === credId);
        if (credTaf) credId = credTaf.subsidiaryId;

        if (balances.has(debId)) {
          balances.get(debId)!.debit += tx.amount || 0;
        }
        if (balances.has(credId)) {
          balances.get(credId)!.credit += tx.amount || 0;
        }
      }
    });
    balances.forEach((bal, accId) => {
      if (accId === 'cash' || accId === 'bank') {
        cashBalance += (bal.debit - bal.credit);
        return;
      }
      if (accId === 'expense') {
        totalExpense += (bal.debit - bal.credit);
        return;
      }
      if (accId === 'income') {
        totalIncome += (bal.credit - bal.debit);
        return;
      }
      
      const ca = (db.customAccounts || []).find(a => a.id === accId);
      if (ca) {
        if (ca.category === 'asset') cashBalance += (bal.debit - bal.credit); // Simplify: custom assets add to cash balance
        if (ca.category === 'expense') totalExpense += (bal.debit - bal.credit);
        if (ca.category === 'income') totalIncome += (bal.credit - bal.debit);
        if (ca.category === 'liability') payables += (bal.credit - bal.debit);
        return;
      }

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
  const fileInputRef = useRef<HTMLInputElement>(null);


  const [isAdminMode, setIsAdminMode] = useState(false);
  const clickCountRef = useRef(0);
  const lastClickTimeRef = useRef(0);

  const handleProfileClick = (e: any) => {
    e.stopPropagation();
    const now = Date.now();
    
    if (now - lastClickTimeRef.current < 1000) {
      clickCountRef.current += 1;
    } else {
      clickCountRef.current = 1;
    }
    
    lastClickTimeRef.current = now;

    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      const pwd = window.prompt('رمز عبور توسعه‌دهنده (حالت مدیریت):');
      if (pwd === 'admin123') {
        setIsAdminMode(true);
        alert('حالت مدیریت با موفقیت فعال شد!');
      }
    }
  };

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isFabOpen, setIsFabOpen] = useState(false);
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [isJournalMinimized, setIsJournalMinimized] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [editingJournalId, setEditingJournalId] = useState<string | null>(null);
  const [journalRows, setJournalRows] = useState([
    { accountId: '', debit: '', credit: '' },
    { accountId: '', debit: '', credit: '' }
  ]);
  const [journalDate, setJournalDate] = useState('');
  const [journalDesc, setJournalDesc] = useState('');


  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isK = e.key?.toLowerCase() === 'k' || e.code === 'KeyK';
      if ((e.ctrlKey || e.metaKey || e.altKey) && isK) {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const evaluateMathExpression = (input: string): string => {
    if (!input) return '';
    try {
      let sanitized = input.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
      sanitized = sanitized.replace(/[^0-9+\-*/().]/g, '');
      if (!sanitized) return '';
      const result = new Function(`return ${sanitized}`)();
      return Number(result).toString();
    } catch (error) {
      return input;
    }
  };
  const handleUpdateCheckStatus = (checkId: string, newStatus: 'cashed' | 'returned' | 'bounced' | 'in-hand') => {
    const newChecks = (db?.checks || []).map(c => c.id === checkId ? { ...c, status: newStatus } : c);
    const newDb = { ...db, checks: newChecks } as any;
    setDb(newDb);
    localStorage.setItem('GL_Business_DB', JSON.stringify(newDb));
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLInputElement>) => {
    (e.target as HTMLInputElement).select();
  };

  const [db, setDb] = useState<GL_Business_DB | null>(null);
  const [uiError, setUiError] = useState<string | null>(null);

  useEffect(() => {
    if (uiError) {
      const timer = setTimeout(() => setUiError(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [uiError]);
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [activationCode, setActivationCode] = useState("");
  const [activationError, setActivationError] = useState("");
  const [onboardFullName, setOnboardFullName] = useState("");
  const [onboardStoreName, setOnboardStoreName] = useState("");
  const [onboardCity, setOnboardCity] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  
  const [statementAccountId, setStatementAccountId] = useState("");
  const [statementStartDate, setStatementStartDate] = useState("");
  const [statementEndDate, setStatementEndDate] = useState("");
  const [pnlStartDate, setPnlStartDate] = useState("");
  const [pnlEndDate, setPnlEndDate] = useState("");
  const [appliedPnlFilters, setAppliedPnlFilters] = useState({ startDate: "", endDate: "" });

  useEffect(() => {
    if (pnlStartDate && pnlEndDate) {
      const normalizeDate = (dateStr: string) => {
        if (!dateStr) return 0;
        const englishNum = dateStr.replace(/[۰-۹]/g, (d: string) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
        return parseInt(englishNum.replace(/\//g, ''), 10);
      };

      const start = normalizeDate(pnlStartDate);
      const end = normalizeDate(pnlEndDate);

      if (start > 0 && end > 0 && end < start) {
        alert('خطای منطقی: "تا تاریخ" نمیتواند قبل از "از تاریخ" باشد.');
        setPnlEndDate(''); 
      }
    }
  }, [pnlStartDate, pnlEndDate]);

  const [appliedStatementFilters, setAppliedStatementFilters] = useState({ accountId: "", startDate: "", endDate: "" });
  useEffect(() => {
    if (statementStartDate && statementEndDate) {
      const normalizeDate = (dateStr: string) => {
        if (!dateStr) return 0;
        const englishNum = dateStr.replace(/[۰-۹]/g, (d: string) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
        return parseInt(englishNum.replace(/\//g, ''), 10);
      };

      const start = normalizeDate(statementStartDate);
      const end = normalizeDate(statementEndDate);

      if (start > 0 && end > 0 && end < start) {
        alert('خطای منطقی: "تا تاریخ" نمیتواند قبل از "از تاریخ" باشد.');
        setStatementEndDate(''); 
      }
    }
  }, [statementStartDate, statementEndDate]);


const [activeView, setActiveView] = useState<
    "dashboard" | "accounts" | "transactions" | "inventory" | "invoices" | "statement" | "pnl"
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
  const [newLedgerCode, setNewLedgerCode] = useState<string>("");
  const [pCode, setPCode] = useState('');
  const [pCodeError, setPCodeError] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pUnit, setPUnit] = useState('عدد');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [invNumber, setInvNumber] = useState('');
  const [invCustomer, setInvCustomer] = useState('');
  const [selectedItems, setSelectedItems] = useState<{productId: string, qty: number, price: number}[]>([]);
  const [purNumber, setPurNumber] = useState('');
  const [purSupplier, setPurSupplier] = useState('');
  const [purSelectedItems, setPurSelectedItems] = useState<{productId: string, qty: number, price: number}[]>([]);
  const [subName, setSubName] = useState<string>("");
  const [selectedSubsidiaryId, setSelectedSubsidiaryId] = useState("");
  const [newTafsiliName, setNewTafsiliName] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [customAccName, setCustomAccName] = useState("");
  const [customAccCategory, setCustomAccCategory] = useState("");
  const [selectedRootCategory, setSelectedRootCategory] = useState("asset");
  const [selectedKolId, setSelectedKolId] = useState("");
  const [selectedMoeinId, setSelectedMoeinId] = useState("");
  const [customAccSuccess, setCustomAccSuccess] = useState("");
  const [accountLevel, setAccountLevel] = useState("tafsili");
  const [editingCustomAccId, setEditingCustomAccId] = useState<string | null>(null);
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [editingLedgerId, setEditingLedgerId] = useState<string | null>(null);
  const [editingTafsiliId, setEditingTafsiliId] = useState<string | null>(null);
  const [customAccToDelete, setCustomAccToDelete] = useState<string | null>(null);
  const [ledgerToDelete, setLedgerToDelete] = useState<string | null>(null);
  const [tafsiliToDelete, setTafsiliToDelete] = useState<string | null>(null);
  const [expandedGroup, setExpandedGroup] = useState<any>(null);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [settingsError, setSettingsError] = useState("");
  const [onboardError, setOnboardError] = useState("");
  const [txError, setTxError] = useState("");
  const [restoreError, setRestoreError] = useState("");
  const [txFilterStartDate, setTxFilterStartDate] = useState("");
  const [txFilterEndDate, setTxFilterEndDate] = useState("");
  const [txFilterAmount, setTxFilterAmount] = useState("");
  const [txFilterType, setTxFilterType] = useState("all"); // 'all', 'manual', 'auto'
  const [selectedJournalForModal, setSelectedJournalForModal] = useState<any | null>(null);
  const [isCheckModalOpen, setIsCheckModalOpen] = useState(false);
  const [checkType, setCheckType] = useState<'received' | 'paid'>('received');
  const jalaliTodayCheck = new Date().toLocaleDateString('fa-IR-u-nu-latn');
  const [checkDate, setCheckDate] = useState(jalaliTodayCheck);
  const [checkAmount, setCheckAmount] = useState('');
  const [checkSearchQuery, setCheckSearchQuery] = useState('');
  const [checkFilterStartDate, setCheckFilterStartDate] = useState('');
  const [checkFilterEndDate, setCheckFilterEndDate] = useState('');
  const [checkFilterStatus, setCheckFilterStatus] = useState<string>('in-hand');
  const [checkBank, setCheckBank] = useState('');
  const [checkNumber, setCheckNumber] = useState('');
  const [checkAlertDays, setCheckAlertDays] = useState('3');
  const [checkSuccessMsg, setCheckSuccessMsg] = useState('');
  const [txFilterAccountId, setTxFilterAccountId] = useState("");
  const [txToDelete, setTxToDelete] = useState<string | null>(null);
  const [selectedTxs, setSelectedTxs] = useState<string[]>([]);
  const [subToDelete, setSubToDelete] = useState<string | null>(null);
  const [txTab, setTxTab] = useState<TransactionType>("receive");
  const jalaliToday = new Date().toLocaleDateString('fa-IR-u-nu-latn').split('/');
  const [txYear, setTxYear] = useState(jalaliToday[0]);
  const [txMonth, setTxMonth] = useState(jalaliToday[1]);
  const [txDay, setTxDay] = useState(jalaliToday[2]);
  const [txAmount, setTxAmount] = useState<string>("");
  const [txDebitId, setTxDebitId] = useState<string>("");
  const [txCreditId, setTxCreditId] = useState<string>("");
  const [txDescription, setTxDescription] = useState<string>("");
  const [txSuccessMsg, setTxSuccessMsg] = useState("");
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [invoiceToPrint, setInvoiceToPrint] = useState<any | null>(null);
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
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('fafa_auth_status') === 'true';
  });
  const [loginStep, setLoginStep] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loginCode, setLoginCode] = useState("");
  const [loginError, setLoginError] = useState("");
  const [enteredPin, setEnteredPin] = useState("");
  const [pinError, setPinError] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [showAccountReview, setShowAccountReview] = useState(false);
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [trialLevel, setTrialLevel] = useState<'group' | 'ledger' | 'moein' | 'tafsili'>('group');
  const [drillPath, setDrillPath] = useState<{level: string, id: any, name: string}[]>([]);
  const [ledgerCard, setLedgerCard] = useState<{id: string, name: string} | null>(null);
  const [syncCodeInput, setSyncCodeInput] = useState('');
  const [isQuarantineOpen, setIsQuarantineOpen] = useState(false);
  const [pendingInvoice, setPendingInvoice] = useState<any>(null);
  const [selectedSupplierForSync, setSelectedSupplierForSync] = useState('');
  const TAB_ORDER = profileEnableInventory 
    ? ["dashboard", "accounts", "transactions", "inventory", "invoices"] 
    : ["dashboard", "accounts", "transactions", "invoices"];

  const minSwipeDistance = 150;
  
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
      const currentIndex = TAB_ORDER.indexOf(activeView);
      
      if (isLeftSwipe && currentIndex < TAB_ORDER.length - 1) {
        setActiveView(TAB_ORDER[currentIndex + 1] as any);
      }
      if (isRightSwipe && currentIndex > 0) {
        setActiveView(TAB_ORDER[currentIndex - 1] as any);
      }
    }
  };
  const getRootCategory = (parentId: string) => {
    if (!parentId) return '';
    if (['asset', 'liability', 'equity', 'income', 'expense'].includes(parentId)) return parentId;
    const parentAcc = db?.customAccounts?.find((a: any) => a.id === parentId);
    return parentAcc ? parentAcc.rootCategory : '';
  };

  const getFilteredParents = () => {
    if (accountLevel === 'moein') {
      return (db?.customAccounts || []).filter((a: any) => 
        a.level === 'kol' && a.rootCategory === selectedRootCategory
      );
    }
    if (accountLevel === 'tafsili') {
      return (db?.customAccounts || []).filter((a: any) => 
        a.level === 'moein' && a.rootCategory === selectedRootCategory
      );
    }
    return [];
  };

  const getAccountPlaceholder = () => {
    const rootCat = getRootCategory(customAccCategory) || selectedRootCategory;
    
    if (accountLevel === 'kol') {
      switch (rootCat) {
        case 'asset': return 'مثلاً: دارایی‌های جاری، دارایی‌های ثابت...';
        case 'liability': return 'مثلاً: بدهی‌های جاری، بدهی‌های بلندمدت...';
        case 'equity': return 'مثلاً: حقوق صاحبان سهام...';
        case 'income': return 'مثلاً: درآمدهای عملیاتی، درآمدهای غیرعملیاتی...';
        case 'expense': return 'مثلاً: هزینه‌های فروش، هزینه‌های اداری...';
        default: return 'نام حساب کل را وارد کنید...';
      }
    } else if (accountLevel === 'moein') {
      switch (rootCat) {
        case 'asset': return 'مثلاً: موجودی نقد و بانک، حساب‌های دریافتنی...';
        case 'liability': return 'مثلاً: حساب‌های پرداختنی، تسهیلات مالی...';
        case 'equity': return 'مثلاً: سرمایه پرداخت شده، سود انباشته...';
        case 'income': return 'مثلاً: فروش کالا، ارائه خدمات...';
        case 'expense': return 'مثلاً: حقوق و دستمزد، هزینه اجاره...';
        default: return 'نام حساب معین را وارد کنید...';
      }
    } else if (accountLevel === 'tafsili') {
      switch (rootCat) {
        case 'asset': return 'مثلاً: بانک ملت شعبه مرکزی، صندوق فروشگاه...';
        case 'liability': return 'مثلاً: شرکت تامین‌کننده الف، وام بانک سامان...';
        case 'equity': return 'مثلاً: سهامدار علی احمدی...';
        case 'income': return 'مثلاً: فروش محصول ایکس...';
        case 'expense': return 'مثلاً: حقوق پرسنل فروش، قبض برق مگامال...';
        default: return 'نام حساب تفصیلی را وارد کنید...';
      }
    }
    return 'نام حساب را وارد کنید...';
  };

  

  const generatePnlReport = (startDate: string, endDate: string) => {
    if (!db) return { totalIncome: 0, totalExpense: 0, incomeAccounts: [], expenseAccounts: [] };

    let incomeAccsMap = new Map<string, { name: string, balance: number }>();
    let expenseAccsMap = new Map<string, { name: string, balance: number }>();

    const getAccountNameAndRoot = (id: string): { name: string, rootCategory: string } | null => {
        if (id === 'income') return { name: 'درآمدهای عمومی', rootCategory: 'income' };
        if (id === 'expense') return { name: 'هزینه‌های عمومی', rootCategory: 'expense' };
        if (['cash', 'bank', 'inventory', 'asset', 'liability', 'equity', 'capital'].includes(id)) return null;
        
        const acc = (db?.customAccounts || []).find((a: any) => String(a.id) === String(id));
        if (acc && (acc.rootCategory === 'income' || acc.rootCategory === 'expense')) {
            return { name: acc.name, rootCategory: acc.rootCategory };
        }
        return null;
    };

    const processEntry = (accountId: string, debit: number, credit: number, date: string) => {
        if (startDate && date < startDate) return;
        if (endDate && date > endDate) return;

        const info = getAccountNameAndRoot(accountId);
        if (!info) return;

        if (info.rootCategory === 'income') {
            const net = credit - debit;
            if (!incomeAccsMap.has(accountId)) {
                incomeAccsMap.set(accountId, { name: info.name, balance: 0 });
            }
            incomeAccsMap.get(accountId)!.balance += net;
        } else if (info.rootCategory === 'expense') {
            const net = debit - credit;
            if (!expenseAccsMap.has(accountId)) {
                expenseAccsMap.set(accountId, { name: info.name, balance: 0 });
            }
            expenseAccsMap.get(accountId)!.balance += net;
        }
    };

    (db?.transactions || []).forEach((tx: any) => {
        if (tx.type === 'journal' && tx.rows) {
            tx.rows.forEach((r: any) => {
                processEntry(r.accountId, Number(r.debit || 0), Number(r.credit || 0), tx.date);
            });
        } else {
            processEntry(tx.debitAccountId, Number(tx.amount || 0), 0, tx.date);
            processEntry(tx.creditAccountId, 0, Number(tx.amount || 0), tx.date);
        }
    });

    const incomeAccounts = Array.from(incomeAccsMap.values()).filter(a => a.balance !== 0);
    const expenseAccounts = Array.from(expenseAccsMap.values()).filter(a => a.balance !== 0);

    const totalIncome = incomeAccounts.reduce((sum, a) => sum + a.balance, 0);
    const totalExpense = expenseAccounts.reduce((sum, a) => sum + a.balance, 0);

    return { incomeAccounts, expenseAccounts, totalIncome, totalExpense };
  };

  const generateAccountStatement = (accountId, startDate, endDate) => {
    if (!accountId || !db) return { entries: [], previousBalance: 0, previousBalanceType: '-' };
    
    let allEntries = [];
    (db.transactions || []).forEach(tx => {
      if (tx.type === 'journal' && tx.rows) {
        tx.rows.forEach(r => {
           if (r.accountId === accountId) {
              allEntries.push({
                txId: tx.id,
                date: tx.date,
                description: tx.description,
                debit: Number(r.debit || 0),
                credit: Number(r.credit || 0)
              });
           }
        });
      }
    });

    allEntries.sort((a, b) => {
      return (a.date || '').localeCompare(b.date || '');
    });

    let runningBalance = 0;
    let previousBalance = 0;
    
    let filteredEntries = [];
    allEntries.forEach(entry => {
       // Only filter by start date for previous balance
       if (startDate && entry.date < startDate) {
           previousBalance += (entry.debit - entry.credit);
       } else if (endDate && entry.date > endDate) {
           // ignore
       } else {
           filteredEntries.push(entry);
       }
    });

    runningBalance = previousBalance;

    let entries = filteredEntries.map(entry => {
      runningBalance += (entry.debit - entry.credit);
      let balanceType = 'بد';
      let absBalance = runningBalance;
      if (runningBalance < 0) {
         balanceType = 'بس';
         absBalance = Math.abs(runningBalance);
      } else if (runningBalance === 0) {
         balanceType = '-';
      }
      return {
        ...entry,
        balance: absBalance,
        balanceType
      };
    });
    
    let previousBalanceType = 'بد';
    let prevAbsBalance = previousBalance;
    if (previousBalance < 0) {
        previousBalanceType = 'بس';
        prevAbsBalance = Math.abs(previousBalance);
    } else if (previousBalance === 0) {
        previousBalanceType = '-';
    }

    return { entries, previousBalance: prevAbsBalance, previousBalanceType, prevRaw: previousBalance };
  };

  const currentStatementData = generateAccountStatement(appliedStatementFilters.accountId, appliedStatementFilters.startDate, appliedStatementFilters.endDate);
  const currentStatement = currentStatementData.entries;

  let statementTotalDebit = 0;
  let statementTotalCredit = 0;
  currentStatement.forEach(r => {
    statementTotalDebit += r.debit;
    statementTotalCredit += r.credit;
  });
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
    if (!isLoggedIn) {
      setLoginStep(1);
      setPhoneNumber("");
      setLoginCode("");
      setLoginError("");
    }
  }, [isLoggedIn]);

  useEffect(() => {
    const database = getDB();
    if (!database) {
      setIsOnboarding(true);
    } else {
      // Patch groups labels
      database.groups = [
        { id: 1, internalName: 'Assets', label: 'دارایی ها' },
        { id: 2, internalName: 'Liabilities', label: 'بدهی ها' },
        { id: 3, internalName: 'Equity', label: 'سرمایه' },
        { id: 4, internalName: 'Revenue', label: 'درآمدها' },
        { id: 5, internalName: 'Expenses', label: 'هزینه ها' },
      ];
      if (database.customAccounts) {
        let changed = false;
        const fixedAccounts = database.customAccounts.map(acc => {
          if (acc.level === 'kol' && (acc.parentId === null || acc.parentId === undefined || acc.parentId === '')) {
            changed = true;
            return { ...acc, parentId: acc.rootCategory };
          }
          if (acc.level === 'moein') {
            const parentKol = database.customAccounts.find(p => p.id === acc.parentId);
            if (parentKol && acc.rootCategory !== parentKol.rootCategory) {
              changed = true;
              return { ...acc, rootCategory: parentKol.rootCategory };
            }
          }
          if (acc.level === 'tafsili') {
            const parentMoein = database.customAccounts.find(p => p.id === acc.parentId);
            if (parentMoein && acc.rootCategory !== parentMoein.rootCategory) {
              changed = true;
              return { ...acc, rootCategory: parentMoein.rootCategory };
            }
          }
          return acc;
        });
        if (changed) {
          database.customAccounts = fixedAccounts;
        }
      }
      localStorage.setItem("GL_Business_DB", JSON.stringify(database));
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
  if (!isOnboarding && !isLoggedIn) {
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
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="کد فعال‌سازی (مثال: 12345)"
                  value={loginCode}
                  onChange={(e) => {
                    setLoginCode(e.target.value);
                    setLoginError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      document.getElementById('btn-login-step2')?.click();
                    }
                  }}
                  className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center text-xl tracking-[0.5em] font-mono focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                  dir="ltr"
                />
                {onboardError && (
                  <p className="text-red-500 text-sm font-bold text-center mt-1">
                    {onboardError}
                  </p>
                )}
                <button
                  onClick={() => {
                    if (loginCode === "12345") {
                      localStorage.setItem('fafa_auth_status', 'true');
                      setIsLoggedIn(true);
                      setLoginStep(1);
                      setLoginCode("");
                    } else {
                      setLoginError("کد وارد شده نامعتبر است.");
                    }
                  }}
                  id="btn-login-step2" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-4 rounded-xl text-lg transition-all shadow-md active:scale-95"
                >
                  ورود به برنامه
                </button>
                {onboardError && (
                  <p className="text-red-500 text-sm font-bold text-center mt-1">
                    {onboardError}
                  </p>
                )}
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
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="کد ۵ رقمی (مثال: 12345)"
                  value={activationCode}
                  onChange={(e) => setActivationCode(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center text-xl tracking-[0.5em] font-mono focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                  dir="ltr"
                />
                {onboardError && (
                  <p className="text-red-500 text-sm font-bold text-center mt-1">
                    {onboardError}
                  </p>
                )}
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
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        document.getElementById('btn-onboard-step2')?.click();
                      }
                    }}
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
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        document.getElementById('btn-onboard-step2')?.click();
                      }
                    }}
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
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        document.getElementById('btn-onboard-step2')?.click();
                      }
                    }}
                    className="bg-slate-50 border border-slate-200 rounded-2xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                {onboardError && (
                  <p className="text-red-500 text-sm font-bold text-center mt-1">
                    {onboardError}
                  </p>
                )}
                <button
                  onClick={() => {
                    if (onboardFullName && onboardStoreName) {
                      setOnboardingStep(3);
                      setOnboardError("");
                    } else {
                      setOnboardError("لطفاً اطلاعات را کامل کنید");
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
                  localStorage.setItem('fafa_auth_status', 'true');
                  setIsLoggedIn(true);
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
                  localStorage.setItem('fafa_auth_status', 'true');
                  setIsLoggedIn(true);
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
                  localStorage.setItem('fafa_auth_status', 'true');
                  setIsLoggedIn(true);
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
                  localStorage.setItem('fafa_auth_status', 'true');
                  setIsLoggedIn(true);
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
    ? (db?.ledgers || []).filter((l) => l.groupId === groupId)
    : [];
  const getPlaceholderExample = (groupId: number | string) => {
    switch(Number(groupId)) {
      case 1: return "مثلاً: بانک ملت، موجودی انبار، صندوق"; // دارایی ها
      case 2: return "مثلاً: بدهی به تامین‌کنندگان، وام بانکی"; // بدهی ها
      case 3: return "مثلاً: سرمایه اولیه شرکا، سود انباشته"; // سرمایه
      case 4: return "مثلاً: فروش محصولات، دستمزد خدمات"; // درآمدها
      case 5: return "مثلاً: حقوق پرسنل، اجاره مغازه، قبض برق"; // هزینه ها
      default: return "مثلاً: نام حساب جدید...";
    }
  };
  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupId || !db) return;

    if (editingLedgerId && newLedgerName.trim()) {
      if (newLedgerCode) {
        const isCodeDuplicate = (db?.ledgers || []).some(l => String(l.id) !== String(editingLedgerId) && String(l.code) === String(newLedgerCode));
        if (isCodeDuplicate) {
          setUiError("⛔ خطای کدینگ: این کد حساب قبلاً تعریف شده است. لطفاً از کد دیگری استفاده کنید.");
          return;
        }
      }
      db.ledgers = (db?.ledgers || []).map(l => 
        String(l.id) === String(editingLedgerId) ? { ...l, name: newLedgerName.trim(), groupId, code: newLedgerCode } : l
      );
      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
      setEditingLedgerId(null);
      setDb(getDB());
      setNewLedgerName("");
      setNewLedgerCode("");
      setLedgerId("");
      setSuccessMsg("حساب کل با موفقیت ویرایش شد!");
      setTimeout(() => setSuccessMsg(""), 3000);
      return;
    }

    if (selectedSubsidiaryId && newTafsiliName.trim()) {
      if (!db.tafsilis) db.tafsilis = [];
      if (editingTafsiliId) {
        db.tafsilis = (db?.tafsilis || []).map(t => 
          String(t.id) === String(editingTafsiliId) ? { ...t, name: newTafsiliName.trim(), subsidiaryId: selectedSubsidiaryId } : t
        );
        setEditingTafsiliId(null);
      } else {
        db.tafsilis.push({
          id: `TAF-${Date.now()}`,
          subsidiaryId: selectedSubsidiaryId,
          name: newTafsiliName.trim()
        });
      }
      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
      setDb(getDB());
      setNewTafsiliName("");
      setSuccessMsg("تفصیلی با موفقیت ثبت/ویرایش شد!");
      setTimeout(() => setSuccessMsg(""), 3000);
      return;
    }

    if (!subName.trim()) return;

    if (editingSubId) {
      db.subsidiaries = (db?.subsidiaries || []).map((sub) =>
        sub.id === editingSubId
          ? { ...sub, name: subName.trim(), ledgerId: ledgerId }
          : sub,
      );
      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
      setEditingSubId(null);
    } else {
      let finalLedgerId = ledgerId;
      if (ledgerId === "NEW") {
        if (!newLedgerName.trim()) return;
        if (newLedgerCode) {
          const isCodeDuplicate = (db?.ledgers || []).some(l => String(l.code) === String(newLedgerCode));
          if (isCodeDuplicate) {
            setUiError("⛔ خطای کدینگ: این کد حساب قبلاً تعریف شده است. لطفاً از کد دیگری استفاده کنید.");
            return;
          }
        }
        finalLedgerId = addLedger(db, groupId as GroupId, newLedgerName.trim(), newLedgerCode);
      } else if (!ledgerId) {
        return;
      }
      addSubsidiary(db, finalLedgerId, subName.trim());
    }
    setDb(getDB());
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
    if (db) {
      db.subsidiaries = (db?.subsidiaries || []).filter((sub) => sub.id !== subId);
      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
      setDb({ ...db });
    }
  };

  const handleEditLedger = (ledger: any) => {
    setEditingLedgerId(ledger.id);
    setGroupId(ledger.groupId);
    setLedgerId("NEW");
    setNewLedgerName(ledger.name);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteLedger = (id: string) => {
    if (db) {
      db.ledgers = (db?.ledgers || []).filter((l) => String(l.id) !== String(id));
      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
      setDb({ ...db });
    }
  };

  const handleEditTafsili = (t: any) => {
    setEditingTafsiliId(t.id);
    const sub = db?.subsidiaries.find(s => String(s.id) === String(t.subsidiaryId));
    if (sub) {
      const ledger = db?.ledgers.find(l => String(l.id) === String(sub.ledgerId));
      if (ledger) {
        setGroupId(ledger.groupId);
        setLedgerId(ledger.id);
        setSelectedSubsidiaryId(sub.id);
        setNewTafsiliName(t.name);
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteTafsili = (id: string) => {
    if (db) {
      db.tafsilis = (db.tafsilis || []).filter((t) => String(t.id) !== String(id));
      localStorage.setItem("GL_Business_DB", JSON.stringify(db));
      setDb({ ...db });
    }
  };
  const getFilteredSubsidiaries = (side: 'debit' | 'credit') => {
    if (!db) return [];
    return (db?.subsidiaries || []).filter(sub => {
      const ledger = (db?.ledgers || []).find(l => l.id === sub.ledgerId);
      if (!ledger) return false;
      const groupId = ledger.groupId;

      if (txTab === 'receive') {
        if (side === 'debit') return groupId === 1;
        if (side === 'credit') return [2, 3, 4].includes(groupId);
      }
      if (txTab === 'pay') {
        if (side === 'debit') return [1, 2, 5].includes(groupId);
        if (side === 'credit') return groupId === 1;
      }
      if (txTab === 'transfer') {
        if (side === 'debit') return groupId === 1;
        if (side === 'credit') return groupId === 1;
      }
      return true;
    });
  };

  const getSubAccountGroupId = (subId: string) => {
    const sub = db?.subsidiaries.find((s) => s.id === subId);
    if (!sub) return null;
    const ledger = db?.ledgers.find((l) => l.id === sub.ledgerId);
    return ledger ? ledger.groupId : null;
  };
  const handleTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txAmount || !txDebitId || !txCreditId) return;

    if ((db?.closedYears || []).includes(Number(txYear))) {
      setUiError(`⛔ عملیات غیرمجاز: سال مالی ${txYear} بسته شده است. امکان ثبت یا ویرایش سند در این سال وجود ندارد.`);
      return;
    }

    const numericAmount = Number(txAmount.toString().replace(/,/g, ""));
    if (numericAmount <= 0 || isNaN(numericAmount)) {
      setTxError("لطفاً مبلغ معتبری وارد کنید.");
      return;
    }

    if (editingTxId) {
      updateTransaction(
        db,
        editingTxId,
        txTab,
        numericAmount,
        txDebitId,
        txCreditId,
        txDescription.trim(),
        `${txYear}/${txMonth}/${txDay}`
      );
      setEditingTxId(null);
    } else {
      addTransaction(
        db,
        txTab,
        numericAmount,
        txDebitId,
        txCreditId,
        txDescription.trim(),
        `${txYear}/${txMonth}/${txDay}`
      );
    }
    setDb(getDB());
    setTxAmount("");
    setTxDebitId("");
    setTxCreditId("");
    setTxDescription("");
    setTxSuccessMsg("تراکنش با موفقیت ثبت شد!");
      setTxError("");
    setTimeout(() => setTxSuccessMsg(""), 3000);
  };
  const deleteTransactionFn = (id: string) => {
    if (!db) return;
    const newDb = {
      ...db,
      transactions: (db.transactions || []).filter((t) => t.id !== id),
    };
    localStorage.setItem("GL_Business_DB", JSON.stringify(newDb));
    setDb(newDb);
  };
  const editTransactionFn = (id: string) => {
    const tx = (db.transactions || []).find((t) => t.id === id);
    if (tx) {
      if (tx.type === 'journal') {
        setJournalRows(tx.rows && tx.rows.length > 0 ? tx.rows.map((r: any) => ({
          accountId: r.accountId || '',
          debit: r.debit ? String(r.debit) : '',
          credit: r.credit ? String(r.credit) : ''
        })) : [
          { accountId: '', debit: '', credit: '' },
          { accountId: '', debit: '', credit: '' }
        ]);
        setJournalDate(tx.date || '');
        setJournalDesc(tx.description || '');
        setEditingJournalId(tx.id);
        setIsJournalOpen(true);
        return;
      }
      setTxTab(tx.type);
      setTxAmount(tx.amount ? tx.amount.toString() : "");
      setTxDebitId(tx.debitAccountId);
      setTxCreditId(tx.creditAccountId);
      setTxDescription(tx.description || "");
      setEditingTxId(tx.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  const handleProcessSyncCode = () => {
    try {
      if (!syncCodeInput.startsWith('FAFA-SYNC::')) {
        setUiError("❌ فرمت کد وارد شده نامعتبر است."); return;
      }
      const base64Data = syncCodeInput.replace('FAFA-SYNC::', '');
      const jsonString = decodeURIComponent(escape(atob(base64Data)));
      const parsedData = JSON.parse(jsonString);
      
      if (parsedData.type !== "INVOICE_SYNC" || !parsedData.items) {
        setUiError("❌ داده‌های فاکتور مخدوش است."); return;
      }
      setPendingInvoice(parsedData);
      setIsQuarantineOpen(true);
      setSyncCodeInput('');
    } catch (error) {
      setUiError("❌ خطا در خواندن کد ابری. لطفاً از کپی شدن کامل متن مطمئن شوید.");
    }
  };

  const handleConfirmSync = () => {
    if (!selectedSupplierForSync) {
      setUiError("❌ لطفاً تامین‌کننده را انتخاب کنید.");
      return;
    }
    
    const newProducts = [...(db.products || [])];
    let hasChanges = false;
    
    const processedItems = pendingInvoice.items.map((item: any) => {
      let existingProduct = newProducts.find(p => p.name.trim() === item.name.trim());
      if (existingProduct) {
        return { productId: existingProduct.id, qty: item.qty, price: item.price };
      } else {
        const newId = `PRD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        newProducts.push({
          id: newId,
          name: item.name,
          code: `P-${Math.floor(Math.random() * 10000)}`,
          price: item.price,
          cost: item.price,
          stock: 0,
          unit: "عدد",
          createdAt: new Date().toISOString()
        });
        hasChanges = true;
        return { productId: newId, qty: item.qty, price: item.price };
      }
    });
    
    const newInvoiceNumber = pendingInvoice.invoiceNumber || String(Date.now()).slice(-6);
    
    const newTransaction = {
      id: `TX-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      date: pendingInvoice.date || new Date().toISOString(),
      description: `ثبت فاکتور خرید (ورود به انبار) ش ${newInvoiceNumber}`,
      amount: pendingInvoice.totalAmount || 0,
      type: 'purchase',
      invoiceNumber: newInvoiceNumber,
      items: processedItems,
      partyId: selectedSupplierForSync
    };
    
    const newInvoice = {
      id: `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      invoiceNumber: newInvoiceNumber,
      type: 'purchase',
      date: pendingInvoice.date || new Date().toISOString(),
      partyId: selectedSupplierForSync,
      items: processedItems,
      totalAmount: pendingInvoice.totalAmount || 0,
      createdAt: new Date().toISOString()
    };
    
    const newDb = { ...db };
    if (hasChanges) newDb.products = newProducts;
    newDb.transactions = [newTransaction, ...(db.transactions || [])];
    newDb.invoices = [newInvoice, ...(db.invoices || [])];
    
    setDb(newDb);
    localStorage.setItem("GL_Business_DB", JSON.stringify(newDb));
    
    setIsQuarantineOpen(false);
    setPendingInvoice(null);
    setSelectedSupplierForSync('');
    setUiError("✅ فاکتور با موفقیت در سیستم ثبت شد و محصولات بررسی شدند.");
  };

  const handleExportInvoice = async (tx: any) => {
    try {
      let invToExport: any = tx;
      if (tx.description?.includes("صدور فاکتور فروش ش")) {
         const invNum = tx.description.split(" ش ")[1];
         const inv = db.invoices?.find(i => i.invoiceNumber === invNum);
         if (inv) invToExport = { ...inv, type: 'sale' };
      }
      
      if (!invToExport.items) return setUiError("فاکتور معتبر نیست");

      // 1. پاک‌سازی و استخراج فقط دیتای مورد نیاز
      const exportData = {
        type: "INVOICE_SYNC",
        date: invToExport.date,
        invoiceNumber: invToExport.invoiceNumber,
        totalAmount: invToExport.totalAmount,
        items: invToExport.items.map((item: any) => {
          const product = db.products?.find(p => p.id === item.productId);
          return {
            name: product?.name || 'کالای نامشخص',
            qty: item.qty,
            price: item.price
          };
        })
      };
      
      // 2. تبدیل به JSON و سپس Base64 (پشتیبانی از کاراکترهای فارسی)
      const jsonString = JSON.stringify(exportData);
      const base64Data = btoa(unescape(encodeURIComponent(jsonString)));
      const finalSyncCode = `FAFA-SYNC::${base64Data}`;
      
      // 3. کپی در کلیپ‌بورد
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(finalSyncCode);
      } else {
        // فال‌بک برای مرورگرهای قدیمی یا http
        const textArea = document.createElement("textarea");
        textArea.value = finalSyncCode;
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      }
      
      // 4. نمایش پیام موفقیت (Toast)
      setUiError("✅ کد فاکتور با موفقیت کپی شد! حالا آن را برای خریدار Paste کنید.");
      
    } catch (err) {
      setUiError("❌ خطا در کپی کردن فاکتور. لطفاً مجدداً تلاش کنید.");
    }
  };

  const handleExportBackup = () => {
    try {
      const backupData = JSON.stringify(db, null, 2);
      const blob = new Blob([backupData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const date = new Date().toLocaleDateString('fa-IR').replace(/\//g, '-');
      link.download = `FaFa_Backup_${date}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      alert('✅ فایل پشتیبان با موفقیت دانلود شد. حتماً آن را در جای امن (مثل پیام‌های ذخیره‌شده تلگرام) نگه دارید.');
    } catch (error) {
      alert('❌ خطا در تهیه نسخه پشتیبان!');
    }
  };

  const handleImportBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target?.result as string);
        if (importedData && typeof importedData === 'object' && Array.isArray(importedData.transactions)) {
          if (window.confirm('⚠️ هشدار: با بازیابی این فایل، تمام اطلاعات فعلی سیستم پاک شده و با اطلاعات این فایل جایگزین میشود. آیا مطمئن هستید؟')) {
            setDb(importedData);
            localStorage.setItem('GL_Business_DB', JSON.stringify(importedData)); 
            alert('✅ اطلاعات با موفقیت بازیابی شد!');
          }
        } else {
          alert('❌ فایل انتخاب شده نامعتبر است یا مربوط به این نرم‌افزار نیست!');
        }
      } catch (error) {
        alert('❌ خطا در خواندن فایل! لطفاً مطمئن شوید که فایل دستکاری نشده است.');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const handleLogout = () => {
    setIsLogoutConfirmOpen(true);
  };

  const executeLogout = () => {
    localStorage.removeItem('fafa_auth_status');
    setIsLoggedIn(false);
    setLoginStep(1);
    setPhoneNumber("");
    setLoginCode("");
    setLoginError("");
    setIsLogoutConfirmOpen(false);
    // window.location.reload(); // Removed to avoid relying solely on refresh
  };

  const handleReset = () => {
    setIsResetConfirmOpen(true);
  };

  const executeReset = () => {
    localStorage.removeItem("GL_Business_DB");
    localStorage.removeItem("GL_Business_DB");
    window.location.reload();
  };
  const handleBackup = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(localStorage.getItem("GL_Business_DB") || "{}");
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
      setSettingsError("پین کد باید ۴ رقم باشد.");
      return;
    }
    setSettingsError("");
    const newDb = { ...db };
    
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
    localStorage.setItem("GL_Business_DB", JSON.stringify(newDb));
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
            localStorage.setItem("GL_Business_DB", JSON.stringify(json));
            window.location.reload();
          } else {
            setRestoreError("فایل نامعتبر است.");
            setTimeout(() => setRestoreError(""), 3000);
          }
        } catch (error) {
          setRestoreError("خطا در خواندن فایل.");
          setTimeout(() => setRestoreError(""), 3000);
        }
      };
      reader.readAsText(file);
    }
  };
  const handleProfileSubmit = (e: React.FormEvent) => {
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
  const handleBulkDelete = () => {
    if (!db || selectedTxs.length === 0) return;
    if (!window.confirm("آیا از حذف این تراکنش‌ها مطمئن هستید؟")) return;
    
    const newDb = {
      ...db,
      transactions: (db.transactions || []).filter((t) => !selectedTxs.includes(t.id)),
    };
    localStorage.setItem("GL_Business_DB", JSON.stringify(newDb));
    setDb(newDb);
    setSelectedTxs([]);
  };

  const getSubName = (id: string) => {
    const sub = (db?.subsidiaries || []).find((s) => s.id === id);
    return sub ? sub.name : "حساب نامشخص";
  };

  const getAccountName = (id: string) => {
    if (!id) return 'نامشخص';
    const sysAccounts: Record<string, string> = { cash: 'صندوق', bank: 'بانک', inventory: 'موجودی کالا', expense: 'هزینه‌ها', income: 'درآمدها', capital: 'سرمایه' };
    if (sysAccounts[id]) return sysAccounts[id];
    const ledger = db?.ledgers?.find((l: any) => l.id === id);
    if (ledger) return ledger.name;
    const tafsili = db?.tafsilis?.find((t: any) => t.id === id);
    return tafsili ? tafsili.name : 'حساب نامشخص';
  };
  const filteredTxsForTable = (db?.transactions || [])
    .filter((t) => {
      if (txFilterStartDate) {
        const start = new Date(txFilterStartDate).setHours(0, 0, 0, 0);
        if (t.date < start) return false;
      }
      if (txFilterEndDate) {
        const end = new Date(txFilterEndDate).setHours(23, 59, 59, 999);
        if (t.date > end) return false;
      }
      if (txFilterAccountId) {
        if (
          t.debitAccountId !== txFilterAccountId &&
          t.creditAccountId !== txFilterAccountId
        )
          return false;
      }
      if (txFilterAmount) {
         if (String(t.amount) !== txFilterAmount) return false;
      }
      if (txFilterType !== 'all') {
         if (txFilterType === 'manual' && t.type !== 'journal') return false;
         if (txFilterType === 'auto' && t.type === 'journal') return false;
      }
      return true;
    })
    .slice()
    .reverse();


  // -- فیلتر خریداران (حسابهای دریافتنی) --
  const customerLedgers = (db?.ledgers || []).filter(l => String(l.code).startsWith('111') || l.name.includes('دریافتنی') || l.name.includes('مشتری'));
  const customerSubs = (db?.subsidiaries || []).filter(s => customerLedgers.some(l => l.id === s.ledgerId));
  const customerTafsilis = (db?.tafsilis || []).filter(t => customerSubs.some(s => s.id === t.subsidiaryId));

  // -- فیلتر تامینکنندگان (حسابهای پرداختنی) --
  const supplierLedgers = (db?.ledgers || []).filter(l => String(l.code).startsWith('211') || l.name.includes('پرداختنی') || l.name.includes('بستانکار') || l.name.includes('تامین'));
  const supplierSubs = (db?.subsidiaries || []).filter(s => supplierLedgers.some(l => l.id === s.ledgerId));
  const supplierTafsilis = (db?.tafsilis || []).filter(t => supplierSubs.some(s => s.id === t.subsidiaryId));

  const handleSubmitJournal = () => {
    const validRows = journalRows.filter(r => r.accountId && (Number(r.debit) > 0 || Number(r.credit) > 0));
    
    if (validRows.length === 0) {
      alert('حداقل یک ردیف معتبر با مبلغ بزرگتر از صفر باید وجود داشته باشد.');
      return;
    }

    const totalDebit = validRows.reduce((sum, r) => sum + Number(r.debit || 0), 0);
    const totalCredit = validRows.reduce((sum, r) => sum + Number(r.credit || 0), 0);

    if (totalDebit !== totalCredit) {
      alert('جمع مبالغ بدهکار و بستانکار باید برابر باشد.');
      return;
    }

    if (!db) return;
    const updatedDb = { ...db };
    if (!updatedDb.transactions) updatedDb.transactions = [];

    if (editingJournalId) {
      const txIndex = updatedDb.transactions.findIndex(t => t.id === editingJournalId);
      if (txIndex !== -1) {
        updatedDb.transactions[txIndex] = {
          ...updatedDb.transactions[txIndex],
          date: journalDate || new Date().toISOString(),
          description: journalDesc || 'ثبت دستی سند حسابداری',
          amount: totalDebit,
          rows: validRows.map(r => ({
            accountId: r.accountId,
            debit: Number(r.debit) || 0,
            credit: Number(r.credit) || 0
          }))
        };
      }
    } else {
      const newJournal = {
        id: Date.now().toString(),
        type: 'journal' as const,
        date: journalDate || new Date().toISOString(),
        amount: totalDebit,
        debitAccountId: '',
        creditAccountId: '',
        description: journalDesc || 'ثبت دستی سند حسابداری',
        rows: validRows.map(r => ({
          accountId: r.accountId,
          debit: Number(r.debit) || 0,
          credit: Number(r.credit) || 0
        }))
      };
      updatedDb.transactions.push(newJournal);
    }
    
    // Save DB
    localStorage.setItem('GL_Business_DB', JSON.stringify(updatedDb));
    setDb(updatedDb);

    setIsJournalOpen(false);
    setJournalRows([
      { accountId: '', debit: '', credit: '' },
      { accountId: '', debit: '', credit: '' }
    ]);
    setJournalDate('');
    setJournalDesc('');
    setEditingJournalId(null);
    
    alert(editingJournalId ? '✅ سند حسابداری با موفقیت ویرایش شد' : '✅ سند حسابداری با موفقیت ثبت شد');
  };

  const executeCancelJournal = () => {
    setIsJournalOpen(false);
    setIsJournalMinimized(false);
    setEditingJournalId(null);
    setJournalRows([{ accountId: '', debit: '', credit: '' }, { accountId: '', debit: '', credit: '' }]);
    setJournalDesc('');
    setJournalDate('');
    setCancelConfirmOpen(false);
  };

  const handleCancelJournal = () => {
    const hasData = journalDesc.trim() !== '' || journalRows.some(r => r.accountId !== '' || r.debit !== '' || r.credit !== '');
    if (hasData) {
      setCancelConfirmOpen(true);
    } else {
      executeCancelJournal();
    }
  };

  return (
    <div className="min-h-screen print:min-h-0 print:h-auto print:block print:bg-white print:p-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100 via-slate-50 to-purple-100 font-sans text-slate-800 dir-rtl flex flex-col" dir="rtl">

      {isSearchOpen && (
        <div className="fixed inset-0 z-[99999] flex items-start justify-center pt-[10vh] bg-slate-900/40 backdrop-blur-sm p-4" onClick={() => {setIsSearchOpen(false); setSearchQuery('');}}>
          <div className="bg-white/90 backdrop-blur-2xl w-full max-w-2xl rounded-3xl shadow-2xl border border-white/80 overflow-hidden flex flex-col animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center p-4 border-b border-slate-100">
              <span className="text-2xl opacity-50 px-3">🔍</span>
              <input 
                autoFocus
                type="text" 
                placeholder="جستجو در کالاها و اشخاص... (Esc برای خروج)" 
                className="flex-1 bg-transparent border-none outline-none text-lg text-slate-700 font-medium placeholder-slate-400 px-2 focus:ring-0"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="max-h-[60vh] overflow-y-auto bg-slate-50/50">
              {searchQuery.length > 1 ? (
                <div className="space-y-4 p-4">
                  {(() => {
                    const items = (db?.products || []).filter(p => p.name.includes(searchQuery) || String(p.code).includes(searchQuery));
                    if (items.length === 0) return null;
                    return (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-500 mb-2 px-2 flex items-center gap-1"><span>📦</span> کالاها و انبار</h4>
                        {items.map(item => (
                          <div key={item.id} className="p-3 bg-white border border-slate-100 hover:border-indigo-200 hover:shadow-md rounded-xl cursor-pointer flex justify-between items-center transition-all mb-2" onClick={() => { setIsSearchOpen(false); setActiveView('invoices'); setSearchQuery(''); }}>
                            <span className="font-bold text-slate-700">{item.name} <span className="text-xs font-normal text-slate-400 mr-2 bg-slate-100 px-2 py-0.5 rounded">کد: {item.code}</span></span>
                            <span className="text-sm font-mono font-bold text-slate-500">موجودی: {Number(item.stock || 0).toLocaleString('en-US', {maximumFractionDigits: 3})} {item.unit || 'عدد'}</span>
                          </div>
                        ))}
                      </div>
                    )
                  })()}

                  {(() => {
                    const persons = (db?.tafsilis || []).filter(t => t.name.includes(searchQuery));
                    if (persons.length === 0) return null;
                    return (
                      <div>
                        <h4 className="text-xs font-bold text-emerald-500 mb-2 px-2 mt-4 flex items-center gap-1"><span>👥</span> اشخاص و حسابها</h4>
                        {persons.map(p => (
                          <div key={p.id} className="p-3 bg-white border border-slate-100 hover:border-emerald-200 hover:shadow-md rounded-xl cursor-pointer flex justify-between items-center transition-all mb-2" onClick={() => { setIsSearchOpen(false); setShowAccountReview(true); setTrialLevel('group'); setDrillPath([]); setLedgerCard(null); setSearchQuery(''); }}>
                            <span className="font-bold text-slate-700">{p.name}</span>
                            <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500">حساب تفصیلی</span>
                          </div>
                        ))}
                      </div>
                    )
                  })()}
                  
                  {searchQuery.length > 1 && (db?.products || []).filter(p => p.name.includes(searchQuery) || String(p.code).includes(searchQuery)).length === 0 && (db?.tafsilis || []).filter(t => t.name.includes(searchQuery)).length === 0 && (
                    <div className="p-8 text-center text-slate-400 font-medium">هیچ نتیجه‌ای برای "{searchQuery}" یافت نشد.</div>
                  )}
                </div>
              ) : (
                <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-3">
                  <span className="text-5xl opacity-20 mb-2">⌨️</span>
                  <span className="font-medium text-slate-500">برای جستجو، نام یا کد را تایپ کنید...</span>
                  <span className="text-xs text-slate-400 mt-2">نکته: در هر جای نرم‌افزار می‌توانید با زدن کلیدهای Alt+K این صفحه را باز کنید.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {uiError && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[9999] bg-rose-600/90 backdrop-blur-md text-white px-6 py-3 rounded-2xl shadow-2xl font-bold animate-bounce flex items-center gap-3">
          <span className="text-xl">⚠️</span> {uiError}
        </div>
      )}
      {/* Header */}
      <header className="bg-white/60 backdrop-blur-md sticky top-0 z-50 border-b border-white shadow-sm p-4 flex justify-between items-center text-slate-800">
        <div className="flex justify-between items-center w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-3 cursor-pointer select-none" onClick={handleProfileClick}>
            <div className="w-10 h-10 md:w-12 md:h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 font-black text-xl shadow-inner border border-indigo-200 overflow-hidden">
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
              <p className="text-slate-500 text-xs mt-0.5">
                {db.profile?.fullName || "کسب‌وکار من"}
              </p>
              {isAdminMode && (
                <button
                  onClick={(e) => { e.stopPropagation(); setIsAdminMode(false); }}
                  className="mt-1 bg-red-100 text-red-600 hover:bg-red-200 px-2 py-0.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1 shadow-sm"
                >
                  🔒 خروج از ادمین
                </button>
              )}
            </div>
            <button onClick={() => setIsSearchOpen(true)} className="flex items-center gap-2 bg-slate-100/50 hover:bg-slate-200/50 px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 transition-colors shadow-sm mr-auto">
              <span>جستجو سریع</span>
              <kbd className="font-mono bg-white px-1.5 py-0.5 rounded-md shadow-sm text-xs border border-slate-200 text-slate-400">Alt+K</kbd>
            </button>
            <button               onClick={() => { setShowAccountReview(true); setTrialLevel('group'); setDrillPath([]); setLedgerCard(null); }} 
              className="flex items-center gap-2 mr-2 bg-purple-50 hover:bg-purple-100 text-purple-700 px-3 py-2 sm:px-4 rounded-xl backdrop-blur-md transition-all border border-purple-200 shadow-sm text-sm font-bold"
            >
              <span className="text-lg">📊</span>
              <span className="hidden sm:inline">مرور حساب‌ها</span>
            </button>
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
        className="flex flex-col lg:flex-row max-w-7xl mx-auto w-full flex-1 gap-6 p-4 md:p-6 items-start"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Sidebar (Form) */}
        <aside className="w-full lg:w-72 shrink-0 sticky top-24 bg-white/60 backdrop-blur-2xl rounded-[2rem] border border-white/80 shadow-[0_8px_30px_rgb(99,102,241,0.08)] p-4 flex flex-col gap-4 print:hidden">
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
            <button
              onClick={() => setActiveView("invoices")}
              className={`flex-1 min-w-[80px] py-2.5 px-2 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${activeView === "invoices" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              🧾 فاکتور و کالا
            </button>
            
            <button
              onClick={() => setActiveView("statement")}
              className={`flex-1 min-w-[80px] py-2.5 px-2 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${activeView === "statement" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              📊 کارت حساب
            </button>
            <button
              onClick={() => setActiveView("pnl")}
              className={`flex-1 min-w-[80px] py-2.5 px-2 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${activeView === "pnl" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              📉 سود و زیان
            </button>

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
          {activeView === "transactions" && (
            <>
              <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5 mb-6 w-full flex flex-col gap-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl">⚖️</span>
                  <h4 className="font-bold text-indigo-900 text-base">ثبت اسناد پیچیده و ترکیبی</h4>
                </div>
                
                <p className="text-sm text-indigo-700 leading-relaxed text-justify">
                  برای جابجایی بین چند حساب یا ثبت حسابداری دوبل از این بخش استفاده کنید.
                </p>
                
                <button 
                  onClick={() => setIsJournalOpen(true)}
                  className="w-full mt-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-all flex justify-center items-center gap-2"
                >
                  ثبت سند حسابداری (دوبل)
                </button>
              </div>
            <div
              id="tx-form"
              className="bg-white p-4 md:p-5 rounded-3xl border border-slate-100 shadow-sm"
            >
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
                    <label className="text-xs font-bold text-slate-600">تاریخ ثبت</label>
                    <div className="flex gap-2 w-full" dir="ltr">
                      <select value={txYear} onChange={(e) => setTxYear(e.target.value)} className="w-1/3 p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white text-center font-mono">
                        {[...Array(15)].map((_, i) => <option key={i} value={1400 + i}>{1400 + i}</option>)}
                      </select>
                      <select value={txMonth} onChange={(e) => setTxMonth(e.target.value)} className="w-1/3 p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white text-center" dir="rtl">
                        {['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'].map((m, i) => (
                          <option key={i+1} value={String(i+1).padStart(2, '0')}>{m}</option>
                        ))}
                      </select>
                      <select value={txDay} onChange={(e) => setTxDay(e.target.value)} className="w-1/3 p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white text-center font-mono">
                        {[...Array(31)].map((_, i) => <option key={i+1} value={String(i+1).padStart(2, '0')}>{String(i+1).padStart(2, '0')}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">
                      مبلغ ({db?.profile?.currency || "تومان"})
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={txAmount}
                      onChange={(e) => {
                        const val = e.target.value.replace(/,/g, "");
                        if (!isNaN(Number(val))) {
                          setTxAmount(
                            val === ""
                              ? ""
                              : Number(val).toLocaleString("en-US"),
                          );
                        }
                      }}
                      className="w-full bg-white border border-slate-200 rounded-xl p-3 text-lg font-bold text-center tracking-wider focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                      placeholder="0"
                      required
                    />
                    {txAmount && !isNaN(Number(txAmount.replace(/,/g, ''))) && (
                      <p className="text-xs text-slate-500 mt-1">
                        {numberToPersianWords(Number(txAmount.replace(/,/g, '')))}{" "}
                        {db?.profile?.currency || "تومان"}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">
                      {txTab === "receive"
                        ? "به کدام حساب واریز شد؟"
                        : txTab === "pay"
                          ? "بابت چی؟ (هزینه/خرید)"
                          : "حساب مقصد (واریز به)"}
                    </label>
                    <div className="relative">
                      <select
                        value={txDebitId}
                        onChange={(e) => setTxDebitId(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-700"
                        required
                      >
                        <option value="">انتخاب کنید...</option>
                        <optgroup label="⚙️ حساب‌های پیش‌فرض سیستم">
                          <option value="cash">صندوق (نقد)</option>
                          <option value="bank">حساب‌های بانکی</option>
                          <option value="inventory">موجودی کالا</option>
                          <option value="expense">هزینه‌ها (جاری/عمومی)</option>
                          <option value="income">درآمدها / فروش</option>
                          <option value="capital">سرمایه و حقوق صاحبان سهام</option>
                        </optgroup>
                        
                        {db?.customAccounts && db.customAccounts.length > 0 && (
                          <optgroup label="📁 حساب‌های اختصاصی شما">
                            {(db?.customAccounts || []).map((acc: any) => (
                              <option key={acc.id} value={acc.id}>{acc.name} (گروه: {
                                acc.category === 'asset' ? 'دارایی' : 
                                acc.category === 'liability' ? 'بدهی' :
                                acc.category === 'income' ? 'درآمد' :
                                acc.category === 'expense' ? 'هزینه' : 'سرمایه'
                              })</option>
                            ))}
                          </optgroup>
                        )}
                        
                        <optgroup label="👥 اشخاص (مشتریان / تامین‌کنندگان)">
                          {(db?.tafsilis || []).map((t: any) => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </optgroup>
                      </select>
                      <ChevronDown className="absolute left-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">
                      {txTab === "receive"
                        ? "بابت چی؟ (فروش/درآمد)"
                        : txTab === "pay"
                          ? "از کدام حساب پرداخت شد؟"
                          : "حساب مبدا (برداشت از)"}
                    </label>
                    <div className="relative">
                      <select
                        value={txCreditId}
                        onChange={(e) => setTxCreditId(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-700"
                        required
                      >
                        <option value="">انتخاب کنید...</option>
                        {(db?.ledgers || []).map(ledger => {
                          const groupId = Number(ledger.groupId);
                          const name = ledger.name || "";
                          const isInventory = name.includes("موجودی") || name.includes("مواد") || name.includes("کالا") || name.includes("تجهیزات") || name.includes("ماشین");

                          let showGroup = false;
                          // Receive: بابت (فقط درآمد و سرمایه)
                          if (txTab === 'receive' && (groupId === 4 || groupId === 3)) showGroup = true;
                          // Pay: پرداخت از (فقط بانک/صندوق)
                          if (txTab === 'pay' && groupId === 1 && !isInventory) showGroup = true;
                          // Transfer: پرداخت از (فقط بانک/صندوق)
                          if (txTab === 'transfer' && groupId === 1 && !isInventory) showGroup = true;

                          if (!showGroup) return null;

                          const subsInLedger = (db?.subsidiaries || []).filter(sub => sub.ledgerId === ledger.id);
                          if (subsInLedger.length === 0) return null;

                          return (
                            <React.Fragment key={ledger.id}>
                              <option disabled className="font-bold text-slate-800 bg-slate-100">--- {ledger.name} ---</option>
                              {subsInLedger.map(sub => {
                                const relatedTafsilis = (db?.tafsilis || []).filter(t => t.subsidiaryId === sub.id);
                                
                                if (relatedTafsilis.length > 0) {
                                  return (
                                    <React.Fragment key={sub.id}>
                                      <option disabled className="font-semibold text-slate-600 bg-slate-50">&nbsp;&nbsp;معین: {sub.name}</option>
                                      {relatedTafsilis.map(t => (
                                        <option key={t.id} value={t.id}>&nbsp;&nbsp;&nbsp;&nbsp;{t.name}</option>
                                      ))}
                                    </React.Fragment>
                                  );
                                }
                                
                                // در صورتی که تفصیلی نداشته باشد (پشتیبانی از دیتای قدیمی)
                                return <option key={sub.id} value={sub.id}>&nbsp;&nbsp;{sub.name}</option>;
                              })}
                            </React.Fragment>
                          );
                        })}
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
            </>
          )}
          {activeView === "invoices" && (
            <div className="bg-indigo-50/50 rounded-2xl p-4 border border-indigo-100 flex flex-col items-center justify-center text-center gap-3">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-500">
                <Receipt className="w-8 h-8" />
              </div>
              <p className="text-sm text-indigo-800 font-bold leading-relaxed">
                در این بخش می‌توانید کالاها و خدمات خود را تعریف کرده و برای مشتریان فاکتور فروش صادر کنید.
              </p>
            </div>
          )}
          {activeView === "accounts" && (
            <div className="bg-indigo-50/30 rounded-2xl p-4 border border-indigo-100/50 flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-2">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-indigo-100/60 pb-2">
                <span className="bg-indigo-100 text-indigo-600 p-1.5 rounded-lg text-xs">
                  {editingCustomAccId ? <Edit className="w-3.5 h-3.5" /> : '➕'}
                </span>
                {editingCustomAccId ? 'ویرایش حساب' : 'تعریف حساب جدید'}
              </h3>
              
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-500">سطح حساب</label>
                  <div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                    {isAdminMode && (
                      <>
                    <button 
                      type="button"
                      className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-colors ${accountLevel === 'kol' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
                      onClick={() => { setAccountLevel('kol'); setCustomAccCategory(''); }}
                    >
                      حساب کل
                    </button>
                    <button 
                      type="button"
                      className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-colors ${accountLevel === 'moein' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
                      onClick={() => { setAccountLevel('moein'); setCustomAccCategory(''); }}
                    >
                      حساب معین
                    </button>
                      </>
                    )}
                    <button 
                      type="button"
                      className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-colors ${accountLevel === 'tafsili' ? 'bg-white shadow-xs text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
                      onClick={() => { setAccountLevel('tafsili'); setCustomAccCategory(''); }}
                    >
                      حساب تفصیلی
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {/* مرحله ۱: گروه اصلی */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-slate-500">۱. گروه اصلی</label>
                    <div className="relative">
                      <select 
                        value={selectedRootCategory} 
                        onChange={(e) => {
                          setSelectedRootCategory(e.target.value);
                          setSelectedKolId('');
                          setSelectedMoeinId('');
                          setAccountLevel('kol');
                        }}
                        className="w-full p-2.5 pl-8 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none text-xs bg-white appearance-none text-slate-700 font-medium"
                      >
                        <option value="asset">دارایی‌ها</option>
                        <option value="liability">بدهی‌ها</option>
                        <option value="equity">سرمایه</option>
                        <option value="income">درآمدها</option>
                        <option value="expense">هزینه‌ها</option>
                      </select>
                      <ChevronDown className="absolute left-3 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* مرحله ۲: حساب کل */}
                  {(accountLevel === 'moein' || accountLevel === 'tafsili') && (
                    <div className="flex flex-col gap-1.5 animate-in fade-in duration-200">
                      <label className="text-[11px] font-bold text-slate-500">۲. حساب کل</label>
                      <div className="relative">
                        <select 
                          value={selectedKolId} 
                          onChange={(e) => {
                            setSelectedKolId(e.target.value);
                            setSelectedMoeinId('');
                          }}
                          className={`w-full p-2.5 pl-8 border rounded-xl focus:ring-2 focus:ring-indigo-100 outline-none text-xs appearance-none font-medium transition-all ${
                            (db?.customAccounts || []).filter((a: any) => a.level === 'kol' && a.rootCategory === selectedRootCategory).length === 0 
                              ? 'border-orange-300 bg-orange-50 text-orange-800' 
                              : 'border-slate-200 bg-white focus:border-indigo-500 focus:bg-white text-slate-700'
                          }`}
                        >
                          {(db?.customAccounts || []).filter((a: any) => a.level === 'kol' && a.rootCategory === selectedRootCategory).length === 0 ? (
                            <option value="" disabled>-- ابتدا یک حساب کل بسازید --</option>
                          ) : (
                            <>
                              <option value="">-- انتخاب حساب کل --</option>
                              {(db?.customAccounts || [])
                                .filter((a: any) => a.level === 'kol' && a.rootCategory === selectedRootCategory)
                                .map((acc: any) => (
                                  <option key={acc.id} value={acc.id}>{acc.name}</option>
                                ))}
                            </>
                          )}
                        </select>
                        <ChevronDown className="absolute left-3 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                  )}

                  {/* مرحله ۳: حساب معین */}
                  {accountLevel === 'tafsili' && (
                    <div className="flex flex-col gap-1.5 animate-in fade-in duration-200">
                      <label className="text-[11px] font-bold text-slate-500">۳. حساب معین</label>
                      <div className="relative">
                        <select 
                          value={selectedMoeinId} 
                          onChange={(e) => setSelectedMoeinId(e.target.value)}
                          disabled={!selectedKolId}
                          className={`w-full p-2.5 pl-8 border rounded-xl focus:ring-2 focus:ring-indigo-100 outline-none text-xs appearance-none font-medium transition-all ${
                            !selectedKolId || (db?.customAccounts || []).filter((a: any) => a.level === 'moein' && a.parentId === selectedKolId).length === 0 
                              ? 'border-orange-300 bg-orange-50 text-orange-800' 
                              : 'border-slate-200 bg-white focus:border-indigo-500 focus:bg-white text-slate-700'
                          }`}
                        >
                          {!selectedKolId ? (
                            <option value="" disabled>-- ابتدا حساب کل را انتخاب کنید --</option>
                          ) : (db?.customAccounts || []).filter((a: any) => a.level === 'moein' && a.parentId === selectedKolId).length === 0 ? (
                            <option value="" disabled>-- ابتدا حساب معین بسازید --</option>
                          ) : (
                            <>
                              <option value="">-- انتخاب حساب معین --</option>
                              {(db?.customAccounts || [])
                                .filter((a: any) => a.level === 'moein' && a.parentId === selectedKolId)
                                .map((acc: any) => (
                                  <option key={acc.id} value={acc.id}>{acc.name}</option>
                                ))}
                            </>
                          )}
                        </select>
                        <ChevronDown className="absolute left-3 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                  )}

                  {/* مرحله ۴: نام حساب */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-slate-500">نام حساب (کامل)</label>
                    <input 
                      type="text" 
                      value={customAccName || ''}
                      onChange={(e) => setCustomAccName(e.target.value)}
                      placeholder={getAccountPlaceholder()}
                      className="w-full p-2.5 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none text-xs bg-white text-slate-800 font-medium text-right"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && customAccName.trim() !== '') {
                          document.getElementById('save-account-btn')?.click();
                        }
                      }}
                    />
                  </div>
                </div>
                
                <button 
                  id="save-account-btn"
                  type="button"
                  onClick={() => {
                    if (!customAccName.trim()) return;
                    if (accountLevel === 'moein' && !selectedKolId) return;
                    if (accountLevel === 'tafsili' && !selectedMoeinId) return;
                    
                    let resolvedCategory = selectedRootCategory;
                    let parentId = selectedRootCategory; // Default for Kol is rootCategory
                    if (accountLevel === 'moein') parentId = selectedKolId;
                    if (accountLevel === 'tafsili') parentId = selectedMoeinId;
                    
                    if (editingCustomAccId) {
                        const newDb = { 
                             ...db, 
                             customAccounts: (db?.customAccounts || []).map((a: any) => 
                                 a.id === editingCustomAccId 
                                     ? { ...a, name: customAccName, category: resolvedCategory, rootCategory: resolvedCategory, parentId: parentId, level: accountLevel }
                                    : a
                             )
                        };
                        setDb(newDb);
                        localStorage.setItem('GL_Business_DB', JSON.stringify(newDb));
                        setEditingCustomAccId(null);
                        setCustomAccName('');
                    } else {
                        const newAccId = 'cust_' + Date.now();
                        const newAcc = { 
                             id: newAccId, 
                             name: customAccName, 
                             level: accountLevel,
                            category: resolvedCategory,
                            rootCategory: resolvedCategory,
                            parentId: parentId
                        };
                        
                        const newDb = { ...db, customAccounts: [...(db.customAccounts || []), newAcc] };
                        setDb(newDb);
                        localStorage.setItem('GL_Business_DB', JSON.stringify(newDb));
                        
                        if (accountLevel === 'kol') {
                          setAccountLevel('moein');
                          setCustomAccCategory(newAccId);
                          setCustomAccName('');
                        } else if (accountLevel === 'moein') {
                          setAccountLevel('tafsili');
                          setCustomAccCategory(newAccId);
                          setCustomAccName('');
                        } else if (accountLevel === 'tafsili') {
                          setCustomAccName('');
                        }
                    }
                  }}
                  className="w-full mt-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-all flex justify-center items-center gap-2 text-xs"
                >
                  <span>💾</span> {editingCustomAccId ? 'ثبت تغییرات' : 'ذخیره حساب'}
                </button>
                {editingCustomAccId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCustomAccId(null);
                      setCustomAccName('');
                      setCustomAccCategory('');
                    }}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all flex justify-center items-center gap-2 text-xs"
                  >
                    <X className="w-4 h-4" /> لغو ویرایش
                  </button>
                )}
              </div>
            </div>
          )}
        </aside>
        {/* Main Content Area */}
        <section className="flex-1 w-full pb-32">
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
          {activeView === "dashboard" && (() => {
            const calculateStats = () => {
              let totalIncome = 0;
              let totalExpense = 0;
              
              (db?.transactions || []).forEach((tx: any) => {
                if (tx.type === 'journal' && tx.rows) {
                  tx.rows.forEach((entry: any) => {
                    const account = db?.customAccounts?.find((a: any) => a.id === entry.accountId);
                    if (account) {
                      if (account.rootCategory === 'income') {
                        totalIncome += Number(entry.credit) || 0;
                      } else if (account.rootCategory === 'expense') {
                        totalExpense += Number(entry.debit) || 0;
                      }
                    }
                  });
                } else {
                  const debitAcc = db?.customAccounts?.find((a: any) => a.id === tx.debitAccountId);
                  const creditAcc = db?.customAccounts?.find((a: any) => a.id === tx.creditAccountId);
                  if (creditAcc?.rootCategory === 'income' || tx.creditAccountId === 'income') {
                    totalIncome += Number(tx.amount) || 0;
                  }
                  if (debitAcc?.rootCategory === 'expense' || tx.debitAccountId === 'expense') {
                    totalExpense += Number(tx.amount) || 0;
                  }
                }
              });
              
              return { totalIncome, totalExpense };
            };
            const { totalIncome, totalExpense } = calculateStats();
            const txs = db?.transactions || [];

            const inventoryValue = (db?.products || []).reduce((sum, p) => sum + ((p.stock || 0) * (p.price || 0)), 0);

            const recentTxs = [...txs].slice(-5).reverse();

            const maxChartValue = Math.max(totalIncome, totalExpense, 1);
            const incomePercent = Math.round((totalIncome / maxChartValue) * 100);
            const expensePercent = Math.round((totalExpense / maxChartValue) * 100);

            // محاسبه هشدارهای چک
            const checkAlerts = (db?.checks || []).filter(c => c.status === 'in-hand' && !dismissedAlerts.includes(c.id)).filter(c => {
               // تبدیل تاریخ شمسی به روز برای مقایسه تقریبی (در محیط واقعی باید از کتابخانه تاریخ شمسی استفاده شود)
               // در اینجا به صورت ساده فقط هشدارها را برای نمونه همیشه نشان نمیدهیم مگر اینکه تاریخ تطابق داشته باشد یا سادهسازی کنیم
               // برای پیادهسازی دقیقتر، اختلاف روز را محاسبه میکنیم.
               // چون تبدیل دقیق شمسی به میلادی پیچیده است، در این نسخه ساده فرض میکنیم هشدار روشن است اگر تاریخ با امروز/فردا یکی باشد
               const todayParts = jalaliTodayCheck.split('/');
               const dueParts = c.date.split('/');
               if (todayParts.length === 3 && dueParts.length === 3) {
                  const tY = parseInt(todayParts[0]), tM = parseInt(todayParts[1]), tD = parseInt(todayParts[2]);
                  const dY = parseInt(dueParts[0]), dM = parseInt(dueParts[1]), dD = parseInt(dueParts[2]);
                  // محاسبه روزهای باقیمانده به صورت تقریبی
                  const diffDays = (dY - tY) * 365 + (dM - tM) * 30 + (dD - tD);
                  return diffDays >= 0 && diffDays <= c.alertDays;
               }
               return false;
            });

            return (
              <div className="space-y-6 animate-fade-in pb-20">
                {checkAlerts.length > 0 && (
                  <div className="bg-red-50 border-r-4 border-red-500 rounded-2xl p-4 shadow-sm mb-4">
                    <h4 className="font-bold text-red-800 mb-2 flex items-center gap-2">
                      <span>⚠️</span> هشدارهای سررسید چک
                    </h4>
                    <div className="flex flex-col gap-2">
                      {checkAlerts.map(alert => (
                        <div key={alert.id} className="text-sm text-red-700 bg-white/60 px-3 py-2 rounded-lg flex items-center gap-2 justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                            چک {alert.type === 'received' ? 'دریافتی' : 'پرداختی'} شماره <b>{alert.checkNumber}</b> به مبلغ <b>{Number(alert.amount).toLocaleString()}</b> در تاریخ <b>{alert.date}</b> سررسید می‌شود.
                          </div>
                          <button 
                            onClick={() => setDismissedAlerts([...dismissedAlerts, alert.id])} 
                            className="text-red-400 hover:text-red-700 bg-red-50 hover:bg-red-100 p-1.5 rounded-full transition-colors flex items-center justify-center shrink-0"
                            title="حذف از یادآوری‌ها"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                  <div className="lg:col-span-1">
                    <div className="bg-gradient-to-br from-violet-700 via-purple-600 to-fuchsia-500 rounded-3xl p-6 text-white shadow-xl shadow-purple-200 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
                  <div className="flex justify-between items-center mb-6 relative z-10">
                    <div>
                      <h2 className="text-purple-100 text-sm font-medium mb-1">خلاصه وضعیت کسب‌وکار</h2>
                      <div className="text-3xl font-bold font-mono tracking-tight">{inventoryValue.toLocaleString()} <span className="text-lg font-normal text-purple-200">تومان</span></div>
                      <div className="text-xs text-purple-200 mt-1">ارزش کل موجودی انبار</div>
                    </div>
                    <div className="w-12 h-12 bg-white/20 rounded-2xl backdrop-blur-md flex items-center justify-center text-2xl shadow-inner">
                      💎
                    </div>
                  </div>
                  <div className="flex gap-3 relative z-10">
                    <button onClick={() => setActiveView('invoices')} className="flex-1 bg-white/20 hover:bg-white/30 transition-colors py-2.5 rounded-xl text-sm font-bold backdrop-blur-sm border border-white/10 flex items-center justify-center gap-2">
                      <span className="rotate-45">↗</span> صدور فاکتور
                    </button>
                    <button onClick={() => { setShowAccountReview(true); setTrialLevel('group'); setDrillPath([]); setLedgerCard(null); }} className="flex-1 bg-white text-purple-700 hover:bg-slate-50 transition-colors py-2.5 rounded-xl text-sm font-bold shadow-sm flex items-center justify-center gap-2">
                      📊 ترازنامه
                    </button>
                  </div>
                </div>

                                  </div>
                  <div className="lg:col-span-2">
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                  <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">📈 آمار درآمد و هزینه</h3>
                  <div className="flex flex-col md:flex-row gap-8 items-center">
                    <div className="flex items-end gap-6 h-32 w-full md:w-1/2 justify-center border-b-2 border-slate-100 pb-2">
                      <div className="flex flex-col items-center gap-2 group">
                        <div className="w-12 bg-emerald-400 rounded-t-lg transition-all duration-500 ease-out group-hover:bg-emerald-500 relative" style={{ height: `${incomePercent}%`, minHeight: '10%' }}>
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity">{incomePercent}%</span>
                        </div>
                        <span className="text-xs font-bold text-slate-500">درآمد</span>
                      </div>
                      <div className="flex flex-col items-center gap-2 group">
                        <div className="w-12 bg-rose-400 rounded-t-lg transition-all duration-500 ease-out group-hover:bg-rose-500 relative" style={{ height: `${expensePercent}%`, minHeight: '10%' }}>
                           <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity">{expensePercent}%</span>
                        </div>
                        <span className="text-xs font-bold text-slate-500">هزینه</span>
                      </div>
                    </div>
                    <div className="w-full md:w-1/2 space-y-3">
                      <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">↓</div>
                          <div className="font-bold text-slate-700">کل درآمدها</div>
                        </div>
                        <div className="font-mono font-bold text-emerald-600">{totalIncome.toLocaleString()}</div>
                      </div>
                      <div className="bg-rose-50/50 border border-rose-100 rounded-2xl p-4 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600">↑</div>
                          <div className="font-bold text-slate-700">کل هزینه ها</div>
                        </div>
                        <div className="font-mono font-bold text-rose-600">{totalExpense.toLocaleString()}</div>
                      </div>
                    </div>
                  </div>
                </div>

                                  </div>
                </div>

              {/* ماژول مدیریت چک */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4 px-2">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">💳 مدیریت چک‌های در جریان</h3>
                  <button 
                    onClick={() => setIsCheckModalOpen(true)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow hover:bg-indigo-700 transition-colors"
                  >
                    + ثبت چک جدید
                  </button>
                </div>
                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-4">
                  {(() => {
                    const allChecks = db?.checks || [];
                    const filteredByStatus = checkFilterStatus === 'all' 
                      ? allChecks 
                      : allChecks.filter(c => c.status === checkFilterStatus);
                      
                    const filteredChecks = filteredByStatus.filter(c => {
                      let matchesSearch = true;
                      if (checkSearchQuery) {
                        const q = checkSearchQuery.toLowerCase();
                        matchesSearch = !!(
                          (c.bank && c.bank.toLowerCase().includes(q)) ||
                          (c.checkNumber && c.checkNumber.toLowerCase().includes(q)) ||
                          (c.amount && String(c.amount).includes(q)) ||
                          (c.date && c.date.includes(q))
                        );
                      }
                      
                      let matchesDate = true;
                      if (checkFilterStartDate || checkFilterEndDate) {
                        // Using string comparison since dates are YYYY/MM/DD
                        if (checkFilterStartDate && c.date < checkFilterStartDate) matchesDate = false;
                        if (checkFilterEndDate && c.date > checkFilterEndDate) matchesDate = false;
                      }
                      
                      return matchesSearch && matchesDate;
                    });

                    return (
                      <>
                        <div className="flex gap-2 mb-4 overflow-x-auto pb-1 hide-scrollbar">
                          <button onClick={() => setCheckFilterStatus('in-hand')} className={`px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${checkFilterStatus === 'in-hand' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}>در جریان</button>
                          <button onClick={() => setCheckFilterStatus('cashed')} className={`px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${checkFilterStatus === 'cashed' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}>نقد شده</button>
                          <button onClick={() => setCheckFilterStatus('returned')} className={`px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${checkFilterStatus === 'returned' ? 'bg-red-100 text-red-700' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}>برگشتی</button>
                          <button onClick={() => setCheckFilterStatus('all')} className={`px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${checkFilterStatus === 'all' ? 'bg-slate-200 text-slate-800' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}>همه چک‌ها</button>
                        </div>
                        
                        {(allChecks.length > 0) && (
                          <div className="mb-4 flex flex-col gap-3">
                            <input
                              type="text"
                              placeholder="جستجو در چک‌ها (بانک، مبلغ، تاریخ، شماره)..."
                              value={checkSearchQuery}
                              onChange={e => setCheckSearchQuery(e.target.value)}
                              className="w-full p-2.5 border border-slate-200 rounded-xl text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all bg-slate-50 focus:bg-white"
                            />
                            <div className="flex gap-3">
                              <div className="flex-1 flex flex-col gap-1">
                                <label className="text-xs font-bold text-slate-600">از تاریخ</label>
                                <CustomDatePicker
                                  calendar={persian}
                                  locale={persian_fa}
                                  value={checkFilterStartDate}
                                  onChange={(date: any) => {
                                    const newStart = date?.format?.('YYYY/MM/DD') || '';
                                    if (newStart && checkFilterEndDate && newStart > checkFilterEndDate) {
                                      alert("خطا: «از تاریخ» نمی‌تواند بعد از «تا تاریخ» باشد.");
                                      setCheckFilterEndDate("");
                                    }
                                    setCheckFilterStartDate(newStart);
                                  }}
                                  inputClass="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-100 focus:bg-white"
                                  containerClassName="w-full"
                                  format="YYYY/MM/DD"
                                />
                              </div>
                              <div className="flex-1 flex flex-col gap-1">
                                <label className="text-xs font-bold text-slate-600">تا تاریخ</label>
                                <CustomDatePicker
                                  calendar={persian}
                                  locale={persian_fa}
                                  value={checkFilterEndDate}
                                  onChange={(date: any) => {
                                    const newEnd = date?.format?.('YYYY/MM/DD') || '';
                                    if (newEnd && checkFilterStartDate && newEnd < checkFilterStartDate) {
                                      alert("خطا: «تا تاریخ» نمی‌تواند قبل از «از تاریخ» باشد.");
                                      return;
                                    }
                                    setCheckFilterEndDate(newEnd);
                                  }}
                                  inputClass="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-100 focus:bg-white"
                                  containerClassName="w-full"
                                  format="YYYY/MM/DD"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                        {filteredChecks.length > 0 ? (
                          <div className="flex flex-col gap-3">
                            {filteredChecks.map(chk => (
                              <div key={chk.id} className="flex justify-between items-center border border-slate-100 rounded-xl p-3 bg-slate-50 relative overflow-hidden">
                                <div className="flex flex-col">
                                  <div className="flex flex-wrap items-center gap-2 mb-1">
                                    <div className="font-bold text-slate-800 text-sm">{chk.type === 'received' ? 'دریافتی' : 'پرداختی'} - بانک {chk.bank}</div>
                                    {chk.status === 'in-hand' && (
                                      <span className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full text-[11px] font-bold border border-blue-200 shadow-sm">
                                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                                        در جریان
                                      </span>
                                    )}
                                    {chk.status === 'cashed' && (
                                      <span className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full text-[11px] font-bold border border-emerald-200 shadow-sm">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                        نقد شده
                                      </span>
                                    )}
                                    {chk.status === 'returned' && (
                                      <span className="flex items-center gap-1.5 bg-rose-50 text-rose-700 px-2.5 py-0.5 rounded-full text-[11px] font-bold border border-rose-200 shadow-sm">
                                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                                        برگشتی
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-slate-500">شماره: {chk.checkNumber} | سررسید: {chk.date}</div>
                                </div>
                                <div className="text-left flex flex-col items-end">
                                  <div className={`font-mono font-bold ${chk.type === 'received' ? 'text-emerald-600' : 'text-rose-600'}`}>{Number(chk.amount).toLocaleString()}</div>
                                  
                                  {chk.status === 'in-hand' && (
                                    <div className="flex items-center gap-2 mt-1">
                                      <button 
                                        onClick={() => handleUpdateCheckStatus(chk.id, 'cashed')}
                                        className="text-xs text-emerald-600 font-bold hover:underline relative z-10"
                                      >
                                        ✓ نقد
                                      </button>
                                      <span className="text-slate-300">|</span>
                                      <button 
                                        onClick={() => handleUpdateCheckStatus(chk.id, 'returned')}
                                        className="text-xs text-red-600 font-bold hover:underline relative z-10"
                                      >
                                        ✗ برگشت
                                      </button>
                                    </div>
                                  )}
                                  {(chk.status === 'cashed' || chk.status === 'returned' || chk.status === 'returned') && (
                                    <button 
                                      onClick={() => handleUpdateCheckStatus(chk.id, 'in-hand')}
                                      className="text-[10px] text-indigo-500 font-bold mt-1 hover:underline relative z-10"
                                    >
                                      ⮌ بازگشت به جریان
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : filteredByStatus.length > 0 ? (
                          <div className="text-center text-slate-400 text-sm py-4">چکی با این مشخصات یافت نشد.</div>
                        ) : (
                          <div className="text-center text-slate-400 text-sm py-4">چکی در این وضعیت وجود ندارد.</div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>

                <div>
                  <h3 className="font-bold text-slate-800 mb-4 px-2">🧾 آخرین تراکنش‌ها</h3>
                  <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    {recentTxs.length > 0 ? recentTxs.map((tx, idx) => {
                      const isJournal = tx.type === 'journal';
                      const isExpense = !isJournal && (db?.customAccounts?.find((a: any) => String(a.id) === String(tx.debitAccountId))?.rootCategory === 'expense' || tx.debitAccountId === 'expense');
                      
                      return (
                        <div key={tx.id} className={`flex items-center justify-between p-4 ${idx !== recentTxs.length - 1 ? 'border-b border-slate-50' : ''} hover:bg-slate-50 transition-colors`}>
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${isJournal ? 'bg-slate-100 text-slate-500' : isExpense ? 'bg-rose-100 text-rose-500' : 'bg-indigo-100 text-indigo-500'}`}>
                              {isJournal ? '📝' : (isExpense ? '↗' : '↙')}
                            </div>
                            <div>
                              <div className="font-bold text-slate-700 text-sm">{isJournal ? 'سند حسابداری دستی' : (tx.description || 'ثبت سند')}</div>
                              <div className="text-xs text-slate-400 mt-0.5 font-mono">{new Date(tx.date).toLocaleDateString("fa-IR")}</div>
                            </div>
                          </div>
                          <div className={`font-mono font-bold ${isJournal ? 'text-slate-600' : (isExpense ? 'text-rose-500' : 'text-emerald-500')} flex items-center gap-3`}>
                            {tx.description?.includes('صدور فاکتور فروش ش') && (
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleExportInvoice(tx); }}
                                className="mr-2 px-3 py-1 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700 rounded-lg text-xs font-bold transition-colors border border-indigo-100 flex items-center gap-1 hidden md:flex"
                                title="کپی کردن کد انتقال فاکتور"
                              >
                                <span>☁️</span> کپی کد ابری
                              </button>
                            )}
                            {isJournal ? '' : (isExpense ? '-' : '+')}{Number(tx.amount).toLocaleString()}
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                let invToPrint: any = tx;
                                if (tx.description?.includes("صدور فاکتور فروش ش")) {
                                   const invNum = tx.description.split(" ش ")[1];
                                   const inv = db.invoices?.find(i => i.invoiceNumber === invNum);
                                   if (inv) invToPrint = { ...inv, type: 'sale', tafsiliId: tx.creditAccountId };
                                } else if (tx.description?.includes("خرید کالا فاکتور ش")) {
                                   const invNum = tx.description.split(" ش ")[1];
                                   const inv = db.purchaseInvoices?.find(i => i.invoiceNumber === invNum);
                                   if (inv) invToPrint = { ...inv, type: 'purchase', tafsiliId: tx.creditAccountId };
                                }
                                setInvoiceToPrint(invToPrint);
                              }} 
                              className="text-slate-300 hover:text-indigo-600 transition-colors p-1 text-base bg-slate-50 hover:bg-indigo-50 rounded-md"
                              title={isJournal ? "چاپ سند" : "چاپ فاکتور"}
                            >
                              🖨️
                            </button>
                          </div>
                        </div>
                      )
                    }) : (
                      <div className="p-6 text-center text-slate-400 text-sm">هیچ تراکنشی ثبت نشده است.</div>
                    )}
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm mt-6">
                  <h3 className="font-bold text-lg text-slate-800 border-b pb-2 mb-4 flex items-center gap-2">
                    🛡️ امنیت و پشتیبان‌گیری اطلاعات
                  </h3>
                  <div className="flex flex-col sm:flex-row gap-4 mt-4">
                    <button 
                      onClick={handleExportBackup}
                      className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors shadow-md"
                    >
                      <span>📥 دانلود فایل پشتیبان (Backup)</span>
                    </button>
                    
                    <div className="flex-1 flex">
                      <input 
                        type="file" 
                        accept=".json" 
                        ref={fileInputRef} 
                        style={{ display: 'none' }} 
                        onChange={handleImportBackup} 
                      />
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-3 bg-white border-2 border-indigo-600 text-indigo-700 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-50 transition-colors"
                      >
                        <span>📤 بازیابی اطلاعات (Restore)</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-3 text-justify">
                    نکته بسیار مهم: این نرم‌افزار اطلاعات را روی مرورگر شما ذخیره می‌کند. حتماً در پایان هر روزِ کاری، یک فایل پشتیبان دانلود کرده و آن را در جای امنی (مثل تلگرام یا فلش‌مموری) نگه دارید.
                  </p>
                </div>
              </div>
            );
          })()}
          {activeView === "accounts" && (() => {
            const getRootCategory = (parentId: string) => {
              if (!parentId) return '';
              if (['asset', 'liability', 'equity', 'income', 'expense'].includes(parentId)) return parentId;
              const parentAcc = db?.customAccounts?.find((a: any) => a.id === parentId);
              return parentAcc ? parentAcc.rootCategory : '';
            };

            const getFilteredParents = () => {
    if (accountLevel === 'moein') {
      return (db?.customAccounts || []).filter((a: any) => 
        a.level === 'kol' && a.rootCategory === selectedRootCategory
      );
    }
    if (accountLevel === 'tafsili') {
      return (db?.customAccounts || []).filter((a: any) => 
        a.level === 'moein' && a.rootCategory === selectedRootCategory
      );
    }
    return [];
  };

  const getAccountPlaceholder = () => {
              const rootCat = getRootCategory(customAccCategory);
              
              if (accountLevel === 'kol') {
                switch (rootCat) {
                  case 'asset': return 'مثلاً: دارایی‌های جاری، دارایی‌های ثابت...';
                  case 'liability': return 'مثلاً: بدهی‌های جاری، بدهی‌های بلندمدت...';
                  case 'equity': return 'مثلاً: حقوق صاحبان سهام...';
                  case 'income': return 'مثلاً: درآمدهای عملیاتی، درآمدهای غیرعملیاتی...';
                  case 'expense': return 'مثلاً: هزینه‌های فروش، هزینه‌های اداری...';
                  default: return 'نام حساب کل را وارد کنید...';
                }
              } else if (accountLevel === 'moein') {
                switch (rootCat) {
                  case 'asset': return 'مثلاً: موجودی نقد و بانک، حساب‌های دریافتنی...';
                  case 'liability': return 'مثلاً: حساب‌های پرداختنی، تسهیلات مالی...';
                  case 'equity': return 'مثلاً: سرمایه پرداخت شده، سود انباشته...';
                  case 'income': return 'مثلاً: فروش کالا، ارائه خدمات...';
                  case 'expense': return 'مثلاً: حقوق و دستمزد، هزینه اجاره...';
                  default: return 'نام حساب معین را وارد کنید...';
                }
              } else if (accountLevel === 'tafsili') {
                switch (rootCat) {
                  case 'asset': return 'مثلاً: بانک ملت شعبه مرکزی، صندوق فروشگاه...';
                  case 'liability': return 'مثلاً: شرکت تامین‌کننده الف، وام بانک سامان...';
                  case 'equity': return 'مثلاً: سهامدار علی احمدی...';
                  case 'income': return 'مثلاً: فروش محصول ایکس...';
                  case 'expense': return 'مثلاً: حقوق پرسنل فروش، قبض برق مگامال...';
                  default: return 'نام حساب تفصیلی را وارد کنید...';
                }
              }
              return 'نام حساب را وارد کنید...';
            };

            const renderTreeNodes = (parentId: string, groupRoot: string) => {
              const children = (db?.customAccounts || []).filter((acc: any) => acc.parentId === parentId && acc.rootCategory === groupRoot);
              if (children.length === 0) return null;
              
              return (
                <div className="flex flex-col gap-2 mt-2 pr-4 border-r-2 border-indigo-100">
                  {children.map((acc: any) => {
                    const hasChildren = (db?.customAccounts || []).some((a: any) => a.parentId === acc.id && a.rootCategory === groupRoot);
                    return (
                    <details key={acc.id} className="group/node bg-white rounded-xl shadow-sm border border-slate-100 [&_summary::-webkit-details-marker]:hidden">
                      <summary className="flex justify-between items-center p-2.5 hover:border-indigo-300 transition-colors group-open/node:border-indigo-400 group-open/node:bg-indigo-50/30 relative list-none cursor-pointer outline-none rounded-xl group/item">
                        <div className="flex items-center gap-2">
                           {hasChildren ? (
                             <span className="text-slate-400 text-xs transition-transform group-open/node:rotate-90">▶</span>
                           ) : (
                             <span className="text-indigo-400 text-xs pl-1">▪</span>
                           )}
                           <span className="font-bold text-slate-700">{acc.name}</span>
                           <span className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full border border-indigo-100">
                             {acc.level === 'kol' ? 'حساب کل' : acc.level === 'moein' ? 'حساب معین' : 'حساب تفصیلی'}
                           </span>
                        </div>
                        <div className="flex items-center gap-1 opacity-100 transition-opacity">
                           {(isAdminMode || acc.level === 'tafsili') && (
                             <>
                           <button 
                             type="button"
                             onClick={(e) => {
                               e.preventDefault();
                               e.stopPropagation();
                               setEditingCustomAccId(acc.id);
                               setCustomAccName(acc.name);
                               setAccountLevel(acc.level);
                               setSelectedRootCategory(acc.rootCategory || 'asset');
                               if (acc.level === 'moein') {
                                 setSelectedKolId(acc.parentId);
                                 setSelectedMoeinId('');
                               } else if (acc.level === 'tafsili') {
                                 setSelectedMoeinId(acc.parentId);
                                 const parentMoein = (db?.customAccounts || []).find((a: any) => a.id === acc.parentId);
                                 if (parentMoein) setSelectedKolId(parentMoein.parentId);
                               } else {
                                 setSelectedKolId('');
                                 setSelectedMoeinId('');
                               }
                               window.scrollTo({ top: 0, behavior: 'smooth' });
                             }}
                             className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                             title="ویرایش"
                           >
                             <Edit className="w-4 h-4" />
                           </button>
                           <button 
                             type="button"
                             onClick={(e) => {
                               e.preventDefault();
                               e.stopPropagation();
                               setCustomAccToDelete(acc.id);
                             }}
                             className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                             title="حذف"
                           >
                             <Trash2 className="w-4 h-4" />
                           </button>
                             </>
                           )}
                        </div>
                      </summary>
                      {/* فراخوانی مجدد برای پیدا کردن فرزندان این حساب */}
                      {hasChildren && (
                        <div className="px-2 pb-2">
                          {renderTreeNodes(acc.id, groupRoot)}
                        </div>
                      )}
                    </details>
                  )})}
                </div>
              );
            };

            return (
            <div className="w-full mt-6 animate-in fade-in slide-in-from-bottom-4">
              <div className="w-full bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center px-2 mb-4">
                <h2 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">
                  <FolderOpen className="w-5 h-5 text-blue-600" />
                  لیست درختواره حساب‌ها
                </h2>
                <span className="text-[10px] bg-white border border-slate-200 text-slate-500 px-3 py-1 rounded-full font-bold shadow-sm">
                  بروزرسانی لحظه‌ای
                </span>
              </div>
              <div className="flex flex-col gap-4" id="accountsTree">
                <div className="flex flex-col gap-3">
                  {[
                    { id: 'asset', title: 'دارایی‌ها', icon: '💰' },
                    { id: 'liability', title: 'بدهی‌ها', icon: '📉' },
                    { id: 'equity', title: 'سرمایه', icon: '🏢' },
                    { id: 'income', title: 'درآمدها', icon: '📈' },
                    { id: 'expense', title: 'هزینه‌ها', icon: '💸' }
                  ].map(group => {
                    const hasChildren = (db?.customAccounts || []).some((a: any) => a.parentId === group.id && a.rootCategory === group.id);

                    return (
                      <details key={group.id} className="group/top border border-slate-200 rounded-2xl bg-slate-50 [&_summary::-webkit-details-marker]:hidden">
                        <summary className="w-full flex justify-between items-center p-4 bg-white hover:bg-slate-50 transition-colors font-bold text-slate-800 cursor-pointer list-none outline-none rounded-2xl group-open/top:rounded-b-none group-open/top:border-b group-open/top:border-slate-100">
                          <div className="flex items-center gap-3">
                            <span className="text-xl">{group.icon}</span>
                            <span>{group.title}</span>
                          </div>
                          <span className="transform transition-transform text-slate-400 group-open/top:rotate-180">▼</span>
                        </summary>

                        <div className="p-4 bg-slate-50/50 rounded-b-2xl">
                          {!hasChildren ? (
                            <div className="text-sm text-slate-400 text-center py-4">
                              هیچ حسابی در این گروه تعریف نشده است.
                            </div>
                          ) : (
                            renderTreeNodes(group.id, group.id)
                          )}
                        </div>
                      </details>
                    );
                  })}
                </div>
              </div>
              </div>
            </div>
            );
          })()}
          {activeView === "inventory" && (
            <div className="animate-in fade-in slide-in-from-bottom-4 space-y-4">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm w-full">
                <h3 className="font-bold text-lg text-slate-800 border-b pb-3 mb-4">📦 تعریف کالای جدید</h3>
                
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
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
                >
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-bold text-slate-600">نام کالا</label>
                    <input onDoubleClick={handleDoubleClick} 
                      type="text" 
                      value={invName}
                      onChange={(e) => setInvName(e.target.value)}
                      placeholder="مثلاً: سیمان تیپ ۲"
                      className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all" 
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-bold text-slate-600">واحد</label>
                    <input onDoubleClick={handleDoubleClick} 
                      type="text" 
                      value={invUnit}
                      onChange={(e) => setInvUnit(e.target.value)}
                      placeholder="مثلاً: پاکت"
                      className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all text-center" 
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-bold text-slate-600">موجودی اولیه</label>
                    <input onDoubleClick={handleDoubleClick} 
                      type="text" 
                      inputMode="numeric"
                      
                      value={
                        invQty
                          ? Number(
                              invQty.toString().replace(/,/g, ""),
                            ).toLocaleString()
                          : ""
                      }
                      onChange={(e) => {
                        let val = e.target.value;
                        val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
                        val = val.replace(/[^0-9.]/g, "");
                        if (!isNaN(Number(val))) setInvQty(val);
                      }}
                      placeholder="0"
                      className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all text-center font-mono" 
                      required
                      min="0"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-bold text-slate-600">نقطه سفارش</label>
                    <input onDoubleClick={handleDoubleClick} 
                      type="text" 
                      inputMode="numeric"
                      
                      value={
                        invMinQty
                          ? Number(
                              invMinQty.toString().replace(/,/g, ""),
                            ).toLocaleString()
                          : ""
                      }
                      onChange={(e) => {
                        let val = e.target.value;
                        val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
                        val = val.replace(/[^0-9]/g, "");
                        if (!isNaN(Number(val))) setInvMinQty(val);
                      }}
                      placeholder="حداقل"
                      className="w-full p-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all text-center font-mono" 
                      min="0"
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={!invName || !invUnit || !invQty}
                    className="w-full h-[46px] bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <span>➕ ثبت کالا</span>
                  </button>
                  {invSuccessMsg && (
                    <p className="text-xs font-bold text-emerald-600 lg:col-span-5 text-center mt-1">
                      {invSuccessMsg}
                    </p>
                  )}
                </form>
              </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col">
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
                    (item.name || '').toLowerCase().includes((invSearch || '').toLowerCase()),
                  ).length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                      {db.inventory
                        .filter((item) =>
                          (item.name || '')
                            .toLowerCase()
                            .includes((invSearch || '').toLowerCase()),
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
            </div>
          )}
          {activeView === "transactions" && (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col animate-in fade-in slide-in-from-bottom-4">
              <div className="p-5 border-b border-slate-100 bg-white shrink-0">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">
                    <ArrowRightLeft className="w-5 h-5 text-blue-600" />
                    لیست تراکنش‌های اخیر
                  </h2>
                  {selectedTxs.length > 0 && (
                    <button
                      onClick={handleBulkDelete}
                      className="text-xs font-bold bg-red-100 text-red-600 hover:bg-red-200 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      حذف موارد انتخاب شده ({selectedTxs.length})
                    </button>
                  )}
                </div>
                
                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">از تاریخ</label>
                    <CustomDatePicker
                      calendar={persian}
                      locale={persian_fa}
                      value={txFilterStartDate || null}
                      onChange={(date: any) => {
                        const newDate = date?.format?.('YYYY/MM/DD') || "";
                        if (txFilterEndDate && newDate > txFilterEndDate) {
                          alert('خطا: "از تاریخ" نمیتواند بعد از "تا تاریخ" باشد.');
                          return;
                        }
                        setTxFilterStartDate(newDate);
                      }}
                      inputClass="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                      containerClassName="w-full"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">تا تاریخ</label>
                    <CustomDatePicker
                      calendar={persian}
                      locale={persian_fa}
                      value={txFilterEndDate || null}
                      onChange={(date: any) => {
                        const newDate = date?.format?.('YYYY/MM/DD') || "";
                        if (txFilterStartDate && newDate < txFilterStartDate) {
                          alert('خطا: "تا تاریخ" نمیتواند قبل از "از تاریخ" باشد.');
                          return;
                        }
                        setTxFilterEndDate(newDate);
                      }}
                      inputClass="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                      containerClassName="w-full"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">مبلغ</label>
                    <input
                      type="text"
                      placeholder="مثلا 100000"
                      value={txFilterAmount}
                      onChange={(e) => setTxFilterAmount(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                      dir="ltr"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">نوع سند</label>
                    <select
                      value={txFilterType}
                      onChange={(e) => setTxFilterType(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700 font-bold"
                    >
                      <option value="all">همه</option>
                      <option value="manual">دستی</option>
                      <option value="auto">اتوماتیک</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">طرف حساب</label>
                    <select
                      value={txFilterAccountId}
                      onChange={(e) => setTxFilterAccountId(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 text-slate-700"
                    >
                      <option value="">همه حساب‌ها</option>
                      {[1, 2, 3, 4, 5].map(groupId => {
                        const groupNames = { 
                          1: 'دارایی ها (بانک/صندوق)', 
                          2: 'بدهی ها', 
                          3: 'سرمایه', 
                          4: 'درآمدها', 
                          5: 'هزینه ها' 
                        };
                        const groupLedgers = (db?.ledgers || []).filter(l => Number(l.groupId) === groupId);
                        const ledgerIds = groupLedgers.map(l => l.id);
                        const subsInGroup = (db?.subsidiaries || []).filter(sub => ledgerIds.includes(sub.ledgerId));

                        if (subsInGroup.length === 0) return null;

                        return (
                          <optgroup key={groupId} label={`--- ${groupNames[groupId as keyof typeof groupNames]} ---`}>
                            {subsInGroup.map(sub => (
                              <option key={sub.id} value={sub.id}>{sub.name}</option>
                            ))}
                          </optgroup>
                        );
                      })}
                    </select>
                  </div>
                </div>
              </div>
              <div className="p-4 md:p-6 pt-0 md:pt-0">
                {db.transactions && (db.transactions || []).length > 0 ? (
                  <div className="w-full overflow-x-auto overflow-y-auto max-h-[400px] scrollbar-thin">
                    <table className="w-full text-sm text-right text-slate-600">
                      <thead className="text-xs font-bold text-slate-500 bg-slate-50/50">
                        <tr>
                          <th className="px-4 py-4 rounded-tr-2xl w-10 border-b border-slate-100">
                            <input onDoubleClick={handleDoubleClick} 
                              type="checkbox" 
                              className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                              checked={filteredTxsForTable.length > 0 && selectedTxs.length === filteredTxsForTable.length}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedTxs(filteredTxsForTable.map(t => t.id));
                                } else {
                                  setSelectedTxs([]);
                                }
                              }}
                            />
                          </th>
                          <th className="px-5 py-4 whitespace-nowrap border-b border-slate-100">شماره سند</th>
                          <th className="px-5 py-4 whitespace-nowrap border-b border-slate-100">تاریخ</th>
                          <th className="px-5 py-4 whitespace-nowrap border-b border-slate-100">شرح سند</th>
                          <th className="px-5 py-4 whitespace-nowrap border-b border-slate-100">جمع بدهکار</th>
                          <th className="px-5 py-4 whitespace-nowrap border-b border-slate-100">جمع بستانکار</th>
                          <th className="px-5 py-4 whitespace-nowrap border-b border-slate-100">وضعیت</th>
                          <th className="px-5 py-4 rounded-tl-2xl whitespace-nowrap w-24 border-b border-slate-100">عملیات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {filteredTxsForTable.map((t) => {
                          let totalDebit = 0;
                          let totalCredit = 0;
                          if (t.rows && t.rows.length > 0) {
                            totalDebit = t.rows.reduce((sum, r) => sum + (Number(r.debit) || 0), 0);
                            totalCredit = t.rows.reduce((sum, r) => sum + (Number(r.credit) || 0), 0);
                          } else {
                            totalDebit = Number(t.amount) || 0;
                            totalCredit = Number(t.amount) || 0;
                          }
                          const isBalanced = totalDebit === totalCredit;
                          const docNumber = t.id.substring(0, 6).toUpperCase();
                          const isAuto = t.type !== 'journal';
                          
                          return (
                            <tr
                              key={t.id}
                              className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                              onClick={() => setSelectedJournalForModal(t)}
                            >
                              <td className="px-4 py-5 whitespace-nowrap" onClick={e => e.stopPropagation()}>
                                <input onDoubleClick={handleDoubleClick} 
                                  type="checkbox" 
                                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                                  checked={selectedTxs.includes(t.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedTxs([...selectedTxs, t.id]);
                                    } else {
                                      setSelectedTxs(selectedTxs.filter(id => id !== t.id));
                                    }
                                  }}
                                />
                              </td>
                              <td className="px-5 py-5 whitespace-nowrap font-mono font-bold text-slate-700">
                                {docNumber}
                              </td>
                              <td className="px-5 py-5 whitespace-nowrap text-xs font-medium">
                                {new Date(t.date).toLocaleDateString("fa-IR")}
                              </td>
                              <td className="px-5 py-5">
                                <div className="font-bold text-slate-800 text-sm">
                                  {t.description || (isAuto ? 'سند اتوماتیک' : 'سند حسابداری دستی')}
                                </div>
                                <div className="text-xs text-slate-500 mt-1">
                                  {isAuto ? 'ثبت اتوماتیک' : 'ثبت دستی'}
                                </div>
                              </td>
                              <td className="px-5 py-5 whitespace-nowrap font-black text-indigo-600 font-mono text-base">
                                {totalDebit.toLocaleString()}
                              </td>
                              <td className="px-5 py-5 whitespace-nowrap font-black text-indigo-600 font-mono text-base">
                                {totalCredit.toLocaleString()}
                              </td>
                              <td className="px-5 py-5 whitespace-nowrap">
                                {isBalanced ? (
                                  <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold border border-emerald-100">
                                    تراز
                                  </span>
                                ) : (
                                  <span className="px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-bold border border-red-100">
                                    اختلاف: {Math.abs(totalDebit - totalCredit).toLocaleString()}
                                  </span>
                                )}
                              </td>
                              <td className="px-5 py-5 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  {t.description?.includes('صدور فاکتور فروش ش') && (
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); handleExportInvoice(t); }}
                                      className="px-2 py-1 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700 rounded-lg text-xs font-bold transition-colors border border-indigo-100 flex items-center gap-1"
                                      title="کپی کردن کد انتقال فاکتور"
                                    >
                                      <span>☁️</span> کپی کد ابری
                                    </button>
                                  )}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      let invToPrint: any = t;
                                      if (t.description?.includes("صدور فاکتور فروش ش")) {
                                         const invNum = t.description.split(" ش ")[1];
                                         const inv = db.invoices?.find(i => i.invoiceNumber === invNum);
                                         if (inv) invToPrint = { ...inv, type: 'sale', tafsiliId: t.creditAccountId };
                                      } else if (t.description?.includes("خرید کالا فاکتور ش")) {
                                         const invNum = t.description.split(" ش ")[1];
                                         const inv = db.purchaseInvoices?.find(i => i.invoiceNumber === invNum);
                                         if (inv) invToPrint = { ...inv, type: 'purchase', tafsiliId: t.creditAccountId };
                                      }
                                      setInvoiceToPrint(invToPrint);
                                    }}
                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                    title="چاپ سند / فاکتور"
                                  >
                                    🖨️
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      editTransactionFn(t.id);
                                      document
                                        .getElementById("tx-form")
                                        ?.scrollIntoView({
                                          behavior: "smooth",
                                          block: "start",
                                        });
                                    }}
                                    className="p-2 text-blue-500 hover:bg-blue-100 rounded-lg transition-colors"
                                    title="ویرایش"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setTxToDelete(t.id);
                                    }}
                                    className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition-colors"
                                    title="حذف"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                              <td className="px-5 py-5 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  {t.description?.includes('صدور فاکتور فروش ش') && (
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); handleExportInvoice(t); }}
                                      className="px-2 py-1 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700 rounded-lg text-xs font-bold transition-colors border border-indigo-100 flex items-center gap-1"
                                      title="کپی کردن کد انتقال فاکتور"
                                    >
                                      <span>☁️</span> کپی کد ابری
                                    </button>
                                  )}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      let invToPrint: any = t;
                                      if (t.description?.includes("صدور فاکتور فروش ش")) {
                                         const invNum = t.description.split(" ش ")[1];
                                         const inv = db.invoices?.find(i => i.invoiceNumber === invNum);
                                         if (inv) invToPrint = { ...inv, type: 'sale', tafsiliId: t.creditAccountId };
                                      } else if (t.description?.includes("خرید کالا فاکتور ش")) {
                                         const invNum = t.description.split(" ش ")[1];
                                         const inv = db.purchaseInvoices?.find(i => i.invoiceNumber === invNum);
                                         if (inv) invToPrint = { ...inv, type: 'purchase', tafsiliId: t.creditAccountId };
                                      }
                                      setInvoiceToPrint(invToPrint);
                                    }}
                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                    title="چاپ فاکتور"
                                  >
                                    🖨️
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      editTransactionFn(t.id);
                                      document
                                        .getElementById("tx-form")
                                        ?.scrollIntoView({
                                          behavior: "smooth",
                                          block: "start",
                                        });
                                    }}
                                    className="p-2 text-blue-500 hover:bg-blue-100 rounded-lg transition-colors"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setTxToDelete(t.id);
                                    }}
                                    className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition-colors"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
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
          
          {activeView === "statement" && (
            <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white rounded-[2rem] print:rounded-none p-6 lg:p-8 print:p-0 shadow-sm print:shadow-none border border-slate-100 print:border-none">
                                  <div className="hidden print:flex print:flex-col print:items-center print:mb-6 print:border-b print:pb-4 print:w-full">
                    <h2 className="text-2xl font-bold mb-4">گزارش گردش حساب</h2>
                    <div className="flex justify-between w-full text-sm font-bold">
                      <div>
                        <span>نام حساب: </span>
                        <span>
                          {appliedStatementFilters.accountId === 'cash' ? 'صندوق (نقد)' :
                           appliedStatementFilters.accountId === 'bank' ? 'حساب‌های بانکی' :
                           appliedStatementFilters.accountId === 'inventory' ? 'موجودی کالا' :
                           appliedStatementFilters.accountId === 'expense' ? 'هزینه‌ها' :
                           appliedStatementFilters.accountId === 'income' ? 'درآمدها' :
                           appliedStatementFilters.accountId === 'capital' ? 'سرمایه' :
                           [...(db?.customAccounts || []), ...(db?.ledgers || []), ...(db?.subsidiaries || []), ...(db?.tafsilis || [])].find(a => a.id === appliedStatementFilters.accountId)?.name || 'ناشناخته'
                          }
                        </span>
                      </div>
                      <div>
                        <span>تاریخ تهیه گزارش: </span>
                        <span>{new Date().toLocaleDateString("fa-IR")}</span>
                      </div>
                    </div>
                    {(appliedStatementFilters.startDate || appliedStatementFilters.endDate) && (
                      <div className="w-full text-sm font-bold mt-2">
                        <span>از تاریخ: {appliedStatementFilters.startDate || "ابتدا"} </span>
                        <span>--- تا تاریخ: {appliedStatementFilters.endDate || "انتها"}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between mb-8 print:hidden">
                  

<div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600">
                      <Activity className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-800">کارت حساب (دفتر)</h2>
                      <p className="text-slate-500 text-sm mt-1">مشاهده ریز گردش و مانده حساب</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex items-center gap-2 bg-slate-100 text-slate-700 hover:bg-slate-200 px-4 py-2.5 rounded-xl font-bold transition-colors print:hidden"
                  >
                    🖨️ چاپ گزارش
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 print:hidden">
                  <div className="md:col-span-1">
                    <label className="text-sm font-bold text-slate-700 block mb-2">انتخاب حساب:</label>
                    <div className="relative">
                      <select
                        value={statementAccountId}
                        onChange={(e) => setStatementAccountId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none text-slate-700"
                      >
                        <option value="">انتخاب کنید...</option>
                        <optgroup label="⚙️ حساب‌های پیش‌فرض">
                          <option value="cash">صندوق (نقد)</option>
                          <option value="bank">حساب‌های بانکی</option>
                          <option value="inventory">موجودی کالا</option>
                          <option value="expense">هزینه‌ها (جاری/عمومی)</option>
                          <option value="income">درآمدها / فروش</option>
                          <option value="capital">سرمایه و حقوق صاحبان سهام</option>
                        </optgroup>
                        
                        {db?.customAccounts && db.customAccounts.length > 0 && (
                          <optgroup label="📁 حساب‌های اختصاصی">
                            {(db?.customAccounts || []).map((acc) => (
                              <option key={acc.id} value={acc.id}>{acc.name}</option>
                            ))}
                          </optgroup>
                        )}
                        
                        {db?.ledgers && db.ledgers.length > 0 && (
                          <optgroup label="📘 دفتر کل">
                            {(db?.ledgers || []).map((l) => (
                              <option key={l.id} value={l.id}>{l.name}</option>
                            ))}
                          </optgroup>
                        )}
                        {db?.subsidiaries && db.subsidiaries.length > 0 && (
                          <optgroup label="📗 دفتر معین">
                            {(db?.subsidiaries || []).map((s) => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                          </optgroup>
                        )}
                        <optgroup label="👥 اشخاص (تفصیلی)">
                          {(db?.tafsilis || []).map((t) => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </optgroup>
                      </select>
                      <ChevronDown className="absolute left-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-bold text-slate-700 block mb-2">از تاریخ:</label>
                    <CustomDatePicker
                      value={statementStartDate || null}
                      onChange={(date: any) => {
                        const newDate = date?.format?.('YYYY/MM/DD') || "";
                        if (statementEndDate && newDate > statementEndDate) {
                          alert('خطا: "از تاریخ" نمیتواند بعد از "تا تاریخ" باشد.');
                          return;
                        }
                        setStatementStartDate(newDate);
                      }}
                      calendar={persian}
                      locale={persian_fa}
                      calendarPosition="bottom-right"
                      inputClass="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 text-right"
                      placeholder="انتخاب تاریخ"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-bold text-slate-700 block">تا تاریخ:</label>
                      {(statementStartDate || statementEndDate) && (
                        <button
                          onClick={() => {
                             setStatementStartDate("");
                             setStatementEndDate("");
                          }}
                          className="text-xs text-rose-500 hover:text-rose-600 font-bold transition-colors print:hidden"
                        >
                          ✕ حذف فیلترها
                        </button>
                      )}
                    </div>
                    <CustomDatePicker
                      value={statementEndDate || null}
                      onChange={(date: any) => {
                        const newDate = date?.format?.('YYYY/MM/DD') || "";
                        if (statementStartDate && newDate < statementStartDate) {
                          alert('خطا: "تا تاریخ" نمیتواند قبل از "از تاریخ" باشد.');
                          return;
                        }
                        setStatementEndDate(newDate);
                      }}
                      calendar={persian}
                      locale={persian_fa}
                      calendarPosition="bottom-right"
                      inputClass="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 text-right"
                      placeholder="انتخاب تاریخ"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end mb-8 print:hidden">
                    <button
                      onClick={() => setAppliedStatementFilters({ accountId: statementAccountId, startDate: statementStartDate, endDate: statementEndDate })}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors shadow-lg"
                    >
                      <span>🔍</span> نمایش گزارش
                    </button>
                </div>

                {appliedStatementFilters.accountId ? (
                  <>
                  <div className="overflow-x-auto print:overflow-visible rounded-xl border border-slate-200 print:border-none">
                    <table className="w-full text-sm text-right">
                      <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                        <tr>
                          <th className="p-4">ردیف</th>
                          <th className="p-4">تاریخ</th>
                          <th className="p-4">شماره سند</th>
                          <th className="p-4 w-1/3">شرح ردیف</th>
                          <th className="p-4">بدهکار (تومان)</th>
                          <th className="p-4">بستانکار (تومان)</th>
                          <th className="p-4">مانده لحظه‌ای</th>
                          <th className="p-4">تشخیص</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {currentStatementData.prevRaw !== 0 || appliedStatementFilters.startDate ? (
                          <tr className="bg-amber-50/50 hover:bg-amber-50 transition-colors">
                            <td className="p-4 text-slate-500">-</td>
                            <td className="p-4 text-slate-700" dir="ltr">-</td>
                            <td className="p-4 text-slate-700">-</td>
                            <td className="p-4 text-slate-700 font-bold">مانده نقل از قبل</td>
                            <td className="p-4 text-emerald-600 font-medium">-</td>
                            <td className="p-4 text-rose-600 font-medium">-</td>
                            <td className="p-4 text-slate-800 font-bold">{Number(currentStatementData.previousBalance).toLocaleString()}</td>
                            <td className="p-4 text-slate-500 font-medium">{currentStatementData.previousBalanceType}</td>
                          </tr>
                        ) : null}
                        {currentStatement.length > 0 ? (
                          currentStatement
                            .map((row, index) => (
                              <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                                <td className="p-4 text-slate-500">{index + 1}</td>
                                <td className="p-4 text-slate-700" dir="ltr">{new Date(row.date).toLocaleDateString("fa-IR")}</td>
                                <td className="p-4 text-slate-700">{row.txId.slice(-4)}</td>
                                <td className="p-4 text-slate-700 whitespace-pre-wrap">{row.description}</td>
                                <td className="p-4 text-emerald-600 font-medium">
                                  {row.debit > 0 ? Number(row.debit).toLocaleString() : '-'}
                                </td>
                                <td className="p-4 text-rose-600 font-medium">
                                  {row.credit > 0 ? Number(row.credit).toLocaleString() : '-'}
                                </td>
                                <td className="p-4 text-slate-800 font-bold">
                                  {Number(row.balance).toLocaleString()}
                                </td>
                                <td className="p-4 text-slate-500 font-medium">
                                  {row.balanceType}
                                </td>
                              </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={8} className="p-8 text-center text-slate-500">
                              هیچ گردشی برای این حساب ثبت نشده است.
                            </td>
                          </tr>
                        )}
                        <tr className="bg-slate-50 font-bold border-t-2 border-slate-200">
                          <td colSpan={4} className="p-4 text-left text-slate-700">جمع گردش دوره:</td>
                          <td className="p-4 text-emerald-600">
                            {currentStatement.reduce((sum, r) => sum + r.debit, 0).toLocaleString()}
                          </td>
                          <td className="p-4 text-rose-600">
                            {currentStatement.reduce((sum, r) => sum + r.credit, 0).toLocaleString()}
                          </td>
                          <td className="p-4 text-slate-800">
                            {currentStatement.length > 0 
                               ? Number(currentStatement[currentStatement.length - 1].balance).toLocaleString() 
                               : Number(currentStatementData.previousBalance).toLocaleString()}
                          </td>
                          <td className="p-4 text-slate-500">
                            {currentStatement.length > 0 
                               ? currentStatement[currentStatement.length - 1].balanceType 
                               : currentStatementData.previousBalanceType}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="hidden print:flex print:justify-between print:mt-12 print:text-sm print:font-bold">
                    <div className="text-center">
                      <p className="mb-8">تهیه کننده</p>
                      <p>_________________</p>
                    </div>
                    <div className="text-center">
                      <p className="mb-8">تأیید مدیر مالی</p>
                      <p>_________________</p>
                    </div>
                    <div className="text-center">
                      <p className="mb-8">مهر و امضای گیرنده / مشتری</p>
                      <p>_________________</p>
                    </div>
                  </div>
                  </>
                ) : (
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-12 text-center">
                    <Activity className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-600 mb-2">حسابی انتخاب نشده است</h3>
                    <p className="text-slate-500">برای مشاهده کارت حساب، لطفاً از منوی بالا یک حساب را انتخاب کنید.</p>
                  </div>
                )}
              </div>
            </div>
          )}
{activeView === "invoices" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              {/* بخش اول: تعریف کالا */}
              <div className="bg-white/60 backdrop-blur-2xl rounded-[2rem] border border-white/80 shadow-[0_8px_30px_rgb(99,102,241,0.08)] p-6 mb-6 grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="md:col-span-5 flex justify-between items-center border-b pb-2">
                  <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2"><Package className="w-5 h-5 text-indigo-500"/> تعریف و مدیریت کالاها</h3>
                  {editingProductId && (
                    <button onClick={() => { setEditingProductId(null); setPCodeError(false); setPCode(''); setPName(''); setPPrice(''); setPUnit('عدد'); setPUnit('عدد'); }} className="text-xs text-slate-500 hover:text-slate-800 border px-2 py-1 rounded-lg">انصراف از ویرایش</button>
                  )}
                </div>
                <input onDoubleClick={handleDoubleClick} type="text" inputMode="numeric" placeholder="کد کالا" value={pCode} onChange={e => {
                  let val = e.target.value.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
                  val = val.replace(/[^0-9]/g, '');
                  setPCode(val);
                  setPCodeError(false);
                }} id="input-pCode" onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    document.getElementById('input-pName')?.focus();
                  }
                }} className={`p-2.5 bg-slate-50/50 shadow-inner rounded-2xl focus:ring-2 focus:bg-white transition-all outline-none text-center font-mono ${pCodeError ? 'ring-2 ring-red-500 bg-red-50 border border-red-200' : 'border-none focus:ring-purple-400'}`} dir="ltr" />
                <div className="flex flex-col gap-1.5 relative">
                  <input onDoubleClick={handleDoubleClick} type="text" placeholder="نام کالا" value={pName} onChange={e=>setPName(e.target.value)} id="input-pName" onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    document.getElementById('input-pPrice')?.focus();
                  }
                }} className="p-2.5 bg-slate-50/50 border-none shadow-inner rounded-2xl focus:ring-2 focus:ring-purple-400 focus:bg-white transition-all outline-none" />
                  {pName.length > 1 && (
                    <div className="absolute top-full mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg z-50 max-h-48 overflow-y-auto">
                      {(() => {
                        const suggestions = (db?.products || []).filter(p => p.name.includes(pName) && p.name !== pName);
                        if (suggestions.length === 0) return null;
                        return (
                          <ul className="text-sm">
                            <li className="px-3 py-2 bg-slate-50 text-slate-500 text-xs font-bold border-b border-slate-100">پیشنهادات از کالاهای موجود:</li>
                            {suggestions.map(s => (
                              <li 
                                key={s.id} 
                                className="px-3 py-2.5 hover:bg-indigo-50 cursor-pointer text-slate-700 transition-colors flex justify-between items-center"
                                onClick={() => {
                                  setPCode(s.code); setPCodeError(false);
                                  setPName(s.name);
                                  setPPrice(String(s.price || '').replace(/\B(?=(\d{3})+(?!\d))/g, ","));
                                }}
                              >
                                <span>{s.name}</span>
                                <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500 font-mono">کد: {s.code}</span>
                              </li>
                            ))}
                          </ul>
                        );
                      })()}
                    </div>
                  )}
                </div>
                
                <select value={pUnit} onChange={(e) => setPUnit(e.target.value)} className="bg-slate-50/50 border-none shadow-inner rounded-2xl focus:ring-2 focus:ring-purple-400 p-2.5 outline-none text-slate-700">
                  <option value="عدد">عدد</option>
                  <option value="کیلوگرم">کیلوگرم</option>
                  <option value="متر">متر</option>
                  <option value="بسته">بسته</option>
                  <option value="لیتر">لیتر</option>
                  <option value="سرویس">سرویس</option>
                </select>
                <input onDoubleClick={handleDoubleClick} type="text" inputMode="text" placeholder="قیمت فروش (تومان)" value={pPrice} onChange={e => { let val = e.target.value; val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString()); val = val.replace(/[^0-9+\-*/().]/g, ''); setPPrice(val); }} onBlur={e => { const calcVal = evaluateMathExpression(e.target.value); if(calcVal){setPPrice(Number(calcVal).toLocaleString('en-US'))}else{setPPrice('')} }} id="input-pPrice" onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const calcVal = evaluateMathExpression(e.currentTarget.value);
                    if(calcVal){setPPrice(Number(calcVal).toLocaleString('en-US'))}else{setPPrice('')}
                    document.getElementById('btn-add-product')?.click();
                  }
                }} className="p-2.5 bg-slate-50/50 border-none shadow-inner rounded-2xl focus:ring-2 focus:ring-purple-400 focus:bg-white transition-all outline-none text-center font-mono" dir="ltr" />
                <button onClick={() => {
                  if(!pCode || !pName || !pPrice) return setUiError("همه فیلدها را پر کنید");
                  
                  const isDuplicateCode = (db?.products || []).some(p => String(p.code) === String(pCode) && p.id !== editingProductId);
                  if (isDuplicateCode) {
                    setPCodeError(true);
                    setUiError("این کد کالا قبلاً ثبت شده است! لطفاً کد دیگری وارد کنید.");
                    setTimeout(() => {
                      const el = document.getElementById('input-pCode') as HTMLInputElement;
                      if(el) {
                        el.focus();
                        el.select();
                      }
                    }, 50);
                    return;
                  }

                  const isDuplicateName = (db?.products || []).some(p => p.name.trim() === pName.trim() && p.id !== editingProductId);
                  if (isDuplicateName) {
                    setUiError("⛔ خطای سیستم: کالایی دقیقاً با همین نام قبلاً ثبت شده است! لطفاً نام کالا را تغییر دهید یا از لیست پیشنهادات انتخاب کنید.");
                    return;
                  }
                  
                  const numericPrice = Number(pPrice.replace(/,/g, ''));
                  let newProducts = [...(db.products || [])];
                  
                  if (editingProductId) {
                    const idx = newProducts.findIndex(p => p.id === editingProductId);
                    if(idx !== -1) {
                      newProducts[idx] = { ...newProducts[idx], code: pCode, name: pName, price: numericPrice, unit: pUnit };
                    }
                    setEditingProductId(null);
                  } else {
                    newProducts.push({ id: Date.now().toString(), code: pCode, name: pName, price: numericPrice, stock: 0, unit: pUnit });
                  }
                  
                  const newDb = { ...db, products: newProducts };
                  
                  setPCode(''); setPName(''); setPPrice(''); setPUnit('عدد');
                  setDb(newDb);
                  localStorage.setItem("GL_Business_DB", JSON.stringify(newDb));
                }} id="btn-add-product" className="bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors">{editingProductId ? '💾 ذخیره تغییرات' : '➕ افزودن کالا'}</button>
                
                {/* جدول کالاها */}
                <div className="md:col-span-4 overflow-x-auto mt-2">
                  <table className="w-full text-right border-collapse text-sm">
                    <thead><tr className="bg-slate-50 text-slate-600 border-b">
                      <th className="p-3 font-bold">کد کالا</th><th className="p-3 font-bold">نام کالا</th><th className="p-3 font-bold">قیمت پایه</th><th className="p-3 font-bold text-center">موجودی انبار</th><th className="p-3 font-bold text-center">عملیات</th>
                    </tr></thead>
                    <tbody>
                      {(db?.products || []).map(p => (
                        <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="p-3 font-mono text-slate-500" dir="ltr">{p.code}</td>
                          <td className="p-3 font-bold text-slate-700">{p.name}</td>
                          <td className="p-3 font-mono text-green-600 font-bold" dir="ltr">{p.price.toLocaleString()}</td>
                          <td className="p-3 font-mono font-bold text-blue-600 text-center" dir="ltr">{Number(p.stock || 0).toLocaleString('en-US', {maximumFractionDigits: 3})} <span className="text-xs text-slate-400 font-sans">{p.unit || 'عدد'}</span></td>
                          <td className="p-3 flex justify-center gap-2">
                            <button onClick={() => {
                              setEditingProductId(p.id);
                              setPCode(p.code || '');
                              setPName(p.name || '');
                              setPPrice((p.price || 0).toLocaleString('en-US'));
                              setPUnit(p.unit || 'عدد');
                            }} className="p-1.5 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100">ویرایش</button>
                            <button onClick={() => setProductToDelete(p.id)} className="p-1.5 text-red-600 bg-red-50 rounded-lg hover:bg-red-100">حذف</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              
              {productToDelete && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                  <div className="bg-white rounded-3xl p-6 shadow-xl max-w-sm w-full border border-slate-100 animate-in fade-in zoom-in duration-200">
                    <h3 className="text-lg font-bold text-slate-800 mb-2">حذف کالا</h3>
                    <p className="text-slate-600 mb-6 text-sm">آیا از حذف این کالا مطمئن هستید؟ این عملیات غیرقابل بازگشت است.</p>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => setProductToDelete(null)}
                        className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors"
                      >
                        انصراف
                      </button>
                      <button 
                        onClick={() => {
                          const newDb = { ...db, products: (db.products || []).filter(prod => prod.id !== productToDelete) };
                          setDb(newDb);
                          localStorage.setItem("GL_Business_DB", JSON.stringify(newDb));
                          setProductToDelete(null);
                        }}
                        className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors shadow-sm shadow-red-200"
                      >
                        حذف کالا
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* بخش دوم: صدور فاکتور فروش */}
                <div className="bg-white/60 backdrop-blur-2xl rounded-[2rem] border border-white/80 shadow-[0_8px_30px_rgb(99,102,241,0.08)] p-6 mb-6 space-y-4">
                  <h3 className="font-bold text-lg text-slate-800 border-b pb-2 flex items-center gap-2"><Receipt className="w-5 h-5 text-green-600" /> صدور فاکتور فروش جدید</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input onDoubleClick={handleDoubleClick} id="input-invNumber" type="text" inputMode="numeric" placeholder="شماره فاکتور" value={invNumber} onChange={e => { let val = e.target.value; val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString()); val = val.replace(/[^0-9]/g, ''); setInvNumber(val); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); document.getElementById('select-invCustomer')?.focus(); } }} className="p-2.5 bg-slate-50/50 border-none shadow-inner rounded-2xl focus:ring-2 focus:ring-purple-400 focus:bg-white transition-all outline-none text-center font-mono" dir="ltr" />
                    <select id="select-invCustomer" value={invCustomer} onChange={e=>setInvCustomer(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); document.getElementById('select-invProduct')?.focus(); } }} className="p-2.5 bg-slate-50/50 border-none shadow-inner rounded-2xl focus:ring-2 focus:ring-purple-400 focus:bg-white transition-all outline-none w-full">
                      <option value="">👤 انتخاب خریدار...</option>
                      {(db?.customAccounts || []).filter(acc => acc.level === 'tafsili').map(acc => (
                         <option key={acc.id} value={acc.id}>{acc.name}</option>
                      ))}
                    </select>
                    
                    <select id="select-invProduct" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); document.getElementById('input-invQty-0')?.focus(); } }} onChange={e => {
                      if(!e.target.value) return;
                      const prod = (db.products || []).find(p=>p.id===e.target.value);
                      if(prod) {
                        setSelectedItems([...selectedItems, { productId: prod.id, qty: 1, price: prod.price }]);
                      }
                      e.target.value = "";
                    }} className="p-2.5 bg-slate-50/50 border-none shadow-inner rounded-2xl focus:ring-2 focus:ring-purple-400 focus:bg-white transition-all outline-none w-full font-bold md:col-span-2">
                      <option value="">🛒 انتخاب و افزودن کالا به فاکتور...</option>
                      {(db?.products || []).map(p => <option key={p.id} value={p.id}>{p.name} ({p.price.toLocaleString()})</option>)}
                    </select>
                  </div>

                  {/* لیست اقلام فاکتور جاری */}
                  {selectedItems.length > 0 && (
                    <div className="border border-green-100 rounded-xl p-3 bg-green-50/50 space-y-2">
                      {selectedItems.map((item, index) => {
                        const p = (db.products || []).find(prod=>prod.id===item.productId);
                        return (
                          <div key={index} className="flex justify-between items-center bg-white p-2.5 rounded-lg shadow-sm border border-slate-100 text-sm">
                            <span className="font-bold text-slate-700">{p?.name}</span>
                            <div className="flex items-center gap-3">
                              <label className="text-slate-500 text-xs flex items-center gap-1">تعداد: 
                                <input onDoubleClick={handleDoubleClick} type="text" inputMode="text" value={item.qty} onChange={e => {
                                  let val = e.target.value;
                                  val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
                                  val = val.replace(/[^0-9+\-*/().]/g, '');
                                  selectedItems[index].qty = val as any;
                                  setSelectedItems([...selectedItems]);
                                }} onBlur={e => {
                                  const calcVal = evaluateMathExpression(e.target.value);
                                  selectedItems[index].qty = Number(calcVal) || 0;
                                  setSelectedItems([...selectedItems]);
                                }} id={`input-invQty-${index}`} onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const calcVal = evaluateMathExpression(e.currentTarget.value);
                                    selectedItems[index].qty = Number(calcVal) || 0;
                                    setSelectedItems([...selectedItems]);
                                    setTimeout(() => {
                                      document.getElementById('btn-submit-sale')?.focus();
                                    }, 10);
                                  }
                                }} className="w-16 p-1 border rounded text-center font-mono" dir="ltr" />
                                <span className="mr-1 text-slate-500 text-xs">{p?.unit || 'عدد'}</span>
                              </label>
                              <span className="font-mono font-bold text-green-700" dir="ltr">{(item.qty * item.price).toLocaleString()} <span className="text-[10px] text-slate-400">تومان</span></span>
                              <button onClick={() => setSelectedItems(selectedItems.filter((_,i)=>i!==index))} className="text-red-500 hover:bg-red-50 p-1 rounded-md font-bold transition-colors"><Trash2 className="w-4 h-4"/></button>
                            </div>
                          </div>
                        );
                      })}
                      
                      <div className="flex justify-between items-center pt-3 mt-3 border-t border-green-200 font-bold text-base text-slate-800">
                        <span>جمع کل فاکتور:</span>
                        <span className="font-mono text-xl text-green-700" dir="ltr">
                          {selectedItems.reduce((sum, item) => sum + (item.qty * item.price), 0).toLocaleString()} <span className="text-sm">تومان</span>
                        </span>
                      </div>

                      <button onClick={() => {
                        if(selectedItems.length === 0) return setUiError("کالایی به فاکتور اضافه نشده است.");
                        if(!invCustomer) return setUiError("لطفاً خریدار/تأمین‌کننده را انتخاب کنید.");
                        if(!invNumber) return setUiError("شماره فاکتور وارد نشده است.");
                        
                        const currentYear = new Date().toLocaleDateString('fa-IR-u-nu-latn').split('/')[0];
                        if ((db?.closedYears || []).includes(Number(currentYear))) {
                          return setUiError(`⛔ سال مالی ${currentYear} بسته شده است. امکان صدور فاکتور وجود ندارد.`);
                        }

                        const total = selectedItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
                        
                        const incomeLedger = (db?.ledgers || []).find(l => String(l.code) === '40');
                        const incomeAccount = (db?.subsidiaries || []).find(s => s.ledgerId === incomeLedger?.id);

                        if(!incomeAccount) return setUiError("⚠️ خطای سیستم: حساب درآمد عملیاتی (کد ۴۰) تعریف نشده است.");

                        if (!db.invoices) db.invoices = [];
                        if (!db.transactions) db.transactions = [];

                        db.invoices.push({ id: Date.now().toString(), invoiceNumber: invNumber, customerId: invCustomer, date: new Date().toLocaleDateString('fa-IR'), items: selectedItems, totalAmount: total });

                        db.transactions.push({
                          id: "INV-" + Date.now().toString(),
                          date: new Date().toLocaleDateString('fa-IR-u-nu-latn'),
                          type: 'transfer',
                          amount: total,
                          debitAccountId: invCustomer,
                          creditAccountId: incomeAccount.id,
                          description: `صدور فاکتور فروش ش ${invNumber}`
                        });

                        selectedItems.forEach(item => {
                          const p = db.products.find(prod => prod.id === item.productId);
                          if (p) p.stock = (p.stock || 0) - item.qty;
                        });

                        setInvNumber(''); setInvCustomer(''); setSelectedItems([]);
                        setDb({...db});
                        localStorage.setItem("GL_Business_DB", JSON.stringify(db));
                        setUiError("🎉 فاکتور صادر شد، از موجودی انبار کسر شد و سند حسابداری آن با موفقیت به ثبت رسید!");
                      }} id="btn-submit-sale" className="w-full py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors shadow-lg mt-3 flex justify-center items-center gap-2">💾 ثبت قطعی فاکتور و ارسال سند به حسابداری</button>
                    </div>
                  )}
                </div>

                {/* بخش سوم: ثبت فاکتور خرید (ورود به انبار) */}
                <div className="bg-white/60 backdrop-blur-2xl rounded-[2rem] border border-white/80 shadow-[0_8px_30px_rgb(99,102,241,0.08)] p-6 mb-6 space-y-4">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2"><ShoppingCart className="w-5 h-5 text-blue-600" /> 📥 ثبت فاکتور خرید (ورود به انبار)</h3>
                  </div>
                  <div className="flex flex-col gap-2 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                    <label className="text-xs font-bold text-indigo-700">دریافت سریع فاکتور از خریدار/فروشنده (فاکتور ابری)</label>
                    <div className="flex gap-2">
                      <input type="text" placeholder="کد فاکتور را اینجا Paste کنید..." className="flex-1 px-3 py-2 rounded-xl border border-indigo-200 text-sm dir-ltr text-left outline-none focus:ring-2 focus:ring-indigo-400" value={syncCodeInput} onChange={e => setSyncCodeInput(e.target.value)} />
                      <button onClick={handleProcessSyncCode} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 shrink-0">☁️ دریافت</button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input onDoubleClick={handleDoubleClick} id="input-purNumber" type="text" inputMode="numeric" placeholder="شماره فاکتور" value={purNumber} onChange={e => { let val = e.target.value; val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString()); val = val.replace(/[^0-9]/g, ''); setPurNumber(val); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); document.getElementById('select-purSupplier')?.focus(); } }} className="p-2.5 border border-slate-200 rounded-xl font-mono text-center focus:ring-2 focus:ring-blue-500 outline-none" dir="ltr" />
                    <select id="select-purSupplier" value={purSupplier} onChange={e=>setPurSupplier(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); document.getElementById('select-purProduct')?.focus(); } }} className="p-2.5 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                      <option value="">👤 انتخاب تامین‌کننده / فروشنده...</option>
                      {(db?.customAccounts || []).filter(acc => acc.level === 'tafsili').map(acc => (
                        <option key={acc.id} value={acc.id}>{acc.name}</option>
                      ))}
                    </select>
                    
                    <select id="select-invProduct" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); document.getElementById('input-invQty-0')?.focus(); } }} onChange={e => {
                      if(!e.target.value) return;
                      const prod = (db.products || []).find(p=>p.id===e.target.value);
                      if(prod) {
                        setPurSelectedItems([...purSelectedItems, { productId: prod.id, qty: 1, price: prod.price }]);
                      }
                      e.target.value = "";
                    }} className="p-2.5 border border-slate-200 rounded-xl bg-slate-50 font-bold text-blue-700 md:col-span-2 focus:ring-2 focus:ring-blue-500 outline-none">
                      <option value="">🛒 انتخاب و افزودن کالا به فاکتور خرید...</option>
                      {(db?.products || []).map(p => <option key={p.id} value={p.id}>{p.name} ({p.price.toLocaleString()})</option>)}
                    </select>
                  </div>

                  {/* لیست اقلام فاکتور خرید جاری */}
                  {purSelectedItems.length > 0 && (
                    <div className="border border-blue-100 rounded-xl p-3 bg-blue-50/50 space-y-2">
                      {purSelectedItems.map((item, index) => {
                        const p = (db.products || []).find(prod=>prod.id===item.productId);
                        return (
                          <div key={index} className="flex justify-between items-center bg-white p-2.5 rounded-lg shadow-sm border border-slate-100 text-sm">
                            <span className="font-bold text-slate-700">{p?.name}</span>
                            <div className="flex items-center gap-3">
                              <label className="text-slate-500 text-xs flex items-center gap-1">تعداد: 
                                <input onDoubleClick={handleDoubleClick} type="text" inputMode="text" value={item.qty} onChange={e => {
                                  let val = e.target.value;
                                  val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
                                  val = val.replace(/[^0-9+\-*/().]/g, '');
                                  purSelectedItems[index].qty = val as any;
                                  setPurSelectedItems([...purSelectedItems]);
                                }} onBlur={e => {
                                  const calcVal = evaluateMathExpression(e.target.value);
                                  purSelectedItems[index].qty = Number(calcVal) || 0;
                                  setPurSelectedItems([...purSelectedItems]);
                                }} id={`input-purQty-${index}`} onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const calcVal = evaluateMathExpression(e.currentTarget.value);
                                    purSelectedItems[index].qty = Number(calcVal) || 0;
                                    setPurSelectedItems([...purSelectedItems]);
                                    setTimeout(() => {
                                      document.getElementById('input-purPrice-' + index)?.focus();
                                    }, 10);
                                  }
                                }} className="w-16 p-1 border rounded text-center font-mono" dir="ltr" />
                                <span className="mr-1 text-slate-500 text-xs">{p?.unit || 'عدد'}</span>
                              </label>
                              <label className="text-slate-500 text-xs flex items-center gap-1">قیمت خرید: 
                                <input onDoubleClick={handleDoubleClick} id={`input-purPrice-${index}`} type="text" inputMode="text" value={item.price ? item.price.toLocaleString('en-US') : ''} onChange={e => {
                                  let val = e.target.value.replace(/,/g, '');
                                  val = val.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d).toString());
                                  val = val.replace(/[^0-9+\-*/().]/g, '');
                                  purSelectedItems[index].price = val as any;
                                  setPurSelectedItems([...purSelectedItems]);
                                }} onBlur={e => {
                                  const calcVal = evaluateMathExpression(e.target.value.replace(/,/g, ''));
                                  purSelectedItems[index].price = Number(calcVal) || 0;
                                  setPurSelectedItems([...purSelectedItems]);
                                }} onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const calcVal = evaluateMathExpression(e.currentTarget.value.replace(/,/g, ''));
                                    purSelectedItems[index].price = Number(calcVal) || 0;
                                    setPurSelectedItems([...purSelectedItems]);
                                    setTimeout(() => {
                                      document.getElementById('btn-submit-purchase')?.focus();
                                    }, 10);
                                  }
                                }} className="w-24 p-1 border rounded text-center font-mono" dir="ltr" />
                              </label>
                              <span className="font-mono font-bold text-blue-700 hidden md:inline" dir="ltr">{(item.qty * item.price).toLocaleString()} <span className="text-[10px] text-slate-400">تومان</span></span>
                              <button onClick={() => setPurSelectedItems(purSelectedItems.filter((_,i)=>i!==index))} className="text-red-500 hover:bg-red-50 p-1 rounded-md font-bold transition-colors"><Trash2 className="w-4 h-4"/></button>
                            </div>
                          </div>
                        );
                      })}
                      
                      <div className="flex justify-between items-center pt-3 mt-3 border-t border-blue-200 font-bold text-base text-slate-800">
                        <span>جمع کل فاکتور:</span>
                        <span className="font-mono text-xl text-blue-700" dir="ltr">
                          {purSelectedItems.reduce((sum, item) => sum + (item.qty * item.price), 0).toLocaleString()} <span className="text-sm">تومان</span>
                        </span>
                      </div>

                      <button onClick={() => {
                        if(purSelectedItems.length === 0) return setUiError("کالایی به فاکتور اضافه نشده است.");
                        if(!purSupplier) return setUiError("لطفاً خریدار/تأمین‌کننده را انتخاب کنید.");
                        if(!purNumber) return setUiError("شماره فاکتور وارد نشده است.");
                        
                        const currentYear = new Date().toLocaleDateString('fa-IR-u-nu-latn').split('/')[0];
                        if ((db?.closedYears || []).includes(Number(currentYear))) {
                          return setUiError(`⛔ سال مالی ${currentYear} بسته شده است. امکان صدور فاکتور وجود ندارد.`);
                        }

                        const total = purSelectedItems.reduce((sum, item) => sum + (item.qty * item.price), 0);
                        
                        const inventoryLedger = (db?.ledgers || []).find(l => String(l.code) === '11');
                        const inventoryAccount = (db?.subsidiaries || []).find(s => s.ledgerId === inventoryLedger?.id);

                        if(!inventoryAccount) return setUiError("⚠️ خطای سیستم: حساب موجودی کالا (کد ۱۱) برای شارژ انبار تعریف نشده است.");

                        if (!db.purchaseInvoices) db.purchaseInvoices = [];
                        if (!db.transactions) db.transactions = [];

                        db.purchaseInvoices.push({ id: Date.now().toString(), invoiceNumber: purNumber, customerId: purSupplier, date: new Date().toLocaleDateString('fa-IR'), items: purSelectedItems, totalAmount: total });

                        db.transactions.push({
                          id: "PINV-" + Date.now().toString(),
                          date: new Date().toLocaleDateString('fa-IR-u-nu-latn'),
                          type: 'transfer',
                          amount: total,
                          debitAccountId: inventoryAccount.id,
                          creditAccountId: purSupplier,
                          description: `خرید کالا فاکتور ش ${purNumber}`
                        });

                        purSelectedItems.forEach(item => {
                          const p = db.products.find(prod => prod.id === item.productId);
                          if (p) p.stock = (p.stock || 0) + item.qty;
                        });

                        setPurNumber(''); setPurSupplier(''); setPurSelectedItems([]);
                        setDb({...db});
                        localStorage.setItem("GL_Business_DB", JSON.stringify(db));
                        setUiError("✅ فاکتور خرید صادر شد، انبار شارژ شد و سند اتوماتیک ثبت گردید!");
                      }} id="btn-submit-purchase" className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg mt-3 flex justify-center items-center gap-2">💾 ثبت قطعی خرید و شارژ انبار</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
          {activeView === "pnl" && (() => {
            const currentPnlData = generatePnlReport(appliedPnlFilters.startDate, appliedPnlFilters.endDate);
            const netProfit = currentPnlData.totalIncome - currentPnlData.totalExpense;

            return (
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
                <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4 print:hidden">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800">سود و زیان (P&L)</h2>
                    <p className="text-slate-500 text-sm mt-1">گزارش عملکرد مالی کسب‌وکار</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex items-center gap-2 bg-slate-100 text-slate-700 hover:bg-slate-200 px-4 py-2.5 rounded-xl font-bold transition-colors"
                  >
                    🖨️ چاپ گزارش
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 print:hidden">
                  <div>
                    <label className="text-sm font-bold text-slate-700 block mb-2">از تاریخ:</label>
                    <CustomDatePicker
                      value={pnlStartDate || null}
                      onChange={(date: any) => {
                        const newDate = date?.format?.('YYYY/MM/DD') || "";
                        if (pnlEndDate && newDate > pnlEndDate) {
                          alert('خطا: "از تاریخ" نمیتواند بعد از "تا تاریخ" باشد.');
                          return;
                        }
                        setPnlStartDate(newDate);
                      }}
                      calendar={persian}
                      locale={persian_fa}
                      calendarPosition="bottom-right"
                      inputClass="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 text-right"
                      placeholder="انتخاب تاریخ"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-bold text-slate-700 block">تا تاریخ:</label>
                      {(pnlStartDate || pnlEndDate) && (
                        <button
                          onClick={() => { 
                             setPnlStartDate(""); 
                             setPnlEndDate("");
                          }}
                          className="text-xs text-rose-500 hover:text-rose-600 font-bold transition-colors"
                        >
                          ✕ حذف فیلترها
                        </button>
                      )}
                    </div>
                    <CustomDatePicker
                      value={pnlEndDate || null}
                      onChange={(date: any) => {
                        const newDate = date?.format?.('YYYY/MM/DD') || "";
                        if (pnlStartDate && newDate < pnlStartDate) {
                          alert('خطا: "تا تاریخ" نمیتواند قبل از "از تاریخ" باشد.');
                          return;
                        }
                        setPnlEndDate(newDate);
                      }}
                      calendar={persian}
                      locale={persian_fa}
                      calendarPosition="bottom-right"
                      inputClass="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 text-right"
                      placeholder="انتخاب تاریخ"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end mb-8 print:hidden">
                    <button
                      onClick={() => setAppliedPnlFilters({ startDate: pnlStartDate, endDate: pnlEndDate })}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors shadow-lg"
                    >
                      <span>🔍</span> نمایش گزارش
                    </button>
                </div>

                <div className="hidden print:block mb-6">
                  <h2 className="text-2xl font-bold text-slate-800 text-center mb-2">صورت سود و زیان</h2>
                  <p className="text-center text-slate-600">
                    بازه زمانی: {appliedPnlFilters.startDate || 'ابتدا'} تا {appliedPnlFilters.endDate || 'انتها'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  {/* درآمدها */}
                  <div className="bg-emerald-50/30 rounded-2xl border border-emerald-100 overflow-hidden">
                    <div className="bg-emerald-100 p-4 border-b border-emerald-200 flex justify-between items-center">
                      <h3 className="font-bold text-emerald-800 text-lg">درآمدها</h3>
                      <span className="text-emerald-600">📈</span>
                    </div>
                    <div className="p-4">
                      {currentPnlData.incomeAccounts.length === 0 ? (
                        <p className="text-slate-400 text-center py-8">هیچ درآمدی ثبت نشده است</p>
                      ) : (
                        <table className="w-full text-sm text-right">
                          <tbody className="divide-y divide-emerald-100/50">
                            {currentPnlData.incomeAccounts.map(acc => (
                              <tr key={acc.name} className="hover:bg-emerald-50/50 transition-colors">
                                <td className="py-3 px-2 text-slate-700">{acc.name}</td>
                                <td className="py-3 px-2 text-emerald-700 font-bold font-mono">{acc.balance.toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                    <div className="bg-emerald-50 p-4 border-t border-emerald-100 flex justify-between items-center font-bold text-lg">
                      <span className="text-emerald-800">جمع کل درآمدها:</span>
                      <span className="text-emerald-600 font-mono">{currentPnlData.totalIncome.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* هزینه‌ها */}
                  <div className="bg-rose-50/30 rounded-2xl border border-rose-100 overflow-hidden">
                    <div className="bg-rose-100 p-4 border-b border-rose-200 flex justify-between items-center">
                      <h3 className="font-bold text-rose-800 text-lg">هزینه‌ها</h3>
                      <span className="text-rose-600">📉</span>
                    </div>
                    <div className="p-4">
                      {currentPnlData.expenseAccounts.length === 0 ? (
                        <p className="text-slate-400 text-center py-8">هیچ هزینه‌ای ثبت نشده است</p>
                      ) : (
                        <table className="w-full text-sm text-right">
                          <tbody className="divide-y divide-rose-100/50">
                            {currentPnlData.expenseAccounts.map(acc => (
                              <tr key={acc.name} className="hover:bg-rose-50/50 transition-colors">
                                <td className="py-3 px-2 text-slate-700">{acc.name}</td>
                                <td className="py-3 px-2 text-rose-700 font-bold font-mono">{acc.balance.toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                    <div className="bg-rose-50 p-4 border-t border-rose-100 flex justify-between items-center font-bold text-lg">
                      <span className="text-rose-800">جمع کل هزینه‌ها:</span>
                      <span className="text-rose-600 font-mono">{currentPnlData.totalExpense.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* سود/زیان خالص */}
                <div className={`p-6 rounded-2xl border-2 ${netProfit >= 0 ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-rose-50 border-rose-500 text-rose-800'} flex flex-col md:flex-row justify-between items-center gap-4`}>
                  <h3 className="text-2xl font-black">{netProfit >= 0 ? 'سود خالص' : 'زیان خالص'}</h3>
                  <span className="text-3xl font-black font-mono">
                    {Math.abs(netProfit).toLocaleString()} <span className="text-lg font-normal">تومان</span>
                  </span>
                </div>
              </div>
            );
          })()}

      </main>
            {/* Quarantine Modal */}
      {isQuarantineOpen && pendingInvoice && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><span>🛡️</span> اتاق قرنطینه - بررسی فاکتور ورودی</h3>
            
            <div className="mb-6 p-4 bg-slate-50 rounded-2xl">
              <label className="block text-sm font-bold text-slate-700 mb-2">این فاکتور از طرف چه کسی است؟ (انتخاب تامین‌کننده/خریدار)</label>
              <select className="w-full p-3 rounded-xl border border-slate-200" value={selectedSupplierForSync} onChange={e => setSelectedSupplierForSync(e.target.value)}>
                <option value="">-- انتخاب شخص --</option>
                {(db?.tafsilis || []).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-sm text-right">
                <thead className="bg-slate-100 text-slate-600">
                  <tr><th className="p-3">نام کالا (ارسالی)</th><th className="p-3">تعداد</th><th className="p-3">فی (تومان)</th><th className="p-3">وضعیت در سیستم شما</th></tr>
                </thead>
                <tbody>
                  {pendingInvoice.items.map((item: any, idx: number) => {
                    const exists = (db?.products || []).some(p => p.name.trim() === item.name.trim());
                    return (
                      <tr key={idx} className="border-t border-slate-100">
                        <td className="p-3 font-bold">{item.name}</td>
                        <td className="p-3">{item.qty}</td>
                        <td className="p-3">{item.price.toLocaleString()}</td>
                        <td className="p-3">
                          {exists 
                            ? <span className="inline-block px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold">🟢 موجود (آپدیت می‌شود)</span>
                            : <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-bold">🔵 جدید (ساخته می‌شود)</span>
                          }
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex gap-3 justify-end">
              <button onClick={() => setIsQuarantineOpen(false)} className="px-5 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200">لغو و بستن</button>
              <button onClick={handleConfirmSync} className="px-5 py-2.5 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 flex items-center gap-2">
                <span>✅</span> تایید و ورود به سیستم
              </button>
            </div>
          </div>
        </div>
      )}
      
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
                      {restoreError && (
                        <p className="text-red-500 text-xs font-bold text-center mt-1 mb-1">{restoreError}</p>
                      )}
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

      {/* مودال حذف تراکنش */}
      {txToDelete && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative">
            <h3 className="font-bold text-lg text-slate-800 mb-2">
              تایید حذف تراکنش
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              آیا از حذف این تراکنش مطمئن هستید؟
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setTxToDelete(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
              >
                انصراف
              </button>
              <button
                onClick={() => {
                  deleteTransactionFn(txToDelete);
                  setTxToDelete(null);
                }}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold"
              >
                بله، حذف کن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* مودال حذف حساب (درختواره) */}
      {subToDelete && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative">
            <h3 className="font-bold text-lg text-slate-800 mb-2">
              تایید حذف حساب معین
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              آیا از حذف این حساب مطمئن هستید؟ تراکنش‌های مرتبط ممکن است تحت تاثیر قرار گیرند.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setSubToDelete(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
              >
                انصراف
              </button>
              <button
                onClick={() => {
                  handleDeleteSubAccount(subToDelete);
                  setSubToDelete(null);
                }}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold"
              >
                بله، حذف کن
              </button>
            </div>
          </div>
        </div>
      )}
      
      {customAccToDelete && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative">
            <h3 className="font-bold text-lg text-slate-800 mb-2">
              تایید حذف حساب
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              آیا از حذف این حساب مطمئن هستید؟ تمامی حساب‌های زیرمجموعه آن نیز حذف خواهند شد.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setCustomAccToDelete(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
              >
                انصراف
              </button>
              <button
                onClick={() => {
                  const idsToDelete = new Set([customAccToDelete]);
                  const findAllChildren = (pid: string) => {
                    const childs = (db?.customAccounts || []).filter((a: any) => a.parentId === pid);
                    childs.forEach((c: any) => {
                      idsToDelete.add(c.id);
                      findAllChildren(c.id);
                    });
                  };
                  findAllChildren(customAccToDelete);
                  
                  const newDb = { ...db, customAccounts: (db?.customAccounts || []).filter((a: any) => !idsToDelete.has(a.id)) };
                  setDb(newDb);
                  localStorage.setItem('GL_Business_DB', JSON.stringify(newDb));
                  if (editingCustomAccId === customAccToDelete) {
                      setEditingCustomAccId(null);
                      setCustomAccName('');
                  }
                  setCustomAccToDelete(null);
                }}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold"
              >
                بله، حذف کن
              </button>
            </div>
          </div>
        </div>
      )}
      {ledgerToDelete && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative">
            <h3 className="font-bold text-lg text-slate-800 mb-2">
              تایید حذف حساب کل
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              آیا از حذف این حساب مطمئن هستید؟ تمامی حساب‌های معین و تفصیلی زیرمجموعه آن نیز نامعتبر خواهند شد.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setLedgerToDelete(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
              >
                انصراف
              </button>
              <button
                onClick={() => {
                  handleDeleteLedger(ledgerToDelete);
                  setLedgerToDelete(null);
                }}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold"
              >
                بله، حذف کن
              </button>
            </div>
          </div>
        </div>
      )}

      {tafsiliToDelete && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative">
            <h3 className="font-bold text-lg text-slate-800 mb-2">
              تایید حذف حساب تفصیلی
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              آیا از حذف این حساب مطمئن هستید؟
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setTafsiliToDelete(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
              >
                انصراف
              </button>
              <button
                onClick={() => {
                  handleDeleteTafsili(tafsiliToDelete);
                  setTafsiliToDelete(null);
                }}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold"
              >
                بله، حذف کن
              </button>
            </div>
          </div>
        </div>
      )}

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


            {/* مودال تراز آزمایشی (مرور حسابها - فرمت جدولی) */}
      {showAccountReview && (
        <div className="fixed inset-0 bg-slate-900/80 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl w-full max-w-6xl shadow-2xl relative h-[90vh] flex flex-col overflow-hidden">
            
            {/* هدر مودال */}
            <div className="flex justify-between items-center p-4 bg-slate-800 text-white">
              <h3 className="font-bold text-lg flex items-center gap-2">📊 تراز آزمایشی (مرور حسابها)</h3>
              <button onClick={() => setShowAccountReview(false)} className="p-1.5 bg-red-500 hover:bg-red-600 rounded-lg font-bold text-sm transition-colors">بستن ✕</button>
            </div>
            
            <div className="p-4 bg-white border-b border-slate-200 shrink-0">
              <div className="flex flex-wrap gap-4 p-4 bg-slate-50 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex-1 min-w-[150px]">
                  <label className="block text-xs font-bold text-slate-500 mb-1">از تاریخ:</label>
                  <input type="text" placeholder="مثال: 1403/01/01" className="w-full p-2 border border-slate-200 rounded-xl text-sm" value={filterStartDate} onChange={e => {
                    const newStart = e.target.value;
                    if (newStart && filterEndDate && newStart.length === 10 && filterEndDate.length === 10 && newStart > filterEndDate) {
                      alert("خطا: «از تاریخ» نمی‌تواند بعد از «تا تاریخ» باشد.");
                      setFilterEndDate("");
                    }
                    setFilterStartDate(newStart);
                  }} />
                </div>
                <div className="flex-1 min-w-[150px]">
                  <label className="block text-xs font-bold text-slate-500 mb-1">تا تاریخ:</label>
                  <input type="text" placeholder="مثال: 1403/12/29" className="w-full p-2 border border-slate-200 rounded-xl text-sm" value={filterEndDate} onChange={e => {
                    const newEnd = e.target.value;
                    if (newEnd && filterStartDate && newEnd.length === 10 && filterStartDate.length === 10 && newEnd < filterStartDate) {
                      alert("خطا: «تا تاریخ» نمی‌تواند قبل از «از تاریخ» باشد.");
                      return;
                    }
                    setFilterEndDate(newEnd);
                  }} />
                </div>
                <div className="flex items-end">
                  <button onClick={() => { setFilterStartDate(''); setFilterEndDate(''); }} className="px-4 py-2 text-xs font-bold text-rose-500 bg-rose-50 rounded-xl hover:bg-rose-100 transition-colors border border-rose-100">حذف فیلتر</button>
                </div>
              </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
              {/* پنل سمت راست (انتخاب سطح) */}
              <div className="w-48 bg-slate-100 border-l border-slate-200 flex flex-col p-2 gap-1 overflow-y-auto">
                <div className="text-xs font-bold text-slate-500 mb-2 px-2 pt-2">سطح گزارش</div>
                {[
                  { id: 'group', label: 'گروه' },
                  { id: 'ledger', label: 'کل' },
                  { id: 'moein', label: 'معین' },
                  { id: 'tafsili', label: 'تفصیلی' }
                ].map(lvl => (
                  <button
                    key={lvl.id}
                    onClick={() => { setTrialLevel(lvl.id as any); setDrillPath([]); setLedgerCard(null); }}
                    className={`text-right px-4 py-2.5 rounded-lg text-sm font-bold transition-all ${trialLevel === lvl.id ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-200'}`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>

              {/* پنل سمت چپ (جدول دادهها) */}
              <div className="flex-1 flex flex-col bg-white overflow-hidden">
                <div className="overflow-auto flex-1 p-4">
                  {drillPath.length > 0 && (
                    <div className="flex items-center gap-2 mb-3 bg-slate-50 p-2 rounded-lg border border-slate-200 text-sm">
                      <span className="font-bold text-slate-500">مسیر فیلتر:</span>
                      {drillPath.map((node, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          {idx > 0 && <span className="text-slate-400">/</span>}
                          <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-md font-bold">{node.name}</span>
                        </div>
                      ))}
                      <button onClick={() => {
                        if (ledgerCard) {
                          setLedgerCard(null);
                        } else {
                          const prev = drillPath.slice(0, -1);
                          setDrillPath(prev);
                          if(prev.length === 0) setTrialLevel('group');
                          else setTrialLevel(prev[prev.length-1].level === 'group' ? 'ledger' : prev[prev.length-1].level === 'ledger' ? 'moein' : 'tafsili');
                        }
                      }} className="mr-auto text-red-500 hover:bg-red-50 px-2 py-1 rounded font-bold transition-colors">بازگشت ⮌</button>
                    </div>
                  )}
                  {!ledgerCard ? (
                  <table className="w-full text-right border-collapse text-sm">
                    <thead className="sticky top-0 bg-slate-100 shadow-sm z-10">
                      <tr>
                        <th className="border border-slate-200 p-2.5 text-slate-700 font-bold w-20 text-center">کد</th>
                        <th className="border border-slate-200 p-2.5 text-slate-700 font-bold">عنوان حساب</th>
                        <th className="border border-slate-200 p-2.5 text-slate-700 font-bold text-left bg-red-50/50">گردش بدهکار</th>
                        <th className="border border-slate-200 p-2.5 text-slate-700 font-bold text-left bg-green-50/50">گردش بستانکار</th>
                        <th className="border border-slate-200 p-2.5 text-slate-700 font-bold text-left bg-red-100/50">مانده بدهکار</th>
                        <th className="border border-slate-200 p-2.5 text-slate-700 font-bold text-left bg-green-100/50">مانده بستانکار</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(() => {
                        let rows: any[] = [];
                        const allTxs = db?.transactions || [];
                        const txs = allTxs.filter(t => {
                          if (filterStartDate && t.date < filterStartDate) return false;
                          if (filterEndDate && t.date > filterEndDate) return false;
                          return true;
                        });

                        // Help function to map built-in groupId to our string keys
                        const mapGroupId = (id: any) => {
                          const mapping: any = { 1: 'asset', 2: 'liability', 3: 'equity', 4: 'income', 5: 'expense' };
                          return mapping[Number(id)] || 'asset';
                        };

                        if (trialLevel === 'group') {
                          ['asset', 'liability', 'equity', 'income', 'expense'].forEach(groupId => {
                            const groupNames: any = { 'asset': 'دارایی‌ها', 'liability': 'بدهی‌ها', 'equity': 'سرمایه', 'income': 'درآمدها', 'expense': 'هزینه‌ها' };
                            
                            const customInGroup = (db?.customAccounts || []).filter((a: any) => a.rootCategory === groupId);
                            
                            const allAccountIdsInGroup = new Set([
                              ...customInGroup.map((a: any) => String(a.id))
                            ]);
                            
                            let deb = 0; let cred = 0;
                            txs.forEach(tx => {
                              if (tx.type === 'journal' && tx.rows) {
                                tx.rows.forEach(r => {
                                  if (allAccountIdsInGroup.has(String(r.accountId))) {
                                    deb += Number(r.debit || 0);
                                    cred += Number(r.credit || 0);
                                  }
                                });
                              } else {
                                if (allAccountIdsInGroup.has(String(tx.debitAccountId))) deb += Number(tx.amount);
                                if (allAccountIdsInGroup.has(String(tx.creditAccountId))) cred += Number(tx.amount);
                              }
                            });
                            
                            let balDeb = deb > cred ? deb - cred : 0;
                            let balCred = cred > deb ? cred - deb : 0;
                            rows.push({ id: groupId, code: '-', name: groupNames[groupId], deb, cred, balDeb, balCred });
                          });
                        }
                        else if (trialLevel === 'ledger') {
                          let customKols = (db?.customAccounts || []).filter((a: any) => a.level === 'kol');
                          
                          const groupFilter = drillPath.find(p => p.level === 'group');
                          if (groupFilter) {
                            customKols = customKols.filter((a: any) => a.rootCategory === groupFilter.id);
                          }
                          
                          customKols.forEach((kol: any) => {
                            let deb = 0; let cred = 0;
                            const allUnderKol = (db?.customAccounts || []).filter((a: any) => a.id === kol.id || a.parentId === kol.id || (a.level === 'tafsili' && (db?.customAccounts || []).find((p: any) => p.id === a.parentId)?.parentId === kol.id));
                            const ids = new Set(allUnderKol.map((a: any) => String(a.id)));
                            
                            txs.forEach(tx => {
                              if (tx.type === 'journal' && tx.rows) {
                                tx.rows.forEach(r => {
                                  if (ids.has(String(r.accountId))) {
                                    deb += Number(r.debit || 0);
                                    cred += Number(r.credit || 0);
                                  }
                                });
                              } else {
                                if (ids.has(String(tx.debitAccountId))) deb += Number(tx.amount);
                                if (ids.has(String(tx.creditAccountId))) cred += Number(tx.amount);
                              }
                            });
                            
                            let balDeb = deb > cred ? deb - cred : 0;
                            let balCred = cred > deb ? cred - deb : 0;
                            rows.push({ id: kol.id, code: kol.code || '-', name: kol.name, deb, cred, balDeb, balCred });
                          });
                        }
                        else if (trialLevel === 'moein') {
                          let customMoeins = (db?.customAccounts || []).filter((a: any) => a.level === 'moein');
                          
                          const ledgerFilter = drillPath.find(p => p.level === 'ledger');
                          if (ledgerFilter) {
                            customMoeins = customMoeins.filter((a: any) => String(a.parentId) === String(ledgerFilter.id));
                          }
                          
                          customMoeins.forEach((moein: any) => {
                            let deb = 0; let cred = 0;
                            const allUnderMoein = (db?.customAccounts || []).filter((a: any) => a.id === moein.id || a.parentId === moein.id);
                            const ids = new Set(allUnderMoein.map((a: any) => String(a.id)));
                            
                            txs.forEach(tx => {
                              if (tx.type === 'journal' && tx.rows) {
                                tx.rows.forEach(r => {
                                  if (ids.has(String(r.accountId))) {
                                    deb += Number(r.debit || 0);
                                    cred += Number(r.credit || 0);
                                  }
                                });
                              } else {
                                if (ids.has(String(tx.debitAccountId))) deb += Number(tx.amount);
                                if (ids.has(String(tx.creditAccountId))) cred += Number(tx.amount);
                              }
                            });
                            let balDeb = deb > cred ? deb - cred : 0;
                            let balCred = cred > deb ? cred - deb : 0;
                            rows.push({ id: moein.id, code: moein.code || '-', name: moein.name, deb, cred, balDeb, balCred });
                          });
                        }
                        else if (trialLevel === 'tafsili') {
                          let customTafs = (db?.customAccounts || []).filter((a: any) => a.level === 'tafsili');
                          
                          const moeinFilter = drillPath.find(p => p.level === 'moein');
                          if (moeinFilter) {
                            customTafs = customTafs.filter((a: any) => String(a.parentId) === String(moeinFilter.id));
                          }
                          
                          customTafs.forEach((taf: any) => {
                            let deb = 0; let cred = 0;
                            txs.forEach(tx => {
                              if (tx.type === 'journal' && tx.rows) {
                                tx.rows.forEach(r => {
                                  if (String(r.accountId) === String(taf.id)) {
                                    deb += Number(r.debit || 0);
                                    cred += Number(r.credit || 0);
                                  }
                                });
                              } else {
                                if (String(tx.debitAccountId) === String(taf.id)) deb += Number(tx.amount);
                                if (String(tx.creditAccountId) === String(taf.id)) cred += Number(tx.amount);
                              }
                            });
                            let balDeb = deb > cred ? deb - cred : 0;
                            let balCred = cred > deb ? cred - deb : 0;
                            rows.push({ id: taf.id, code: taf.code || '-', name: taf.name, deb, cred, balDeb, balCred });
                          });
                        }
                        // رندر کردن سطرها
                        return rows.length > 0 ? rows.map((row, i) => (
                          <tr 
                            key={i} 
                            className="border-b border-slate-100 hover:bg-blue-50 transition-colors cursor-pointer"
                            onClick={() => {
                              if (trialLevel === 'group') {
                                setDrillPath([...drillPath, {level: 'group', id: row.id, name: row.name}]);
                                setTrialLevel('ledger');
                              } else if (trialLevel === 'ledger') {
                                setDrillPath([...drillPath, {level: 'ledger', id: row.id, name: row.name}]);
                                setTrialLevel('moein');
                              } else if (trialLevel === 'moein') {
                                setDrillPath([...drillPath, {level: 'moein', id: row.id, name: row.name}]);
                                setTrialLevel('tafsili');
                              } else if (trialLevel === 'tafsili') {
                                setLedgerCard({ id: row.id, name: row.name });
                              }
                            }}
                          >
                            <td className="border border-slate-200 p-2 text-center font-mono text-slate-500">{row.code}</td>
                            <td className="border border-slate-200 p-2 font-bold text-slate-700">{row.name}</td>
                            <td className="border border-slate-200 p-2 text-left font-mono">{row.deb > 0 ? row.deb.toLocaleString() : '-'}</td>
                            <td className="border border-slate-200 p-2 text-left font-mono">{row.cred > 0 ? row.cred.toLocaleString() : '-'}</td>
                            <td className="border border-slate-200 p-2 text-left font-mono text-red-600 font-bold">{row.balDeb > 0 ? row.balDeb.toLocaleString() : '-'}</td>
                            <td className="border border-slate-200 p-2 text-left font-mono text-green-600 font-bold">{row.balCred > 0 ? row.balCred.toLocaleString() : '-'}</td>
                          </tr>
                        )) : (
                          <tr><td colSpan={6} className="p-8 text-center text-slate-400">سطری برای نمایش وجود ندارد.</td></tr>
                        );
                      })()}
                    </tbody>
                  </table>
                  ) : (
                    <div className="animate-fade-in">
                      <div className="flex justify-between items-center bg-indigo-50 p-3 rounded-lg border border-indigo-100 mb-4">
                        <h4 className="font-bold text-indigo-800">📄 دفتر ریز تراکنشها: {ledgerCard.name}</h4>
                        <button onClick={() => setLedgerCard(null)} className="text-sm bg-white border border-slate-300 px-3 py-1.5 rounded-lg font-bold hover:bg-slate-50 transition-colors">بازگشت به تراز</button>
                      </div>
                      <table className="w-full text-right border-collapse text-sm">
                        <thead className="bg-slate-100 sticky top-0">
                          <tr>
                            <th className="border p-2.5 text-slate-700">تاریخ</th>
                            <th className="border p-2.5 text-slate-700">شرح تراکنش (سند / فاکتور)</th>
                            <th className="border p-2.5 text-slate-700 bg-red-50">بدهکار</th>
                            <th className="border p-2.5 text-slate-700 bg-green-50">بستانکار</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(() => {
                            const accTxs = (db?.transactions || []).filter(tx => {
                               if (filterStartDate && tx.date < filterStartDate) return false;
                               if (filterEndDate && tx.date > filterEndDate) return false;
                               if (tx.type === 'journal' && tx.rows) {
                                 return tx.rows.some((r: any) => String(r.accountId) === String(ledgerCard.id));
                               }
                               return String(tx.debitAccountId) === String(ledgerCard.id) || String(tx.creditAccountId) === String(ledgerCard.id);
                            });
                            
                            if (accTxs.length === 0) return <tr><td colSpan={4} className="text-center p-8 text-slate-400">تراکنشی برای این حساب ثبت نشده است.</td></tr>;

                            return accTxs.map((tx, i) => {
                              let rowDebit = 0;
                              let rowCredit = 0;
                              if (tx.type === 'journal' && tx.rows) {
                                tx.rows.forEach((r: any) => {
                                  if (String(r.accountId) === String(ledgerCard.id)) {
                                    rowDebit += Number(r.debit || 0);
                                    rowCredit += Number(r.credit || 0);
                                  }
                                });
                              } else {
                                if (String(tx.debitAccountId) === String(ledgerCard.id)) rowDebit += Number(tx.amount);
                                if (String(tx.creditAccountId) === String(ledgerCard.id)) rowCredit += Number(tx.amount);
                              }
                              return (
                                <tr key={i} className="border-b hover:bg-slate-50">
                                  <td className="border p-2 font-mono text-slate-600 text-center">{tx.date}</td>
                                  <td className="border p-2 text-slate-800 flex justify-between items-center">
                                    <span>{tx.description || 'ثبت سند حسابداری'}</span>
                                    {tx.description?.includes('صدور فاکتور فروش ش') && (
                                      <button 
                                        onClick={(e) => { e.stopPropagation(); handleExportInvoice(tx); }}
                                        className="mr-2 px-2 py-1 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700 rounded-lg text-xs font-bold transition-colors border border-indigo-100 flex items-center gap-1 hidden md:flex"
                                        title="کپی کردن کد انتقال فاکتور"
                                      >
                                        <span>☁️</span> کپی کد ابری
                                      </button>
                                    )}
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        let invToPrint: any = tx;
                                        if (tx.description?.includes("صدور فاکتور فروش ش")) {
                                           const invNum = tx.description.split(" ش ")[1];
                                           const inv = db.invoices?.find(i => i.invoiceNumber === invNum);
                                           if (inv) invToPrint = { ...inv, type: 'sale', tafsiliId: tx.creditAccountId };
                                        } else if (tx.description?.includes("خرید کالا فاکتور ش")) {
                                           const invNum = tx.description.split(" ش ")[1];
                                           const inv = db.purchaseInvoices?.find(i => i.invoiceNumber === invNum);
                                           if (inv) invToPrint = { ...inv, type: 'purchase', tafsiliId: tx.creditAccountId };
                                        }
                                        setInvoiceToPrint(invToPrint);
                                      }} 
                                      className="text-slate-300 hover:text-indigo-600 transition-colors text-base"
                                      title="چاپ فاکتور"
                                    >
                                      🖨️
                                    </button>
                                  </td>
                                  <td className="border p-2 font-mono text-red-600 font-bold">{rowDebit > 0 ? rowDebit.toLocaleString() : '-'}</td>
                                  <td className="border p-2 font-mono text-green-600 font-bold">{rowCredit > 0 ? rowCredit.toLocaleString() : '-'}</td>
                                </tr>
                              );
                            });
                          })()}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}


      {invoiceToPrint && (
  <div className="fixed inset-0 z-[999999] bg-slate-800/80 flex justify-center overflow-y-auto print:bg-white print:static print:overflow-visible">
    
    <div className="bg-white w-full max-w-[210mm] min-h-[297mm] my-8 p-8 md:p-12 shadow-2xl relative print:my-0 print:shadow-none print:p-0">
      
      {/* دکمه‌های کنترل (در چاپ مخفی می‌شوند) */}
      <div className="absolute top-4 right-4 flex gap-2 print:hidden">
        <button onClick={() => window.print()} className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-indigo-700 shadow-lg flex items-center gap-2"><span>🖨️</span> چاپ (Print)</button>
        <button onClick={() => setInvoiceToPrint(null)} className="bg-rose-100 text-rose-600 px-4 py-2 rounded-xl font-bold hover:bg-rose-200">بستن</button>
      </div>

      {invoiceToPrint?.type === 'journal' ? (
        <div className="p-8 bg-white text-slate-900 w-full" dir="rtl">
          <div className="flex justify-between items-center border-b-2 border-slate-800 pb-4 mb-6">
            <h2 className="text-2xl font-bold">روکش سند حسابداری</h2>
            <div className="text-sm border border-slate-300 p-2 rounded-lg text-left">
              <p><strong>شماره سند:</strong> {invoiceToPrint.id.slice(-6)}</p>
              <p><strong>تاریخ:</strong> {invoiceToPrint.date}</p>
            </div>
          </div>
          
          {invoiceToPrint.mainDescription && (
            <div className="mb-4 p-3 border border-slate-300 rounded-lg bg-slate-50 text-sm">
              <strong>شرح کل:</strong> {invoiceToPrint.mainDescription}
            </div>
          )}

          <table className="w-full text-sm border-collapse border border-slate-800 text-center">
            <thead className="bg-slate-100 font-bold">
              <tr>
                <th className="border border-slate-800 p-2">ردیف</th>
                <th className="border border-slate-800 p-2">کد / نام حساب</th>
                <th className="border border-slate-800 p-2 w-1/3">شرح آرتیکل</th>
                <th className="border border-slate-800 p-2">بدهکار</th>
                <th className="border border-slate-800 p-2">بستانکار</th>
              </tr>
            </thead>
            <tbody>
              {invoiceToPrint.rows?.map((row: any, idx: number) => (
                <tr key={idx}>
                  <td className="border border-slate-800 p-2">{idx + 1}</td>
                  <td className="border border-slate-800 p-2 font-bold">{getAccountName(row.accountId)}</td>
                  <td className="border border-slate-800 p-2 text-right">{row.description || '-'}</td>
                  <td className="border border-slate-800 p-2">{Number(row.debit) > 0 ? Number(row.debit).toLocaleString() : '-'}</td>
                  <td className="border border-slate-800 p-2">{Number(row.credit) > 0 ? Number(row.credit).toLocaleString() : '-'}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 font-bold">
              <tr>
                <td colSpan={3} className="border border-slate-800 p-2 text-left">جمع کل:</td>
                <td className="border border-slate-800 p-2">
                  {invoiceToPrint.rows?.reduce((sum: number, r: any) => sum + (Number(r.debit) || 0), 0).toLocaleString()}
                </td>
                <td className="border border-slate-800 p-2">
                  {invoiceToPrint.rows?.reduce((sum: number, r: any) => sum + (Number(r.credit) || 0), 0).toLocaleString()}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <>
      {/* هدر فاکتور */}
      <div className="border-b-2 border-slate-800 pb-6 mb-6 flex justify-between items-start mt-8 print:mt-0">
        <div>
          <h1 className="text-3xl font-black text-slate-800 mb-2">صورتحساب {invoiceToPrint.type === 'purchase' ? 'خرید' : 'فروش'} کالا و خدمات</h1>
          <p className="text-sm text-slate-500 font-bold">فروشگاه: {(db?.profile?.storeName) || '(نام کسب‌وکارتان را اینجا بنویسید)'}</p>
        </div>
        <div className="text-left border border-slate-200 p-3 rounded-lg bg-slate-50">
          <div className="flex gap-4 justify-between mb-1"><span className="text-slate-500 text-sm">شماره فاکتور:</span> <span className="font-bold text-slate-800">{invoiceToPrint.invoiceNumber || invoiceToPrint.id}</span></div>
          <div className="flex gap-4 justify-between"><span className="text-slate-500 text-sm">تاریخ:</span> <span className="font-bold text-slate-800">{invoiceToPrint.date}</span></div>
        </div>
      </div>

      {/* اطلاعات خریدار/فروشنده */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6 flex gap-2">
        <span className="text-slate-500">{invoiceToPrint.type === 'purchase' ? 'تامین‌کننده:' : 'خریدار:'}</span>
        <span className="font-bold text-slate-800">{
           (db?.tafsilis || []).find(t => t.id === invoiceToPrint.tafsiliId)?.name || invoiceToPrint.description || 'مشتری نقدی / متفرقه'
        }</span>
      </div>

      {/* جدول اقلام فاکتور */}
      <table className="w-full text-right mb-8 border-collapse">
        <thead>
          <tr className="bg-slate-800 text-white print:bg-slate-200 print:text-slate-800 print:border-b-2 print:border-slate-800">
            <th className="p-3 border border-slate-300 font-bold w-12 text-center">ردیف</th>
            <th className="p-3 border border-slate-300 font-bold">شرح کالا / خدمات</th>
            <th className="p-3 border border-slate-300 font-bold text-center">تعداد / مقدار</th>
            <th className="p-3 border border-slate-300 font-bold">مبلغ فی (تومان)</th>
            <th className="p-3 border border-slate-300 font-bold">مبلغ کل (تومان)</th>
          </tr>
        </thead>
        <tbody>
          {(invoiceToPrint.items || []).length > 0 ? (invoiceToPrint.items || []).map((item: any, index: number) => {
             const product = (db?.products || []).find(p => p.id === item.productId);
             return (
              <tr key={index} className="border-b border-slate-200">
                <td className="p-3 border border-slate-300 text-center font-mono text-slate-500">{index + 1}</td>
                <td className="p-3 border border-slate-300 font-bold text-slate-800">{product?.name || 'کالای نامشخص'}</td>
                <td className="p-3 border border-slate-300 text-center text-slate-700 font-mono">
                  {item.qty} <span className="text-xs">{product?.unit || 'عدد'}</span>
                </td>
                <td className="p-3 border border-slate-300 text-slate-700 font-mono">{Number(item.price).toLocaleString()}</td>
                <td className="p-3 border border-slate-300 font-bold text-slate-800 font-mono">{(Number(item.qty) * Number(item.price)).toLocaleString()}</td>
              </tr>
             );
          }) : (
             <tr className="border-b border-slate-200">
                <td className="p-3 border border-slate-300 text-center font-mono text-slate-500">1</td>
                <td className="p-3 border border-slate-300 font-bold text-slate-800">{invoiceToPrint.description || 'ثبت سند'}</td>
                <td className="p-3 border border-slate-300 text-center text-slate-700 font-mono">1</td>
                <td className="p-3 border border-slate-300 text-slate-700 font-mono">{Number(invoiceToPrint.amount || 0).toLocaleString()}</td>
                <td className="p-3 border border-slate-300 font-bold text-slate-800 font-mono">{Number(invoiceToPrint.amount || 0).toLocaleString()}</td>
             </tr>
          )}
        </tbody>
      </table>

      {/* فوتر فاکتور (جمع کل و امضا) */}
      <div className="flex justify-between items-end mt-12">
        <div className="flex gap-16 text-center text-slate-500 mt-8">
          <div className="border-t border-slate-400 pt-2 w-32">مهر و امضای فروشنده</div>
          <div className="border-t border-slate-400 pt-2 w-32">مهر و امضای خریدار</div>
        </div>
        <div className="w-1/2 md:w-1/3">
          <div className="bg-slate-100 p-4 rounded-xl border border-slate-300 flex justify-between items-center print:bg-transparent print:border-2 print:border-slate-800">
            <span className="font-bold text-slate-600 print:text-slate-800">جمع کل فاکتور:</span>
            <span className="text-xl font-black text-indigo-700 print:text-slate-900 font-mono">
              {(invoiceToPrint.items || []).length > 0 ? (invoiceToPrint.items || []).reduce((acc: number, curr: any) => acc + (Number(curr.qty) * Number(curr.price)), 0).toLocaleString() : Number(invoiceToPrint.amount || 0).toLocaleString()} <span className="text-xs font-normal">تومان</span>
            </span>
          </div>
        </div>
      </div>
      
        </>
      )}
    </div>
  </div>
)}
{/* Floating Action Button (FAB) */}
      <div className="fixed bottom-6 left-6 z-[9999] flex flex-col items-end gap-3" onMouseLeave={() => setIsFabOpen(false)}>
        
        {/* منوی بازشونده (وقتی isFabOpen درست باشد نمایش داده می‌شود) */}
        <div className={`flex flex-col gap-3 items-end transition-all duration-300 origin-bottom ${isFabOpen ? 'scale-100 opacity-100 mb-2' : 'scale-0 opacity-0 h-0 pointer-events-none'}`}>
          
          <button 
            onClick={() => { setIsJournalOpen(true); setIsFabOpen(false); }}
            className="flex items-center gap-3 bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-slate-100 text-slate-700 hover:text-blue-600 hover:bg-blue-50 font-bold text-sm transition-colors"
          >
            <span>📝 ثبت سند حسابداری</span>
          </button>

          <button 
            onClick={() => { setActiveView('invoices'); setIsFabOpen(false); }}
            className="flex items-center gap-3 bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-slate-100 text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 font-bold text-sm transition-colors"
          >
            <span>🧾 صدور فاکتور جدید</span>
          </button>

          <button 
            onClick={() => { setActiveView('invoices'); setIsFabOpen(false); }}
            className="flex items-center gap-3 bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-slate-100 text-slate-700 hover:text-emerald-600 hover:bg-emerald-50 font-bold text-sm transition-colors"
          >
            <span>📦 تعریف کالای جدید</span>
          </button>

          <button 
            onClick={() => { setShowAccountReview(true); setIsFabOpen(false); setTrialLevel('group'); setDrillPath([]); setLedgerCard(null); }}
            className="flex items-center gap-3 bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-slate-100 text-slate-700 hover:text-rose-600 hover:bg-rose-50 font-bold text-sm transition-colors"
          >
            <span>📊 مرور حساب‌ها</span>
          </button>
          
        </div>

        {/* دکمه اصلی (دایره‌ای) */}
        <button 
          onClick={() => setIsFabOpen(!isFabOpen)}
          className={`w-14 h-14 rounded-full flex items-center justify-center shadow-[0_8px_30px_rgb(99,102,241,0.3)] text-3xl text-white transition-all duration-300 ${isFabOpen ? 'bg-rose-500 rotate-45 hover:bg-rose-600' : 'bg-gradient-to-tr from-indigo-600 to-purple-500 hover:scale-110'}`}
        >
          +
        </button>
      </div>

      {/* Journal Entry Modal (سند دوبل) */}
      {isJournalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex justify-center p-4 overflow-y-auto animate-in fade-in" onClick={handleCancelJournal}>
          <div className="bg-white rounded-3xl p-6 w-full max-w-3xl shadow-2xl relative my-auto border border-slate-100" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
              <h2 className="font-bold text-xl text-slate-800 flex items-center gap-2">
                <span className="text-2xl">📝</span> ثبت سند حسابداری (سند دوبل)
              </h2>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => { 
                    setIsJournalOpen(false); 
                    setIsJournalMinimized(true); 
                  }} 
                  title="پنهان‌سازی موقت (Minimize)"
                  type="button"
                  className="w-8 h-8 flex items-center justify-center bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg transition-colors font-bold"
                >
                  ➖
                </button>
                <button 
                  onClick={handleCancelJournal} 
                  title="بستن و لغو"
                  type="button"
                  className="w-8 h-8 flex items-center justify-center bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 rounded-lg transition-colors"
                >
                  ✖
                </button>
              </div>
            </div>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              handleSubmitJournal();
            }}>
              
              <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">تاریخ سند (اختیاری)</label>
                  <CustomDatePicker 
                    name="date"
                    calendar={persian}
                    locale={persian_fa}
                    placeholder="مثلا 1403/05/12"
                    format="YYYY/MM/DD"
                    value={journalDate ? new Date(journalDate) : null}
                    onChange={(date: any) => setJournalDate(date ? date.toDate().toISOString() : "")}
                    inputClass="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-left font-mono focus:ring-2 focus:ring-blue-500 outline-none"
                    containerClassName="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">شرح سند</label>
                  <input name="description" type="text" placeholder="بابت..." value={journalDesc} onChange={e => setJournalDesc(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-2xl mb-6">
                <table className="w-full text-right border-collapse min-w-[600px]">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="p-3 text-slate-700 w-12 text-center">ردیف</th>
                      <th className="p-3 text-slate-700 w-1/2">کد حساب / شرح آرتیکل</th>
                      <th className="p-3 text-slate-700 w-1/4 bg-red-50 text-red-700">بدهکار</th>
                      <th className="p-3 text-slate-700 w-1/4 bg-green-50 text-green-700">بستانکار</th>
                    </tr>
                  </thead>
                  <tbody>
                    {journalRows.map((row, index) => (
                      <tr key={index} className="border-b border-slate-100 bg-white">
                        <td className="p-3 text-center text-slate-400 font-mono">{index + 1}</td>
                        <td className="p-3">
                          <select 
                            className="w-full p-2 border border-slate-200 rounded-xl focus:border-indigo-500 outline-none text-sm bg-white"
                            value={row.accountId}
                            onChange={e => {
                              const newRows = [...journalRows];
                              newRows[index].accountId = e.target.value;
                              setJournalRows(newRows);
                            }}
                          >
                            <option value="">-- انتخاب حساب --</option>
                            <optgroup label="⚙️ حساب‌های پیش‌فرض سیستم">
                              <option value="cash">صندوق (نقد)</option>
                              <option value="bank">حساب‌های بانکی</option>
                              <option value="inventory">موجودی کالا</option>
                              <option value="expense">هزینه‌ها (جاری/عمومی)</option>
                              <option value="income">درآمدها / فروش</option>
                              <option value="capital">سرمایه و حقوق صاحبان سهام</option>
                            </optgroup>
                            
                            {db?.customAccounts && db.customAccounts.length > 0 && (
                              <optgroup label="📁 حساب‌های اختصاصی شما">
                                {(db?.customAccounts || []).map((acc: any) => (
                                  <option key={acc.id} value={acc.id}>{acc.name} (گروه: {
                                    acc.category === 'asset' ? 'دارایی' : 
                                    acc.category === 'liability' ? 'بدهی' :
                                    acc.category === 'income' ? 'درآمد' :
                                    acc.category === 'expense' ? 'هزینه' : 'سرمایه'
                                  })</option>
                                ))}
                              </optgroup>
                            )}
                            
                            <optgroup label="👥 اشخاص (مشتریان / تامین‌کنندگان)">
                              {(db?.tafsilis || []).map((t: any) => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                              ))}
                            </optgroup>
                          </select>
                        </td>
                        <td className="p-3 bg-red-50/30">
                          <input 
                            type="text" 
                            inputMode="numeric" 
                            placeholder="بدهکار" 
                            className="w-full bg-white border border-red-200 text-red-700 font-bold font-mono rounded-lg px-3 py-2 text-left focus:ring-2 focus:ring-red-500 outline-none"
                            value={row.debit ? (isNaN(Number(row.debit)) ? row.debit : Number(row.debit).toLocaleString('en-US')) : ''}
                            onChange={(e) => {
                              const val = e.target.value.replace(/[^0-9\+\-\*\/\.\(\)]/g, '');
                              const newRows = [...journalRows];
                              newRows[index].debit = val as any;
                              setJournalRows(newRows);
                            }}
                            onBlur={(e) => {
                              const newRows = [...journalRows];
                              newRows[index].debit = evaluateMathExpression(e.target.value).toString() as any;
                              setJournalRows(newRows);
                            }}
                          />
                        </td>
                        <td className="p-3 bg-green-50/30">
                          <input 
                            type="text" 
                            inputMode="numeric" 
                            placeholder="بستانکار" 
                            className="w-full bg-white border border-green-200 text-green-700 font-bold font-mono rounded-lg px-3 py-2 text-left focus:ring-2 focus:ring-green-500 outline-none"
                            value={row.credit ? (isNaN(Number(row.credit)) ? row.credit : Number(row.credit).toLocaleString('en-US')) : ''}
                            onChange={(e) => {
                              const val = e.target.value.replace(/[^0-9\+\-\*\/\.\(\)]/g, '');
                              const newRows = [...journalRows];
                              newRows[index].credit = val as any;
                              setJournalRows(newRows);
                            }}
                            onBlur={(e) => {
                              const newRows = [...journalRows];
                              newRows[index].credit = evaluateMathExpression(e.target.value).toString() as any;
                              setJournalRows(newRows);
                            }}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-50 font-bold text-slate-800">
                    <tr>
                      <td colSpan={2} className="p-3 text-left">جمع کل:</td>
                      <td className="p-3 text-left text-red-600 bg-red-100/50">
                        {journalRows.reduce((sum, r) => sum + Number(r.debit || 0), 0).toLocaleString('en-US')}
                      </td>
                      <td className="p-3 text-left text-green-600 bg-green-100/50">
                        {journalRows.reduce((sum, r) => sum + Number(r.credit || 0), 0).toLocaleString('en-US')}
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={4} className="p-3 text-center">
                        <button type="button" onClick={() => setJournalRows([...journalRows, { accountId: '', debit: '', credit: '' }])} className="text-indigo-600 text-sm font-bold bg-indigo-50 px-4 py-2 rounded-xl hover:bg-indigo-100 transition-colors">+ افزودن ردیف جدید</button>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="flex gap-3 mt-4">
                <button type="button" onClick={handleCancelJournal} className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-lg transition-colors">انصراف</button>
                {(() => {
                  const totalDebit = journalRows.reduce((sum, r) => sum + Number(r.debit || 0), 0);
                  const totalCredit = journalRows.reduce((sum, r) => sum + Number(r.credit || 0), 0);
                  const isJournalBalanced = totalDebit > 0 && totalDebit === totalCredit;
                  return (
                    <button 
                      type="submit" 
                      disabled={!isJournalBalanced}
                      className={`flex-[2] py-3.5 rounded-xl font-bold text-lg transition-colors flex items-center justify-center gap-2 ${
                        isJournalBalanced 
                          ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md' 
                          : 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-70'
                      }`}
                    >
                      <span>💾</span> {editingJournalId ? 'ویرایش قطعی سند' : 'ثبت نهایی سند'}
                    </button>
                  );
                })()}
              </div>

            </form>
          </div>
        </div>
      )}

      {cancelConfirmOpen && (
        <div className="fixed inset-0 z-[100000] bg-black/60 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative border border-slate-100 flex flex-col items-center">
            <div className="w-16 h-16 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center mb-4">
              <span className="text-3xl">⚠️</span>
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">لغو سند</h3>
            <p className="text-sm text-slate-600 text-center mb-6 leading-relaxed">
              آیا از لغو این سند اطمینان دارید؟ تمامی اطلاعات وارد شده پاک خواهد شد.
            </p>
            <div className="flex gap-3 w-full">
              <button 
                onClick={() => setCancelConfirmOpen(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-sm transition-colors"
              >
                خیر، ادامه می‌دهم
              </button>
              <button 
                onClick={executeCancelJournal}
                className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-bold text-sm transition-colors"
              >
                بله، لغو کن
              </button>
            </div>
          </div>
        </div>
      )}

      {isCheckModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setIsCheckModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
            >
              ✖
            </button>
            <h3 className="font-bold text-xl text-slate-800 mb-6 flex items-center gap-2">
              <span className="bg-indigo-100 text-indigo-600 p-2 rounded-xl">💳</span>
              ثبت چک جدید
            </h3>

            {checkSuccessMsg && (
              <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-bold border border-emerald-100 flex items-center gap-2">
                ✅ {checkSuccessMsg}
              </div>
            )}

            <div className="space-y-4">
              <div className="flex gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
                <button 
                  className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${checkType === 'received' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
                  onClick={() => setCheckType('received')}
                >
                  چک دریافتی
                </button>
                <button 
                  className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${checkType === 'paid' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
                  onClick={() => setCheckType('paid')}
                >
                  چک پرداختی
                </button>
              </div>

              <div>
                <label className="text-sm font-bold text-slate-700 block mb-1">مبلغ چک (تومان)</label>
                <input 
                  type="text" 
                  value={checkAmount}
                  onChange={e => setCheckAmount(e.target.value.replace(/\D/g, ''))}
                  className="w-full p-3 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none font-mono text-left bg-slate-50 focus:bg-white transition-all"
                  placeholder="مثال: 50000000"
                />
                {checkAmount && (
                   <div className="text-xs text-indigo-600 font-bold mt-1 text-left px-1">
                     {Number(checkAmount).toLocaleString()} تومان
                   </div>
                )}
              </div>

              <div>
                <label className="text-sm font-bold text-slate-700 block mb-1">شماره چک</label>
                <input 
                  type="text" 
                  value={checkNumber}
                  onChange={e => setCheckNumber(e.target.value)}
                  className="w-full p-3 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none bg-slate-50 focus:bg-white transition-all text-left font-mono"
                  placeholder="شماره روی برگه چک"
                />
              </div>

              <div>
                <label className="text-sm font-bold text-slate-700 block mb-1">بانک</label>
                <input 
                  type="text" 
                  value={checkBank}
                  onChange={e => setCheckBank(e.target.value)}
                  className="w-full p-3 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none bg-slate-50 focus:bg-white transition-all"
                  placeholder="مثال: بانک ملت"
                />
              </div>

              <div>
                <label className="text-sm font-bold text-slate-700 block mb-1">تاریخ سررسید (شمسی)</label>
                <CustomDatePicker 
                  calendar={persian}
                  locale={persian_fa}
                  value={checkDate}
                  onChange={(date: any) => setCheckDate(date?.format?.('YYYY/MM/DD') || date?.toString() || '')}
                  inputClass="w-full p-3 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none font-mono text-left bg-slate-50 focus:bg-white transition-all"
                  containerClassName="w-full"
                  format="YYYY/MM/DD"
                />
              </div>

              <div>
                <label className="text-sm font-bold text-slate-700 block mb-1">یادآوری (چند روز قبل از سررسید؟)</label>
                <input 
                  type="number" 
                  value={checkAlertDays}
                  onChange={e => setCheckAlertDays(e.target.value)}
                  className="w-full p-3 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none bg-slate-50 focus:bg-white transition-all text-left font-mono"
                />
              </div>

              <button
                onClick={() => {
                   if (!checkAmount || !checkNumber || !checkBank || !checkDate) return;
                   
                   const newCheck = {
                     id: Math.random().toString(36).substring(2, 9),
                     type: checkType,
                     amount: Number(checkAmount),
                     date: checkDate,
                     bank: checkBank,
                     checkNumber: checkNumber,
                     status: 'in-hand',
                     alertDays: Number(checkAlertDays || 3)
                   };

                   // Create journal entry automatically
                   const journalEntry = {
                     id: Math.random().toString(36).substring(2, 9),
                     date: jalaliToday[0] + '/' + jalaliToday[1] + '/' + jalaliToday[2],
                     type: 'journal',
                     amount: Number(checkAmount),
                     debitAccountId: '', // In a real app we'd map this to appropriate accounts
                     creditAccountId: '',
                     description: `ثبت چک ${checkType === 'received' ? 'دریافتی' : 'پرداختی'} ش ${checkNumber} بانک ${checkBank} سررسید ${checkDate}`,
                     rows: []
                   };

                   const newDb = { 
                     ...db, 
                     checks: [...(db?.checks || []), newCheck],
                     transactions: [...(db?.transactions || []), journalEntry] 
                   } as any;

                   setDb(newDb);
                   localStorage.setItem('GL_Business_DB', JSON.stringify(newDb));

                   setCheckSuccessMsg('چک با موفقیت ثبت شد و سند حسابداری آن صادر گردید.');
                   setTimeout(() => {
                     setCheckSuccessMsg('');
                     setIsCheckModalOpen(false);
                     setCheckAmount('');
                     setCheckBank('');
                     setCheckNumber('');
                   }, 2000);
                }}
                className="w-full mt-4 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                💾 ذخیره چک و صدور سند
              </button>
            </div>
          </div>
        </div>
      )}

      {isJournalMinimized && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-[99999] flex items-center animate-in slide-in-from-bottom-10">
          <div 
            onClick={() => { setIsJournalMinimized(false); setIsJournalOpen(true); }}
            className="bg-indigo-800 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-4 cursor-pointer hover:bg-indigo-900 border border-indigo-500/30 transition-all"
          >
            <div className="flex flex-col pr-2 border-r border-indigo-500/50">
              <span className="text-sm font-bold whitespace-nowrap">📝 سند در حال ثبت...</span>
              <span className="text-[10px] text-indigo-300">برای ادامه کلیک کنید</span>
            </div>
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleCancelJournal();
              }}
              className="mr-2 bg-white/10 hover:bg-rose-500 w-7 h-7 rounded-full flex items-center justify-center text-xs transition-colors"
              title="حذف پیشنویس"
            >
              ✖
            </button>
          </div>
        </div>
      )}

      {/* مودال نمایش جزئیات سند */}
      {selectedJournalForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setSelectedJournalForModal(null)}
          ></div>
          <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl relative z-10 flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
                  <span className="text-xl">📄</span>
                </div>
                <div>
                  <h3 className="font-bold text-xl text-slate-800">
                    ریز ردیف‌های سند {selectedJournalForModal.id.substring(0, 6).toUpperCase()}
                  </h3>
                  <div className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                    <span>{new Date(selectedJournalForModal.date).toLocaleDateString('fa-IR')}</span>
                    <span>•</span>
                    <span>{selectedJournalForModal.type === 'journal' ? 'سند دستی' : 'سند اتوماتیک'}</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setSelectedJournalForModal(null)}
                className="w-10 h-10 bg-slate-100 text-slate-500 rounded-xl hover:bg-slate-200 hover:text-slate-700 transition-colors flex items-center justify-center"
              >
                ✖
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 mb-6">
                <div className="text-sm font-bold text-indigo-900 mb-1">شرح سند:</div>
                <div className="text-indigo-700">{selectedJournalForModal.description || 'بدون شرح'}</div>
              </div>
              
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <table className="w-full text-sm text-right">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                    <tr>
                      <th className="p-4">ردیف</th>
                      <th className="p-4">کد حساب / نام حساب</th>
                      <th className="p-4">بدهکار</th>
                      <th className="p-4">بستانکار</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(() => {
                      let entries = [];
                      if (selectedJournalForModal.rows && selectedJournalForModal.rows.length > 0) {
                        entries = selectedJournalForModal.rows;
                      } else {
                        // Generate implied rows for basic transactions
                        entries = [
                          { accountId: selectedJournalForModal.debitAccountId, debit: selectedJournalForModal.amount, credit: 0 },
                          { accountId: selectedJournalForModal.creditAccountId, debit: 0, credit: selectedJournalForModal.amount }
                        ];
                      }
                      
                      let sumDebit = 0;
                      let sumCredit = 0;
                      
                      return (
                        <>
                          {entries.map((row: any, idx: number) => {
                            sumDebit += (Number(row.debit) || 0);
                            sumCredit += (Number(row.credit) || 0);
                            return (
                              <tr key={idx} className="hover:bg-slate-50/50">
                                <td className="p-4 text-slate-500">{idx + 1}</td>
                                <td className="p-4 font-bold text-slate-700">{getSubName(row.accountId)}</td>
                                <td className="p-4 font-mono font-bold text-indigo-600">
                                  {Number(row.debit) > 0 ? Number(row.debit).toLocaleString() : '-'}
                                </td>
                                <td className="p-4 font-mono font-bold text-indigo-600">
                                  {Number(row.credit) > 0 ? Number(row.credit).toLocaleString() : '-'}
                                </td>
                              </tr>
                            );
                          })}
                          <tr className="bg-slate-50 font-bold text-slate-800 border-t-2 border-slate-200">
                            <td colSpan={2} className="p-4 text-left">جمع کل:</td>
                            <td className="p-4 font-mono text-indigo-700">{sumDebit.toLocaleString()}</td>
                            <td className="p-4 font-mono text-indigo-700">{sumCredit.toLocaleString()}</td>
                          </tr>
                        </>
                      );
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
            
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <button 
                onClick={() => setSelectedJournalForModal(null)}
                className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


