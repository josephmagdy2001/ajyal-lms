import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Camera,
  Trophy,
  Flame,
  Star,
  BookOpen,
  Heart,
  Award,
  Download,
  CheckCircle2,
  XCircle,
  User,
  Sparkles,
  FileText,
  Search,
  KeyRound,
  AlertCircle,
  BarChart3,
  Clock
} from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { GAMES_META } from '../data/gamesCatalog';
import { api } from '../services/api';
import logoImg from '../assets/logoNew.jpeg';
import QuestionReportModal from './QuestionReportModal';
import { formatGradeArabic } from './CertificateShowcase';
import { calculateExcellenceRate } from '../utils/excellence';

export default function ParentDashboardPage({
  currentUser,
  onUpdateUser,
  onBackHome,
}) {
  const [activeTab, setActiveTab] = useState('reports'); // 'favorites' | 'certificates' | 'reports' | 'stats'
  const [photoSavedMsg, setPhotoSavedMsg] = useState('');
  const [selectedCertLevel, setSelectedCertLevel] = useState(1);
  const [linkedStudents, setLinkedStudents] = useState([]);
  const [searchCode, setSearchCode] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [selectedChild, setSelectedChild] = useState(null);
  const [reportAttempt, setReportAttempt] = useState(null);
  const fileInputRef = useRef(null);

  const loadChildByCode = async (code) => {
    if (!code || !currentUser) return;
    setSearching(true);
    setSearchError('');
    const res = await api.searchStudentByCode(code.trim(), currentUser.email || '', currentUser.id || null);
    setSearching(false);
    if (res?.success && res.student) {
      setSelectedChild(res.student);
    } else {
      setSearchError(res?.message || 'لا يمكنك البحث عن كود طالب آخر، ليس لديك صلاحية الوصول.');
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!currentUser || currentUser.role !== 'parent') return;
    api.getParentDashboard(currentUser.id, currentUser.email).then((res) => {
      if (res?.success && Array.isArray(res.children)) {
        setLinkedStudents(res.children);
        if (res.children.length > 0 && res.children[0]?.student_code) {
          const firstCode = res.children[0].student_code;
          setSearchCode(firstCode);
          loadChildByCode(firstCode);
        }
      }
    });
  }, [currentUser?.id, currentUser?.email]);

  if (!currentUser || currentUser.role !== 'parent') return null;

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1500000) {
      setPhotoSavedMsg('حجم الصورة يجب أن يكون أقل من 1.5 ميجابايت');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      if (currentUser?.id) {
        await api.updateProfilePhoto(currentUser.id, dataUrl);
      }
      if (onUpdateUser) {
        onUpdateUser({ ...currentUser, profile_image: dataUrl });
      }
      setPhotoSavedMsg('تم حفظ صورتك الشخصية بنجاح');
      setTimeout(() => setPhotoSavedMsg(''), 3000);
    };
    reader.readAsDataURL(file);
  };

  const childAttempts = selectedChild?.attempts || [];
  const childFavoriteGames = GAMES_META.filter((g) => (selectedChild?.favorite_games || []).includes(g.id));
  const childAvgPercentage = selectedChild?.overall_percentage ?? calculateExcellenceRate(selectedChild?.points ?? 0);

  const printCertificate = (title, subtitle, scorePct, certCode) => {
    if (!selectedChild) return;
    const win = window.open('', '', 'width=1050,height=760');
    if (!win) return;
    const gradeText = scorePct >= 90 ? 'امتياز مع مرتبة الشرف' : scorePct >= 75 ? 'جيد جداً' : 'ناجح ومجتهد';
    const issueDate = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
    win.document.write(`
      <html dir="rtl" lang="ar">
        <head>
          <title>شهادة تفوق رسمية - ${selectedChild.name}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');
            @page { size: A4 landscape; margin: 10mm; }
            * { box-sizing: border-box; }
            body { font-family: 'Cairo', sans-serif; margin: 0; padding: 24px; background: #e2e8f0; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
            .sheet { width: 960px; background: radial-gradient(circle at top right, #fffdf6, #ffffff 55%, #f0fdf4); padding: 18px; border-radius: 20px; box-shadow: 0 25px 60px rgba(15,23,42,.18); }
            .outer-frame { position: relative; border: 4px solid #065f46; border-radius: 14px; padding: 10px; }
            .inner-frame { position: relative; border: 2px solid #d97706; border-radius: 10px; padding: 34px 44px; text-align: center; overflow: hidden; }
            .corner { position: absolute; width: 34px; height: 34px; border-color: #d97706; border-style: solid; }
            .c-tr { top: 10px; right: 10px; border-width: 4px 4px 0 0; border-top-right-radius: 6px; }
            .c-tl { top: 10px; left: 10px; border-width: 4px 0 0 4px; border-top-left-radius: 6px; }
            .c-br { bottom: 10px; right: 10px; border-width: 0 4px 4px 0; border-bottom-right-radius: 6px; }
            .c-bl { bottom: 10px; left: 10px; border-width: 0 0 4px 4px; border-bottom-left-radius: 6px; }
            .top-row { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #475569; font-weight: 700; margin-bottom: 10px; }
            .crest { width: 76px; height: 76px; border-radius: 50%; padding: 4px; background: linear-gradient(135deg, #f59e0b, #059669); margin: 0 auto 10px; box-shadow: 0 8px 20px rgba(5,150,105,.25); }
            .crest img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; background: #fff; }
            .ribbon { display: inline-block; padding: 6px 24px; border-radius: 999px; background: linear-gradient(90deg, #065f46, #047857); color: #fef3c7; font-size: 13px; font-weight: 900; border: 1px solid #f59e0b; }
            .title { font-size: 34px; font-weight: 900; color: #064e3b; margin: 12px 0 4px; }
            .subtitle { font-size: 14px; color: #64748b; margin: 0 0 14px; }
            .student-name { font-size: 36px; font-weight: 900; color: #0f172a; display: inline-block; padding: 4px 36px 8px; border-bottom: 3px solid #f59e0b; margin: 6px 0 12px; }
            .desc { font-size: 16px; font-weight: 700; color: #047857; margin: 6px 0 18px; }
            .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; max-width: 680px; margin: 0 auto 24px; }
            .stat-box { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 10px 12px; }
            .stat-lbl { font-size: 11px; color: #64748b; font-weight: 700; }
            .stat-val { font-size: 16px; color: #065f46; font-weight: 900; margin-top: 2px; }
            .footer { display: flex; justify-content: space-between; align-items: flex-end; padding-top: 14px; border-top: 1px dashed #cbd5e1; margin-top: 8px; }
            .sig-box { text-align: center; min-width: 180px; }
            .sig-line { font-family: 'Cairo', sans-serif; font-size: 18px; font-weight: 900; color: #0f172a; font-style: italic; border-bottom: 1.5px solid #94a3b8; padding-bottom: 4px; margin-bottom: 4px; }
            .sig-lbl { font-size: 11px; color: #64748b; font-weight: 700; }
            .seal { width: 88px; height: 88px; border-radius: 50%; background: radial-gradient(circle, #fef3c7, #f59e0b); border: 3px dashed #92400e; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #78350f; font-weight: 900; font-size: 11px; box-shadow: 0 6px 16px rgba(217,119,6,.3); }
            @media print { body { background: #fff; padding: 0; } .sheet { box-shadow: none; width: 100%; } }
          </style>
        </head>
        <body>
          <div class="sheet">
            <div class="outer-frame">
              <div class="inner-frame">
                <div class="corner c-tr"></div>
                <div class="corner c-tl"></div>
                <div class="corner c-br"></div>
                <div class="corner c-bl"></div>
                <div class="top-row">
                  <div>أكاديمية أجيال للتعليم الذكي • مصر</div>
                  <div>رقم التوثيق: ${certCode || 'AJY-CERT'}</div>
                </div>
                <div class="crest">
                  <img src="${window.location.origin}/icon-192.png" alt="AjYAL" />
                </div>
                <div class="ribbon">${subtitle}</div>
                <div class="title">شهادة تقدير وتفوّق أكاديمي</div>
                <p class="subtitle">تتشرف إدارة منصة أجيال التعليمية بمنح هذه الشهادة المعتمدة إلى الطالب المتفوق:</p>
                <div class="student-name">${selectedChild.name}</div>
                <div class="desc">${title}</div>
                <div class="stats">
                  <div class="stat-box">
                    <div class="stat-lbl">المعدل المحقق</div>
                    <div class="stat-val">${scorePct}%</div>
                  </div>
                  <div class="stat-box">
                    <div class="stat-lbl">التقدير العام</div>
                    <div class="stat-val">${gradeText}</div>
                  </div>
                  <div class="stat-box">
                    <div class="stat-lbl">كود الطالب الموحد</div>
                    <div class="stat-val">${selectedChild.student_code || 'AJY-STUDENT'}</div>
                  </div>
                </div>
                <div class="footer">
                  <div class="sig-box">
                    <div class="sig-line">Felo Elkes &amp; Theador</div>
                    <div class="sig-lbl">مدير الإدارة</div>
                  </div>
                  <div class="seal">
                    <span>معتمد رسمياً</span>
                    <span style="font-size:13px;">أجيال</span>
                    <span>2026</span>
                  </div>
                  <div class="sig-box">
                    <div class="sig-line" style="font-style:normal;font-size:14px;">${issueDate}</div>
                    <div class="sig-lbl">تاريخ الإصدار والتوثيق</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <script>setTimeout(()=>window.print(), 450);</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <section className="py-8 sm:py-12 bg-slate-50 min-h-[75vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Back Bar */}
        <div className="flex items-center justify-between">
          <button
            onClick={onBackHome}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold text-xs sm:text-sm border border-slate-200 shadow-2xs transition"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للصفحة الرئيسية</span>
          </button>

          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
            بوابة متابعة ولي الأمر الشاملة
          </span>
        </div>

        {/* Profile Hero Card (Same Luxury Design as StudentDashboardPage) */}
        <div className="bg-gradient-to-br from-emerald-800 via-emerald-900 to-slate-900 rounded-3xl p-5 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute -top-20 -left-20 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
            {/* Parent Avatar + Upload + Info */}
            <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-right">
              <div className="relative group">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-white/10 border-4 border-emerald-400/50 overflow-hidden flex items-center justify-center shadow-lg">
                  {currentUser.profile_image ? (
                    <img src={currentUser.profile_image} alt={currentUser.name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-12 h-12 text-emerald-200" />
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  title="تغيير الصورة الشخصية"
                  className="absolute -bottom-2 -left-2 w-9 h-9 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-900 flex items-center justify-center shadow-md border-2 border-emerald-900 transition"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h1 className="text-xl sm:text-2xl font-black">{currentUser.name}</h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-bold">
                    ولي أمر معتمد
                  </span>
                </div>
                {photoSavedMsg && <p className="text-xs text-emerald-300 font-bold">{photoSavedMsg}</p>}
                <p className="text-xs sm:text-sm text-emerald-100">
                  لديك <strong className="text-amber-300">{linkedStudents.length}</strong> طالب مربوطين بحسابك
                  {selectedChild ? ` • تتابع الآن: ${selectedChild.name}` : ''}
                </p>

                {linkedStudents.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                    {linkedStudents.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setSearchCode(st.student_code || '');
                          if (st.student_code) loadChildByCode(st.student_code);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                          selectedChild?.id === st.id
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

            {/* Child's 4 Quick Stats (Same Grid as StudentDashboardPage) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 gap-3 w-full md:w-auto">
              <div className="bg-white/10 border border-white/15 rounded-2xl p-3 text-center">
                <Star className="w-4 h-4 text-amber-300 mx-auto mb-1" />
                <div className="text-lg font-black">{selectedChild?.points ?? 0}</div>
                <div className="text-[10px] text-emerald-200">نقاط التميز (للابن)</div>
              </div>
              <div className="bg-white/10 border border-white/15 rounded-2xl p-3 text-center">
                <Flame className="w-4 h-4 text-orange-300 mx-auto mb-1 animate-pulse" />
                <div className="text-lg font-black">{selectedChild?.streak_days ?? 0} يوم</div>
                <div className="text-[10px] text-emerald-200">حماس متواصل</div>
              </div>
              <div className="bg-white/10 border border-white/15 rounded-2xl p-3 text-center">
                <BookOpen className="w-4 h-4 text-cyan-300 mx-auto mb-1" />
                <div className="text-lg font-black">{childAttempts.length}</div>
                <div className="text-[10px] text-emerald-200">دروس مكتملة</div>
              </div>
              <div className="bg-white/10 border border-white/15 rounded-2xl p-3 text-center">
                <Trophy className="w-4 h-4 text-yellow-300 mx-auto mb-1" />
                <div className="text-lg font-black">{childAvgPercentage}%</div>
                <div className="text-[10px] text-emerald-200">معدل التميز</div>
              </div>
            </div>
          </div>
        </div>

        {/* Search by Student Code Bar (Strictly Linked Children Only) */}
        <div className="bg-white rounded-2xl p-4 border border-emerald-200 shadow-2xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadChildByCode(searchCode);
            }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <div className="flex items-center gap-2 text-xs font-black text-slate-800 flex-shrink-0">
              <KeyRound className="w-4 h-4 text-emerald-600" />
              <span>البحث بكود الطالب المربوط بك:</span>
            </div>
            <div className="flex-1 flex gap-2">
              <input
                type="text"
                dir="ltr"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value.toUpperCase())}
                placeholder="AJY-XXXXXX"
                className="flex-1 px-4 py-2 rounded-xl bg-slate-50 border border-slate-300 text-sm font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
              <button
                type="submit"
                disabled={searching}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 transition"
              >
                <Search className="w-4 h-4" />
                <span>{searching ? 'جاري البحث...' : 'بحث'}</span>
              </button>
            </div>
          </form>
          {searchError && (
            <div className="mt-2.5 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{searchError}</span>
            </div>
          )}
        </div>

        {/* Navigation Tabs (Matching StudentDashboardPage) */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs">
          {[
            { id: 'reports', label: `تقارير الدروس والأسئلة (${childAttempts.length})`, icon: FileText },
            { id: 'certificates', label: 'شهادة التفوق', icon: Award },
            { id: 'favorites', label: `الألعاب المفضلة (${childFavoriteGames.length})`, icon: Heart },
            { id: 'stats', label: 'إحصائيات التميز والنشاط', icon: BarChart3 },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                  activeTab === tab.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: LESSON REPORTS & QUESTION REPORT */}
        {activeTab === 'reports' && (
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              تقارير اختبارات الدروس {selectedChild ? `— ${selectedChild.name}` : ''}
            </h2>
            {childAttempts.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">لم يكمل الطالب أي اختبار درس بعد.</p>
            ) : (
              <div className="space-y-3">
                {childAttempts.map((att, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        {att.subject_name || att.subject}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-1">{att.lesson_title || att.lesson}</h3>
                      <div className="flex items-center gap-4 text-xs mt-1 text-slate-600">
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          صحيحة: {att.correct_answers?.length ?? att.score ?? 0}
                        </span>
                        <span className="inline-flex items-center gap-1 text-rose-600 font-bold">
                          <XCircle className="w-3.5 h-3.5" />
                          خاطئة: {att.wrong_answers?.length ?? Math.max(0, (att.total_questions || 10) - (att.score || 0))}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                      <div className="text-center px-3 py-1.5 rounded-xl bg-white border border-slate-200">
                        <div className="text-base font-black text-emerald-700">{att.percentage ?? att.score}%</div>
                        <div className="text-[10px] text-slate-400">النسبة</div>
                      </div>
                      <button
                        onClick={() => setReportAttempt(att)}
                        className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5 transition"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>تقرير الأسئلة</span>
                      </button>
                      <button
                        onClick={() =>
                          printCertificate(
                            `إتمام ${att.lesson_title || att.lesson} - ${att.subject_name || att.subject}`,
                            'شهادة إتمام درس تفاعلي',
                            att.percentage ?? att.score,
                            att.certificate_code
                          )
                        }
                        className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>الشهادة</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CERTIFICATES (Exact Same Luxury Design as StudentDashboardPage) */}
        {activeTab === 'certificates' && selectedChild && (
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">شهادة التفوق المعتمدة للابن</h2>
                <p className="text-xs text-slate-500">اختر المستوى لعرض أو تحميل شهادة {selectedChild.name} بتقديره الفعلي ({childAvgPercentage}%)</p>
              </div>
              <div className="flex gap-2">
                {[1, 2, 3].map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setSelectedCertLevel(lvl)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      selectedCertLevel === lvl ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    المستوى {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Luxury Academic Certificate Preview (Compact Landscape Miniature Card on Mobile) */}
            <div className="relative rounded-2xl sm:rounded-3xl p-1 sm:p-3 bg-gradient-to-br from-amber-100/70 via-white to-emerald-100/70 shadow-xl border border-amber-300/60">
              <div className="relative rounded-xl sm:rounded-2xl border-2 sm:border-4 border-emerald-800 p-1 sm:p-2 bg-gradient-to-br from-[#fffdf7] via-white to-[#f0fdf4]">
                <div className="relative rounded-lg sm:rounded-xl border border-amber-400/90 sm:border-2 px-2.5 py-3 sm:px-10 sm:py-10 text-center overflow-hidden">
                  <span className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 w-3.5 h-3.5 sm:w-8 sm:h-8 border-t-2 border-r-2 sm:border-t-4 sm:border-r-4 border-amber-500 rounded-tr-sm sm:rounded-tr-md pointer-events-none" />
                  <span className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 w-3.5 h-3.5 sm:w-8 sm:h-8 border-t-2 border-l-2 sm:border-t-4 sm:border-l-4 border-amber-500 rounded-tl-sm sm:rounded-tl-md pointer-events-none" />
                  <span className="absolute bottom-1.5 right-1.5 sm:bottom-2.5 sm:right-2.5 w-3.5 h-3.5 sm:w-8 sm:h-8 border-b-2 border-r-2 sm:border-b-4 sm:border-r-4 border-amber-500 rounded-br-sm sm:rounded-br-md pointer-events-none" />
                  <span className="absolute bottom-1.5 left-1.5 sm:bottom-2.5 sm:left-2.5 w-3.5 h-3.5 sm:w-8 sm:h-8 border-b-2 border-l-2 sm:border-b-4 sm:border-l-4 border-amber-500 rounded-bl-sm sm:rounded-bl-md pointer-events-none" />

                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.04]">
                    <Award className="w-32 h-32 sm:w-64 sm:h-64 text-emerald-900" />
                  </div>

                  <div className="relative flex items-center justify-between gap-1 text-[8px] sm:text-xs font-bold text-slate-500 mb-2 sm:mb-4 pb-1.5 sm:pb-3 border-b border-amber-200/70">
                    <span className="inline-flex items-center gap-1 text-emerald-800 truncate">
                      <Sparkles className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-amber-500 flex-shrink-0" />
                      <span className="truncate">أكاديمية أجيال • مصر</span>
                    </span>
                    <span className="font-mono bg-amber-50 text-amber-900 px-1.5 sm:px-2.5 py-0.5 rounded-full border border-amber-200 flex-shrink-0">
                      LVL{selectedCertLevel}-{selectedChild.student_code || 'AJY'}
                    </span>
                  </div>

                  <div className="relative flex sm:flex-col items-center justify-center gap-2.5 sm:gap-0">
                    <div className="relative inline-flex p-0.5 sm:p-1 rounded-full bg-gradient-to-br from-amber-400 via-yellow-300 to-emerald-600 shadow-md sm:shadow-lg sm:mb-3 flex-shrink-0">
                      <img
                        src={logoImg}
                        alt="AjYAL"
                        className="w-9 h-9 sm:w-20 sm:h-20 rounded-full object-cover bg-white border border-white sm:border-2"
                      />
                    </div>

                    <div className="text-right sm:text-center">
                      <span className="inline-flex items-center gap-1 px-2 sm:px-4 py-0.5 sm:py-1 rounded-full bg-gradient-to-r from-emerald-800 to-emerald-700 text-amber-100 text-[8px] sm:text-xs font-black border border-amber-400 shadow-xs">
                        <Trophy className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-amber-300" />
                        شهادة تفوق • المستوى {selectedCertLevel}
                      </span>
                      <h3 className="text-xs sm:text-3xl font-black text-emerald-950 mt-1 sm:mt-4 leading-tight">
                        شهادة تقدير وإتمام معتمدة
                      </h3>
                    </div>
                  </div>

                  <p className="relative hidden sm:block text-sm text-slate-600 mt-1.5">
                    تتشرف إدارة منصة أجيال التعليمية بمنح هذه الشهادة للطالب المتفوق:
                  </p>

                  <div className="relative my-1.5 sm:my-4">
                    <div className="inline-block px-3 sm:px-10 py-0.5 sm:py-2 border-b-2 sm:border-b-4 border-amber-400">
                      <div className="text-sm sm:text-4xl font-black text-slate-900 tracking-tight">
                        {selectedChild.name}
                      </div>
                    </div>
                  </div>

                  <p className="relative text-[9px] sm:text-sm font-bold text-emerald-800 max-w-xl mx-auto leading-snug sm:leading-relaxed line-clamp-1 sm:line-clamp-none">
                    لإتمامه متطلبات <span className="underline decoration-amber-400">المستوى {selectedCertLevel}</span> في {formatGradeArabic(selectedChild.grade)} بتفوق.
                  </p>

                  <div className="relative grid grid-cols-3 gap-1.5 sm:gap-4 max-w-xl mx-auto my-2.5 sm:my-6">
                    <div className="rounded-lg sm:rounded-xl bg-white/90 border border-emerald-200 p-1 sm:p-3 shadow-2xs">
                      <div className="text-[8px] sm:text-xs text-slate-500 font-bold">المعدل</div>
                      <div className="text-xs sm:text-xl font-black text-emerald-700">{childAvgPercentage}%</div>
                    </div>
                    <div className="rounded-lg sm:rounded-xl bg-white/90 border border-amber-200 p-1 sm:p-3 shadow-2xs">
                      <div className="text-[8px] sm:text-xs text-slate-500 font-bold">التقدير</div>
                      <div className="text-[9px] sm:text-sm font-black text-amber-700 truncate">
                        {childAvgPercentage >= 90 ? 'امتياز' : childAvgPercentage >= 75 ? 'جيد جداً' : 'ناجح'}
                      </div>
                    </div>
                    <div className="rounded-lg sm:rounded-xl bg-white/90 border border-slate-200 p-1 sm:p-3 shadow-2xs">
                      <div className="text-[8px] sm:text-xs text-slate-500 font-bold">الكود</div>
                      <div className="text-[9px] sm:text-sm font-black text-slate-800 font-mono truncate">
                        {selectedChild.student_code || 'AJY'}
                      </div>
                    </div>
                  </div>

                  <div className="relative flex flex-row items-center justify-between gap-1.5 sm:gap-4 pt-2 sm:pt-5 mt-1 sm:mt-4 border-t border-dashed border-slate-300">
                    <div className="text-center flex-1 min-w-0">
                      <div className="text-[9px] sm:text-base font-black text-slate-800 italic border-b border-slate-400 pb-0.5 sm:pb-1 px-1 sm:px-4 truncate" dir="ltr">
                        Felo Elkes &amp; Theador
                      </div>
                      <div className="text-[7px] sm:text-xs text-slate-500 font-bold mt-0.5 sm:mt-1">مدير الإدارة</div>
                    </div>

                    <div className="w-10 h-10 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-amber-500 border border-dashed sm:border-2 border-amber-800 flex flex-col items-center justify-center text-amber-950 shadow-sm sm:shadow-md flex-shrink-0">
                      <CheckCircle2 className="w-2.5 h-2.5 sm:w-4 sm:h-4 text-amber-900" />
                      <span className="text-[6px] sm:text-[9px] font-black leading-none">معتمد</span>
                      <span className="text-[7px] sm:text-xs font-black leading-tight">2026</span>
                    </div>

                    <div className="text-center flex-1 min-w-0">
                      <div className="text-[9px] sm:text-sm font-black text-slate-800 border-b border-slate-400 pb-0.5 sm:pb-1 px-1 sm:px-4 truncate">
                        {new Date().toLocaleDateString('ar-EG')}
                      </div>
                      <div className="text-[7px] sm:text-xs text-slate-500 font-bold mt-0.5 sm:mt-1">تاريخ الإصدار</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center pt-1">
              <button
                onClick={() =>
                  printCertificate(
                    `إتمام متطلبات المستوى ${selectedCertLevel} بنجاح`,
                    `شهادة تفوق - المستوى ${selectedCertLevel}`,
                    childAvgPercentage,
                    `LVL${selectedCertLevel}-${selectedChild.student_code || 'AJY'}`
                  )
                }
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-800 hover:to-emerald-700 text-white font-black text-xs sm:text-sm shadow-lg hover:shadow-xl transition"
              >
                <Download className="w-4 h-4" />
                <span>تحميل وطباعة الشهادة الرسمية (PDF)</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: CHILD FAVORITE GAMES */}
        {activeTab === 'favorites' && (
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-5">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              الألعاب التعليمية المفضلة {selectedChild ? `— ${selectedChild.name}` : ''}
            </h2>
            {childFavoriteGames.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">لم يضف الطالب ألعاباً للمفضلة بعد.</p>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {childFavoriteGames.map((game) => (
                  <div
                    key={game.id}
                    className="relative bg-slate-50 rounded-2xl border border-slate-200 p-3 sm:p-5 flex flex-col justify-between text-center"
                  >
                    <div className={`w-14 h-14 sm:w-18 sm:h-18 mx-auto rounded-2xl bg-gradient-to-br ${game.accent} text-white flex items-center justify-center shadow-md mb-2.5 ring-4 ring-white`}>
                      <FontAwesomeIcon icon={game.faIcon} className="text-2xl sm:text-3xl" />
                    </div>
                    <span className="inline-block text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md mb-1 border border-emerald-100 mx-auto">
                      {game.badge}
                    </span>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-1">{game.title}</h3>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CHILD STATS & ACTIVITY */}
        {activeTab === 'stats' && selectedChild && (
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-5">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">إحصائيات التميز والنشاط — {selectedChild.name}</h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                <div className="text-xs text-emerald-700 font-bold">معدل التميز</div>
                <div className="text-2xl font-black text-emerald-900 mt-1">{childAvgPercentage}%</div>
              </div>
              <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 text-center">
                <div className="text-xs text-orange-700 font-bold">يوم الحماس</div>
                <div className="text-2xl font-black text-orange-900 mt-1">{selectedChild.streak_days ?? 0} يوم</div>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center">
                <div className="text-xs text-amber-700 font-bold">إجمالي النقاط</div>
                <div className="text-2xl font-black text-amber-900 mt-1">{selectedChild.points ?? 0}</div>
              </div>
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-center">
                <div className="text-xs text-blue-700 font-bold">الدروس المكتملة</div>
                <div className="text-2xl font-black text-blue-900 mt-1">{childAttempts.length}</div>
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm font-black text-slate-800">آخر الأنشطة المسجلة</h3>
              {(selectedChild.activities || []).length === 0 ? (
                <p className="text-xs text-slate-500">لا توجد أنشطة حديثة مسجلة بعد.</p>
              ) : (
                selectedChild.activities.map((act, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-800">{act.title}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-bold text-slate-600">
                          {act.activity_type === 'game' ? 'لعبة تعليمية' : act.activity_type === 'lesson' ? 'اختبار درس' : 'نشاط'}
                        </span>
                        {act.created_at && (
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <Clock className="w-3 h-3" />
                            {new Date(act.created_at).toLocaleString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                      +{act.points_earned ?? act.points ?? 0} نقطة
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      <QuestionReportModal
        isOpen={Boolean(reportAttempt)}
        onClose={() => setReportAttempt(null)}
        attempt={reportAttempt}
      />
    </section>
  );
}
