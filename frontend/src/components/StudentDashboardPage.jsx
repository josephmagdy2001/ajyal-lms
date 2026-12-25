import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowRight,
  Camera,
  Copy,
  Check,
  Trophy,
  Flame,
  Star,
  BookOpen,
  Heart,
  Play,
  Award,
  Download,
  Gamepad2,
  CheckCircle2,
  XCircle,
  User,
  Sparkles,
  FileText,
  TrendingUp,
  Clock
} from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { GAMES_META } from '../data/gamesCatalog';
import { api } from '../services/api';
import logoImg from '../assets/logoNew.jpeg';
import QuestionReportModal from './QuestionReportModal';
import { calculateExcellenceRate } from '../utils/excellence';
import { getFavoritesForUser, saveFavoritesForUser, readScopedJson } from '../utils/userStorage';

export default function StudentDashboardPage({
  currentUser,
  onUpdateUser,
  onBackHome,
  onPlayGame,
  gameHistory = [],
  onRemoveFavorite
}) {
  const [activeTab, setActiveTab] = useState('favorites'); // 'favorites' | 'reports' | 'certificates' | 'history' | 'stats'
  const [reportAttempt, setReportAttempt] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoSavedMsg, setPhotoSavedMsg] = useState('');
  const [selectedCertLevel, setSelectedCertLevel] = useState(1);
  const [dbAttempts, setDbAttempts] = useState([]);
  const [dbActivities, setDbActivities] = useState([]);
  const [favorites, setFavorites] = useState(() => getFavoritesForUser(currentUser));
  const fileInputRef = useRef(null);

  useEffect(() => {
    setFavorites(getFavoritesForUser(currentUser));
  }, [currentUser?.id, currentUser?.student_code, currentUser?.email, currentUser?.favorite_games]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (currentUser?.id || currentUser?.student_code) {
      api.getLessonAttempts(currentUser.id, currentUser.student_code).then((res) => {
        if (res?.attempts) setDbAttempts(res.attempts);
        if (res?.activities) setDbActivities(res.activities);
      });
    }
    if (currentUser?.role === 'student') {
      api.syncStreak(currentUser).then((res) => {
        if (res?.success && typeof res.streak_days === 'number') {
          if (
            res.streak_days !== currentUser.streak_days ||
            res.last_streak_date !== currentUser.last_streak_date
          ) {
            onUpdateUser?.({
              ...currentUser,
              streak_days: res.streak_days,
              last_streak_date: res.last_streak_date,
            });
          }
        }
      });
    }
  }, [currentUser?.id, currentUser?.student_code]);

  const localScores = useMemo(() => {
    return readScopedJson('ajyal_lesson_scores', currentUser, []);
  }, [currentUser?.id, currentUser?.student_code, currentUser?.email]);

  // Merge DB attempts and localStorage attempts without duplicates
  const allAttempts = useMemo(() => {
    const combined = [...dbAttempts];
    const seen = new Set(dbAttempts.map((a) => `${a.subject_key || a.subject}_${a.lesson_title || a.lesson}`));
    localScores.forEach((ls) => {
      const key = `${ls.subject_key || ls.subject}_${ls.lesson_title || ls.lesson}`;
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(ls);
      }
    });
    return combined;
  }, [dbAttempts, localScores]);

  const favoriteGames = useMemo(() => {
    return GAMES_META.filter((g) => favorites.includes(g.id));
  }, [favorites]);

  // Merge local gameHistory + DB game activities (sorted newest-first with points priority)
  const mergedGameHistory = useMemo(() => {
    const dbGameItems = (dbActivities || [])
      .filter((a) => a.activity_type === 'game')
      .map((a) => ({
        gameTitle: a.title || 'لعبة تعليمية',
        difficulty: a.notes || 'تحدي ذكي',
        score: a.score ?? 0,
        total: 10,
        points: a.points_earned ?? a.points ?? 0,
        date: a.created_at,
        source: 'db',
      }));

    const localItems = (gameHistory || []).map((g) => ({
      gameTitle: g.gameTitle || 'لعبة تعليمية',
      difficulty: g.difficulty || 'medium',
      score: g.score ?? 0,
      total: g.total || 10,
      points: g.points ?? (Number(g.score || 0) * 5),
      date: g.date || new Date().toISOString(),
      source: 'local',
    }));

    const combined = [...dbGameItems];
    localItems.forEach((loc) => {
      const dup = combined.some(
        (d) =>
          d.gameTitle === loc.gameTitle &&
          Math.abs(new Date(d.date).getTime() - new Date(loc.date).getTime()) < 60000
      );
      if (!dup) combined.push(loc);
    });

    return combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [dbActivities, gameHistory]);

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

  if (!currentUser) return null;

  const avgPercentage = calculateExcellenceRate(currentUser.points || 0);

  const handleCopyCode = () => {
    if (!currentUser.student_code) return;
    navigator.clipboard?.writeText(currentUser.student_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  // Compress & save profile photo to DB + localStorage
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;

    setUploadingPhoto(true);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        const maxDim = 256;
        let w = img.width;
        let h = img.height;
        if (w > h && w > maxDim) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else if (h > maxDim) {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

        const updatedUser = { ...currentUser, profile_image: dataUrl };
        onUpdateUser(updatedUser);
        await api.updateProfilePhoto(currentUser.id, dataUrl);
        setUploadingPhoto(false);
        setPhotoSavedMsg('تم حفظ صورتك الشخصية بنجاح!');
        setTimeout(() => setPhotoSavedMsg(''), 3000);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFav = (gameId, e) => {
    e.stopPropagation();
    const updated = favorites.filter((id) => id !== gameId);
    setFavorites(updated);
    saveFavoritesForUser(currentUser, updated);
    if (currentUser) {
      onUpdateUser?.({ ...currentUser, favorite_games: updated });
      if (currentUser.id) api.syncFavorites(currentUser.id, updated);
    }
    if (onRemoveFavorite) onRemoveFavorite(gameId);
  };

  const printCertificate = (title, subtitle, scorePct, certCode) => {
    const win = window.open('', '', 'width=1050,height=760');
    if (!win) return;
    const gradeText = scorePct >= 90 ? 'امتياز مع مرتبة الشرف' : scorePct >= 75 ? 'جيد جداً' : 'ناجح ومجتهد';
    const issueDate = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
    win.document.write(`
      <html dir="rtl" lang="ar">
        <head>
          <title>شهادة تفوق رسمية - ${currentUser.name}</title>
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
            .ribbon { display: inline-block; padding: 6px 24px; border-radius: 999px; background: linear-gradient(90deg, #065f46, #047857); color: #fef3c7; font-size: 13px; font-weight: 900; letter-spacing: .3px; border: 1px solid #f59e0b; }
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
                <div class="student-name">${currentUser.name}</div>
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
                    <div class="stat-val">${currentUser.student_code || 'AJY-STUDENT'}</div>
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
            لوحة تحكم الطالب الشخصية
          </span>
        </div>

        {/* Profile Hero Card */}
        <div className="bg-gradient-to-br from-emerald-800 via-emerald-900 to-slate-900 rounded-3xl p-5 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute -top-20 -left-20 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
            {/* Avatar + Upload */}
            <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-right">
              <div className="relative group">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-white/10 border-4 border-emerald-400/50 overflow-hidden flex items-center justify-center shadow-lg">
                  {currentUser.profile_image ? (
                    <img
                      src={currentUser.profile_image}
                      alt={currentUser.name}
                      className="w-full h-full object-cover"
                    />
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
                  disabled={uploadingPhoto}
                  title="تغيير صورة البروفايل"
                  className="absolute -bottom-2 -left-2 px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] flex items-center gap-1 shadow-md transition"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{uploadingPhoto ? 'جاري...' : 'تغيير'}</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-black">{currentUser.name}</h1>
                <p className="text-xs sm:text-sm text-emerald-200 font-medium">
                  {currentUser.email} {currentUser.grade ? `• ${currentUser.grade}` : ''}
                </p>
                {photoSavedMsg && (
                  <p className="text-xs font-bold text-amber-300">{photoSavedMsg}</p>
                )}

                {/* Unique Student Code Box */}
                {currentUser.role === 'student' && (
                  <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3.5 py-1.5 rounded-xl backdrop-blur-md">
                      <span className="text-[11px] text-emerald-200 font-bold">كود الطالب الفريد:</span>
                      <span className="font-mono font-black text-amber-300 text-sm tracking-wider">
                        {currentUser.student_code || 'AJY-482913'}
                      </span>
                      <button
                        onClick={handleCopyCode}
                        className="p-1 rounded-lg bg-white/15 hover:bg-white/25 transition"
                        title="نسخ الكود لولي الأمر"
                      >
                        {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <span className="text-[10px] text-emerald-200/80">
                      (شارك هذا الكود مع ولي أمرك لمتابعة نتائجك)
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* 4 Quick Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 gap-3 w-full md:w-auto">
              <div className="bg-white/10 border border-white/15 rounded-2xl p-3 text-center">
                <Star className="w-4 h-4 text-amber-300 mx-auto mb-1" />
                <div className="text-lg font-black">{currentUser.points || 0}</div>
                <div className="text-[10px] text-emerald-200">نقاط التميز</div>
              </div>
              <div className="bg-white/10 border border-white/15 rounded-2xl p-3 text-center">
                <Flame className="w-4 h-4 text-orange-300 mx-auto mb-1 animate-pulse" />
                <div className="text-lg font-black">{currentUser.streak_days ?? 0} يوم</div>
                <div className="text-[10px] text-emerald-200">حماس متواصل</div>
                <div className="text-[9px] text-amber-200/80 mt-0.5">توقيت القاهرة • يتجدد يومياً</div>
              </div>
              <div className="bg-white/10 border border-white/15 rounded-2xl p-3 text-center">
                <BookOpen className="w-4 h-4 text-cyan-300 mx-auto mb-1" />
                <div className="text-lg font-black">{allAttempts.length}</div>
                <div className="text-[10px] text-emerald-200">دروس مكتملة</div>
              </div>
              <div className="bg-white/10 border border-white/15 rounded-2xl p-3 text-center">
                <Trophy className="w-4 h-4 text-yellow-300 mx-auto mb-1" />
                <div className="text-lg font-black">{avgPercentage}%</div>
                <div className="text-[10px] text-emerald-200">المعدل العام</div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs">
          {[
            { id: 'favorites', label: `الألعاب المفضلة (${favoriteGames.length})`, icon: Heart },
            { id: 'reports', label: `تقارير الدروس (${allAttempts.length})`, icon: FileText },
            { id: 'certificates', label: 'الشهادات والتقديرات', icon: Award },
            { id: 'history', label: `سجل الألعاب (${mergedGameHistory.length})`, icon: Gamepad2 },
            { id: 'stats', label: 'إحصائيات التميز والنشاط', icon: TrendingUp },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition ${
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

        {/* TAB 1: FAVORITE GAMES (Same Card Design as GamesSection + Click to Play!) */}
        {activeTab === 'favorites' && (
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">ألعابك المفضلة</h2>
                <p className="text-xs text-slate-500">اضغط على أي كارد للدخول إلى اللعبة مباشرة</p>
              </div>
            </div>

            {favoriteGames.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <Heart className="w-12 h-12 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-600">لم تقم بإضافة أي لعبة إلى المفضلة بعد</p>
                <p className="text-xs text-slate-400">اضغط على علامة القلب داخل قسم الألعاب التعليمية لإضافة ألعابك المفضلة هنا</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {favoriteGames.map((game) => (
                  <div
                    key={game.id}
                    onClick={() => onPlayGame(game.id)}
                    className="group relative bg-slate-50 hover:bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-5 border border-slate-200 hover:border-emerald-400 shadow-2xs hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between"
                  >
                    <button
                      onClick={(e) => handleRemoveFav(game.id, e)}
                      title="إزالة من المفضلة"
                      className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-rose-50 text-rose-500 border border-rose-200 flex items-center justify-center hover:bg-rose-100 transition"
                    >
                      <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-rose-500" />
                    </button>

                    <div className="flex flex-col items-center text-center">
                      <div className={`relative w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br ${game.accent} text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-all duration-300 mb-2 sm:mb-3 ring-4 ring-white`}>
                        <FontAwesomeIcon icon={game.faIcon} className="text-2xl sm:text-4xl transition-transform group-hover:rotate-6" />
                      </div>
                      <span className="hidden sm:inline-block text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md mb-1.5 border border-emerald-100">
                        {game.badge}
                      </span>
                      <h3 className="text-xs sm:text-base font-bold text-slate-800 group-hover:text-emerald-700 transition line-clamp-1">
                        {game.title}
                      </h3>
                    </div>

                    <div className="mt-2.5 sm:mt-4 pt-2 border-t border-slate-200/70 flex items-center justify-between text-[11px] sm:text-xs">
                      <span className="text-amber-700 font-bold flex items-center gap-0.5">
                        <Star className="w-3 h-3 fill-amber-400" />
                        <span>نقاط</span>
                      </span>
                      <span className="text-emerald-700 font-bold inline-flex items-center gap-0.5">
                        <span>العب الآن</span>
                        <Play className="w-2.5 h-2.5 fill-emerald-600" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: LESSON REPORTS (Right & Wrong Answers) */}
        {activeTab === 'reports' && (
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">تقارير اختبارات الدروس</h2>
            {allAttempts.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">لم تكمل أي اختبار درس بعد. افتح أي مادة دراسية وابدأ الدرس الأول!</p>
            ) : (
              <div className="space-y-3">
                {allAttempts.map((att, idx) => (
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

        {/* TAB 3: CERTIFICATES */}
        {activeTab === 'certificates' && (
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">شهادات المستويات المعتمدة</h2>
                <p className="text-xs text-slate-500">اختر المستوى لتحميل شهادتك الرسمية بتقديرك الفعلي ({avgPercentage}%)</p>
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
                  {/* Ornamental Gold Corners */}
                  <span className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 w-3.5 h-3.5 sm:w-8 sm:h-8 border-t-2 border-r-2 sm:border-t-4 sm:border-r-4 border-amber-500 rounded-tr-sm sm:rounded-tr-md pointer-events-none" />
                  <span className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 w-3.5 h-3.5 sm:w-8 sm:h-8 border-t-2 border-l-2 sm:border-t-4 sm:border-l-4 border-amber-500 rounded-tl-sm sm:rounded-tl-md pointer-events-none" />
                  <span className="absolute bottom-1.5 right-1.5 sm:bottom-2.5 sm:right-2.5 w-3.5 h-3.5 sm:w-8 sm:h-8 border-b-2 border-r-2 sm:border-b-4 sm:border-r-4 border-amber-500 rounded-br-sm sm:rounded-br-md pointer-events-none" />
                  <span className="absolute bottom-1.5 left-1.5 sm:bottom-2.5 sm:left-2.5 w-3.5 h-3.5 sm:w-8 sm:h-8 border-b-2 border-l-2 sm:border-b-4 sm:border-l-4 border-amber-500 rounded-bl-sm sm:rounded-bl-md pointer-events-none" />

                  {/* Subtle Center Watermark */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.04]">
                    <Award className="w-32 h-32 sm:w-64 sm:h-64 text-emerald-900" />
                  </div>

                  {/* Top Official Metadata Row */}
                  <div className="relative flex items-center justify-between gap-1 text-[8px] sm:text-xs font-bold text-slate-500 mb-2 sm:mb-4 pb-1.5 sm:pb-3 border-b border-amber-200/70">
                    <span className="inline-flex items-center gap-1 text-emerald-800 truncate">
                      <Sparkles className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-amber-500 flex-shrink-0" />
                      <span className="truncate">أكاديمية أجيال • مصر</span>
                    </span>
                    <span className="font-mono bg-amber-50 text-amber-900 px-1.5 sm:px-2.5 py-0.5 rounded-full border border-amber-200 flex-shrink-0">
                      LVL{selectedCertLevel}-{currentUser.student_code || 'AJY'}
                    </span>
                  </div>

                  {/* Compact Header: Crest + Title side-by-side on mobile, stacked on desktop */}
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

                  {/* Student Name Showcase */}
                  <div className="relative my-1.5 sm:my-4">
                    <div className="inline-block px-3 sm:px-10 py-0.5 sm:py-2 border-b-2 sm:border-b-4 border-amber-400">
                      <div className="text-sm sm:text-4xl font-black text-slate-900 tracking-tight">
                        {currentUser.name}
                      </div>
                    </div>
                  </div>

                  <p className="relative text-[9px] sm:text-sm font-bold text-emerald-800 max-w-xl mx-auto leading-snug sm:leading-relaxed line-clamp-1 sm:line-clamp-none">
                    لإتمامه متطلبات <span className="underline decoration-amber-400">المستوى {selectedCertLevel}</span> في {currentUser.gradeLabel || 'المرحلة الدراسية'} بتفوق.
                  </p>

                  {/* 3-Box Achievement Strip */}
                  <div className="relative grid grid-cols-3 gap-1.5 sm:gap-4 max-w-xl mx-auto my-2.5 sm:my-6">
                    <div className="rounded-lg sm:rounded-xl bg-white/90 border border-emerald-200 p-1 sm:p-3 shadow-2xs">
                      <div className="text-[8px] sm:text-xs text-slate-500 font-bold">المعدل</div>
                      <div className="text-xs sm:text-xl font-black text-emerald-700">{avgPercentage}%</div>
                    </div>
                    <div className="rounded-lg sm:rounded-xl bg-white/90 border border-amber-200 p-1 sm:p-3 shadow-2xs">
                      <div className="text-[8px] sm:text-xs text-slate-500 font-bold">التقدير</div>
                      <div className="text-[9px] sm:text-sm font-black text-amber-700 truncate">
                        {avgPercentage >= 90 ? 'امتياز' : avgPercentage >= 75 ? 'جيد جداً' : 'ناجح'}
                      </div>
                    </div>
                    <div className="rounded-lg sm:rounded-xl bg-white/90 border border-slate-200 p-1 sm:p-3 shadow-2xs">
                      <div className="text-[8px] sm:text-xs text-slate-500 font-bold">الكود</div>
                      <div className="text-[9px] sm:text-sm font-black text-slate-800 font-mono truncate">
                        {currentUser.student_code || 'AJY'}
                      </div>
                    </div>
                  </div>

                  {/* Official Signatures & Gold Seal Footer (Always horizontal row) */}
                  <div className="relative flex flex-row items-center justify-between gap-1.5 sm:gap-4 pt-2 sm:pt-5 mt-1 sm:mt-4 border-t border-dashed border-slate-300">
                    <div className="text-center flex-1 min-w-0">
                      <div className="text-[9px] sm:text-base font-black text-slate-800 italic border-b border-slate-400 pb-0.5 sm:pb-1 px-1 sm:px-4 truncate" dir="ltr">
                        Felo Elkes &amp; Theador
                      </div>
                      <div className="text-[7px] sm:text-xs text-slate-500 font-bold mt-0.5 sm:mt-1">مدير الإدارة</div>
                    </div>

                    {/* Golden Foil Seal */}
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
                    avgPercentage,
                    `LVL${selectedCertLevel}-${currentUser.student_code || 'AJY'}`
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

        {/* TAB 4: GAME HISTORY */}
        {activeTab === 'history' && (
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg sm:text-xl font-black text-slate-900">سجل الألعاب والنقاط</h2>
              <span className="text-xs font-bold text-slate-500">الأحدث أولاً</span>
            </div>
            {mergedGameHistory.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">لم تلعب أي تحدي حتى الآن</p>
            ) : (
              mergedGameHistory.map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{item.gameTitle}</div>
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2 mt-0.5">
                      <span>المستوى: {item.difficulty} • النتيجة: {item.score}/{item.total}</span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="w-3 h-3" />
                        {formatDateTimeAr(item.date)}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                    +{item.points} نقطة
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 5: STATS & ACTIVITY REPORT (Matching Parent & Super Admin) */}
        {activeTab === 'stats' && (
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-5">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              إحصائيات التميز والنشاط — {currentUser.name}
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                <div className="text-xs text-emerald-700 font-bold">معدل التميز</div>
                <div className="text-2xl font-black text-emerald-900 mt-1">{avgPercentage}%</div>
              </div>
              <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 text-center">
                <div className="text-xs text-orange-700 font-bold">يوم الحماس</div>
                <div className="text-2xl font-black text-orange-900 mt-1">{currentUser.streak_days ?? 0} يوم</div>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center">
                <div className="text-xs text-amber-700 font-bold">إجمالي النقاط</div>
                <div className="text-2xl font-black text-amber-900 mt-1">{currentUser.points ?? 0}</div>
              </div>
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-center">
                <div className="text-xs text-blue-700 font-bold">الدروس المكتملة</div>
                <div className="text-2xl font-black text-blue-900 mt-1">{allAttempts.length}</div>
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm font-black text-slate-800">آخر الأنشطة والسجلات ({dbActivities.length})</h3>
              {dbActivities.length === 0 ? (
                <p className="text-xs text-slate-500">لا توجد أنشطة حديثة مسجلة بعد. العب لعبة أو أكمل درساً لتظهر هنا!</p>
              ) : (
                dbActivities.map((act, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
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
