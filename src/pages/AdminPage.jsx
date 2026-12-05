import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Package,
  Wrench,
  FileCheck2,
  MessageSquareText,
  Sliders,
  Settings,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  ShieldCheck,
  RefreshCw,
  Search,
  KeyRound,
  Save,
  X,
  MessageCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { acceptInvite, getUser, handleAuthCallback, hydrateSession, login, logout, requestPasswordRecovery, updateUser } from '@netlify/identity';
import { api } from '../lib/api';

const REPAIR_STATUSES = ['Pending', 'Diagnosing', 'Repairing', 'Ready', 'Delivered', 'Cancelled'];
const CSC_STATUSES = ['Received', 'Processing', 'Ready for Pickup', 'Completed', 'Rejected'];
const INQUIRY_STATUSES = ['New', 'Contacted', 'Closed'];
let initialAuthCallback;

export default function AdminPage({ onSettingsChanged }) {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [passwordSetup, setPasswordSetup] = useState(null);
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [usernameDraft, setUsernameDraft] = useState(null);
  const [usernameStatus, setUsernameStatus] = useState(null);
  const [savingUsername, setSavingUsername] = useState(false);

  const [tab, setTab] = useState('dashboard');
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [repairs, setRepairs] = useState([]);
  const [cscRequests, setCscRequests] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [services, setServices] = useState([]);
  const [storeSettings, setStoreSettings] = useState({});
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState('');

  // Filters & Modals
  const [productSearch, setProductSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingRepair, setEditingRepair] = useState(null);
  const [editingCsc, setEditingCsc] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwdStatus, setPwdStatus] = useState(null);
  const [showChangePwd, setShowChangePwd] = useState(false);
  const [updatingPwd, setUpdatingPwd] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadAllAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [dashRes, prodRes, repRes, cscRes, inqRes, srvRes, setRes] = await Promise.all([
        api.adminDashboard(),
        api.adminGetProducts(),
        api.adminGetRepairs(),
        api.adminGetCsc(),
        api.adminGetInquiries(),
        api.adminGetServices(),
        api.adminGetSettings(),
      ]);
      setDashboard(dashRes);
      setProducts(prodRes.items || []);
      setRepairs(repRes.items || []);
      setCscRequests(cscRes.items || []);
      setInquiries(inqRes.items || []);
      setServices(srvRes.items || []);
      setStoreSettings(setRes.settings || {});
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        initialAuthCallback ??= handleAuthCallback();
        const callback = await initialAuthCallback;
        if (!active) return;
        if (callback?.type === 'invite' || callback?.type === 'recovery') {
          setPasswordSetup(callback);
          window.history.replaceState(null, '', '/admin');
          return;
        }
        if (!(await getUser()) || !active) return;
        const response = await api.adminMe();
        if (active) {
          setUser(response.user);
          loadAllAdminData();
        }
      } catch (error) {
        if (active && error.status !== 401) setAuthError(error.message);
      } finally {
        if (active) setCheckingAuth(false);
      }
    }
    restoreSession();
    return () => { active = false; };
  }, [loadAllAdminData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    if (passwordSetup && password !== passwordConfirmation) {
      setAuthError('The passwords do not match.');
      return;
    }
    setLoggingIn(true);
    try {
      if (passwordSetup) {
        if (passwordSetup.type === 'invite') await acceptInvite(passwordSetup.token, password);
        else await updateUser({ password });
        setPasswordSetup(null);
        initialAuthCallback = Promise.resolve(null);
        setPasswordConfirmation('');
        setAuthNotice('Password saved. You can now sign in with it.');
        await logout();
        return;
      }
      const loginName = identifier.trim();
      if (loginName.includes('@')) {
        await login(loginName, password);
      } else {
        if (await getUser()) await logout();
        await api.adminLoginWithUsername(loginName, password);
        if (!(await hydrateSession())) throw new Error('Could not start your session. Try signing in again.');
      }
      const response = await api.adminMe();
      setUser(response.user);
      await loadAllAdminData();
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setPassword('');
      setLoggingIn(false);
    }
  };

  const handleRecovery = async () => {
    setAuthError('');
    setAuthNotice('');
    const email = identifier.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setAuthError('Enter your admin email address first.');
      return;
    }
    setLoggingIn(true);
    try {
      await requestPasswordRecovery(email);
      setAuthNotice('If that account exists, check your inbox for a password reset link.');
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setUsernameDraft(null);
      setUsernameStatus(null);
    } catch (error) {
      showToast(error.message);
    }
  };

  if (checkingAuth) {
    return (
      <div className="max-w-md mx-auto py-24 text-center text-slate-500 text-sm">
        Verifying Admin Session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-6 text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-orange-500 text-slate-950 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-extrabold">{passwordSetup ? 'Set Admin Password' : 'Admin Panel Login'}</h1>
            <p className="text-xs text-slate-300">
              Shree Ram Mobile Shop • Proprietor Portal (Anshu Gupta)
            </p>
          </div>
          <form onSubmit={handleLogin} className="p-6 space-y-4">
            {authError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {authError}
              </div>
            )}
            {authNotice && <p role="status" className="text-sm text-emerald-700">{authNotice}</p>}
            {!passwordSetup && <div>
              <label htmlFor="admin-identifier" className="block text-xs font-semibold text-slate-700 mb-1">Email or Username</label>
              <input
                id="admin-identifier"
                required
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                placeholder="Enter your email or username"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>}
            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-700 mb-1">{passwordSetup ? 'New Password' : 'Password'}</label>
              <div className="relative">
                <input
                  id="admin-password"
                  required
                  type={showLoginPwd ? 'text' : 'password'}
                  autoComplete={passwordSetup ? 'new-password' : 'current-password'}
                  minLength={passwordSetup ? 6 : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label={showLoginPwd ? 'Hide password' : 'Show password'}
                >
                  {showLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {passwordSetup && <div>
              <label htmlFor="admin-password-confirm" className="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password</label>
              <input
                id="admin-password-confirm"
                required
                type={showLoginPwd ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={6}
                value={passwordConfirmation}
                onChange={(event) => setPasswordConfirmation(event.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>}
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-orange-600 text-white font-bold text-sm transition cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? 'Please wait...' : passwordSetup ? 'Save Password' : 'Sign In to Admin Panel'}
            </button>
            {!passwordSetup && <button type="button" disabled={loggingIn} onClick={handleRecovery} className="text-sm font-semibold text-indigo-800 hover:underline">
              Forgot password?
            </button>}
          </form>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: `Inventory (${products.length})`, icon: Package },
    { id: 'repairs', label: `Repair Lab (${repairs.length})`, icon: Wrench },
    { id: 'csc', label: `CSC Seva (${cscRequests.length})`, icon: FileCheck2 },
    { id: 'inquiries', label: `Inquiries & MNP (${inquiries.length})`, icon: MessageSquareText },
    { id: 'services', label: `Services (${services.length})`, icon: Sliders },
    { id: 'settings', label: 'Store & Security', icon: Settings },
  ];

  // --- CRUD Handlers ---
  const saveProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct.id) {
        await api.adminUpdateProduct(editingProduct.id, editingProduct);
        showToast('Product updated!');
      } else {
        await api.adminCreateProduct(editingProduct);
        showToast('New product added to inventory!');
      }
      setEditingProduct(null);
      await loadAllAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product from inventory?')) return;
    await api.adminDeleteProduct(id);
    showToast('Product deleted.');
    loadAllAdminData();
  };

  const saveRepair = async (e) => {
    e.preventDefault();
    try {
      if (editingRepair.id) {
        await api.adminUpdateRepair(editingRepair.id, editingRepair);
        showToast('Repair ticket updated!');
      } else {
        await api.adminCreateRepair(editingRepair);
        showToast('Walk-in repair ticket created!');
      }
      setEditingRepair(null);
      await loadAllAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const quickUpdateRepairStatus = async (repair, newStatus) => {
    await api.adminUpdateRepair(repair.id, { status: newStatus });
    showToast(`Ticket ${repair.ticket_code} marked as ${newStatus}`);
    loadAllAdminData();
  };

  const saveCsc = async (e) => {
    e.preventDefault();
    try {
      if (editingCsc.id) {
        await api.adminUpdateCsc(editingCsc.id, editingCsc);
        showToast('CSC application updated!');
      } else {
        await api.adminCreateCsc(editingCsc);
        showToast('CSC application created!');
      }
      setEditingCsc(null);
      await loadAllAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const quickUpdateCscStatus = async (item, newStatus) => {
    await api.adminUpdateCsc(item.id, { status: newStatus });
    showToast(`CSC ${item.reference_code} marked as ${newStatus}`);
    loadAllAdminData();
  };

  const quickUpdateInquiry = async (item, status, admin_notes) => {
    await api.adminUpdateInquiry(item.id, { status, admin_notes });
    showToast('Inquiry updated!');
    loadAllAdminData();
  };

  const saveService = async (e) => {
    e.preventDefault();
    try {
      if (editingService.id) {
        await api.adminUpdateService(editingService.id, editingService);
        showToast('Service updated!');
      } else {
        await api.adminCreateService(editingService);
        showToast('New service added!');
      }
      setEditingService(null);
      await loadAllAdminData();
      onSettingsChanged?.();
    } catch (err) {
      showToast(err.message);
    }
  };

  const saveStoreSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await api.adminUpdateSettings(storeSettings);
      setStoreSettings(res.settings);
      onSettingsChanged?.();
      showToast('Store settings saved & live on website!');
    } catch (err) {
      showToast(err.message);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwdStatus(null);
    if (pwdForm.newPassword.length < 6) {
      setPwdStatus({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdStatus({ type: 'error', text: 'New password and confirm password do not match.' });
      return;
    }
    setUpdatingPwd(true);
    try {
      await login(user.email, pwdForm.currentPassword);
      await updateUser({ password: pwdForm.newPassword });
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwdStatus({ type: 'success', text: 'Password updated successfully.' });
      showToast('Password updated successfully.');
    } catch (err) {
      setPwdStatus({ type: 'error', text: err.message });
      showToast(err.message);
    } finally {
      setUpdatingPwd(false);
    }
  };

  const saveUsername = async (event) => {
    event.preventDefault();
    setUsernameStatus(null);
    setSavingUsername(true);
    try {
      const { username } = await api.adminSetUsername(usernameDraft ?? user.username);
      setUser((current) => current && { ...current, username });
      setUsernameDraft(null);
      setUsernameStatus({ text: 'Username saved. You can sign in with it and your current password.' });
    } catch (error) {
      setUsernameStatus({ error: true, text: error.message });
    } finally {
      setSavingUsername(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (!productSearch.trim()) return true;
    const q = productSearch.toLowerCase();
    return `${p.name} ${p.brand} ${p.subcategory} ${p.category}`.toLowerCase().includes(q);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold shadow-xl">
          {toast}
        </div>
      )}

      {/* Top Admin Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-400">
            Shree Ram Mobile Shop • Owner Control Center
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold mt-0.5">
            Welcome, {user.display_name}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={loadAllAdminData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-200 text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                active
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB: DASHBOARD */}
      {tab === 'dashboard' && dashboard && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">Inventory Items</p>
              <p className="text-3xl font-extrabold text-slate-900 mt-1">{dashboard.stats.totalProducts}</p>
              <p className="text-xs text-amber-600 font-semibold mt-1">
                {dashboard.stats.lowStockProducts} Low / Out of Stock
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">Active Repair Lab Jobs</p>
              <p className="text-3xl font-extrabold text-orange-600 mt-1">{dashboard.stats.activeRepairs}</p>
              <p className="text-xs text-emerald-600 font-semibold mt-1">
                {dashboard.stats.readyRepairs} Ready for Pickup
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">Pending CSC Applications</p>
              <p className="text-3xl font-extrabold text-indigo-700 mt-1">{dashboard.stats.pendingCsc}</p>
              <p className="text-xs text-emerald-600 font-semibold mt-1">
                {dashboard.stats.readyCsc} Ready for Pickup
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">New Inquiries & MNP</p>
              <p className="text-3xl font-extrabold text-emerald-700 mt-1">{dashboard.stats.newInquiries}</p>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                {dashboard.stats.totalInquiries} Total Requests
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Repairs */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm">Recent Repair Tickets</h3>
                <button onClick={() => setTab('repairs')} className="text-xs font-bold text-orange-600 cursor-pointer">
                  Manage All
                </button>
              </div>
              <div className="space-y-2.5">
                {dashboard.recentRepairs.map((r) => (
                  <div key={r.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span className="font-mono">{r.ticket_code}</span>
                      <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-800">{r.status}</span>
                    </div>
                    <p className="text-slate-600 mt-1">{r.customer_name} • {r.device_brand} {r.device_model}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent CSC */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm">Recent CSC Requests</h3>
                <button onClick={() => setTab('csc')} className="text-xs font-bold text-indigo-700 cursor-pointer">
                  Manage All
                </button>
              </div>
              <div className="space-y-2.5">
                {dashboard.recentCsc.map((c) => (
                  <div key={c.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span className="font-mono">{c.reference_code}</span>
                      <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">{c.status}</span>
                    </div>
                    <p className="text-slate-600 mt-1">{c.customer_name} • {c.service_name}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Inquiries */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm">Recent Inquiries & MNP</h3>
                <button onClick={() => setTab('inquiries')} className="text-xs font-bold text-emerald-700 cursor-pointer">
                  Manage All
                </button>
              </div>
              <div className="space-y-2.5">
                {dashboard.recentInquiries.map((inq) => (
                  <div key={inq.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span>{inq.inquiry_type}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">{inq.status}</span>
                    </div>
                    <p className="text-slate-600 mt-1">{inq.customer_name} ({inq.phone})</p>
                    <p className="text-slate-500 truncate">{inq.subject}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: INVENTORY / PRODUCTS */}
      {tab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products by name, brand, category..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm"
              />
            </div>
            <button
              onClick={() =>
                setEditingProduct({
                  name: '',
                  brand: 'Vivo',
                  category: 'smartphone',
                  subcategory: '5G Smartphone',
                  price: '',
                  mrp: '',
                  stock_status: 'In Stock',
                  stock_qty: 10,
                  specs: '',
                  badge: '',
                  featured: false,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-orange-600 text-white text-sm font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price / MRP</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{p.name}</div>
                        <div className="text-xs text-slate-500">{p.brand} • {p.specs}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span className="font-semibold text-slate-700 capitalize">{p.category}</span>
                        <div className="text-slate-500">{p.subcategory}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-slate-900">₹{p.price.toLocaleString('en-IN')}</span>
                        <span className="text-xs text-slate-400 line-through ml-1.5">
                          ₹{p.mrp.toLocaleString('en-IN')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold ${
                            p.stock_status === 'In Stock'
                              ? 'bg-emerald-100 text-emerald-700'
                              : p.stock_status === 'Low Stock'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {p.stock_status} ({p.stock_qty})
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => setEditingProduct({ ...p, featured: Boolean(p.featured) })}
                          className="p-2 rounded-lg text-slate-600 hover:bg-slate-200 cursor-pointer"
                          title="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteProduct(p.id)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: REPAIR LAB */}
      {tab === 'repairs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg text-slate-900">Repairing Lab Tickets</h2>
            <button
              onClick={() =>
                setEditingRepair({
                  customer_name: '',
                  phone: '',
                  device_brand: 'Vivo',
                  device_model: '',
                  issue_type: 'Display & Folder Replacement',
                  issue_description: '',
                  estimated_cost: '',
                  status: 'Pending',
                  admin_notes: '',
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Walk-In Repair Ticket
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {repairs.map((r) => (
              <div key={r.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-extrabold text-base text-slate-900">{r.ticket_code}</span>
                    <span className="text-sm font-bold text-indigo-900">{r.customer_name}</span>
                    <span className="text-xs text-slate-500">({r.phone})</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-800">
                    {r.device_brand} {r.device_model} — <span className="text-orange-700">{r.issue_type}</span>
                  </p>
                  {r.issue_description && <p className="text-xs text-slate-600">{r.issue_description}</p>}
                  {r.admin_notes && (
                    <p className="text-xs text-emerald-700 font-medium">Lab Note: {r.admin_notes}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {r.estimated_cost !== null && (
                    <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-900 font-bold text-xs">
                      ₹{r.estimated_cost}
                    </span>
                  )}
                  <select
                    value={r.status}
                    onChange={(e) => quickUpdateRepairStatus(r, e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-slate-50"
                  >
                    {REPAIR_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => setEditingRepair({ ...r, estimated_cost: r.estimated_cost ?? '' })}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={async () => {
                      if (!window.confirm(`Delete ticket ${r.ticket_code}?`)) return;
                      await api.adminDeleteRepair(r.id);
                      loadAllAdminData();
                    }}
                    className="p-2 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: CSC REQUESTS */}
      {tab === 'csc' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg text-slate-900">Grahak Seva Kendra (CSC) Applications</h2>
            <button
              onClick={() =>
                setEditingCsc({
                  customer_name: '',
                  phone: '',
                  service_category: 'Identity Cards',
                  service_name: 'PAN Card (New / Correction / e-PAN)',
                  documents_note: '',
                  fee: '',
                  status: 'Received',
                  admin_notes: '',
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-white text-sm font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New CSC Application
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {cscRequests.map((c) => (
              <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-extrabold text-base text-slate-900">{c.reference_code}</span>
                    <span className="text-sm font-bold text-indigo-900">{c.customer_name}</span>
                    <span className="text-xs text-slate-500">({c.phone})</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-800">
                    {c.service_name} <span className="text-xs text-slate-500">({c.service_category})</span>
                  </p>
                  {c.documents_note && <p className="text-xs text-slate-600">Docs: {c.documents_note}</p>}
                  {c.admin_notes && <p className="text-xs text-indigo-700 font-medium">Desk Note: {c.admin_notes}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {c.fee !== null && (
                    <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-900 font-bold text-xs">
                      Fee: ₹{c.fee}
                    </span>
                  )}
                  <select
                    value={c.status}
                    onChange={(e) => quickUpdateCscStatus(c, e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-slate-50"
                  >
                    {CSC_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => setEditingCsc({ ...c, fee: c.fee ?? '' })}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={async () => {
                      if (!window.confirm(`Delete CSC request ${c.reference_code}?`)) return;
                      await api.adminDeleteCsc(c.id);
                      loadAllAdminData();
                    }}
                    className="p-2 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: INQUIRIES & MNP */}
      {tab === 'inquiries' && (
        <div className="space-y-3">
          <h2 className="font-bold text-lg text-slate-900">Customer Inquiries, Product Orders & Airtel MNP Requests</h2>
          {inquiries.map((inq) => (
            <div key={inq.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                    {inq.inquiry_type}
                  </span>
                  <span className="font-bold text-slate-900 text-sm">{inq.customer_name}</span>
                  <span className="text-xs text-slate-500">({inq.phone})</span>
                </div>
                {inq.subject && <p className="text-sm font-semibold text-slate-800">{inq.subject}</p>}
                {inq.message && <p className="text-xs text-slate-600">{inq.message}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`https://wa.me/91${inq.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                    `Namaste ${inq.customer_name} ji, Shree Ram Mobile Shop (Nawa Bazar) responding to your ${inq.inquiry_type} inquiry.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp Reply
                </a>
                <select
                  value={inq.status}
                  onChange={(e) => quickUpdateInquiry(inq, e.target.value, inq.admin_notes)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-slate-50"
                >
                  {INQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <button
                  onClick={async () => {
                    if (!window.confirm('Delete this inquiry?')) return;
                    await api.adminDeleteInquiry(inq.id);
                    loadAllAdminData();
                  }}
                  className="p-2 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB: SERVICES CATALOG */}
      {tab === 'services' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg text-slate-900">Repair, CSC & Banking Services Catalog</h2>
            <button
              onClick={() =>
                setEditingService({
                  pillar: 'repair',
                  category: 'Chip-Level & Motherboard',
                  title: '',
                  description: '',
                  price_label: '',
                  turnaround: 'Same Day',
                  is_active: true,
                  sort_order: 30,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-orange-600 text-white text-sm font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Service
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map((s) => (
              <div key={s.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {s.pillar}
                    </span>
                    <span className="text-slate-500">{s.category}</span>
                    {!s.is_active && (
                      <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold">Hidden</span>
                    )}
                  </div>
                  <h4 className="font-bold text-slate-900">{s.title}</h4>
                  <p className="text-xs text-slate-600">{s.description}</p>
                  <p className="text-xs font-semibold text-emerald-700 pt-1">
                    {s.price_label} • {s.turnaround}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setEditingService({ ...s, is_active: Boolean(s.is_active) })}
                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={async () => {
                      if (!window.confirm('Delete this service?')) return;
                      await api.adminDeleteService(s.id);
                      loadAllAdminData();
                      onSettingsChanged?.();
                    }}
                    className="p-2 rounded-lg hover:bg-red-50 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: STORE SETTINGS & SECURITY */}
      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={saveStoreSettings} className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-lg text-slate-900">Store Information & Live Banner</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { key: 'shop_name', label: 'Shop Name' },
                { key: 'shop_name_hindi', label: 'Shop Name (Hindi)' },
                { key: 'proprietor', label: 'Proprietor / Owner' },
                { key: 'phone', label: 'Phone Display' },
                { key: 'whatsapp', label: 'WhatsApp Number (digits with 91)' },
                { key: 'email', label: 'Email' },
                { key: 'opening_hours', label: 'Opening Hours' },
                { key: 'hero_badge', label: 'Hero Top Badge' },
              ].map((f) => (
                <div key={f.key}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{f.label}</label>
                  <input
                    value={storeSettings[f.key] || ''}
                    onChange={(e) => setStoreSettings({ ...storeSettings, [f.key]: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              ))}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Subtitle</label>
              <input
                value={storeSettings.subtitle || ''}
                onChange={(e) => setStoreSettings({ ...storeSettings, subtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline</label>
              <input
                value={storeSettings.tagline || ''}
                onChange={(e) => setStoreSettings({ ...storeSettings, tagline: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Address</label>
              <input
                value={storeSettings.address || ''}
                onChange={(e) => setStoreSettings({ ...storeSettings, address: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Top Announcement Banner</label>
              <textarea
                rows={2}
                value={storeSettings.announcement_banner || ''}
                onChange={(e) => setStoreSettings({ ...storeSettings, announcement_banner: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-orange-600 text-white text-sm font-bold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Store Settings
            </button>
          </form>

          <div className="space-y-5">
            <form onSubmit={saveUsername} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="font-bold text-lg text-slate-900">Admin Username</h2>
                <p className="text-xs text-slate-500 mt-1">Add a username to sign in with your existing password. Email sign-in and password resets still work.</p>
              </div>
              <div>
                <label htmlFor="admin-new-username" className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
                <input
                  id="admin-new-username"
                  aria-describedby="admin-username-help"
                  required
                  minLength={3}
                  maxLength={32}
                  autoCapitalize="none"
                  spellCheck={false}
                  value={usernameDraft ?? user.username}
                  onChange={(event) => { setUsernameDraft(event.target.value); setUsernameStatus(null); }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
                <p id="admin-username-help" className="mt-1 text-xs text-slate-500">Use 3–32 letters, numbers, dots, underscores, or hyphens. Start with a letter or number.</p>
              </div>
              {usernameStatus && <p role={usernameStatus.error ? 'alert' : 'status'} className={`text-xs font-semibold ${usernameStatus.error ? 'text-red-700' : 'text-emerald-700'}`}>{usernameStatus.text}</p>}
              <button type="submit" disabled={savingUsername} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-white text-sm font-bold cursor-pointer disabled:opacity-60">
                <Save className="w-4 h-4" />
                {savingUsername ? 'Saving Username...' : 'Save Username'}
              </button>
            </form>

            <form onSubmit={changePassword} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 h-fit">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-orange-600" />
                  <h2 className="font-bold text-lg text-slate-900">Change Admin Password</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowChangePwd((v) => !v)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 cursor-pointer"
                >
                  {showChangePwd ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showChangePwd ? 'Hide' : 'Show'}
                </button>
              </div>

              {pwdStatus && (
                <div
                  className={`p-3 rounded-xl border text-xs font-medium ${
                    pwdStatus.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}
                >
                  {pwdStatus.text}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password</label>
                <input
                  type={showChangePwd ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">New Password (min 6 chars)</label>
                <input
                  type={showChangePwd ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password</label>
                <input
                  type={showChangePwd ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={pwdForm.confirmPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={updatingPwd}
                className="w-full py-2.5 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                {updatingPwd ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PRODUCT */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <form
            onSubmit={saveProduct}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">{editingProduct.id ? 'Edit Product' : 'Add New Product'}</h3>
              <button type="button" onClick={() => setEditingProduct(null)} className="p-1 rounded hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-semibold mb-1">Product Name *</label>
                <input
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Brand *</label>
                <input
                  required
                  value={editingProduct.brand}
                  onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category *</label>
                <select
                  value={editingProduct.category}
                  onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  <option value="smartphone">Smartphone</option>
                  <option value="keypad">Keypad Phone</option>
                  <option value="accessory">Accessory / Gadget</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Subcategory *</label>
                <input
                  required
                  value={editingProduct.subcategory}
                  onChange={(e) => setEditingProduct({ ...editingProduct, subcategory: e.target.value })}
                  placeholder="5G Smartphone / Power & Charging"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Stock Status</label>
                <select
                  value={editingProduct.stock_status}
                  onChange={(e) => setEditingProduct({ ...editingProduct, stock_status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Low Stock">Low Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Selling Price (₹) *</label>
                <input
                  required
                  type="number"
                  value={editingProduct.price}
                  onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">MRP (₹)</label>
                <input
                  type="number"
                  value={editingProduct.mrp}
                  onChange={(e) => setEditingProduct({ ...editingProduct, mrp: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Stock Qty</label>
                <input
                  type="number"
                  value={editingProduct.stock_qty}
                  onChange={(e) => setEditingProduct({ ...editingProduct, stock_qty: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Badge (Optional)</label>
                <input
                  value={editingProduct.badge}
                  onChange={(e) => setEditingProduct({ ...editingProduct, badge: e.target.value })}
                  placeholder="Best Seller / New"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold mb-1">Specs / Highlights</label>
                <textarea
                  rows={2}
                  value={editingProduct.specs}
                  onChange={(e) => setEditingProduct({ ...editingProduct, specs: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <label className="col-span-2 flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={Boolean(editingProduct.featured)}
                  onChange={(e) => setEditingProduct({ ...editingProduct, featured: e.target.checked })}
                />
                Feature on Home Page
              </label>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-sm cursor-pointer">
              Save Product
            </button>
          </form>
        </div>
      )}

      {/* MODAL: REPAIR */}
      {editingRepair && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <form onSubmit={saveRepair} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">
                {editingRepair.id ? `Edit Repair ${editingRepair.ticket_code}` : 'New Walk-In Repair Ticket'}
              </h3>
              <button type="button" onClick={() => setEditingRepair(null)} className="p-1 rounded hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Customer Name *</label>
                <input required value={editingRepair.customer_name} onChange={(e) => setEditingRepair({ ...editingRepair, customer_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Phone *</label>
                <input required value={editingRepair.phone} onChange={(e) => setEditingRepair({ ...editingRepair, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Brand *</label>
                <input required value={editingRepair.device_brand} onChange={(e) => setEditingRepair({ ...editingRepair, device_brand: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Model *</label>
                <input required value={editingRepair.device_model} onChange={(e) => setEditingRepair({ ...editingRepair, device_model: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold mb-1">Issue Type *</label>
                <input required value={editingRepair.issue_type} onChange={(e) => setEditingRepair({ ...editingRepair, issue_type: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Estimated Cost (₹)</label>
                <input type="number" value={editingRepair.estimated_cost} onChange={(e) => setEditingRepair({ ...editingRepair, estimated_cost: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Status</label>
                <select value={editingRepair.status} onChange={(e) => setEditingRepair({ ...editingRepair, status: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
                  {REPAIR_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold mb-1">Issue Description</label>
                <textarea rows={2} value={editingRepair.issue_description} onChange={(e) => setEditingRepair({ ...editingRepair, issue_description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold mb-1">Technician Note (Visible on Tracker)</label>
                <textarea rows={2} value={editingRepair.admin_notes} onChange={(e) => setEditingRepair({ ...editingRepair, admin_notes: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-orange-600 text-white font-bold text-sm cursor-pointer">
              Save Repair Ticket
            </button>
          </form>
        </div>
      )}

      {/* MODAL: CSC */}
      {editingCsc && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <form onSubmit={saveCsc} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">
                {editingCsc.id ? `Edit CSC ${editingCsc.reference_code}` : 'New CSC Application'}
              </h3>
              <button type="button" onClick={() => setEditingCsc(null)} className="p-1 rounded hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Applicant Name *</label>
                <input required value={editingCsc.customer_name} onChange={(e) => setEditingCsc({ ...editingCsc, customer_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Phone *</label>
                <input required value={editingCsc.phone} onChange={(e) => setEditingCsc({ ...editingCsc, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <input value={editingCsc.service_category} onChange={(e) => setEditingCsc({ ...editingCsc, service_category: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Status</label>
                <select value={editingCsc.status} onChange={(e) => setEditingCsc({ ...editingCsc, status: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
                  {CSC_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold mb-1">Service Name *</label>
                <input required value={editingCsc.service_name} onChange={(e) => setEditingCsc({ ...editingCsc, service_name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Fee (₹)</label>
                <input type="number" value={editingCsc.fee} onChange={(e) => setEditingCsc({ ...editingCsc, fee: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold mb-1">Documents Submitted</label>
                <textarea rows={2} value={editingCsc.documents_note} onChange={(e) => setEditingCsc({ ...editingCsc, documents_note: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold mb-1">Desk Update (Visible on Tracker)</label>
                <textarea rows={2} value={editingCsc.admin_notes} onChange={(e) => setEditingCsc({ ...editingCsc, admin_notes: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-900 text-white font-bold text-sm cursor-pointer">
              Save CSC Application
            </button>
          </form>
        </div>
      )}

      {/* MODAL: SERVICE */}
      {editingService && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <form onSubmit={saveService} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">{editingService.id ? 'Edit Service' : 'Add Service'}</h3>
              <button type="button" onClick={() => setEditingService(null)} className="p-1 rounded hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Pillar *</label>
                <select value={editingService.pillar} onChange={(e) => setEditingService({ ...editingService, pillar: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
                  <option value="repair">Repairing Lab</option>
                  <option value="csc">Grahak Seva Kendra (CSC)</option>
                  <option value="banking">Banking & Airtel MNP</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category *</label>
                <input required value={editingService.category} onChange={(e) => setEditingService({ ...editingService, category: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold mb-1">Title *</label>
                <input required value={editingService.title} onChange={(e) => setEditingService({ ...editingService, title: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Price Label</label>
                <input value={editingService.price_label} onChange={(e) => setEditingService({ ...editingService, price_label: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Turnaround Time</label>
                <input value={editingService.turnaround} onChange={(e) => setEditingService({ ...editingService, turnaround: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea rows={3} value={editingService.description} onChange={(e) => setEditingService({ ...editingService, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <label className="col-span-2 flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={Boolean(editingService.is_active)} onChange={(e) => setEditingService({ ...editingService, is_active: e.target.checked })} />
                Visible on Public Website
              </label>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-sm cursor-pointer">
              Save Service
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
