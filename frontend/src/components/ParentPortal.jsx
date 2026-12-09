import React, { useState } from 'react';
import { 
  Users, 
  TrendingUp, 
  Award, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Star, 
  ShieldCheck, 
  Plus, 
  CreditCard, 
  Sparkles, 
  Target, 
  BookOpen, 
  Flame,
  ArrowUpRight,
  ChevronLeft,
  Search,
  KeyRound,
  Heart,
  Download,
  User,
  Lock,
  LogIn,
  FileText,
  Camera
} from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { GAMES_META } from '../data/gamesCatalog';
import { api } from '../services/api';
import QuestionReportModal from './QuestionReportModal';
import CertificateShowcase, { printLuxuryCertificate, formatGradeArabic } from './CertificateShowcase';
import { calculateExcellenceRate } from '../utils/excellence';

export default function ParentPortal({ currentUser, onOpenAuth, onUpdateUser, onOpenParentDashboard }) {
  const [selectedChildIndex, setSelectedChildIndex] = useState(0);
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('annual');
  const [searchCode, setSearchCode] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [searchedStudent, setSearchedStudent] = useState(null);
  const [reportAttempt, setReportAttempt] = useState(null);
  const [linkedStudents, setLinkedStudents] = useState([]);
  const [photoUploading, setPhotoUploading] = useState(false);
  const fileInputRef = React.useRef(null);

  const isParentLoggedIn = Boolean(currentUser && currentUser.role === 'parent');

  React.useEffect(() => {
    if (!isParentLoggedIn) {
      setLinkedStudents([]);
      setSearchedStudent(null);
      return;
    }
    api.getParentDashboard(currentUser?.id, currentUser?.email).then((res) => {
      if (res?.success && Array.isArray(res.children)) {
        setLinkedStudents(res.children);
        // Auto-load first linked child (e.g. جوزيف مجدي for demo parent مجدي حبيب)
        if (res.children.length > 0 && res.children[0]?.student_code) {
          const firstCode = res.children[0].student_code;
          setSearchCode(firstCode);
          api.searchStudentByCode(firstCode, currentUser?.email || '', currentUser?.id || null).then((sRes) => {
            if (sRes?.success && sRes.student) {
              setSearchedStudent(sRes.student);
            }
          });
        }
      }
    });
  }, [isParentLoggedIn, currentUser?.id, currentUser?.email]);

  const handleParentPhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1500000) {
      setSearchError('حجم الصورة يجب أن يكون أقل من 1.5 ميجابايت');
      return;
    }
    setPhotoUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      if (currentUser?.id) {
        await api.updateProfilePhoto(currentUser.id, dataUrl);
      }
      if (onUpdateUser) {
        onUpdateUser({ ...currentUser, profile_image: dataUrl });
      }
      setPhotoUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const children = [
    {
      id: 1,
      name: 'جوزيف مجدي',
      grade: 'الصف الرابع الابتدائي',
      avatar: '‍',
      overallScore: 96,
      streak: 8,
      points: 480,
      skills: [
        { name: 'الرياضيات والحساب الذهني', level: 98, status: 'متفوق جداً' },
        { name: 'التفكير المنطقي والألعاب', level: 92, status: 'متميز' },
        { name: 'اللغة العربية والقراءة', level: 89, status: 'جيد جداً' },
        { name: 'العلوم واستكشاف الطبيعة', level: 95, status: 'شغوف ومبدع' },
        { name: 'المواطنة الرقمية والبرمجة', level: 85, status: 'في تطور مستمر' }
      ],
      recentActivities: [
        { id: 1, title: 'إكمال درس: القيمة المكانية والأعداد الكبيرة', score: 98, date: 'أمس الساعة 4:30 م', points: 25, type: 'lesson' },
        { id: 2, title: 'اختبار: أجهزة التكيف في عالم الحيوان', score: 92, date: 'منذ يومين', points: 30, type: 'quiz' },
        { id: 3, title: 'تحقيق المركز الأول في سباق الحساب الذهني', score: 100, date: 'منذ 3 أيام', points: 40, type: 'game' },
        { id: 4, title: 'إنجاز التحدي البيئي: ترشيد الطاقة والكهرباء', score: 100, date: 'منذ 5 أيام', points: 20, type: 'eco' }
      ]
    },
    {
      id: 2,
      name: 'يوسف مجدي حبيب',
      grade: 'الصف الأول الإعدادي',
      avatar: '‍',
      overallScore: 98,
      streak: 15,
      points: 620,
      skills: [
        { name: 'العلوم وتركيب الذرة', level: 96, status: 'متميزة' },
        { name: 'الجبر وحل المعادلات', level: 100, status: 'درجة كاملة' },
        { name: 'اللغة الإنجليزية والمحادثة', level: 94, status: 'طلاقة عالية' },
        { name: 'البلاغة والأدب العربي', level: 92, status: 'أسلوب راقٍ' }
      ],
      recentActivities: [
        { id: 10, title: 'حل مسائل مستويات التفكير في الجبر', score: 100, date: 'اليوم الساعة 2:15 م', points: 35, type: 'quiz' },
        { id: 11, title: 'بحث مصغر مع المساعد فيلو حول الطاقة النظيفة', score: 95, date: 'أمس', points: 30, type: 'ai' }
      ]
    }
  ];

  const currentChild = children[selectedChildIndex] || children[0];

  const displayChild = searchedStudent
    ? {
        id: searchedStudent.id,
        name: searchedStudent.name,
        grade: searchedStudent.grade || 'المرحلة الدراسية',
        overallScore: searchedStudent.overall_percentage ?? calculateExcellenceRate(searchedStudent.points ?? 0),
        streak: searchedStudent.streak_days ?? 0,
        points: searchedStudent.points ?? 0,
        completedLessonsCount: (searchedStudent.attempts || []).length,
        skills: currentChild.skills,
        recentActivities:
          (searchedStudent.activities || []).length > 0
            ? searchedStudent.activities.map((act, i) => ({
                id: act.id || i,
                title: act.title,
                score: act.score ?? 100,
                points: act.points_earned ?? act.points ?? 0,
                date: act.created_at ? new Date(act.created_at).toLocaleDateString('ar-EG') : 'حديثاً',
                type: act.activity_type || 'lesson',
              }))
            : (searchedStudent.attempts || []).length > 0
            ? searchedStudent.attempts.map((att, i) => ({
                id: att.id || i,
                title: `${att.subject_name || att.subject} - ${att.lesson_title || att.lesson}`,
                score: att.percentage ?? att.score ?? 100,
                points: 10,
                date: att.created_at ? new Date(att.created_at).toLocaleDateString('ar-EG') : 'حديثاً',
                type: 'quiz',
              }))
            : currentChild.recentActivities,
      }
    : {
        ...currentChild,
        completedLessonsCount: 4,
      };

  const loadLinkedChildByCode = async (codeToSearch) => {
    if (!isParentLoggedIn) {
      setSearchError('يجب تسجيل الدخول بحساب ولي أمر أولاً للبحث بكود الطالب');
      return;
    }
    if (!codeToSearch.trim()) return;
    setSearching(true);
    setSearchError('');

    const res = await api.searchStudentByCode(
      codeToSearch.trim(),
      currentUser?.email || '',
      currentUser?.id || null
    );
    setSearching(false);
    if (res.success && res.student) {
      setSearchedStudent(res.student);
      const matchedIdx = linkedStudents.findIndex((c) => c.id === res.student.id);
      if (matchedIdx !== -1) {
        setSelectedChildIndex(matchedIdx);
      }
    } else {
      setSearchedStudent(null);
      setSearchError(res.message || 'لا يمكنك البحث عن كود طالب آخر، ليس لديك صلاحية الوصول.');
    }
  };

  const handleSearchStudent = async (e) => {
    e.preventDefault();
    await loadLinkedChildByCode(searchCode);
  };

  const printStudentCert = (st) => {
    printLuxuryCertificate({
      studentName: st.name,
      studentCode: st.student_code,
      title: `إتمام متطلبات ${formatGradeArabic(st.grade)} بنجاح`,
      subtitle: 'شهادة تفوق وتميّز أكاديمي',
      scorePct: st.overall_percentage || 95,
      certCode: `CERT-${st.student_code || 'AJY'}`,
    });
  };

  return (
    <section id="parent" className="py-20 bg-gradient-to-b from-slate-50 via-emerald-50/20 to-slate-50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-full text-xs mb-3">
            <Users className="w-3.5 h-3.5" />
            <span>بوابة متابعة ولي الأمر الشاملة</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            راقب تفوق ابنك خطوة بخطوة <span className="text-emerald-600">واشترك لتطوير مهاراته</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-2">
            لوحة تحكم حصرية صُممت لأولياء الأمور للوقوف على مستوى التحصيل الأكاديمي، ساعات التفاعل، ونقاط القوة والضعف مع خطط تنمية مخصصة.
          </p>
        </div>

        {/* Parent Dashboard Profile Card (Photo Upload + Linked Students Count) */}
        {isParentLoggedIn && (
          <div className="mb-6 bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-800 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-emerald-700">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative flex-shrink-0">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/15 border-2 border-amber-300/70 overflow-hidden flex items-center justify-center shadow-lg">
                    {currentUser.profile_image ? (
                      <img src={currentUser.profile_image} alt={currentUser.name} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-emerald-100" />
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleParentPhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={photoUploading}
                    title="تغيير الصورة الشخصية"
                    className="absolute -bottom-1.5 -left-1.5 w-7 h-7 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-900 flex items-center justify-center shadow-md border-2 border-emerald-900 transition"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg sm:text-xl font-black">{currentUser.name}</h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold text-emerald-100">
                      حساب ولي أمر
                    </span>
                  </div>
                  <p className="text-xs text-emerald-100/90">
                    لديك <strong className="text-amber-300 text-sm">{linkedStudents.length}</strong> طالب مربوطين بحسابك
                  </p>
                  {onOpenParentDashboard && (
                    <button
                      type="button"
                      onClick={onOpenParentDashboard}
                      className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-black text-xs shadow-sm transition"
                    >
                      <span>فتح صفحة متابعة ولي الأمر الكاملة</span>
                    </button>
                  )}
                </div>
              </div>

              {linkedStudents.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {linkedStudents.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setSearchCode(st.student_code || '');
                        if (st.student_code) loadLinkedChildByCode(st.student_code);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                        searchedStudent?.id === st.id
                          ? 'bg-amber-400 text-slate-900 border-amber-300 shadow-sm'
                          : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                      }`}
                    >
                      <span>{st.name}</span>
                      <span className="font-mono text-[10px] opacity-85">({st.student_code})</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Search Student by Unique Code Panel */}
        <div className="mb-8 bg-white rounded-3xl p-5 sm:p-6 border-2 border-emerald-200 shadow-md">
          <form onSubmit={handleSearchStudent} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex items-center gap-2.5 flex-shrink-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">البحث بكود الطالب الفريد</h3>
                <p className="text-[11px] text-slate-500">أدخل كود ابنك المربوط بك لعرض نتائجه وشهاداته وتقرير الأسئلة</p>
              </div>
            </div>

            <div className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  dir="ltr"
                  disabled={!isParentLoggedIn}
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value.toUpperCase())}
                  placeholder={isParentLoggedIn ? 'AJY-XXXXXX' : ''}
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm font-mono font-bold focus:outline-none transition ${
                    isParentLoggedIn
                      ? 'bg-slate-50 border-slate-300 text-slate-800 focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600'
                      : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                />
                {!isParentLoggedIn && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/90 border border-slate-200 shadow-2xs text-slate-600 text-xs font-bold">
                      <Lock className="w-3.5 h-3.5 text-amber-600" />
                      <span>مقفل</span>
                    </span>
                  </div>
                )}
              </div>
              <button
                type="submit"
                disabled={!isParentLoggedIn || searching}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-sm transition flex-shrink-0"
              >
                {!isParentLoggedIn ? <Lock className="w-4 h-4" /> : <Search className="w-4 h-4" />}
                <span>{searching ? 'جاري البحث...' : 'بحث'}</span>
              </button>
            </div>
          </form>

          {!isParentLoggedIn && (
            <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>يجب تسجيل الدخول بحساب ولي أمر للبحث بكود ابنك المربوط بك</span>
              </div>
              {onOpenAuth && (
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold transition flex-shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>تسجيل دخول ولي أمر</span>
                </button>
              )}
            </div>
          )}

          {searchError && (
            <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{searchError}</span>
            </div>
          )}

          {searchedStudent && (
            <div className="mt-5 pt-5 border-t border-slate-200 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-700 text-white overflow-hidden flex items-center justify-center shadow-sm flex-shrink-0">
                    {searchedStudent.profile_image ? (
                      <img src={searchedStudent.profile_image} alt={searchedStudent.name} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-7 h-7" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-base font-black text-slate-900">{searchedStudent.name}</h4>
                      <span className="text-[11px] font-mono font-bold bg-white text-emerald-700 px-2 py-0.5 rounded-md border border-emerald-200">
                        {searchedStudent.student_code}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {formatGradeArabic(searchedStudent.grade)} • النقاط: <strong className="text-amber-700">{searchedStudent.points}</strong> • المعدل: <strong className="text-emerald-700">{searchedStudent.overall_percentage}%</strong>
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => printStudentCert(searchedStudent)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition"
                >
                  <Download className="w-4 h-4" />
                  <span>عرض وتحميل الشهادة</span>
                </button>
              </div>

              {/* Searched Student Favorite Games & Lesson Results */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <h5 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                    <span>الألعاب المفضلة للطالب ({(searchedStudent.favorite_games || []).length})</span>
                  </h5>
                  {(searchedStudent.favorite_games || []).length === 0 ? (
                    <p className="text-xs text-slate-400">لا توجد ألعاب مفضلة مسجلة بعد</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {GAMES_META.filter((g) => (searchedStudent.favorite_games || []).includes(g.id)).map((g) => (
                        <span key={g.id} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700">
                          <FontAwesomeIcon icon={g.faIcon} className="text-emerald-600" />
                          <span>{g.title}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <h5 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-500" />
                    <span>نتائج الدروس والشهادات ({(searchedStudent.attempts || []).length})</span>
                  </h5>
                  {(searchedStudent.attempts || []).length === 0 ? (
                    <p className="text-xs text-slate-400">لم يكمل الطالب اختبارات دروس بعد</p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {(searchedStudent.attempts || []).map((att, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2 text-xs bg-white p-2.5 rounded-xl border border-slate-200">
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-slate-800 truncate">{att.subject_name || att.subject} - {att.lesson_title || att.lesson}</div>
                            <div className="text-[10px] text-slate-500">
                              الدرجة: <strong className="text-emerald-700">{att.score ?? 0} / {att.total_questions || 10}</strong> ({att.percentage ?? att.score}%)
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <button
                              onClick={() => setReportAttempt(att)}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] flex items-center gap-1 transition"
                            >
                              <FileText className="w-3 h-3" />
                              <span>تقرير الأسئلة</span>
                            </button>
                            <button
                              onClick={() =>
                                printLuxuryCertificate({
                                  studentName: searchedStudent.name,
                                  studentCode: searchedStudent.student_code,
                                  title: `إتمام ${att.lesson_title || att.lesson} - ${att.subject_name || att.subject}`,
                                  subtitle: 'شهادة إتمام درس تفاعلي',
                                  scorePct: att.percentage ?? att.score,
                                  certCode: att.certificate_code,
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 transition"
                            >
                              <Download className="w-3 h-3" />
                              <span>الشهادة</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Luxury Certificate Preview Matching Parent & Student Dashboard */}
              <CertificateShowcase
                studentName={searchedStudent.name}
                studentCode={searchedStudent.student_code}
                grade={searchedStudent.grade}
                avgPercentage={searchedStudent.overall_percentage ?? 95}
              />
            </div>
          )}
        </div>

        {/* Children Switcher Tabs & Subscribe CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
          
          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            <span className="text-xs font-bold text-slate-400 pl-2">اختر الابن:</span>
            {(linkedStudents.length > 0 ? linkedStudents : children).map((child, idx) => {
              const isSelected = searchedStudent
                ? searchedStudent.id === child.id
                : selectedChildIndex === idx;
              return (
                <button
                  key={child.id}
                  onClick={() => {
                    setSelectedChildIndex(idx);
                    if (child.student_code) {
                      setSearchCode(child.student_code);
                      loadChildByCode(child.student_code);
                    }
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <span>{child.name}</span>
                  <span className="text-[10px] opacity-80">({formatGradeArabic(child.grade)})</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setShowSubscribeModal(true)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md hover:shadow-orange-500/25 transition hover:scale-[1.02]"
          >
            <Sparkles className="w-4 h-4" />
            <span>اشترك لتنمية مهارات {displayChild.name.split(' ')[0]}</span>
          </button>

        </div>

        {/* Main Dashboard Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Right Column: Key Performance Indicator Cards (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Top 4 KPI Metrics (Synced with Live Student & Parent Dashboard Data) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                <span className="text-[11px] font-bold text-slate-400 block mb-1">معدل التميز</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black text-emerald-600 font-mono">{displayChild.overallScore}%</span>
                  <span className="text-[10px] text-emerald-500 font-bold">ممتاز</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                <span className="text-[11px] font-bold text-slate-400 block mb-1">حماس متواصل</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black text-orange-600 font-mono">{displayChild.streak}</span>
                  <span className="text-[10px] text-slate-500 font-bold">يوم</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                <span className="text-[11px] font-bold text-slate-400 block mb-1">نقاط التميز</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black text-amber-500 font-mono">{displayChild.points}</span>
                  <span className="text-[10px] text-slate-500 font-bold">نقطة</span>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                <span className="text-[11px] font-bold text-slate-400 block mb-1">الدروس المكتملة</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-black text-blue-600 font-mono">{displayChild.completedLessonsCount}</span>
                  <span className="text-[10px] text-emerald-500 font-bold">درس</span>
                </div>
              </div>
            </div>

            {/* Skill Development Progress Bars */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                    <Target className="w-5 h-5 text-emerald-600" />
                    <span>مؤشرات المهارات الأكاديمية والشخصية</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    يتم قياسها تلقائياً من خلال تفاعل الطالب مع الأسئلة والألعاب والواجبات اليومية.
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 hidden sm:block">
                  محدث اليوم
                </span>
              </div>

              <div className="space-y-4">
                {currentChild.skills.map((skill, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-800">{skill.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-medium text-slate-400">{skill.status}</span>
                        <span className="font-bold font-mono text-emerald-700">{skill.level}%</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-emerald-600 to-teal-500 h-full rounded-full transition-all duration-700"
                        style={{ width: `${skill.level}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Development Advice for Parent */}
              <div className="mt-6 p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 leading-relaxed">
                  <strong className="block font-black mb-0.5">توصية الذكاء الاصطناعي لولي الأمر:</strong>
                  {displayChild.name.split(' ')[0]} يظهر شغفاً كبيراً بالرياضيات والحساب الذهني. نشجعك على تفعيل باقة البرمجة المتقدمة ليستثمر هذه المهارة في صناعة ألعابه الخاصة!
                </div>
              </div>

            </div>

          </div>

          {/* Left Column: Recent Activities Timeline & Subscription Box (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Active Subscription Status Card */}
            <div className="bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold bg-white/20 px-3 py-1 rounded-full border border-white/20">
                  خطة المتابعة وتطوير المهارات
                </span>
                <span className="text-xs font-black text-amber-300">اشتراك نشط </span>
              </div>

              <h4 className="text-lg font-black mb-2">باقة التفوق الشاملة للعام الدراسي</h4>
              <p className="text-xs text-emerald-100/90 leading-relaxed font-normal mb-6">
                تتضمن تقارير أسبوعية تفصيلية، دعم خاص من المساعد فيلو AI، واشتراك مفتوح في جميع ألعاب تنمية الذكاء.
              </p>

              <div className="pt-4 border-t border-white/20 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-emerald-200 block">صالح حتى:</span>
                  <span className="text-xs font-mono font-bold text-white">26 نوفمبر 2027</span>
                </div>
                <button
                  onClick={() => setShowSubscribeModal(true)}
                  className="px-3.5 py-1.5 bg-white text-emerald-900 hover:bg-emerald-50 rounded-xl font-bold text-xs transition"
                >
                  ترقية أو تجديد
                </button>
              </div>
            </div>

            {/* Activities Timeline */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
              <h3 className="text-base font-black text-slate-900 mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                <span>سجل الأنشطة والتقييمات الأخيرة:</span>
              </h3>

              <div className="space-y-3">
                {displayChild.recentActivities.map((act) => (
                  <div key={act.id} className="p-3 bg-slate-50 hover:bg-emerald-50/50 rounded-2xl border border-slate-100 transition flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                        {act.type === 'lesson' ? '' : act.type === 'quiz' ? '' : ''}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 leading-snug">{act.title}</h4>
                        <span className="text-[10px] text-slate-400 font-medium">{act.date}</span>
                      </div>
                    </div>
                    <div className="text-left flex-shrink-0">
                      <span className="text-xs font-black text-emerald-600 font-mono">+{act.points} </span>
                      <span className="text-[10px] font-bold text-slate-500 block">{act.score}%</span>
                    </div>
                  </div>
                ))}
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* Subscription Modal */}
      {showSubscribeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden">
            
            <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-6 text-white">
              <h3 className="text-xl font-black">ترقية اشتراك تنمية مهارات الابن</h3>
              <p className="text-xs text-emerald-100 mt-1">
                اختر الخطة المناسبة لدعم مسيرة تفوق {currentChild.name.split(' ')[0]}
              </p>
            </div>

            <div className="p-6 space-y-4">
              
              <div 
                onClick={() => setSelectedPlan('annual')}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                  selectedPlan === 'annual' ? 'border-emerald-500 bg-emerald-50/40' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-black text-sm text-slate-900">الباقة السنوية للتفوق الذهبي (خصم 40%)</h4>
                    <span className="bg-amber-400 text-emerald-950 text-[10px] font-black px-2 py-0.5 rounded-full">الأكثر طلباً</span>
                  </div>
                  <p className="text-xs text-slate-500">تقارير أسبوعية، فيلو AI بدون حدود، وبنك 10,000 سؤال</p>
                </div>
                <div className="text-left font-mono font-black text-lg text-emerald-700">
                  450 ج.م <span className="text-xs font-normal text-slate-400 block">/ سنوياً</span>
                </div>
              </div>

              <div 
                onClick={() => setSelectedPlan('monthly')}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                  selectedPlan === 'monthly' ? 'border-emerald-500 bg-emerald-50/40' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <h4 className="font-black text-sm text-slate-900 mb-1">الباقة الشهرية المرنة</h4>
                  <p className="text-xs text-slate-500">تجديد شهري مع إمكانية الإلغاء في أي وقت</p>
                </div>
                <div className="text-left font-mono font-black text-lg text-slate-800">
                  65 ج.م <span className="text-xs font-normal text-slate-400 block">/ شهرياً</span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-1.5">
                <p className="font-bold text-slate-800">مميزات الاشتراك تشمل:</p>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <span className="flex items-center gap-1.5 text-emerald-700"> إشعارات واتساب بنتائج الامتحانات</span>
                  <span className="flex items-center gap-1.5 text-emerald-700"> خطط علاجية لنقاط الضعف</span>
                  <span className="flex items-center gap-1.5 text-emerald-700"> استشارات مع خبراء التعليم</span>
                  <span className="flex items-center gap-1.5 text-emerald-700"> مكافآت وجوائز تحفيزية للابن</span>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => {
                    alert('تم تأكيد طلب الاشتراك بنجاح! سيتم إرسال إشعار التأكيد على هاتفك.');
                    setShowSubscribeModal(false);
                  }}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow transition"
                >
                  تأكيد الاشتراك وتفعيل الباقة فوراً
                </button>
                <button
                  onClick={() => setShowSubscribeModal(false)}
                  className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm rounded-xl transition"
                >
                  إلغاء
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

      <QuestionReportModal
        isOpen={Boolean(reportAttempt)}
        onClose={() => setReportAttempt(null)}
        attempt={reportAttempt}
      />

    </section>
  );
}

