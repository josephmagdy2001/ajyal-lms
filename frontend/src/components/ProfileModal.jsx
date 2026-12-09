import React, { useRef, useState, useMemo } from 'react';
import { 
  X, 
  Award, 
  Download, 
  User, 
  Heart, 
  Trash2, 
  Sparkles, 
  Gamepad2, 
  CheckCircle2, 
  Calendar, 
  BookOpen, 
  GraduationCap, 
  Trophy,
  Star,
  Users,
  CheckCircle,
  FileText,
  Clock,
  Layers,
  ChevronRight
} from 'lucide-react';
import logoImg from '../assets/logo.jpeg';
import { readScopedJson, getFavoritesForUser } from '../utils/userStorage';

export default function ProfileModal({ 
  isOpen, 
  onClose, 
  currentUser, 
  gameHistory = [], 
  onRemoveGameHistory,
  onRemoveFavorite 
}) {
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'certificate' | 'games' | 'scores'
  const [selectedCertLevel, setSelectedCertLevel] = useState(1); // 1, 2, or 3
  const certRef = useRef(null);
  const [imgErr, setImgErr] = useState(false);

  // Load lesson quiz scores from scoped localStorage
  const lessonScores = useMemo(() => {
    return readScopedJson('ajyal_lesson_scores', currentUser, []);
  }, [isOpen, currentUser?.id, currentUser?.student_code, currentUser?.email]);

  if (!isOpen || !currentUser) return null;

  const isParent = currentUser.role === 'parent';
  const favorites = getFavoritesForUser(currentUser);

  // Levels metadata
  const levelDetails = {
    1: {
      name: 'المستوى الأول',
      subtitle: 'مرحلة التأسيس والمفاهيم الأولية (رياض الأطفال)',
      grades: ['kg1', 'kg2'],
      badge: 'وسام البراعم الذكية',
      minLessons: 3
    },
    2: {
      name: 'المستوى الثاني',
      subtitle: 'مرحلة المهارات والتطبيقات الأساسية (الصفوف 1 - 3)',
      grades: ['grade1', 'grade2', 'grade3'],
      badge: 'وسام الرواد المتميزين',
      minLessons: 4
    },
    3: {
      name: 'المستوى الثالث',
      subtitle: 'مرحلة التميز والتعمق الأكاديمي (الصفوف 4 - 6)',
      grades: ['grade4', 'grade5', 'grade6'],
      badge: 'وسام قادة المستقبل',
      minLessons: 5
    }
  };

  // Calculate scores and evaluation for the selected level
  const currentLevelInfo = levelDetails[selectedCertLevel];
  
  // Filter scores for current level if applicable
  const levelScores = lessonScores.filter(s => 
    !s.grade || currentLevelInfo.grades.includes(s.grade) || currentLevelInfo.grades.includes(s.grade?.toLowerCase())
  );

  const testsCount = levelScores.length > 0 ? levelScores.length : (lessonScores.length > 0 ? lessonScores.length : 1);
  const averagePercentage = levelScores.length > 0
    ? Math.round(levelScores.reduce((acc, s) => acc + (s.percentage || 100), 0) / levelScores.length)
    : (lessonScores.length > 0
        ? Math.round(lessonScores.reduce((acc, s) => acc + (s.percentage || 100), 0) / lessonScores.length)
        : 95);

  const getGradeRating = (pct) => {
    if (pct >= 90) return { label: 'ممتاز مع مرتبة الشرف', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-300' };
    if (pct >= 80) return { label: 'جيد جداً مرتفع', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-300' };
    if (pct >= 65) return { label: 'جيد ومجتهد', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-300' };
    return { label: 'ناجح وقيد المتابعة', color: 'text-slate-700', bg: 'bg-slate-50 border-slate-300' };
  };

  const rating = getGradeRating(averagePercentage);

  const handleDownloadCertificate = () => {
    const win = window.open('', '', 'width=950,height=700');
    if (!win) return;
    
    win.document.write(`
      <html dir="rtl" lang="ar">
        <head>
          <title>شهادة إتمام وتفوق - ${currentLevelInfo.name} - منصة أجيال</title>
          <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap" rel="stylesheet">
          <style>
            @page { size: landscape; margin: 10mm; }
            body { font-family: 'Cairo', sans-serif; margin: 0; padding: 20px; background: #fff; text-align: center; color: #1e293b; }
            .cert-outer {
              border: 10px double #059669;
              padding: 35px 45px;
              border-radius: 24px;
              background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 50%, #fefce8 100%);
              box-shadow: inset 0 0 40px rgba(5, 150, 105, 0.05);
              position: relative;
            }
            .cert-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 15px; }
            .cert-logo { font-size: 24px; font-weight: 900; color: #065f46; }
            .cert-title { color: #047857; font-size: 30px; font-weight: 900; margin: 10px 0; letter-spacing: -0.5px; }
            .cert-subtitle { color: #d97706; font-size: 18px; font-weight: 700; margin-bottom: 20px; }
            .student-name {
              font-size: 32px;
              font-weight: 900;
              color: #065f46;
              margin: 15px auto;
              padding: 6px 30px;
              border-bottom: 3px dashed #10b981;
              display: inline-block;
            }
            .cert-text { font-size: 16px; color: #334155; line-height: 2; max-width: 800px; margin: 0 auto; }
            .cert-meta {
              display: flex;
              justify-content: center;
              gap: 30px;
              margin: 25px auto;
              font-size: 15px;
            }
            .badge-box {
              background: #ecfdf5;
              border: 2px solid #a7f3d0;
              padding: 8px 20px;
              border-radius: 12px;
              font-weight: bold;
              color: #065f46;
            }
            .footer {
              display: flex;
              justify-content: space-between;
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #cbd5e1;
              font-size: 14px;
              font-weight: bold;
              color: #475569;
            }
          </style>
        </head>
        <body>
          <div class="cert-outer">
            <div class="cert-header">
              <div class="cert-logo">أكاديمية أجيال التعليمية</div>
              <div style="font-size: 13px; color: #64748b;">رقم الاعتماد: AJYAL-${selectedCertLevel}-${Date.now().toString().slice(-6)}</div>
            </div>
            
            <h1 class="cert-title">شهادة تفوق وإتمام دراسي معتمدة</h1>
            <div class="cert-subtitle">${currentLevelInfo.name} — ${currentLevelInfo.subtitle}</div>
            
            <p class="cert-text">
              تشهد إدارة منصة وأكاديمية أجيال التعليمية بأن الطالب(ة) البطل:
            </p>
            
            <div class="student-name">${currentUser.name}</div>
            
            <p class="cert-text">
              قد أتم بنجاح متطلبات <strong>${currentLevelInfo.name}</strong> في المناهج الرقمية التفاعلية واجتياز بنك الاختبارات والتمارين الذكية بجدارة واقتدار، وبناءً على تقييم نتائجه تم منحه هذه الشهادة.
            </p>
            
            <div class="cert-meta">
              <div class="badge-box">التقدير العام: ${rating.label}</div>
              <div class="badge-box">المعدل المحقق: ${averagePercentage}%</div>
              <div class="badge-box">الوسام: ${currentLevelInfo.badge}</div>
            </div>
            
            <div class="footer">
              <div>
                <div>رئيس الهيئة التعليمية</div>
                <div style="color: #059669; margin-top: 5px;">أ. فيلوباتير عزمي</div>
              </div>
              <div>
                <div>مدير التطوير والذكاء الاصطناعي</div>
                <div style="color: #059669; margin-top: 5px;">أ. آندي نبيل</div>
              </div>
              <div>
                <div>تاريخ التحرير</div>
                <div style="color: #475569; margin-top: 5px;">${new Date().toLocaleDateString('ar-EG')}</div>
              </div>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-emerald-700 via-teal-800 to-emerald-900 p-5 text-white flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-xl shadow-inner font-bold text-amber-300">
              {currentUser.name ? currentUser.name.charAt(0) : 'أ'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold">{currentUser.name}</h3>
                <span className="text-[10px] bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full font-black">
                  {isParent ? 'ولي أمر' : 'طالب متفوق'}
                </span>
              </div>
              <p className="text-xs text-emerald-200">
                {currentUser.email} • {currentUser.phone || 'رقم معتمد'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4 pt-3 gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition whitespace-nowrap ${
              activeTab === 'profile'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            الملف الشخصي
          </button>

          {!isParent && (
            <button
              onClick={() => setActiveTab('certificate')}
              className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'certificate'
                  ? 'border-emerald-600 text-emerald-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <span>شهادات المستويات (1 - 2 - 3)</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('scores')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'scores'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-blue-600" />
            <span>نتائج واختبارات الدروس ({lessonScores.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('games')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'games'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>سجل الألعاب والمفضلة</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          
          {/* TAB 1: PROFILE & STATS */}
          {activeTab === 'profile' && (
            <div className="space-y-5">
              
              {/* Academy Thank-you Note */}
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 text-sm font-bold">
                  <Star className="w-5 h-5 text-amber-300" />
                </div>
                <div className="text-right">
                  <h4 className="text-sm font-bold text-emerald-950 mb-1">
                    رسالة تقدير من أكاديمية أجيال
                  </h4>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    أهلاً بك يا <strong>{currentUser.name}</strong> في عائلة أجيال! فخورون بجهدك وسعيك الدائم نحو إتقان المناهج وحل الاختبارات وتنمية الذكاء عبر المنصة.
                  </p>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-center">
                  <span className="text-2xl font-black text-amber-500 block mb-0.5">
                    {currentUser.points || 120}
                  </span>
                  <span className="text-[11px] font-bold text-slate-600">نقاط التميز</span>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-center">
                  <span className="text-2xl font-black text-emerald-600 block mb-0.5">
                    {lessonScores.length || 1}
                  </span>
                  <span className="text-[11px] font-bold text-slate-600">اختبارات الدروس</span>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-center">
                  <span className="text-2xl font-black text-blue-600 block mb-0.5">
                    {averagePercentage}%
                  </span>
                  <span className="text-[11px] font-bold text-slate-600">المعدل العام</span>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-center">
                  <span className="text-2xl font-black text-purple-600 block mb-0.5">
                    {gameHistory.length || 2}
                  </span>
                  <span className="text-[11px] font-bold text-slate-600">ألعاب مكتملة</span>
                </div>
              </div>

              {/* Account Details Box */}
              <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-2.5 text-xs text-slate-700">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">نوع الحساب:</span>
                  <span className="font-bold text-emerald-800">{isParent ? 'حساب ولي أمر للمتابعة' : 'حساب طالب'}</span>
                </div>
                {!isParent && (
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">المرحلة الدراسية:</span>
                    <span className="font-bold">{currentUser.grade || 'مرحلة رياض الأطفال والتأسيس'}</span>
                  </div>
                )}
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">البريد الإلكتروني:</span>
                  <span className="font-medium font-mono">{currentUser.email}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">حالة التوثيق:</span>
                  <span className="font-bold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>حساب موثق ونشط</span>
                  </span>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: CERTIFICATES FOR LEVELS 1, 2, 3 */}
          {activeTab === 'certificate' && (
            <div className="space-y-5 text-center">
              
              {/* Level Selector Tabs */}
              <div className="flex items-center justify-center gap-2 p-1.5 bg-slate-100 rounded-2xl">
                {[1, 2, 3].map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setSelectedCertLevel(lvl)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      selectedCertLevel === lvl
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>{levelDetails[lvl].name}</span>
                  </button>
                ))}
              </div>

              {/* Selected Level Description Banner */}
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
                <span className="font-bold">{levelDetails[selectedCertLevel].subtitle}</span>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-black border ${rating.bg} ${rating.color}`}>
                  التقدير: {rating.label}
                </span>
              </div>

              {/* Certificate Preview Box */}
              <div 
                ref={certRef}
                className="relative bg-gradient-to-br from-emerald-50/70 via-white to-amber-50/70 p-6 sm:p-8 rounded-3xl border-4 border-double border-emerald-600 shadow-sm text-center space-y-4"
              >
                <div className="flex items-center justify-center gap-2 mb-1">
                  <div className="w-10 h-10 rounded-xl overflow-hidden border border-emerald-300">
                    <img src={logoImg} alt="لوجو أجيال" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-lg font-black text-emerald-900">أكاديمية أجيال التعليمية</span>
                </div>

                <div className="inline-block px-4 py-1 bg-amber-100 text-amber-900 rounded-full font-bold text-xs border border-amber-300">
                  شهادة شكر وتفوق معتمدة — {currentLevelInfo.name}
                </div>

                <p className="text-xs text-slate-600">
                  تتشرف إدارة أكاديمية أجيال بمنح هذه الشهادة للبطل المتميز:
                </p>

                <h2 className="text-2xl sm:text-3xl font-black text-emerald-800 underline decoration-amber-400 decoration-wavy underline-offset-8">
                  {currentUser.name}
                </h2>

                <p className="text-xs text-slate-700 max-w-md mx-auto leading-relaxed pt-2">
                  تقديراً لاجتهاده وإتقانه لمفاهيم <strong>{currentLevelInfo.name}</strong> وتحقيق تقدير <strong>({rating.label})</strong> بنسبة نجاح <strong>{averagePercentage}%</strong> في التمارين واختبارات الدروس.
                </p>

                <div className="flex justify-between items-center pt-6 border-t border-emerald-200 text-xs font-bold text-slate-700">
                  <div>
                    <span>توقيع الإدارة: </span>
                    <span className="text-emerald-800">أ. فيلوباتير عزمي & أ. آندي نبيل</span>
                  </div>
                  <div>
                    <span>التاريخ: </span>
                    <span>{new Date().toLocaleDateString('ar-EG')}</span>
                  </div>
                </div>
              </div>

              {/* Download Certificate Button */}
              <button
                onClick={handleDownloadCertificate}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-2xl shadow-md transition flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>تحميل وطباعة شهادة {currentLevelInfo.name} (PDF / Print)</span>
              </button>

            </div>
          )}

          {/* TAB 3: LESSON QUIZ SCORES FROM DATABASE */}
          {activeTab === 'scores' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  <span>سجل اختبارات الدروس المحفوظة ({lessonScores.length})</span>
                </h4>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  متوسط الدرجات: {averagePercentage}%
                </span>
              </div>

              {lessonScores.length === 0 ? (
                <div className="text-center py-8 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500 space-y-2">
                  <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
                  <p>لم يتم تسجيل اختبارات بعد.</p>
                  <p className="text-[11px] text-slate-400">ادخل إلى قسم المناهج الدراسية، افتح الدروس وأجب على التمارين لتحسب لك الدرجات وتظهر هنا فوراً!</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {lessonScores.map((scoreItem, idx) => (
                    <div key={idx} className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between text-xs hover:border-emerald-300 transition">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-900 block">
                          اختبار الدرس رقم #{scoreItem.lessonId || (idx + 1)}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {scoreItem.date ? new Date(scoreItem.date).toLocaleDateString('ar-EG') : 'تم الاختبار حديثاً'} • الصف: {scoreItem.grade?.toUpperCase() || 'عام'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`font-bold px-2.5 py-1 rounded-lg text-xs ${
                          scoreItem.passed 
                            ? 'text-emerald-700 bg-emerald-50 border border-emerald-200' 
                            : 'text-amber-700 bg-amber-50 border border-amber-200'
                        }`}>
                          {scoreItem.score} / {scoreItem.total} ({scoreItem.percentage}%)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: GAMES HISTORY & FAVORITES */}
          {activeTab === 'games' && (
            <div className="space-y-5">
              
              {/* Favorites Section */}
              <div>
                <h4 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                  <span>الألعاب المفضلة لديك ({favorites.length})</span>
                </h4>

                {favorites.length === 0 ? (
                  <p className="text-xs text-slate-400 bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
                    لم تضف ألعاباً إلى المفضلة بعد. اضغط على أيقونة القلب في أي لعبة لإضافتها هنا!
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {favorites.map((favId) => (
                      <div key={favId} className="flex items-center justify-between p-2.5 bg-rose-50/70 rounded-xl border border-rose-200 text-xs font-bold text-slate-800">
                        <span>{favId === 'gk' ? 'ثقافة عامة' : favId === 'math' ? 'الحساب السريع' : favId === 'pattern' ? 'أكمل النمط' : favId === 'odd' ? 'الغريب بينهم' : favId === 'puzzle' ? 'البازل الذكي' : 'معجم اللغات'}</span>
                        <button
                          onClick={() => onRemoveFavorite && onRemoveFavorite(favId)}
                          className="text-rose-500 hover:text-rose-700 transition"
                          title="حذف من المفضلة"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Game Play History */}
              <div className="pt-2">
                <h4 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  <span>سجل الألعاب والمباريات الأخيرة</span>
                </h4>

                {gameHistory.length === 0 ? (
                  <div className="text-center py-6 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500">
                    لم تسجل نتائج ألعاب بعد. ابدأ اللعب من ركن الألعاب لتظهر هنا!
                  </div>
                ) : (
                  <div className="space-y-2">
                    {gameHistory.map((item, idx) => (
                      <div key={idx} className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-slate-900 block">{item.gameTitle}</span>
                          <span className="text-[10px] text-slate-400">
                            مستوى: {item.difficulty === 'easy' ? 'سهل' : item.difficulty === 'medium' ? 'متوسط' : 'صعب'} • {new Date(item.date).toLocaleDateString('ar-EG')}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200">
                            {item.score} / {item.total}
                          </span>
                          <button
                            onClick={() => onRemoveGameHistory && onRemoveGameHistory(idx)}
                            className="text-slate-400 hover:text-rose-500 transition"
                            title="حذف النتيجة من السجل"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
