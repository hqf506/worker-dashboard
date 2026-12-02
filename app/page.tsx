'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createClient, User } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Order = {
  id: number;
  receipt_number: string;
  customer_name: string | null;
  phone: string | null;
  branch: string | null;
  status: string;
  created_at: string;
};

type Role = 'admin' | 'worker';
type Language = 'ar' | 'en';
type WorkerAction = '' | 'reset-password' | 'change-role' | 'save-settings' | 'delete-user';
type OrderTab = 'all' | 'new' | 'ready';
type PageView = 'orders' | 'workers' | 'create-worker' | 'worker-action';

type Profile = {
  id: string;
  email: string;
  username?: string | null;
  full_name: string;
  role: Role;
  language?: Language | null;
  branch?: string | null;
  created_at?: string;
};

const translations = {
  ar: {
    loading: 'جاري التحميل...',
    loadingProfile: 'جاري تجهيز الحساب...',
    login: 'تسجيل الدخول',
    panel: 'لوحة العامل والإدارة',
    username: 'اسم المستخدم',
    password: 'كلمة المرور',
    enterCredentials: 'أدخل اسم المستخدم وكلمة المرور',
    loginSuccess: 'تم تسجيل الدخول بنجاح',
    loginError: 'فشل تسجيل الدخول',
    loginButton: 'دخول',
    loggingIn: 'جاري الدخول...',
    logout: 'تسجيل خروج',
    dashboardAdmin: 'لوحة الأدمن',
    dashboardWorker: 'لوحة العامل',
    titleAdmin: 'إدارة الطلبات والعمال',
    titleWorker: 'لوحة العامل',
    openOrders: 'الطلبات المفتوحة',
    newOrders: 'طلبات جديدة',
    readyOrders: 'تم التجهيز',
    deliveredOrders: 'تم التسليم',
    showClosedOrders: 'عرض الطلبات المغلقة',
    hideClosedOrders: 'إخفاء الطلبات المغلقة',
    restoreOrder: 'إرجاع الطلب',
    restoreReady: 'إرجاع إلى جديد',
    refreshOrders: 'تحديث الطلبات',
    refreshing: 'جاري التحديث...',
    addWorker: 'إضافة عامل جديد',
    addWorkerDesc: 'من هنا تقدر تضيف يوزر جديد للعامل مع كلمة مرور.',
    workerName: 'اسم العامل',
    addWorkerBtn: 'إضافة العامل',
    addingWorker: 'جاري الإضافة...',
    currentWorkers: 'العمال الحاليون',
    name: 'الاسم',
    userName: 'اسم المستخدم',
    role: 'الصلاحية',
    language: 'اللغة',
    branch: 'الفرع',
    newPassword: 'كلمة مرور جديدة',
    actions: 'الإجراء',
    worker: 'عامل',
    admin: 'أدمن',
    resetPassword: 'إعادة تعيين كلمة المرور',
    changingPassword: 'جاري التغيير...',
    changeRole: 'تغيير الصلاحية',
    changingRole: 'جاري التغيير...',
    saveBranchLang: 'حفظ اللغة والفرع',
    saving: 'جاري الحفظ...',
    deleteUser: 'حذف اليوزر',
    deleting: 'جاري الحذف...',
    noWorkers: 'لا يوجد عمال حالياً',
    currentOrders: 'الطلبات الحالية',
    currentOrdersDesc: 'الطلبات المسلمة تختفي من صفحة العامل تلقائيًا.',
    searchPlaceholder: 'ابحث برقم الفاتورة أو اسم العميل أو الجوال أو الفرع',
    invoice: 'رقم الفاتورة',
    customer: 'العميل',
    phone: 'الجوال',
    status: 'الحالة',
    ready: 'تم التجهيز',
    delivered: 'تم التسليم',
    updating: 'جاري التحديث...',
    noOrders: 'لا توجد طلبات حالياً',
    noMatchingOrders: 'لا توجد نتائج مطابقة أو لا توجد طلبات مفتوحة',
    noProfile: 'لم يتم العثور على بيانات المستخدم في profiles',
    fillAllWorkerFields: 'عبّ جميع حقول العامل',
    minPassword: 'كلمة المرور لازم تكون 6 أحرف أو أكثر',
    updateStatusSuccess: 'تم تحديث حالة الطلب',
    updateStatusError: 'تعذر تحديث حالة الطلب',
    workerCreated: 'تم إنشاء العامل بنجاح',
    workerCreateError: 'فشل إنشاء العامل',
    resetPasswordEmpty: 'أدخل كلمة مرور جديدة للعامل',
    resetPasswordSuccess: 'تم تغيير كلمة مرور العامل بنجاح',
    resetPasswordError: 'فشل إعادة تعيين كلمة المرور',
    roleSaved: 'تم تحديث الصلاحية بنجاح',
    roleSaveError: 'تعذر تحديث الصلاحية',
    branchLangSaved: 'تم حفظ اللغة والفرع بنجاح',
    branchLangError: 'تعذر حفظ اللغة والفرع',
    chooseBranchForWorker: 'اختر فرعًا للعامل قبل الحفظ',
    userDeleted: 'تم حذف المستخدم بنجاح',
    userDeleteError: 'تعذر حذف المستخدم',
    confirmDelete: 'هل أنت متأكد من حذف هذا المستخدم؟',
    confirmRoleChange: 'هل أنت متأكد من تغيير الصلاحية؟',
    safaBranch: 'فرع الصحافة',
    rawdaBranch: 'فرع الروضة',
    allBranches: 'كل الفروع',
    arabic: 'العربية',
    english: 'English',
    newStatus: 'جديد',
    readyStatus: 'تم التجهيز',
    closedStatus: 'تم التسليم',
    cancelledStatus: 'ملغي',
    cancelOrder: 'إلغاء الطلب',
    cancelOrderConfirm: 'هل أنت متأكد من إلغاء هذا الطلب؟',
    selectAction: 'اختر الإجراء',
    execute: 'تنفيذ',
    executing: 'جاري التنفيذ...',
    resetPasswordAction: 'إعادة تعيين كلمة المرور',
    changeRoleAction: 'تغيير الصلاحية',
    saveSettingsAction: 'حفظ اللغة والفرع',
    deleteUserAction: 'حذف اليوزر',
    selectActionFirst: 'اختر الإجراء أولاً',
    email: 'الإيميل',
    languageOutside: 'اللغة',
    actionExecuted: 'تم تنفيذ الإجراء بنجاح',
    continueAction: 'متابعة',
    backToWorkers: 'الرجوع لقائمة العمال',
    workerActionTitle: 'تنفيذ إجراء العامل',
    workerActionDesc: 'اختر الإجراء من القائمة ثم أكمل البيانات هنا بشكل مرتب.',
    workerInfo: 'بيانات العامل',
    currentRole: 'الصلاحية الحالية',
    currentLanguage: 'اللغة الحالية',
    currentBranch: 'الفرع الحالي',
    confirmPassword: 'تأكيد كلمة المرور',
    confirmPasswordEmpty: 'أدخل تأكيد كلمة المرور',
    confirmPasswordMismatch: 'كلمتا المرور غير متطابقتين',
    openActionPage: 'فتح الإجراء',
    noWorkerSelected: 'لم يتم تحديد عامل',
    deleteWarning: 'سيتم حذف المستخدم نهائيًا بعد التنفيذ.',
    actionSelectionHint: 'اختر الإجراء من القائمة ثم اضغط متابعة.',
  },
  en: {
    loading: 'Loading...',
    loadingProfile: 'Preparing account...',
    login: 'Login',
    panel: 'Worker & Admin Panel',
    username: 'Username',
    password: 'Password',
    enterCredentials: 'Enter username and password',
    loginSuccess: 'Logged in successfully',
    loginError: 'Login failed',
    loginButton: 'Login',
    loggingIn: 'Signing in...',
    logout: 'Logout',
    dashboardAdmin: 'Admin Panel',
    dashboardWorker: 'Worker Panel',
    titleAdmin: 'Orders & Workers Management',
    titleWorker: 'Worker Dashboard',
    openOrders: 'Open Orders',
    newOrders: 'New Orders',
    readyOrders: 'Ready',
    deliveredOrders: 'Delivered',
    showClosedOrders: 'Show Closed Orders',
    hideClosedOrders: 'Hide Closed Orders',
    restoreOrder: 'Restore Order',
    restoreReady: 'Restore to New',
    refreshOrders: 'Refresh Orders',
    refreshing: 'Refreshing...',
    addWorker: 'Add New User',
    addWorkerDesc: 'Create a new worker user with password.',
    workerName: 'Full Name',
    addWorkerBtn: 'Add User',
    addingWorker: 'Adding...',
    currentWorkers: 'Current Users',
    name: 'Name',
    userName: 'Username',
    role: 'Role',
    language: 'Language',
    branch: 'Branch',
    newPassword: 'New Password',
    actions: 'Actions',
    worker: 'Worker',
    admin: 'Admin',
    resetPassword: 'Reset Password',
    changingPassword: 'Changing...',
    changeRole: 'Change Role',
    changingRole: 'Changing...',
    saveBranchLang: 'Save Branch & Language',
    saving: 'Saving...',
    deleteUser: 'Delete User',
    deleting: 'Deleting...',
    noWorkers: 'No workers found',
    currentOrders: 'Current Orders',
    currentOrdersDesc: 'Delivered orders are hidden automatically.',
    searchPlaceholder: 'Search by invoice, customer, phone, or branch',
    invoice: 'Invoice',
    customer: 'Customer',
    phone: 'Phone',
    status: 'Status',
    ready: 'Ready',
    delivered: 'Delivered',
    updating: 'Updating...',
    noOrders: 'No orders available',
    noMatchingOrders: 'No matching or open orders found',
    noProfile: 'User profile was not found in profiles',
    fillAllWorkerFields: 'Fill in all worker fields',
    minPassword: 'Password must be at least 6 characters',
    updateStatusSuccess: 'Order status updated successfully',
    updateStatusError: 'Unable to update order status',
    workerCreated: 'Worker created successfully',
    workerCreateError: 'Failed to create worker',
    resetPasswordEmpty: 'Enter a new password for the worker',
    resetPasswordSuccess: 'Worker password updated successfully',
    resetPasswordError: 'Failed to reset password',
    roleSaved: 'Role updated successfully',
    roleSaveError: 'Unable to update role',
    branchLangSaved: 'Branch and language saved successfully',
    branchLangError: 'Unable to save branch and language',
    chooseBranchForWorker: 'Select a branch for the worker before saving',
    userDeleted: 'User deleted successfully',
    userDeleteError: 'Unable to delete user',
    confirmDelete: 'Are you sure you want to delete this user?',
    confirmRoleChange: 'Are you sure you want to change the role?',
    safaBranch: 'Sahafa Branch',
    rawdaBranch: 'Rawda Branch',
    allBranches: 'All Branches',
    arabic: 'العربية',
    english: 'English',
    newStatus: 'New',
    readyStatus: 'Ready',
    closedStatus: 'Delivered',
    cancelledStatus: 'Cancelled',
    cancelOrder: 'Cancel Order',
    cancelOrderConfirm: 'Are you sure you want to cancel this order?',
    selectAction: 'Select Action',
    execute: 'Execute',
    executing: 'Executing...',
    resetPasswordAction: 'Reset Password',
    changeRoleAction: 'Change Role',
    saveSettingsAction: 'Save Language & Branch',
    deleteUserAction: 'Delete User',
    selectActionFirst: 'Select an action first',
    email: 'Email',
    languageOutside: 'Language',
    actionExecuted: 'Action completed successfully',
    continueAction: 'Continue',
    backToWorkers: 'Back to workers',
    workerActionTitle: 'Worker action',
    workerActionDesc: 'Choose the action from the list, then complete its fields here in a clean layout.',
    workerInfo: 'Worker info',
    currentRole: 'Current role',
    currentLanguage: 'Current language',
    currentBranch: 'Current branch',
    confirmPassword: 'Confirm password',
    confirmPasswordEmpty: 'Enter password confirmation',
    confirmPasswordMismatch: 'Passwords do not match',
    openActionPage: 'Open action',
    noWorkerSelected: 'No worker selected',
    deleteWarning: 'This will permanently delete the user after execution.',
    actionSelectionHint: 'Choose an action from the list, then press continue.',
  },
} as const;

const normalizeUsername = (value: string) => value.trim().toLowerCase();

const usernameToEmail = (username: string) => {
  const clean = normalizeUsername(username);
  return clean.includes('@') ? clean : `${clean}@worker.local`;
};

const safeText = (value: string | null | undefined) => (value ?? '').toString();
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const withTimeout = async <T,>(run: () => Promise<T>, ms = 15000): Promise<T> => {
  return await Promise.race([
    run(),
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('Request timeout')), ms)
    ),
  ]);
};

const UI_LANGUAGE_STORAGE_KEY = 'worker-dashboard-ui-language';

const getStoredLanguage = (): Language => {
  if (typeof window === 'undefined') return 'ar';
  const savedLang = window.localStorage.getItem(UI_LANGUAGE_STORAGE_KEY);
  return savedLang === 'en' || savedLang === 'ar' ? savedLang : 'ar';
};

const applyDocumentLanguage = (lang: Language) => {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
};

const BRANCH_OPTIONS = [
  { value: 'فرع الصحافة', labelAr: 'فرع الصحافة', labelEn: 'Sahafa Branch' },
  { value: 'فرع الروضة', labelAr: 'فرع الروضة', labelEn: 'Rawda Branch' },
] as const;

const WHATSAPP_WEBHOOK_URL = '/api/send-whatsapp-status';

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(' ');
}

function formatOrderAge(dateString: string, lang: Language) {
  const createdAt = new Date(dateString).getTime();
  if (Number.isNaN(createdAt)) return '-';

  const diffMs = Math.max(Date.now() - createdAt, 0);
  const totalMinutes = Math.floor(diffMs / 60000);

  if (totalMinutes < 1) {
    return lang === 'ar' ? 'الآن' : 'Just now';
  }

  if (totalMinutes < 60) {
    return lang === 'ar' ? `قبل ${totalMinutes} دقيقة` : `${totalMinutes} min ago`;
  }

  const hours = Math.floor(totalMinutes / 60);
  if (hours < 24) {
    return lang === 'ar' ? `قبل ${hours} ساعة` : `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);
  return lang === 'ar' ? `قبل ${days} يوم` : `${days}d ago`;
}

function formatOrderTime(dateString: string, lang: Language) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '-';

  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA' : 'en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export default function Home() {
  const [uiLanguage, setUiLanguage] = useState<Language>(() => getStoredLanguage());

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [workers, setWorkers] = useState<Profile[]>([]);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [resendOpen, setResendOpen] = useState(false);
  const [resendReceipt, setResendReceipt] = useState('');
  const [resendPreview, setResendPreview] = useState<{ receipt_number: string; customer_name: string; phone_number: string; total_money: number; branch: string } | null>(null);
  const [resendTicket, setResendTicket] = useState('');
  const [resendBusy, setResendBusy] = useState(false);
  const [resendError, setResendError] = useState('');
  const [resendSuccess, setResendSuccess] = useState('');

  const [pageView, setPageView] = useState<PageView>('orders');

  useEffect(() => {
    if (profile?.role === 'worker' && pageView !== 'orders') {
      setPageView('orders');
    }
  }, [profile?.role, pageView]);

  const [orderTab, setOrderTab] = useState<OrderTab>('all');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [showClosedOrders, setShowClosedOrders] = useState(false);
  const [clockTick, setClockTick] = useState(Date.now());

  const [authLoading, setAuthLoading] = useState(true);
  const [bootLoading, setBootLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileChecked, setProfileChecked] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [workerLoading, setWorkerLoading] = useState(false);
  const [refreshingOrders, setRefreshingOrders] = useState(false);
  const [resettingWorkerId, setResettingWorkerId] = useState<string | null>(null);
  const [savingWorkerId, setSavingWorkerId] = useState<string | null>(null);
  const [changingRoleId, setChangingRoleId] = useState<string | null>(null);
  const [deletingWorkerId, setDeletingWorkerId] = useState<string | null>(null);

  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [workerName, setWorkerName] = useState('');
  const [workerUsername, setWorkerUsername] = useState('');
  const [workerPassword, setWorkerPassword] = useState('');

  const [resetPasswordMap, setResetPasswordMap] = useState<Record<string, string>>({});
  const [confirmPasswordMap, setConfirmPasswordMap] = useState<Record<string, string>>({});
  const [workerRoleMap, setWorkerRoleMap] = useState<Record<string, Role>>({});
  const [workerLanguageMap, setWorkerLanguageMap] = useState<Record<string, Language>>({});
  const [workerBranchMap, setWorkerBranchMap] = useState<Record<string, string>>({});
  const [workerActionMap, setWorkerActionMap] = useState<Record<string, WorkerAction>>({});
  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);

  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const messageTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);
  const fetchingOrdersRef = useRef(false);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setBootLoading(false);
      setAuthLoading(false);
      setProfileLoading(false);
    }, 9000);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const savedLang = getStoredLanguage();
    setUiLanguage(savedLang);
    applyDocumentLanguage(savedLang);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(UI_LANGUAGE_STORAGE_KEY, uiLanguage);
    }
    applyDocumentLanguage(uiLanguage);
  }, [uiLanguage]);

  useEffect(() => {
    if (!profile?.id) return;

    const storedLang = getStoredLanguage();

    if (profile.language !== 'ar' && profile.language !== 'en') {
      return;
    }

    if (storedLang !== profile.language) {
      setUiLanguage(storedLang);
    }
  }, [profile?.id, profile?.language]);

  useEffect(() => {
    if (profile?.role !== 'worker') return;

    const interval = window.setInterval(() => {
      setClockTick(Date.now());
    }, 60000);

    return () => window.clearInterval(interval);
  }, [profile?.role]);

  const currentLang: Language = uiLanguage;
  const t = translations[currentLang];
  const isArabic = currentLang === 'ar';

  const statusLabels = useMemo<Record<string, string>>(
    () => ({
      new: t.newStatus,
      ready: t.readyStatus,
      closed: t.closedStatus,
      cancelled: t.cancelledStatus,
    }),
    [t.newStatus, t.readyStatus, t.closedStatus, t.cancelledStatus]
  );

  const statusStyles: Record<string, string> = {
    new: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    ready: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
    closed: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    cancelled: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });

    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current);
    }

    messageTimeoutRef.current = setTimeout(() => {
      setMessage(null);
    }, 3500);
  };

  const showActionSuccess = (text?: string) => {
    showMessage('success', text || t.actionExecuted);
  };

  const setAppLanguage = (lang: Language) => {
    setUiLanguage(lang);
  };

  const getEffectiveWorkerRole = (worker: Profile) => workerRoleMap[worker.id] || worker.role;
  const canUseAllBranches = (worker: Profile) => getEffectiveWorkerRole(worker) === 'admin';

  const selectedWorker = useMemo(
    () => workers.find((worker) => worker.id === selectedWorkerId) || null,
    [workers, selectedWorkerId]
  );

  const openWorkerActionPage = (worker: Profile) => {
    const action = workerActionMap[worker.id] || '';

    if (!action) {
      showMessage('error', t.selectActionFirst);
      return;
    }

    setSelectedWorkerId(worker.id);
    setPageView('worker-action');
  };

  const hydrateWorkerMaps = (list: Profile[]) => {
    const nextRoleMap: Record<string, Role> = {};
    const nextLanguageMap: Record<string, Language> = {};
    const nextBranchMap: Record<string, string> = {};
    const nextActionMap: Record<string, WorkerAction> = {};

    list.forEach((w) => {
      nextRoleMap[w.id] = w.role;
      nextLanguageMap[w.id] = w.language === 'en' ? 'en' : 'ar';
      nextBranchMap[w.id] = w.branch || '';
      nextActionMap[w.id] = '';
    });

    setWorkerRoleMap(nextRoleMap);
    setWorkerLanguageMap(nextLanguageMap);
    setWorkerBranchMap(nextBranchMap);
    setWorkerActionMap(nextActionMap);
  };

  const fetchProfileOnce = async (userId: string) => {
    try {
      const result = await withTimeout(
        async () =>
          await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .maybeSingle(),
        15000
      );

      const { data, error } = result as any;

      if (error) {
        return { data: null, error };
      }

      return { data: (data as Profile | null) ?? null, error: null };
    } catch (error) {
      console.error('PROFILE FETCH TIMEOUT/ERROR:', error);
      return { data: null, error };
    }
  };

  const fetchProfileWithRetry = async (
    userId: string,
    useRetry = true,
    showLoader = false
  ) => {
    if (showLoader && !profile) setProfileLoading(true);
    setProfileChecked(false);

    try {
      const delays = useRetry ? [0, 400, 900] : [0];

      for (let i = 0; i < delays.length; i++) {
        if (delays[i] > 0) await sleep(delays[i]);

        const { data, error } = await fetchProfileOnce(userId);

        if (data) {
          setProfile(data);
          setProfileChecked(true);
          return data;
        }

        if (error) {
          console.error('PROFILE FETCH ERROR:', error);
        }
      }

      setProfile(null);
      setProfileChecked(true);
      return null;
    } finally {
      if (showLoader) setProfileLoading(false);
    }
  };

  const fetchOrders = async (silent = false, profileOverride?: Profile | null) => {
    if (fetchingOrdersRef.current) return;

    fetchingOrdersRef.current = true;
    if (!silent) setRefreshingOrders(true);

    try {
      const activeProfile = profileOverride ?? profile;
      let query = supabase.from('orders').select('*').order('id', { ascending: false });

      if (activeProfile?.role === 'worker' && activeProfile?.branch) {
        query = query.eq('branch', activeProfile.branch);
      }

      const result = await withTimeout(async () => await query, 8000);
      const { data, error } = result as any;

      if (error) {
        showMessage('error', t.updateStatusError);
        return;
      }

      if (mountedRef.current) {
        setOrders((data as Order[]) || []);
      }
    } catch (error) {
      console.error('ORDERS FETCH TIMEOUT/ERROR:', error);
      showMessage('error', isArabic ? 'انتهت مهلة تحميل الطلبات' : 'Orders request timed out');
    } finally {
      fetchingOrdersRef.current = false;
      if (!silent && mountedRef.current) setRefreshingOrders(false);
    }
  };

  const fetchWorkers = async (currentProfile?: Profile | null) => {
    const activeProfile = currentProfile ?? profile;
    if (activeProfile?.role !== 'admin') return;

    try {
      const result = await withTimeout(
        async () =>
          await supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false }),
        15000
      );

      const { data, error } = result as any;

      if (error) {
        showMessage('error', isArabic ? 'تعذر تحميل قائمة المستخدمين' : 'Unable to load users list');
        return;
      }

      const list = ((data as Profile[]) || []).filter((x) => x.id !== activeProfile.id);
      if (mountedRef.current) {
        setWorkers(list);
        hydrateWorkerMaps(list);
      }
    } catch (error) {
      console.error('WORKERS FETCH TIMEOUT/ERROR:', error);
      showMessage('error', isArabic ? 'انتهت مهلة تحميل المستخدمين' : 'Users request timed out');
    }
  };

  const login = async () => {
    if (!loginUsername.trim() || !loginPassword.trim()) {
      showMessage('error', t.enterCredentials);
      return;
    }

    setLoginLoading(true);
    setProfile(null);

    try {
      const fakeEmail = usernameToEmail(loginUsername);
      const { error } = await supabase.auth.signInWithPassword({
        email: fakeEmail,
        password: loginPassword,
      });

      if (error) {
        showMessage('error', error.message || t.loginError);
        return;
      }

      showMessage('success', t.loginSuccess);
    } catch {
      showMessage('error', t.loginError);
    } finally {
      setLoginLoading(false);
    }
  };

  const resendRequest = async (action: 'preview' | 'send') => {
    if (resendBusy) return;
    setResendBusy(true);
    setResendError('');
    setResendSuccess('');
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) throw new Error(isArabic ? 'انتهت الجلسة، سجّل الدخول مرة أخرى' : 'Session expired. Please sign in again');
      const response = await fetch('/api/invoices/resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action, receipt_number: resendReceipt.trim(), ...(action === 'send' ? { ticket: resendTicket } : {}) }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Request failed');
      if (action === 'preview') { setResendPreview(payload.invoice); setResendTicket(payload.ticket); }
      else {
        setResendSuccess(isArabic ? 'تم قبول طلب الإرسال من خدمة الواتساب' : 'WhatsApp service accepted the send request');
        setResendPreview(null);
        setResendTicket('');
      }
    } catch (error) {
      setResendError(error instanceof Error ? error.message : 'Request failed');
    } finally {
      setResendBusy(false);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setOrders([]);
    setWorkers([]);
    showMessage('success', isArabic ? 'تم تسجيل الخروج' : 'Logged out successfully');
  };

  const updateStatus = async (id: number, status: string) => {
    if (status === 'cancelled' && !confirm(t.cancelOrderConfirm)) return;

    setBusyId(id);

    try {
      const order = orders.find((o) => o.id === id) || null;

      const { error } = await supabase.from('orders').update({ status }).eq('id', id);

      if (error) {
        showMessage('error', t.updateStatusError);
        return;
      }

      if (status === 'ready' || status === 'closed') {
        try {
          const messageText =
            status === 'ready'
              ? isArabic
                ? `طلبك رقم ${order?.receipt_number || '-'} جاهز للاستلام ✅`
                : `Your order #${order?.receipt_number || '-'} is ready for pickup ✅`
              : isArabic
              ? `تم تسليم طلبك رقم ${order?.receipt_number || '-'} بنجاح 🙏`
              : `Your order #${order?.receipt_number || '-'} has been delivered successfully 🙏`;

          console.log('Calling WhatsApp route:', WHATSAPP_WEBHOOK_URL);
          console.log('Order status payload:', {
            phone: order?.phone || '',
            receipt_number: order?.receipt_number || '',
            customer_name: order?.customer_name || '',
            branch: order?.branch || '',
            status,
            message: messageText,
          });

          const response = await fetch(WHATSAPP_WEBHOOK_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              phone: order?.phone || '',
              receipt_number: order?.receipt_number || '',
              customer_name: order?.customer_name || '',
              branch: order?.branch || '',
              status,
              message: messageText,
            }),
          });

          const resultText = await response.text();

          console.log('WhatsApp route status:', response.status);
          console.log('WhatsApp route response:', resultText);

          if (!response.ok) {
            showMessage(
              'error',
              isArabic
                ? 'تم تحديث الحالة لكن تعذر إرسال رسالة الواتساب'
                : 'Status updated, but WhatsApp message could not be sent'
            );
            await fetchOrders(true);
            return;
          }
        } catch (error) {
          console.error('WHATSAPP SEND ERROR:', error);
          showMessage(
            'error',
            isArabic
              ? 'تم تحديث الحالة لكن حدث خطأ في إرسال رسالة الواتساب'
              : 'Status updated, but an error occurred while sending WhatsApp'
          );
          await fetchOrders(true);
          return;
        }
      }

      showActionSuccess(t.updateStatusSuccess);
      await fetchOrders(true);
    } finally {
      setBusyId(null);
    }
  };

  const createWorker = async () => {
    if (profile?.role !== 'admin' || !user) return;

    const cleanName = workerName.trim();
    const cleanUsername = normalizeUsername(workerUsername);
    const cleanPassword = workerPassword.trim();

    if (!cleanName || !cleanUsername || !cleanPassword) {
      showMessage('error', t.fillAllWorkerFields);
      return;
    }

    if (cleanPassword.length < 6) {
      showMessage('error', t.minPassword);
      return;
    }

    setWorkerLoading(true);

    try {
      const res = await fetch('/api/create-worker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: cleanName,
          username: cleanUsername,
          email: usernameToEmail(cleanUsername),
          password: cleanPassword,
          adminUserId: user.id,
          role: 'worker',
          language: 'ar',
          branch: '',
        }),
      });

      let result: any = null;
      try {
        result = await res.json();
      } catch {}

      if (!res.ok) {
        showMessage('error', result?.error || t.workerCreateError);
        return;
      }

      setWorkerName('');
      setWorkerUsername('');
      setWorkerPassword('');
      showActionSuccess(t.workerCreated);
      await fetchWorkers(profile);
    } catch {
      showMessage('error', t.workerCreateError);
    } finally {
      setWorkerLoading(false);
    }
  };

  const resetWorkerPassword = async (worker: Profile) => {
    if (profile?.role !== 'admin' || !user) return;

    const newPassword = (resetPasswordMap[worker.id] || '').trim();
    const confirmPassword = (confirmPasswordMap[worker.id] || '').trim();

    if (!newPassword) {
      showMessage('error', `${t.resetPasswordEmpty} ${worker.full_name}`);
      return;
    }

    if (!confirmPassword) {
      showMessage('error', t.confirmPasswordEmpty);
      return;
    }

    if (newPassword !== confirmPassword) {
      showMessage('error', t.confirmPasswordMismatch);
      return;
    }

    if (newPassword.length < 6) {
      showMessage('error', t.minPassword);
      return;
    }

    setResettingWorkerId(worker.id);

    try {
      const res = await fetch('/api/reset-worker-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workerId: worker.id,
          newPassword,
          adminUserId: user.id,
        }),
      });

      let result: any = null;
      try {
        result = await res.json();
      } catch {}

      if (!res.ok) {
        showMessage('error', result?.error || t.resetPasswordError);
        return;
      }

      setResetPasswordMap((prev) => ({ ...prev, [worker.id]: '' }));
      setConfirmPasswordMap((prev) => ({ ...prev, [worker.id]: '' }));
      showActionSuccess(t.resetPasswordSuccess);
    } catch {
      showMessage('error', t.resetPasswordError);
    } finally {
      setResettingWorkerId(null);
    }
  };

  const saveWorkerSettings = async (worker: Profile) => {
    if (profile?.role !== 'admin' || !user) return;

    const nextRole = getEffectiveWorkerRole(worker);
    const nextLanguage = workerLanguageMap[worker.id] || (worker.language === 'en' ? 'en' : 'ar');
    const nextBranch = (workerBranchMap[worker.id] ?? worker.branch ?? '').trim();

    if (nextRole === 'worker' && !nextBranch) {
      showMessage('error', t.chooseBranchForWorker);
      return;
    }

    setSavingWorkerId(worker.id);

    try {
      const { error } = await withTimeout(
        async () =>
          await supabase
            .from('profiles')
            .update({
              language: nextLanguage,
              branch: nextBranch,
            })
            .eq('id', worker.id),
        8000
      );

      if (error) {
        showMessage('error', error.message || t.branchLangError);
        return;
      }

      showActionSuccess(t.branchLangSaved);
      await fetchWorkers(profile);
    } catch (error) {
      console.error('SAVE WORKER SETTINGS ERROR:', error);
      showMessage('error', t.branchLangError);
    } finally {
      setSavingWorkerId(null);
    }
  };

  const changeWorkerRole = async (worker: Profile) => {
    if (profile?.role !== 'admin' || !user) return;
    if (!confirm(t.confirmRoleChange)) return;

    setChangingRoleId(worker.id);

    try {
      const res = await fetch('/api/update-worker-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workerId: worker.id,
          adminUserId: user.id,
          role: workerRoleMap[worker.id] || 'worker',
        }),
      });

      let result: any = null;
      try {
        result = await res.json();
      } catch {}

      if (!res.ok) {
        showMessage('error', result?.error || t.roleSaveError);
        return;
      }

      showActionSuccess(t.roleSaved);
      await fetchWorkers(profile);
    } catch {
      showMessage('error', t.roleSaveError);
    } finally {
      setChangingRoleId(null);
    }
  };

  const deleteWorker = async (worker: Profile) => {
    if (profile?.role !== 'admin' || !user) return;
    if (!confirm(t.confirmDelete)) return;

    setDeletingWorkerId(worker.id);

    try {
      const res = await fetch('/api/delete-worker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workerId: worker.id,
          adminUserId: user.id,
        }),
      });

      let result: any = null;
      try {
        result = await res.json();
      } catch {}

      if (!res.ok) {
        showMessage('error', result?.error || t.userDeleteError);
        return;
      }

      showActionSuccess(t.userDeleted);
      await fetchWorkers(profile);
    } catch {
      showMessage('error', t.userDeleteError);
    } finally {
      setDeletingWorkerId(null);
    }
  };

  const runWorkerAction = async (worker: Profile) => {
    const action = workerActionMap[worker.id] || '';

    if (!action) {
      showMessage('error', t.selectActionFirst);
      return;
    }

    if (action === 'reset-password') return await resetWorkerPassword(worker);
    if (action === 'change-role') return await changeWorkerRole(worker);
    if (action === 'save-settings') return await saveWorkerSettings(worker);
    if (action === 'delete-user') return await deleteWorker(worker);
  };

  const executeSelectedWorkerAction = async () => {
    if (!selectedWorker) {
      showMessage('error', t.noWorkerSelected);
      return;
    }

    await runWorkerAction(selectedWorker);
  };

  useEffect(() => {
    const init = async () => {
      try {
        const { data } = await withTimeout(() => supabase.auth.getSession(), 15000);
        const currentUser = data.session?.user ?? null;

        if (!mountedRef.current) return;
        setUser(currentUser);

        if (!currentUser) {
          setProfile(null);
          setProfileChecked(true);
          setWorkers([]);
          setOrders([]);
        }
      } catch (error) {
        console.error('INIT AUTH ERROR:', error);
      } finally {
        if (mountedRef.current) {
          setAuthLoading(false);
          setBootLoading(false);
        }
      }
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED' || event === 'PASSWORD_RECOVERY') {
        return;
      }

      if (!mountedRef.current) return;

      const currentUser = session?.user ?? null;
      setUser(currentUser);

      if (event === 'SIGNED_OUT' || !currentUser) {
        setProfile(null);
        setProfileChecked(true);
        setProfileLoading(false);
        setWorkers([]);
        setOrders([]);
        setAuthLoading(false);
        setBootLoading(false);
      }
    });

    return () => {
      if (messageTimeoutRef.current) clearTimeout(messageTimeoutRef.current);
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user?.id) return;

    let cancelled = false;

    const loadProfileData = async () => {
      const currentProfile = await fetchProfileWithRetry(user.id, true, true);
      if (cancelled || !mountedRef.current) return;

      if (currentProfile?.role === 'admin') {
        await fetchWorkers(currentProfile);
      } else {
        setWorkers([]);
      }

      if (currentProfile) {
        await fetchOrders(true, currentProfile);
      }
    };

    loadProfileData();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id || !profile?.id) return;

    fetchOrders(true, profile);

    if (!autoRefresh) return;

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchOrders(true, profile);
      }
    }, 30000);

    return () => {
      window.clearInterval(interval);
    };
  }, [user?.id, profile?.id, profile?.branch, profile?.role, autoRefresh]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && user && profile) {
        fetchOrders(true, profile);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [user?.id, profile?.id, profile?.branch, profile?.role]);

  const sortedOrders = useMemo(() => {
    return [...orders].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }, [orders]);

  const visibleOrders = useMemo(() => {
    if (profile?.role === 'admin' && showClosedOrders) {
      return sortedOrders;
    }

    return sortedOrders.filter((o) => o.status !== 'closed' && o.status !== 'cancelled');
  }, [sortedOrders, profile?.role, showClosedOrders]);

  const counts = useMemo(() => {
    const openOrders = sortedOrders.filter((o) => o.status !== 'closed');
    return {
      total: openOrders.length,
      new: openOrders.filter((o) => o.status === 'new').length,
      ready: openOrders.filter((o) => o.status === 'ready').length,
      closed: sortedOrders.filter((o) => o.status === 'closed').length,
      cancelled: sortedOrders.filter((o) => o.status === 'cancelled').length,
    };
  }, [sortedOrders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return visibleOrders;

    return visibleOrders.filter((o) =>
      safeText(o.receipt_number).toLowerCase().includes(q) ||
      safeText(o.customer_name).toLowerCase().includes(q) ||
      safeText(o.phone).toLowerCase().includes(q) ||
      safeText(o.branch).toLowerCase().includes(q) ||
      safeText(statusLabels[o.status] || o.status).toLowerCase().includes(q)
    );
  }, [visibleOrders, search, statusLabels]);

  const workerTabOrders = useMemo(() => {
    if (orderTab === 'new') return filteredOrders.filter((o) => o.status === 'new');
    if (orderTab === 'ready') return filteredOrders.filter((o) => o.status === 'ready');
    return filteredOrders;
  }, [filteredOrders, orderTab]);

  const ordersToRender = profile?.role === 'worker' ? workerTabOrders : filteredOrders;
  void clockTick;

  const workerTabs = [
    { key: 'all' as const, label: t.openOrders, count: counts.total },
    { key: 'new' as const, label: t.newOrders, count: counts.new },
    { key: 'ready' as const, label: t.readyOrders, count: counts.ready },
  ];

  if ((bootLoading || authLoading) && !user && !profile) {
    return (
      <main
        dir={isArabic ? 'rtl' : 'ltr'}
        className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_right,_#f6f1e7,_#f8f7f3_35%,_#efede7_100%)] px-4"
      >
        <div className="rounded-[28px] border border-white/60 bg-white/85 px-8 py-10 text-center shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
          {profileLoading ? t.loadingProfile : t.loading}
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main
        dir={isArabic ? 'rtl' : 'ltr'}
        className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_right,_#f6f1e7,_#f8f7f3_35%,_#efede7_100%)] px-4 py-8 text-stone-800"
      >
        <div className="w-full max-w-md rounded-[32px] border border-white/60 bg-white/90 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.08)] backdrop-blur sm:p-6 md:p-8">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-sm font-bold text-stone-500">{t.languageOutside}</div>
            <select
              value={uiLanguage}
              onChange={(e) => setAppLanguage(e.target.value as Language)}
              className="rounded-2xl border border-stone-200 bg-white px-4 py-2 text-sm text-stone-800 shadow-sm outline-none transition focus:border-stone-400 focus:ring-2 focus:ring-stone-200"
            >
              <option value="ar">العربية</option>
              <option value="en">English</option>
            </select>
          </div>

          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-[24px] border border-stone-200 bg-white shadow-sm">
              <img src="/logo-sahafa.png" alt="logo" className="h-14 w-14 object-contain" />
            </div>
            <h1 className="text-3xl font-extrabold text-stone-900">{t.login}</h1>
            <p className="mt-2 text-sm text-stone-500">{t.panel}</p>
          </div>


      {message && (
            <div
              className={cx(
                'mb-4 rounded-2xl px-4 py-3 text-sm font-bold',
                message.type === 'success'
                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                  : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
              )}
            >
              {message.text}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              login();
            }}
            className="space-y-4"
          >
            <div>
              <label className="mb-2 block text-sm font-bold text-stone-700">{t.username}</label>
              <input
                type="text"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder={t.username}
                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-stone-400 focus:ring-2 focus:ring-stone-200"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-stone-700">{t.password}</label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="******"
                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-stone-400 focus:ring-2 focus:ring-stone-200"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full rounded-2xl bg-stone-900 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loginLoading ? t.loggingIn : t.loginButton}
            </button>
          </form>
        </div>
      </main>
    );
  }

  if (!profile && profileChecked && !profileLoading) {
    return (
      <main
        dir={isArabic ? 'rtl' : 'ltr'}
        className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_right,_#f6f1e7,_#f8f7f3_35%,_#efede7_100%)] px-4"
      >
        <div className="w-full max-w-lg rounded-[28px] border border-rose-200 bg-white/90 px-6 py-8 text-center shadow-[0_20px_60px_rgba(0,0,0,0.08)] sm:px-8 sm:py-10">
          <div className="text-lg font-extrabold text-rose-700">{t.noProfile}</div>
          <p className="mt-2 break-all text-sm text-stone-500">{user.email}</p>
          <button
            onClick={logout}
            className="mt-5 rounded-2xl bg-stone-900 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-stone-800"
          >
            {t.logout}
          </button>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main
        dir={isArabic ? 'rtl' : 'ltr'}
        className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_right,_#f6f1e7,_#f8f7f3_35%,_#efede7_100%)] px-4"
      >
        <div className="rounded-[28px] border border-white/60 bg-white/85 px-8 py-10 text-center shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
          {t.loadingProfile}
        </div>
      </main>
    );
  }

  const activeProfile = profile;

  return (
    <main
      dir={isArabic ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[radial-gradient(circle_at_top_right,_#f6f1e7,_#f8f7f3_35%,_#efede7_100%)] px-3 py-4 text-stone-800 sm:px-4 sm:py-6 md:px-6 lg:px-8"
    >
      {message && (
        <div className="fixed left-1/2 top-4 z-[100] w-[calc(100%-24px)] max-w-xl -translate-x-1/2">
          <div
            className={cx(
              'rounded-2xl px-4 py-3 text-sm font-extrabold shadow-[0_12px_35px_rgba(0,0,0,0.16)] backdrop-blur sm:px-5',
              message.type === 'success'
                ? 'bg-emerald-500 text-white ring-1 ring-emerald-400'
                : 'bg-rose-500 text-white ring-1 ring-rose-400'
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-base">{message.type === 'success' ? '✅' : '⚠️'}</span>
                <span>{message.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setMessage(null)}
                className="rounded-full bg-white/15 px-2 py-1 text-xs font-bold text-white transition hover:bg-white/25"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
          {resendOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !resendBusy) setResendOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-label={isArabic ? 'إعادة إرسال الفاتورة' : 'Resend invoice'} className="w-full max-w-lg rounded-[28px] bg-white p-5 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-extrabold text-stone-900">{isArabic ? 'إعادة إرسال الفاتورة' : 'Resend invoice'}</h2>
              <button type="button" onClick={() => setResendOpen(false)} disabled={resendBusy} className="rounded-xl bg-stone-100 px-3 py-2 font-bold disabled:opacity-40" aria-label="Close">✕</button>
            </div>
            <p className="mt-2 text-sm text-stone-600">{isArabic ? 'أدخل رقم الفاتورة، راجع بيانات العميل ثم أكّد الإرسال.' : 'Enter the receipt number, review the recipient, then confirm.'}</p>
            <label className="mt-5 block text-sm font-bold">{isArabic ? 'رقم الفاتورة' : 'Receipt number'}</label>
            <input dir="ltr" value={resendReceipt} onChange={(e) => { setResendReceipt(e.target.value); setResendPreview(null); setResendTicket(''); setResendSuccess(''); }} placeholder="3-0372" maxLength={40} className="mt-2 w-full rounded-xl border border-stone-300 px-4 py-3 text-left outline-none focus:border-stone-800" />
            <button type="button" onClick={() => resendRequest('preview')} disabled={resendBusy || !resendReceipt.trim()} className="mt-3 w-full rounded-xl bg-stone-900 px-4 py-3 font-bold text-white disabled:opacity-40">
              {resendBusy ? (isArabic ? 'جاري التحميل...' : 'Loading...') : (isArabic ? 'جلب بيانات الفاتورة' : 'Look up invoice')}
            </button>
            {resendPreview && (
              <div className="mt-5 space-y-3 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-sm">
                <div className="flex justify-between gap-2"><span>{t.invoice}</span><strong dir="ltr">{resendPreview.receipt_number}</strong></div>
                <div className="flex justify-between gap-2"><span>{t.customer}</span><strong>{resendPreview.customer_name}</strong></div>
                <div className="flex justify-between gap-2"><span>{t.phone}</span><strong dir="ltr">{resendPreview.phone_number}</strong></div>
                <div className="flex justify-between gap-2"><span>{t.branch}</span><strong>{resendPreview.branch}</strong></div>
                <div className="flex justify-between gap-2"><span>{isArabic ? 'الإجمالي' : 'Total'}</span><strong>{resendPreview.total_money} {isArabic ? 'ريال' : 'SAR'}</strong></div>
                <button type="button" onClick={() => resendRequest('send')} disabled={resendBusy} className="mt-2 w-full rounded-xl bg-emerald-700 px-4 py-3 font-extrabold text-white disabled:opacity-40">
                  {isArabic ? 'تأكيد إرسال الفاتورة عبر واتساب' : 'Confirm WhatsApp send'}
                </button>
              </div>
            )}
            {resendError && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700">{resendError}</p>}
            {resendSuccess && <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-800">{resendSuccess}</p>}
          </section>
        </div>
      )}


      <div className="mx-auto max-w-7xl space-y-4 sm:space-y-6">
        <section className="relative overflow-hidden rounded-[28px] border border-white/60 bg-white/80 shadow-[0_20px_60px_rgba(0,0,0,0.08)] backdrop-blur sm:rounded-[32px]">
          <div className="absolute inset-0 bg-gradient-to-l from-stone-100/40 via-transparent to-white/20" />
          <div className="relative flex flex-col gap-5 p-4 sm:p-6 md:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[20px] border border-stone-200 bg-white shadow-sm sm:h-20 sm:w-20 sm:rounded-[24px]">
                <img src="/logo-sahafa.png" alt="logo" className="h-11 w-11 object-contain sm:h-14 sm:w-14" />
              </div>

              <div className="min-w-0">
                <div className="mb-2 inline-flex rounded-full bg-stone-900 px-3 py-1 text-[11px] font-bold text-white shadow-sm sm:text-xs">
                  {activeProfile.role === 'admin' ? t.dashboardAdmin : t.dashboardWorker}
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl lg:text-4xl">
                  {activeProfile.role === 'admin' ? t.titleAdmin : t.titleWorker}
                </h1>
                <p className="mt-1 text-sm text-stone-500 sm:text-base">{activeProfile.full_name || user.email}</p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
                <StatCard label={t.openOrders} value={counts.total} />
                <StatCard label={t.newOrders} value={counts.new} />
                <StatCard label={t.readyOrders} value={counts.ready} />
                <StatCard label={t.deliveredOrders} value={counts.closed} />
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end sm:gap-3">
                <button
                  onClick={() => fetchOrders()}
                  disabled={refreshingOrders}
                  className="rounded-2xl bg-white px-4 py-3 text-sm font-extrabold text-stone-900 ring-1 ring-stone-200 shadow-sm transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {refreshingOrders ? t.refreshing : t.refreshOrders}
                </button>

                <button
                  onClick={() => {
                    setResendReceipt('');
                    setResendTicket('');
                    setResendPreview(null);
                    setResendError('');
                    setResendSuccess('');
                    setResendOpen(true);
                  }}
                  className="rounded-2xl bg-stone-900 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-stone-700"
                >
                  {isArabic ? 'إعادة إرسال الفاتورة' : 'Resend Invoice'}
                </button>

                <button
                  onClick={logout}
                  className="rounded-2xl bg-rose-500 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-rose-600"
                >
                  {t.logout}
                </button>
              </div>
            </div>
          </div>
        </section>

        {activeProfile.role === 'admin' && (
          <section className="rounded-[28px] border border-white/60 bg-white/80 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.08)] backdrop-blur sm:rounded-[32px] sm:p-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                onClick={() => setPageView('orders')}
                className={cx(
                  'rounded-[24px] border px-5 py-5 text-center shadow-sm transition',
                  pageView === 'orders'
                    ? 'border-stone-900 bg-stone-900 text-white'
                    : 'border-stone-200 bg-white text-stone-800 hover:bg-stone-50'
                )}
              >
                <div className="text-2xl">📦</div>
                <div className="mt-2 text-base font-extrabold">{t.currentOrders}</div>
                <div className={cx('mt-1 text-sm', pageView === 'orders' ? 'text-white/80' : 'text-stone-500')}>
                  {isArabic
                    ? `المفتوحة ${counts.total} / المغلقة ${counts.closed} / الملغية ${counts.cancelled}`
                    : `Open ${counts.total} / Closed ${counts.closed} / Cancelled ${counts.cancelled}`}
                </div>
              </button>

              <button
                onClick={() => setPageView('workers')}
                className={cx(
                  'rounded-[24px] border px-5 py-5 text-center shadow-sm transition',
                  pageView === 'workers'
                    ? 'border-stone-900 bg-stone-900 text-white'
                    : 'border-stone-200 bg-white text-stone-800 hover:bg-stone-50'
                )}
              >
                <div className="text-2xl">👷‍♂️</div>
                <div className="mt-2 text-base font-extrabold">{t.currentWorkers}</div>
                <div className={cx('mt-1 text-sm', pageView === 'workers' ? 'text-white/80' : 'text-stone-500')}>
                  {isArabic ? `${workers.length} مستخدم` : `${workers.length} users`}
                </div>
              </button>

              <button
                onClick={() => setPageView('create-worker')}
                className={cx(
                  'rounded-[24px] border px-5 py-5 text-center shadow-sm transition',
                  pageView === 'create-worker'
                    ? 'border-stone-900 bg-stone-900 text-white'
                    : 'border-stone-200 bg-white text-stone-800 hover:bg-stone-50'
                )}
              >
                <div className="text-2xl">➕</div>
                <div className="mt-2 text-base font-extrabold">{t.addWorker}</div>
                <div className={cx('mt-1 text-sm', pageView === 'create-worker' ? 'text-white/80' : 'text-stone-500')}>
                  {isArabic ? 'إنشاء يوزر جديد' : 'Create a new user'}
                </div>
              </button>
            </div>
          </section>
        )}

        {activeProfile.role === 'admin' &&
          (pageView === 'create-worker' || pageView === 'workers' || pageView === 'worker-action') && (
            <section className="overflow-hidden rounded-[28px] border border-white/60 bg-white/85 shadow-[0_20px_60px_rgba(0,0,0,0.08)] backdrop-blur sm:rounded-[32px]">
              {pageView === 'create-worker' && (
                <>
                  <div className="border-b border-stone-100 px-4 py-4 sm:px-6 sm:py-5 md:px-8">
                    <h2 className="text-lg font-extrabold text-stone-900 sm:text-xl">{t.addWorker}</h2>
                    <p className="mt-1 text-sm text-stone-500">{t.addWorkerDesc}</p>
                  </div>

                  <div className="grid gap-3 px-4 py-4 sm:gap-4 sm:px-6 sm:py-6 md:grid-cols-2 xl:grid-cols-4 md:px-8">
                    <input
                      type="text"
                      value={workerName}
                      onChange={(e) => setWorkerName(e.target.value)}
                      placeholder={t.workerName}
                      className="rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-stone-400 focus:ring-2 focus:ring-stone-200"
                    />

                    <input
                      type="text"
                      value={workerUsername}
                      onChange={(e) => setWorkerUsername(e.target.value)}
                      placeholder={t.username}
                      className="rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-stone-400 focus:ring-2 focus:ring-stone-200"
                    />

                    <input
                      type="password"
                      value={workerPassword}
                      onChange={(e) => setWorkerPassword(e.target.value)}
                      placeholder={t.password}
                      className="rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-stone-400 focus:ring-2 focus:ring-stone-200"
                    />

                    <button
                      onClick={createWorker}
                      disabled={workerLoading}
                      className="rounded-2xl bg-stone-900 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {workerLoading ? t.addingWorker : t.addWorkerBtn}
                    </button>
                  </div>
                </>
              )}

              {pageView === 'workers' && (
                <>
                  <div className="border-b border-stone-100 px-4 py-4 sm:px-6 sm:py-5 md:px-8">
                    <h3 className="text-lg font-extrabold text-stone-900">{t.currentWorkers}</h3>
                    <p className="mt-1 text-sm text-stone-500">{t.actionSelectionHint}</p>
                  </div>

                  <div className="grid gap-3 px-4 pb-4 pt-4 sm:px-6 sm:pb-6 md:hidden">
                    {workers.length === 0 && (
                      <div className="rounded-3xl bg-stone-50 px-4 py-8 text-center text-stone-500">
                        {t.noWorkers}
                      </div>
                    )}

                    {workers.map((w) => (
                      <div key={w.id} className="rounded-3xl border border-stone-200 bg-white p-4 shadow-sm">
                        <div className="mb-3">
                          <div className="text-lg font-extrabold text-stone-900">{w.full_name || '-'}</div>
                          <div className="mt-1 text-sm text-stone-600">{w.username || w.email}</div>
                          <div className="text-xs text-stone-400 break-all">{w.email}</div>
                        </div>

                        <div className="grid gap-3">
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <InfoItem label={t.role} value={getEffectiveWorkerRole(w) === 'admin' ? t.admin : t.worker} />
                            <InfoItem label={t.branch} value={(workerBranchMap[w.id] ?? w.branch ?? '') || '-'} />
                          </div>

                          <div>
                            <label className="mb-2 block text-xs font-bold text-stone-500">{t.actions}</label>
                            <select
                              value={workerActionMap[w.id] || ''}
                              onChange={(e) =>
                                setWorkerActionMap((prev) => ({
                                  ...prev,
                                  [w.id]: e.target.value as WorkerAction,
                                }))
                              }
                              className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm"
                            >
                              <option value="">{t.selectAction}</option>
                              <option value="reset-password">{t.resetPasswordAction}</option>
                              <option value="change-role">{t.changeRoleAction}</option>
                              <option value="save-settings">{t.saveSettingsAction}</option>
                              <option value="delete-user">{t.deleteUserAction}</option>
                            </select>
                          </div>

                          <button
                            onClick={() => openWorkerActionPage(w)}
                            className="rounded-2xl bg-stone-900 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-stone-800"
                          >
                            {t.continueAction}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="hidden overflow-x-auto md:block">
                    <table className={cx('min-w-full', isArabic ? 'text-right' : 'text-left')}>
                      <thead className="bg-stone-50/90 text-sm text-stone-600">
                        <tr>
                          <th className="px-6 py-4 font-bold md:px-8">{t.name}</th>
                          <th className="px-6 py-4 font-bold">{t.userName}</th>
                          <th className="px-6 py-4 font-bold">{t.role}</th>
                          <th className="px-6 py-4 font-bold">{t.branch}</th>
                          <th className="px-6 py-4 font-bold">{t.actions}</th>
                          <th className="px-6 py-4 font-bold md:px-8">{t.execute}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 text-sm md:text-[15px]">
                        {workers.map((w) => (
                          <tr key={w.id} className="transition hover:bg-stone-50/70">
                            <td className="px-6 py-4 font-bold md:px-8">{w.full_name || '-'}</td>
                            <td className="px-6 py-4 text-stone-600">
                              <div>{w.username || w.email}</div>
                              <div className="text-xs text-stone-400">{w.email}</div>
                            </td>
                            <td className="px-6 py-4">{getEffectiveWorkerRole(w) === 'admin' ? t.admin : t.worker}</td>
                            <td className="px-6 py-4">{(workerBranchMap[w.id] ?? w.branch ?? '') || '-'}</td>
                            <td className="px-6 py-4">
                              <select
                                value={workerActionMap[w.id] || ''}
                                onChange={(e) =>
                                  setWorkerActionMap((prev) => ({
                                    ...prev,
                                    [w.id]: e.target.value as WorkerAction,
                                  }))
                                }
                                className="rounded-2xl border border-stone-200 bg-white px-4 py-2 text-sm min-w-[220px]"
                              >
                                <option value="">{t.selectAction}</option>
                                <option value="reset-password">{t.resetPasswordAction}</option>
                                <option value="change-role">{t.changeRoleAction}</option>
                                <option value="save-settings">{t.saveSettingsAction}</option>
                                <option value="delete-user">{t.deleteUserAction}</option>
                              </select>
                            </td>
                            <td className="px-6 py-4 md:px-8">
                              <button
                                onClick={() => openWorkerActionPage(w)}
                                className="rounded-2xl bg-stone-900 px-4 py-2 text-sm font-extrabold text-white shadow-sm transition hover:bg-stone-800"
                              >
                                {t.continueAction}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {workers.length === 0 && (
                      <div className="px-6 py-10 text-center text-stone-500">{t.noWorkers}</div>
                    )}
                  </div>
                </>
              )}

              {pageView === 'worker-action' && (
                <>
                  <div className="border-b border-stone-100 px-4 py-4 sm:px-6 sm:py-5 md:px-8">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="text-lg font-extrabold text-stone-900">{t.workerActionTitle}</h3>
                        <p className="mt-1 text-sm text-stone-500">{t.workerActionDesc}</p>
                      </div>
                      <button
                        onClick={() => setPageView('workers')}
                        className="rounded-2xl bg-stone-100 px-4 py-2 text-sm font-bold text-stone-700 ring-1 ring-stone-200 transition hover:bg-stone-200"
                      >
                        {t.backToWorkers}
                      </button>
                    </div>
                  </div>

                  {!selectedWorker ? (
                    <div className="px-4 py-10 text-center text-stone-500 sm:px-6 md:px-8">{t.noWorkerSelected}</div>
                  ) : (
                    <div className="grid gap-4 px-4 py-4 sm:px-6 sm:py-6 md:grid-cols-[320px_minmax(0,1fr)] md:px-8">
                      <div className="rounded-3xl border border-stone-200 bg-stone-50 p-5">
                        <div className="text-sm font-bold text-stone-500">{t.workerInfo}</div>
                        <div className="mt-3 text-xl font-extrabold text-stone-900">{selectedWorker.full_name || '-'}</div>
                        <div className="mt-1 text-sm text-stone-600">{selectedWorker.username || selectedWorker.email}</div>
                        <div className="mt-1 text-xs text-stone-400 break-all">{selectedWorker.email}</div>

                        <div className="mt-5 space-y-3 text-sm">
                          <InfoItem
                            label={t.currentRole}
                            value={getEffectiveWorkerRole(selectedWorker) === 'admin' ? t.admin : t.worker}
                          />
                          <InfoItem
                            label={t.currentLanguage}
                            value={
                              (workerLanguageMap[selectedWorker.id] ||
                                (selectedWorker.language === 'en' ? 'en' : 'ar')) === 'en'
                                ? t.english
                                : t.arabic
                            }
                          />
                          <InfoItem
                            label={t.currentBranch}
                            value={(workerBranchMap[selectedWorker.id] ?? selectedWorker.branch ?? '') || '-'}
                          />
                        </div>
                      </div>

                      <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
                        <div>
                          <label className="mb-2 block text-sm font-bold text-stone-700">{t.actions}</label>
                          <select
                            value={workerActionMap[selectedWorker.id] || ''}
                            onChange={(e) =>
                              setWorkerActionMap((prev) => ({
                                ...prev,
                                [selectedWorker.id]: e.target.value as WorkerAction,
                              }))
                            }
                            className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm"
                          >
                            <option value="">{t.selectAction}</option>
                            <option value="reset-password">{t.resetPasswordAction}</option>
                            <option value="change-role">{t.changeRoleAction}</option>
                            <option value="save-settings">{t.saveSettingsAction}</option>
                            <option value="delete-user">{t.deleteUserAction}</option>
                          </select>
                        </div>

                        {(workerActionMap[selectedWorker.id] || '') === 'reset-password' && (
                          <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <div>
                              <label className="mb-2 block text-sm font-bold text-stone-700">{t.newPassword}</label>
                              <input
                                type="password"
                                value={resetPasswordMap[selectedWorker.id] || ''}
                                onChange={(e) =>
                                  setResetPasswordMap((prev) => ({
                                    ...prev,
                                    [selectedWorker.id]: e.target.value,
                                  }))
                                }
                                placeholder={t.newPassword}
                                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-stone-400 focus:ring-2 focus:ring-stone-200"
                              />
                            </div>
                            <div>
                              <label className="mb-2 block text-sm font-bold text-stone-700">{t.confirmPassword}</label>
                              <input
                                type="password"
                                value={confirmPasswordMap[selectedWorker.id] || ''}
                                onChange={(e) =>
                                  setConfirmPasswordMap((prev) => ({
                                    ...prev,
                                    [selectedWorker.id]: e.target.value,
                                  }))
                                }
                                placeholder={t.confirmPassword}
                                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-stone-400 focus:ring-2 focus:ring-stone-200"
                              />
                            </div>
                          </div>
                        )}

                        {(workerActionMap[selectedWorker.id] || '') === 'change-role' && (
                          <div className="mt-4">
                            <label className="mb-2 block text-sm font-bold text-stone-700">{t.role}</label>
                            <select
                              value={workerRoleMap[selectedWorker.id] || selectedWorker.role}
                              onChange={(e) =>
                                setWorkerRoleMap((prev) => ({
                                  ...prev,
                                  [selectedWorker.id]: e.target.value as Role,
                                }))
                              }
                              className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm"
                            >
                              <option value="worker">{t.worker}</option>
                              <option value="admin">{t.admin}</option>
                            </select>
                          </div>
                        )}

                        {(workerActionMap[selectedWorker.id] || '') === 'save-settings' && (
                          <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <div>
                              <label className="mb-2 block text-sm font-bold text-stone-700">{t.language}</label>
                              <select
                                value={
                                  workerLanguageMap[selectedWorker.id] ||
                                  (selectedWorker.language === 'en' ? 'en' : 'ar')
                                }
                                onChange={(e) =>
                                  setWorkerLanguageMap((prev) => ({
                                    ...prev,
                                    [selectedWorker.id]: e.target.value as Language,
                                  }))
                                }
                                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm"
                              >
                                <option value="ar">{t.arabic}</option>
                                <option value="en">{t.english}</option>
                              </select>
                            </div>
                            <div>
                              <label className="mb-2 block text-sm font-bold text-stone-700">{t.branch}</label>
                              <select
                                value={workerBranchMap[selectedWorker.id] ?? selectedWorker.branch ?? ''}
                                onChange={(e) =>
                                  setWorkerBranchMap((prev) => ({
                                    ...prev,
                                    [selectedWorker.id]: e.target.value,
                                  }))
                                }
                                className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm"
                              >
                                {canUseAllBranches(selectedWorker) && <option value="">{t.allBranches}</option>}
                                {BRANCH_OPTIONS.map((branchOption) => (
                                  <option key={branchOption.value} value={branchOption.value}>
                                    {currentLang === 'ar' ? branchOption.labelAr : branchOption.labelEn}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        )}

                        {(workerActionMap[selectedWorker.id] || '') === 'delete-user' && (
                          <div className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 ring-1 ring-rose-200">
                            {t.deleteWarning}
                          </div>
                        )}

                        <div className="mt-5 flex justify-end">
                          <button
                            onClick={executeSelectedWorkerAction}
                            disabled={
                              resettingWorkerId === selectedWorker.id ||
                              changingRoleId === selectedWorker.id ||
                              savingWorkerId === selectedWorker.id ||
                              deletingWorkerId === selectedWorker.id
                            }
                            className="rounded-2xl bg-stone-900 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {resettingWorkerId === selectedWorker.id ||
                            changingRoleId === selectedWorker.id ||
                            savingWorkerId === selectedWorker.id ||
                            deletingWorkerId === selectedWorker.id
                              ? t.executing
                              : t.execute}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>
          )}

        {(profile.role === 'worker' || (profile.role === 'admin' && pageView === 'orders')) && (
          <section className="overflow-hidden rounded-[28px] border border-white/60 bg-white/85 shadow-[0_20px_60px_rgba(0,0,0,0.08)] backdrop-blur sm:rounded-[32px]">
            <div className="border-b border-stone-100 px-4 py-4 sm:px-6 sm:py-5 md:px-8">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-stone-900 sm:text-xl">{t.currentOrders}</h2>
                  <p className="mt-1 text-sm text-stone-500">{t.currentOrdersDesc}</p>
                </div>

                <div className="flex w-full flex-col gap-3 lg:w-[540px]">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-stone-400 focus:ring-2 focus:ring-stone-200"
                  />

                  {profile.role === 'worker' && (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="grid grid-cols-3 gap-2">
                        {workerTabs.map((tab) => (
                          <button
                            key={tab.key}
                            onClick={() => setOrderTab(tab.key)}
                            className={cx(
                              'rounded-2xl px-3 py-2 text-sm font-extrabold shadow-sm transition',
                              orderTab === tab.key
                                ? 'bg-stone-900 text-white'
                                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                            )}
                          >
                            <span>{tab.label}</span>
                            <span className="ms-2 inline-flex min-w-6 justify-center rounded-full bg-white/20 px-2 py-0.5 text-xs">
                              {tab.count}
                            </span>
                          </button>
                        ))}
                      </div>

                      <button
                        onClick={() => setAutoRefresh((prev) => !prev)}
                        className={cx(
                          'rounded-2xl px-4 py-2 text-sm font-bold shadow-sm transition',
                          autoRefresh
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                            : 'bg-stone-100 text-stone-700 ring-1 ring-stone-200'
                        )}
                      >
                        {isArabic
                          ? `التحديث التلقائي: ${autoRefresh ? 'شغال' : 'موقف'}`
                          : `Auto refresh: ${autoRefresh ? 'On' : 'Off'}`}
                      </button>
                    </div>
                  )}

                  {activeProfile.role === 'admin' && (
                    <div className="flex justify-end">
                      <button
                        onClick={() => setShowClosedOrders((prev) => !prev)}
                        className={cx(
                          'rounded-2xl px-4 py-2 text-sm font-bold shadow-sm transition',
                          showClosedOrders
                            ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                            : 'bg-stone-100 text-stone-700 ring-1 ring-stone-200'
                        )}
                      >
                        {showClosedOrders ? t.hideClosedOrders : t.showClosedOrders}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-3 px-4 py-4 sm:px-6 md:hidden">
              {ordersToRender.map((o) => (
                <div
                  key={o.id}
                  className={cx(
                    'rounded-3xl border bg-white p-4 shadow-sm',
                    o.status === 'new'
                      ? 'border-amber-200 ring-2 ring-amber-100'
                      : o.status === 'cancelled'
                      ? 'border-rose-200 ring-2 ring-rose-100'
                      : 'border-stone-200'
                  )}
                >
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm text-stone-500">{t.invoice}</div>
                      <div className="text-lg font-extrabold text-stone-900">#{o.receipt_number}</div>
                      <div className="mt-1 text-xs font-bold text-stone-500">
                        {formatOrderAge(o.created_at, currentLang)} • {formatOrderTime(o.created_at, currentLang)}
                      </div>
                    </div>
                    <span
                      className={cx(
                        'inline-flex rounded-full px-3 py-1 text-xs font-bold',
                        statusStyles[o.status] || 'bg-stone-100 text-stone-700 ring-1 ring-stone-200'
                      )}
                    >
                      {statusLabels[o.status] || o.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <InfoItem label={t.customer} value={o.customer_name || '-'} />
                    <InfoItem label={t.phone} value={o.phone || '-'} dir="ltr" />
                    <InfoItem label={t.branch} value={o.branch || '-'} />
                    <InfoItem
                      label={isArabic ? 'وقت الطلب' : 'Order time'}
                      value={`${formatOrderAge(o.created_at, currentLang)}`}
                    />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {(o.status === 'closed' || o.status === 'cancelled') && profile.role === 'admin' ? (
                      <button
                        onClick={() => updateStatus(o.id, 'new')}
                        disabled={busyId === o.id}
                        className="col-span-2 rounded-2xl bg-amber-500 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {busyId === o.id ? t.updating : t.restoreReady}
                      </button>
                    ) : (
                      <>
                        {o.status !== 'closed' && (
                          <button
                            onClick={() => updateStatus(o.id, 'ready')}
                            disabled={busyId === o.id || o.status === 'ready'}
                            className={cx(
                              'rounded-2xl px-4 py-3 text-base font-extrabold text-white shadow-sm transition',
                              o.status === 'ready'
                                ? 'cursor-not-allowed bg-stone-400'
                                : 'bg-sky-600 hover:bg-sky-700'
                            )}
                          >
                            {busyId === o.id && o.status !== 'ready'
                              ? t.updating
                              : o.status === 'ready'
                              ? `${t.ready} ✔️`
                              : t.ready}
                          </button>
                        )}

                        <button
                          onClick={() => updateStatus(o.id, 'closed')}
                          disabled={busyId === o.id || o.status !== 'ready'}
                          className={cx(
                            'rounded-2xl px-4 py-3 text-sm font-bold text-white shadow-sm transition',
                            o.status === 'closed'
                              ? 'cursor-not-allowed bg-stone-400'
                              : o.status !== 'ready'
                              ? 'cursor-not-allowed bg-stone-300'
                              : 'bg-emerald-600 hover:bg-emerald-700'
                          )}
                        >
                          {busyId === o.id && o.status === 'ready'
                            ? t.updating
                            : o.status === 'closed'
                            ? `${t.delivered} ✔️`
                            : t.delivered}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}

              {ordersToRender.length === 0 && orders.length > 0 && (
                <div className="rounded-3xl bg-stone-50 px-4 py-8 text-center text-stone-500">
                  {t.noMatchingOrders}
                </div>
              )}

              {orders.length === 0 && (
                <div className="rounded-3xl bg-stone-50 px-4 py-8 text-center text-stone-500">
                  {t.noOrders}
                </div>
              )}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className={cx('min-w-full', isArabic ? 'text-right' : 'text-left')}>
                <thead className="bg-stone-50/90 text-sm text-stone-600">
                  <tr>
                    <th className="px-6 py-4 font-bold md:px-8">{t.invoice}</th>
                    <th className="px-6 py-4 font-bold">{t.customer}</th>
                    <th className="px-6 py-4 font-bold">{t.phone}</th>
                    <th className="px-6 py-4 font-bold">{t.branch}</th>
                    <th className="px-6 py-4 font-bold">{t.status}</th>
                    <th className="px-6 py-4 font-bold md:px-8">{t.actions}</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-100 text-sm md:text-[15px]">
                  {ordersToRender.map((o) => (
                    <tr
                      key={o.id}
                      className={cx(
                        'transition hover:bg-stone-50/70',
                        o.status === 'new' && 'bg-amber-50/40',
                        o.status === 'closed' && 'bg-stone-100/70',
                        o.status === 'cancelled' && 'bg-rose-50/70'
                      )}
                    >
                      <td className="px-6 py-4 md:px-8">
                        <div className="font-extrabold text-stone-900">#{o.receipt_number}</div>
                        <div className="mt-1 text-xs font-bold text-stone-500">
                          {formatOrderAge(o.created_at, currentLang)}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold">{o.customer_name || '-'}</td>
                      <td className="px-6 py-4 text-stone-600" dir="ltr">
                        {o.phone || '-'}
                      </td>
                      <td className="px-6 py-4">{o.branch || '-'}</td>
                      <td className="px-6 py-4">
                        <span
                          className={cx(
                            'inline-flex rounded-full px-3 py-1 text-xs font-bold',
                            statusStyles[o.status] || 'bg-stone-100 text-stone-700 ring-1 ring-stone-200'
                          )}
                        >
                          {statusLabels[o.status] || o.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 md:px-8">
                        <div className="flex flex-wrap gap-2">
                          {(o.status === 'closed' || o.status === 'cancelled') && profile.role === 'admin' ? (
                            <button
                              onClick={() => updateStatus(o.id, 'new')}
                              disabled={busyId === o.id}
                              className="rounded-2xl bg-amber-500 px-4 py-2 text-sm font-extrabold text-white shadow-sm transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {busyId === o.id ? t.updating : o.status === 'cancelled' ? t.restoreOrder : t.restoreReady}
                            </button>
                          ) : (
                            <>
                              {o.status !== 'closed' && o.status !== 'cancelled' && (
                                <button
                                  onClick={() => updateStatus(o.id, 'ready')}
                                  disabled={busyId === o.id || o.status === 'ready'}
                                  className={cx(
                                    'rounded-2xl px-5 py-3 text-sm font-extrabold text-white shadow-sm transition',
                                    o.status === 'ready'
                                      ? 'cursor-not-allowed bg-stone-400'
                                      : 'bg-sky-600 hover:bg-sky-700'
                                  )}
                                >
                                  {busyId === o.id && o.status !== 'ready'
                                    ? t.updating
                                    : o.status === 'ready'
                                    ? `${t.ready} ✔️`
                                    : t.ready}
                                </button>
                              )}

                              {profile.role === 'admin' && o.status !== 'closed' && o.status !== 'cancelled' && (
                                <button
                                  onClick={() => updateStatus(o.id, 'cancelled')}
                                  disabled={busyId === o.id}
                                  className="rounded-2xl bg-rose-500 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  {busyId === o.id ? t.updating : t.cancelOrder}
                                </button>
                              )}

                              <button
                                onClick={() => updateStatus(o.id, 'closed')}
                                disabled={busyId === o.id || o.status !== 'ready'}
                                className={cx(
                                  'rounded-2xl px-4 py-2 text-sm font-bold text-white shadow-sm transition',
                                  o.status === 'closed'
                                    ? 'cursor-not-allowed bg-stone-400'
                                    : o.status !== 'ready'
                                    ? 'cursor-not-allowed bg-stone-300'
                                    : 'bg-emerald-600 hover:bg-emerald-700'
                                )}
                              >
                                {busyId === o.id && o.status === 'ready'
                                  ? t.updating
                                  : o.status === 'closed'
                                  ? `${t.delivered} ✔️`
                                  : t.delivered}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {ordersToRender.length === 0 && orders.length > 0 && (
                <div className="px-6 py-10 text-center text-stone-500">{t.noMatchingOrders}</div>
              )}

              {orders.length === 0 && (
                <div className="px-6 py-10 text-center text-stone-500">{t.noOrders}</div>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[20px] border border-stone-200/70 bg-white/90 px-3 py-3 shadow-[0_10px_25px_rgba(0,0,0,0.04)] sm:rounded-[22px] sm:px-4 sm:py-4">
      <div className="text-[11px] font-bold text-stone-500 sm:text-xs">{label}</div>
      <div className="mt-1 text-2xl font-extrabold text-stone-900 sm:mt-2 sm:text-3xl">{value}</div>
    </div>
  );
}

function InfoItem({
  label,
  value,
  dir,
}: {
  label: string;
  value: string;
  dir?: 'ltr' | 'rtl';
}) {
  return (
    <div className="rounded-2xl bg-stone-50 px-3 py-2">
      <div className="text-[11px] font-bold text-stone-500">{label}</div>
      <div className="mt-1 text-sm font-semibold text-stone-900" dir={dir}>
        {value}
      </div>
    </div>
  );
}