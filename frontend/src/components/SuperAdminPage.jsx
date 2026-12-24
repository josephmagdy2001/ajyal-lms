import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Users,
  GraduationCap,
  Link2,
  Unlink,
  LogOut,
  Search,
  Lock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  LayoutDashboard,
  Pencil,
  X,
  Menu,
  Star,
  Flame,
  TrendingUp,
  Eye,
  FileText,
  BookOpen,
  Heart,
  Trophy,
  User,
  XCircle,
  Clock,
  Calendar,
  Gamepad2,
  Activity
} from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { GAMES_META } from '../data/gamesCatalog';
import { api } from '../services/api';
import QuestionReportModal from './QuestionReportModal';
import CertificateShowcase, { formatGradeArabic } from './CertificateShowcase';

const formatDateTimeAr = (val) => {
  if (!val) return 'غير مسجل';
  try {
    return new Date(val).toLocaleString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(val);
  }
};

const GRADE_LABELS = {
  kg1: 'KG 1',
  kg2: 'KG 2',
  primary_1: 'الأول الابتدائي',
  primary_2: 'الثاني الابتدائي',
  primary_3: 'الثالث الابتدائي',
  primary_4: 'الرابع الابتدائي',
  primary_5: 'الخامس الابتدائي',
  primary_6: 'السادس الابتدائي',
  prep_1: 'الأول الإعدادي',
  prep_2: 'الثاني الإعدادي',
  prep_3: 'الثالث الإعدادي',
  sec_1: 'الأول الثانوي',
  sec_2: 'الثاني الثانوي',
  sec_3: 'الثالث الثانوي',
};

export default function SuperAdminPage({ onBackToSite }) {
  const [token, setToken] = useState(() => localStorage.getItem('ajyal_admin_token') || '');
  const [adminUser, setAdminUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ajyal_admin_user') || 'null');
    } catch {
      return null;
    }
  });

  // Login form
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'students' | 'parents' | 'link'
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [parents, setParents] = useState([]);
  const [stats, setStats] = useState({
    total_students: 0,
    total_parents: 0,
    total_links: 0,
    total_points: 0,
    avg_streak: 0,
    stage_breakdown: { kg: 0, primary: 0, prep: 0, secondary: 0 },
  });
  const [loadingData, setLoadingData] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [parentSearch, setParentSearch] = useState('');

  // Link form
  const [selectedParentId, setSelectedParentId] = useState('');
  const [studentCodeInput, setStudentCodeInput] = useState('');
  const [actionMsg, setActionMsg] = useState({ type: '', text: '' });
  const [linking, setLinking] = useState(false);
  const toastTimerRef = React.useRef(null);

  const showActionToast = (type, text) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setActionMsg({ type, text });
    toastTimerRef.current = setTimeout(() => {
      setActionMsg({ type: '', text: '' });
    }, 4000);
  };

  // Edit User Modal
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '', grade: 'primary_4', password: '' });
  const [savingEdit, setSavingEdit] = useState(false);

  // Visit Student Profile state
  const [visitedStudent, setVisitedStudent] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [reportAttempt, setReportAttempt] = useState(null);

  const handleVisitStudentProfile = async (studentId) => {
    setLoadingProfile(true);
    const res = await api.adminGetStudentProfile(token, studentId);
    setLoadingProfile(false);
    if (res?.success && res.student) {
      setVisitedStudent(res.student);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      showActionToast('error', res?.message || 'تعذر فتح بروفايل الطالب');
    }
  };

  const loadDashboard = async (activeToken = token, notifyRefresh = false) => {
    if (!activeToken) return;
    setLoadingData(true);
    const res = await api.adminGetDashboard(activeToken);
    setLoadingData(false);
    if (res?.success) {
      setStudents(res.students || []);
      setParents(res.parents || []);
      setStats(
        res.stats || {
          total_students: 0,
          total_parents: 0,
          total_links: 0,
          total_points: 0,
          avg_streak: 0,
          stage_breakdown: { kg: 0, primary: 0, prep: 0, secondary: 0 },
        }
      );
      if (!selectedParentId && res.parents?.length > 0) {
        setSelectedParentId(String(res.parents[0].id));
      }
      if (notifyRefresh) {
        showActionToast('success', 'تم تحديث بيانات لوحة الإدارة بنجاح');
      }
    } else if (res?.message?.includes('غير مصرح') || res?.message?.includes('Unauthenticated')) {
      handleAdminLogout();
    }
  };

  useEffect(() => {
    if (token) {
      loadDashboard(token);
    }
  }, [token]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const res = await api.adminLogin(loginId.trim(), password);
    setAuthLoading(false);

    if (res?.success && res.token) {
      setToken(res.token);
      setAdminUser(res.user);
      localStorage.setItem('ajyal_admin_token', res.token);
      localStorage.setItem('ajyal_admin_user', JSON.stringify(res.user));
    } else {
      setAuthError(res?.message || 'بيانات الدخول غير صحيحة');
    }
  };

  const handleAdminLogout = () => {
    setToken('');
    setAdminUser(null);
    localStorage.removeItem('ajyal_admin_token');
    localStorage.removeItem('ajyal_admin_user');
  };

  const handleLinkStudent = async (e) => {
    e.preventDefault();
    if (!selectedParentId || !studentCodeInput.trim()) return;
    setLinking(true);
    setActionMsg({ type: '', text: '' });

    const res = await api.adminLinkStudent(token, Number(selectedParentId), studentCodeInput.trim().toUpperCase());
    setLinking(false);

    if (res?.success) {
      showActionToast('success', res.message || 'تم ربط الطالب بولي الأمر بنجاح');
      setStudentCodeInput('');
      await loadDashboard();
    } else {
      showActionToast('error', res?.message || 'تعذر ربط الطالب');
    }
  };

  const handleUnlink = async (parentId, studentId) => {
    const res = await api.adminUnlinkStudent(token, parentId, studentId);
    if (res?.success) {
      showActionToast('success', res.message || 'تم فك ربط الطالب بنجاح');
      await loadDashboard();
    } else {
      showActionToast('error', res?.message || 'تعذر فك الربط');
    }
  };

  const openEditModal = (user, roleType) => {
    setEditingUser({ ...user, roleType });
    setEditForm({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      grade: user.grade || 'primary_4',
      password: '',
    });
  };

  const handleSaveUserEdit = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setSavingEdit(true);
    const payload = {
      name: editForm.name,
      email: editForm.email,
      phone: editForm.phone,
      grade: editingUser.roleType === 'student' ? editForm.grade : null,
    };
    if (editForm.password.trim()) {
      payload.password = editForm.password.trim();
    }

    const res = await api.adminUpdateUser(token, editingUser.id, payload);
    setSavingEdit(false);

    if (res?.success) {
      showActionToast(
        'success',
        `تم تحديث بيانات ${editingUser.roleType === 'student' ? 'الطالب' : 'ولي الأمر'} بنجاح`
      );
      setEditingUser(null);
      await loadDashboard();
    } else {
      showActionToast('error', res?.message || 'تعذر تحديث البيانات');
    }
  };

  const filteredStudents = students.filter((s) => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (s.name || '').toLowerCase().includes(q) ||
      (s.student_code || '').toLowerCase().includes(q) ||
      (s.email || '').toLowerCase().includes(q) ||
      (s.phone || '').toLowerCase().includes(q)
    );
  });

  const filteredParents = parents.filter((p) => {
    const q = parentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (p.name || '').toLowerCase().includes(q) ||
      (p.email || '').toLowerCase().includes(q) ||
      (p.phone || '').toLowerCase().includes(q)
    );
  });

  if (!token) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-900 flex items-center justify-center p-4 font-readex text-slate-800" dir="rtl">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-emerald-500/20 p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-lg">
              <ShieldCheck className="w-9 h-9" />
            </div>
            <h1 className="text-2xl font-black text-slate-900">بوابة السوبر أدمن</h1>
            <p className="text-xs text-slate-500">
              لوحة إدارة مالك منصة أجيال • محمية بنظام حظر المحاولات المتدرج
            </p>
          </div>

          {authError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">البريد الإلكتروني للسوبر أدمن</label>
              <input
                type="text"
                required
                dir="ltr"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="admin@ajyal.edu.eg"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-left"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">كلمة المرور</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pr-10 pl-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-sm shadow-md transition disabled:opacity-60"
            >
              {authLoading ? 'جاري التحقق...' : 'دخول لوحة السوبر أدمن'}
            </button>
          </form>

          <button
            type="button"
            onClick={onBackToSite}
            className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى المنصة الرئيسية</span>
          </button>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'overview', label: 'الرئيسية والإحصائيات', icon: LayoutDashboard, badge: null },
    { id: 'students', label: 'قسم الطلاب', icon: GraduationCap, badge: students.length },
    { id: 'parents', label: 'قسم أولياء الأمور', icon: Users, badge: parents.length },
    { id: 'link', label: 'ربط طالب بولي أمر', icon: Link2, badge: stats.total_links },
  ];

  const totalStudentsCount = Math.max(1, stats.total_students || 1);
  const stageBars = [
    { label: 'المرحلة الابتدائية', count: stats.stage_breakdown?.primary || 0, color: 'from-emerald-500 to-teal-500' },
    { label: 'المرحلة الإعدادية', count: stats.stage_breakdown?.prep || 0, color: 'from-blue-500 to-indigo-500' },
    { label: 'المرحلة الثانوية', count: stats.stage_breakdown?.secondary || 0, color: 'from-amber-500 to-orange-500' },
    { label: 'رياض الأطفال (KG)', count: stats.stage_breakdown?.kg || 0, color: 'from-rose-500 to-pink-500' },
  ];

  return (
    <div className="min-h-screen bg-slate-100 font-readex text-slate-800 flex" dir="rtl">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* Animated Premium Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 right-0 h-screen w-72 bg-gradient-to-b from-slate-950 via-slate-900 to-emerald-950 text-white z-50 flex flex-col justify-between shadow-2xl transition-transform duration-300 ease-out ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-sm font-black tracking-tight">إدارة أجيال</h1>
                <p className="text-[11px] text-emerald-300 font-semibold">Super Admin Panel</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg bg-white/10 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setVisitedStudent(null);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/30 translate-x-[-4px]'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== null && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        isActive ? 'bg-white/20 text-white' : 'bg-white/10 text-emerald-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-white/10 space-y-2.5">
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="text-xs font-bold text-white truncate">{adminUser?.name || 'مالك المنصة'}</div>
            <div className="text-[10px] text-emerald-300 truncate" dir="ltr">{adminUser?.email}</div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onBackToSite}
              className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition"
            >
              عرض المنصة
            </button>
            <button
              onClick={handleAdminLogout}
              className="py-2 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-xs font-bold flex items-center justify-center gap-1 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-sm sm:text-lg font-black text-slate-900">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h2>
          </div>

          <button
            onClick={() => loadDashboard(token, true)}
            className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            <span>تحديث البيانات</span>
          </button>
        </header>

        <main className="p-4 sm:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {actionMsg.text && (
            <div
              className={`fixed top-5 right-5 z-[60] max-w-sm w-[calc(100%-2.5rem)] p-4 rounded-2xl border text-xs sm:text-sm font-bold flex items-center justify-between gap-3 shadow-2xl backdrop-blur-md transition-all duration-300 ${
                actionMsg.type === 'success'
                  ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-100'
                  : 'bg-rose-950/95 border-rose-500/50 text-rose-100'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {actionMsg.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                )}
                <span>{actionMsg.text}</span>
              </div>
              <button
                onClick={() => setActionMsg({ type: '', text: '' })}
                className="opacity-70 hover:opacity-100 flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {visitedStudent ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => setVisitedStudent(null)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold text-xs sm:text-sm border border-slate-200 shadow-2xs transition"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>العودة إلى قائمة الطلاب</span>
                </button>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                  معاينة بروفايل الطالب (صلاحية السوبر أدمن)
                </span>
              </div>

              {/* Student Profile Hero Card */}
              <div className="bg-gradient-to-br from-emerald-800 via-emerald-900 to-slate-900 rounded-3xl p-5 sm:p-8 text-white shadow-xl">
                <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
                  <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-right">
                    <div className="w-24 h-24 rounded-3xl bg-white/10 border-4 border-emerald-400/50 overflow-hidden flex items-center justify-center shadow-lg flex-shrink-0">
                      {visitedStudent.profile_image ? (
                        <img src={visitedStudent.profile_image} alt={visitedStudent.name} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-12 h-12 text-emerald-200" />
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <h2 className="text-xl sm:text-2xl font-black">{visitedStudent.name}</h2>
                      <p className="text-xs text-emerald-200">
                        {formatGradeArabic(visitedStudent.grade)} • <span dir="ltr">{visitedStudent.email}</span> • {visitedStudent.phone}
                      </p>
                      <div className="inline-flex items-center gap-2 bg-white/15 px-3 py-1 rounded-xl border border-white/20 text-xs font-mono font-bold">
                        كود الطالب: {visitedStudent.student_code}
                      </div>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-[11px]">
                        <span className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-lg border border-white/15 text-emerald-100">
                          <Calendar className="w-3.5 h-3.5 text-emerald-300" />
                          <span>تاريخ الإنشاء: {formatDateTimeAr(visitedStudent.created_at)}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-lg border border-white/15 text-amber-100">
                          <Clock className="w-3.5 h-3.5 text-amber-300" />
                          <span>
                            آخر تسجيل دخول: {visitedStudent.last_login_at ? formatDateTimeAr(visitedStudent.last_login_at) : 'لم يسجل دخول بعد'}
                          </span>
                        </span>
                      </div>
                      {(visitedStudent.linked_parents || []).length > 0 && (
                        <p className="text-[11px] text-amber-200 font-bold">
                          ولي الأمر المربوط: {visitedStudent.linked_parents.map((p) => p.name).join(' ، ')}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 gap-3 w-full md:w-auto">
                    <div className="bg-white/10 border border-white/15 rounded-2xl p-3 text-center">
                      <Star className="w-4 h-4 text-amber-300 mx-auto mb-1" />
                      <div className="text-lg font-black">{visitedStudent.points ?? 0}</div>
                      <div className="text-[10px] text-emerald-200">نقاط التميز</div>
                    </div>
                    <div className="bg-white/10 border border-white/15 rounded-2xl p-3 text-center">
                      <Flame className="w-4 h-4 text-orange-300 mx-auto mb-1" />
                      <div className="text-lg font-black">{visitedStudent.streak_days ?? 0} يوم</div>
                      <div className="text-[10px] text-emerald-200">حماس متواصل</div>
                    </div>
                    <div className="bg-white/10 border border-white/15 rounded-2xl p-3 text-center">
                      <BookOpen className="w-4 h-4 text-cyan-300 mx-auto mb-1" />
                      <div className="text-lg font-black">{visitedStudent.completed_lessons_count ?? 0}</div>
                      <div className="text-[10px] text-emerald-200">دروس مكتملة</div>
                    </div>
                    <div className="bg-white/10 border border-white/15 rounded-2xl p-3 text-center">
                      <Trophy className="w-4 h-4 text-yellow-300 mx-auto mb-1" />
                      <div className="text-lg font-black">{visitedStudent.overall_percentage ?? 0}%</div>
                      <div className="text-[10px] text-emerald-200">معدل التميز</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Favorite Games & Lesson Attempts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                    <span>الألعاب المفضلة ({(visitedStudent.favorite_games || []).length})</span>
                  </h3>
                  {(visitedStudent.favorite_games || []).length === 0 ? (
                    <p className="text-xs text-slate-400">لا توجد ألعاب مفضلة مسجلة لهذا الطالب.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {GAMES_META.filter((g) => (visitedStudent.favorite_games || []).includes(g.id)).map((g) => (
                        <span key={g.id} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
                          <FontAwesomeIcon icon={g.faIcon} className="text-emerald-600" />
                          <span>{g.title}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <span>سجلات اختبارات الدروس ({(visitedStudent.attempts || []).length})</span>
                  </h3>
                  {(visitedStudent.attempts || []).length === 0 ? (
                    <p className="text-xs text-slate-400">لم يكمل الطالب اختبارات دروس بعد.</p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {visitedStudent.attempts.map((att, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 truncate">{att.subject_name} - {att.lesson_title}</div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                              <span className="text-emerald-700 font-bold inline-flex items-center gap-0.5"><CheckCircle2 className="w-3 h-3" /> {att.score}</span>
                              <span className="text-rose-600 font-bold inline-flex items-center gap-0.5"><XCircle className="w-3 h-3" /> {Math.max(0, (att.total_questions || 10) - (att.score || 0))}</span>
                              <span>({att.percentage}%)</span>
                            </div>
                          </div>
                          <button
                            onClick={() => setReportAttempt(att)}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] flex-shrink-0"
                          >
                            تقرير الأسئلة
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Game Points Log & Excellence/Activity Report (Matching Student & Parent Dashboards) */}
              {(() => {
                const studentActivities = visitedStudent.activities || [];
                const gameActivities = studentActivities.filter((a) => a.activity_type === 'game');
                return (
                  <div className="space-y-5">
                    {/* Game Points Log */}
                    <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                          <Gamepad2 className="w-4 h-4 text-emerald-600" />
                          <span>سجل الألعاب والنقاط ({gameActivities.length})</span>
                        </h3>
                        <span className="text-[11px] font-bold text-slate-400">الأحدث أولاً</span>
                      </div>
                      {gameActivities.length === 0 ? (
                        <p className="text-xs text-slate-400">لم يسجل الطالب نقاط ألعاب حتى الآن.</p>
                      ) : (
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {gameActivities.map((act, idx) => (
                            <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                              <div className="min-w-0">
                                <div className="font-bold text-slate-900 truncate">{act.title}</div>
                                <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                                  {act.notes && <span>{act.notes}</span>}
                                  <span className="inline-flex items-center gap-1 text-slate-400">
                                    <Clock className="w-3 h-3" />
                                    {formatDateTimeAr(act.created_at)}
                                  </span>
                                </div>
                              </div>
                              <span className="font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                                +{act.points_earned ?? act.points ?? 0} نقطة
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Full Excellence & Activity Report */}
                    <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-4">
                      <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-emerald-600" />
                        <span>إحصائيات التميز والنشاط — {visitedStudent.name}</span>
                      </h3>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                          <div className="text-xs text-emerald-700 font-bold">معدل التميز</div>
                          <div className="text-xl font-black text-emerald-900 mt-1">{visitedStudent.overall_percentage ?? 0}%</div>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-orange-50 border border-orange-200 text-center">
                          <div className="text-xs text-orange-700 font-bold">يوم الحماس</div>
                          <div className="text-xl font-black text-orange-900 mt-1">{visitedStudent.streak_days ?? 0} يوم</div>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-center">
                          <div className="text-xs text-amber-700 font-bold">إجمالي النقاط</div>
                          <div className="text-xl font-black text-amber-900 mt-1">{visitedStudent.points ?? 0}</div>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-center">
                          <div className="text-xs text-blue-700 font-bold">الدروس المكتملة</div>
                          <div className="text-xl font-black text-blue-900 mt-1">{visitedStudent.completed_lessons_count ?? 0}</div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-xs font-black text-slate-700">آخر الأنشطة والسجلات ({studentActivities.length})</h4>
                        {studentActivities.length === 0 ? (
                          <p className="text-xs text-slate-400">لا توجد أنشطة حديثة مسجلة بعد.</p>
                        ) : (
                          <div className="space-y-2 max-h-64 overflow-y-auto">
                            {studentActivities.map((act, idx) => (
                              <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                                <div className="min-w-0">
                                  <div className="font-bold text-slate-800">{act.title}</div>
                                  <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                                    <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-bold text-slate-600">
                                      {act.activity_type === 'game' ? 'لعبة تعليمية' : act.activity_type === 'lesson' ? 'اختبار درس' : 'نشاط'}
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-slate-400">
                                      <Clock className="w-3 h-3" />
                                      {formatDateTimeAr(act.created_at)}
                                    </span>
                                  </div>
                                </div>
                                <span className="font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                                  +{act.points_earned ?? act.points ?? 0} نقطة
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}

              <CertificateShowcase
                studentName={visitedStudent.name}
                studentCode={visitedStudent.student_code}
                grade={visitedStudent.grade}
                avgPercentage={visitedStudent.overall_percentage ?? 0}
              />
            </div>
          ) : activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                <div className="group bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500">إجمالي الطلاب</span>
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-3">{stats.total_students}</div>
                  <div className="text-[11px] text-emerald-600 font-bold mt-1 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    <span>مسجلين على المنصة</span>
                  </div>
                </div>

                <div className="group bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500">أولياء الأمور</span>
                    <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-3">{stats.total_parents}</div>
                  <div className="text-[11px] text-blue-600 font-bold mt-1">روابط نشطة: {stats.total_links}</div>
                </div>

                <div className="group bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500">إجمالي النقاط</span>
                    <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Star className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-3">{stats.total_points || 0}</div>
                  <div className="text-[11px] text-amber-600 font-bold mt-1">نقاط التميز التراكمية</div>
                </div>

                <div className="group bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500">متوسط الحماس</span>
                    <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Flame className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-3">{stats.avg_streak || 0} يوم</div>
                  <div className="text-[11px] text-orange-600 font-bold mt-1">بتوقيت القاهرة</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
                  <h3 className="text-base font-black text-slate-900">توزيع الطلاب حسب المراحل</h3>
                  <div className="space-y-3.5">
                    {stageBars.map((bar, i) => {
                      const pct = Math.round((bar.count / totalStudentsCount) * 100);
                      return (
                        <div key={i} className="space-y-1">
                          <div className="flex justify-between text-xs font-bold">
                            <span className="text-slate-700">{bar.label}</span>
                            <span className="text-slate-500">{bar.count} طالب ({pct}%)</span>
                          </div>
                          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full bg-gradient-to-r ${bar.color} transition-all duration-700`}
                              style={{ width: `${Math.max(pct, 6)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-7 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-black text-slate-900">أحدث الطلاب المسجلين على المنصة</h3>
                    <button
                      onClick={() => setActiveTab('students')}
                      className="text-xs font-bold text-emerald-700 hover:underline"
                    >
                      عرض الكل ←
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead>
                        <tr className="text-slate-400 border-b border-slate-100">
                          <th className="pb-2 font-bold">الطالب</th>
                          <th className="pb-2 font-bold">الكود</th>
                          <th className="pb-2 font-bold">الصف</th>
                          <th className="pb-2 font-bold">النقاط</th>
                          <th className="pb-2 font-bold">الحماس</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {students.slice(0, 6).map((st) => (
                          <tr key={st.id} className="hover:bg-slate-50/80 transition">
                            <td className="py-2.5 font-bold text-slate-800">{st.name}</td>
                            <td className="py-2.5 font-mono font-bold text-emerald-700">{st.student_code}</td>
                            <td className="py-2.5 text-slate-600">{GRADE_LABELS[st.grade] || st.grade || '-'}</td>
                            <td className="py-2.5 font-bold text-amber-600">{st.points ?? 0}</td>
                            <td className="py-2.5 font-bold text-orange-600">{st.streak_days ?? 0} يوم</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'students' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="ابحث عن طالب بالاسم، البريد، الهاتف، أو الكود..."
                    className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                <span className="text-xs font-bold text-slate-500">
                  عدد النتائج: {filteredStudents.length} طالب
                </span>
              </div>

              {/* Mobile Cards View (< md) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:hidden">
                {filteredStudents.map((st) => (
                  <div key={st.id} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-black text-slate-900">{st.name}</h3>
                        <p className="text-[11px] text-slate-500">{GRADE_LABELS[st.grade] || st.grade || '-'}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono text-[11px] font-black">
                        {st.student_code || 'بدون كود'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 space-y-0.5" dir="ltr">
                      <div className="text-right truncate">{st.email}</div>
                      <div className="text-right">{st.phone}</div>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-amber-600">{st.points ?? 0} نقطة</span>
                        <span className="font-bold text-orange-600">{st.streak_days ?? 0} يوم</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          onClick={() => handleVisitStudentProfile(st.id)}
                          disabled={loadingProfile}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-800 font-bold text-[11px] inline-flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>زيارة البروفايل</span>
                        </button>
                        <button
                          onClick={() => openEditModal(st, 'student')}
                          className="px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 font-bold text-[11px] inline-flex items-center gap-1"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>تعديل</span>
                        </button>
                        <button
                          onClick={() => {
                            setStudentCodeInput(st.student_code || '');
                            setActiveTab('link');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-[11px] inline-flex items-center gap-1"
                        >
                          <Link2 className="w-3 h-3" />
                          <span>ربط</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View (>= md) */}
              <div className="hidden md:block bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs sm:text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-black">الطالب</th>
                        <th className="px-4 py-3 font-black">الكود</th>
                        <th className="px-4 py-3 font-black">بيانات الدخول</th>
                        <th className="px-4 py-3 font-black">الصف</th>
                        <th className="px-4 py-3 font-black">النقاط / الحماس</th>
                        <th className="px-4 py-3 font-black">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredStudents.map((st) => (
                        <tr key={st.id} className="hover:bg-emerald-50/30 transition">
                          <td className="px-4 py-3 font-black text-slate-900">{st.name}</td>
                          <td className="px-4 py-3">
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono text-xs font-black">
                              {st.student_code || 'بدون كود'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600" dir="ltr">
                            <div className="text-right">{st.email}</div>
                            <div className="text-right text-slate-400">{st.phone}</div>
                          </td>
                          <td className="px-4 py-3 text-xs font-bold text-slate-700">
                            {GRADE_LABELS[st.grade] || st.grade || '-'}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <span className="font-bold text-amber-600 ml-2">{st.points ?? 0} نقطة</span>
                            <span className="font-bold text-orange-600">{st.streak_days ?? 0} يوم</span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <button
                                onClick={() => handleVisitStudentProfile(st.id)}
                                disabled={loadingProfile}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs inline-flex items-center gap-1 transition"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>زيارة البروفايل</span>
                              </button>
                              <button
                                onClick={() => openEditModal(st, 'student')}
                                className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs inline-flex items-center gap-1 transition"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>تعديل الدخول</span>
                              </button>
                              <button
                                onClick={() => {
                                  setStudentCodeInput(st.student_code || '');
                                  setActiveTab('link');
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs inline-flex items-center gap-1 transition"
                              >
                                <Link2 className="w-3.5 h-3.5" />
                                <span>ربط</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'parents' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
                  <input
                    type="text"
                    value={parentSearch}
                    onChange={(e) => setParentSearch(e.target.value)}
                    placeholder="ابحث عن ولي أمر بالاسم، البريد، أو الهاتف..."
                    className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                <span className="text-xs font-bold text-slate-500">
                  عدد النتائج: {filteredParents.length} ولي أمر
                </span>
              </div>

              <div className="space-y-3">
                {filteredParents.map((p) => (
                  <div key={p.id} className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs hover:shadow-md transition space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm sm:text-base font-black text-slate-900">{p.name}</h3>
                        <p className="text-xs text-slate-500" dir="ltr">{p.email} • {p.phone}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                          الطلاب المربوطون: {(p.linked_students || []).length}
                        </span>
                        <button
                          onClick={() => openEditModal(p, 'parent')}
                          className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs inline-flex items-center gap-1 transition"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>تعديل البيانات</span>
                        </button>
                      </div>
                    </div>

                    {(p.linked_students || []).length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                        {p.linked_students.map((st) => (
                          <div key={st.id} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                            <span className="font-bold text-slate-800">{st.name}</span>
                            <span className="font-mono text-emerald-700 font-bold">({st.student_code})</span>
                            <button
                              type="button"
                              onClick={() => handleUnlink(p.id, st.id)}
                              title="فك الربط"
                              className="text-rose-500 hover:text-rose-700"
                            >
                              <Unlink className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'link' && (
            <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-5">
              <div>
                <h2 className="text-lg font-black text-slate-900">إضافة وربط طالب بحساب ولي الأمر</h2>
                <p className="text-xs text-slate-500 mt-1">
                  بعد ربط كود الطالب بولي الأمر هنا، يتمكن ولي الأمر فوراً من البحث عن هذا الطالب وعرض تقاريره وشهاداته.
                </p>
              </div>

              <form onSubmit={handleLinkStudent} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">اختر ولي الأمر</label>
                  <select
                    value={selectedParentId}
                    onChange={(e) => setSelectedParentId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold"
                  >
                    {parents.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">كود الطالب الفريد</label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={studentCodeInput}
                    onChange={(e) => setStudentCodeInput(e.target.value.toUpperCase())}
                    placeholder="AJY-XXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-mono font-bold text-left"
                  />
                </div>

                <button
                  type="submit"
                  disabled={linking}
                  className="py-2.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm shadow-sm transition flex items-center justify-center gap-2"
                >
                  <Link2 className="w-4 h-4" />
                  <span>{linking ? 'جاري الربط...' : 'ربط الطالب بولي الأمر'}</span>
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Edit Student / Parent Login Credentials Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">
                تعديل بيانات {editingUser.roleType === 'student' ? 'الطالب' : 'ولي الأمر'}
              </h3>
              <button onClick={() => setEditingUser(null)} className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUserEdit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">الاسم بالكامل</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">البريد الإلكتروني للدخول</label>
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-left"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">رقم الهاتف (11 رقماً)</label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-left"
                />
              </div>

              {editingUser.roleType === 'student' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">الصف الدراسي</label>
                  <select
                    value={editForm.grade}
                    onChange={(e) => setEditForm({ ...editForm, grade: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold"
                  >
                    {Object.entries(GRADE_LABELS).map(([val, lbl]) => (
                      <option key={val} value={val}>{lbl}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  كلمة مرور جديدة (اتركه فارغاً للإبقاء على الحالية)
                </label>
                <input
                  type="password"
                  value={editForm.password}
                  onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm transition"
                >
                  {savingEdit ? 'جاري الحفظ...' : 'حفظ التعديلات'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <QuestionReportModal
        isOpen={Boolean(reportAttempt)}
        onClose={() => setReportAttempt(null)}
        attempt={reportAttempt}
      />
    </div>
  );
}
