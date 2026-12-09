import React, { useState, useEffect, useRef } from 'react';
import AnnouncementBar from './components/AnnouncementBar';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import TeachersSection from './components/TeachersSection';
import CurriculumSection from './components/CurriculumSection';
import GamesSection from './components/GamesSection';
import ParentPortal from './components/ParentPortal';
import TopStudentsSection from './components/TopStudentsSection';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import SectionDivider from './components/SectionDivider';
import StudentDashboardPage from './components/StudentDashboardPage';
import ParentDashboardPage from './components/ParentDashboardPage';
import SubjectPage from './components/SubjectPage';
import TeacherProfilePage from './components/TeacherProfilePage';
import SuperAdminPage from './components/SuperAdminPage';
import { api, generateLocalStudentCode } from './services/api';
import {
  readScopedJson,
  writeScopedJson,
  getFavoritesForUser,
  saveFavoritesForUser,
} from './utils/userStorage';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import UpdateCheckerModal from './components/UpdateCheckerModal';
import AiTutorModal from './components/AiTutorModal';
import ProfileModal from './components/ProfileModal';
import SplashScreen from './components/SplashScreen';
import UninstallModal from './components/UninstallModal';
import InstallModal from './components/InstallModal';
import { CheckCircle2, Loader2 } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ajyal_user');
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (parsed?.role === 'parent' && parsed.points !== 0) {
        const cleanParent = { ...parsed, points: 0 };
        localStorage.setItem('ajyal_user', JSON.stringify(cleanParent));
        return cleanParent;
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [activeSection, setActiveSection] = useState('home');
  const [isSuperAdminRoute, setIsSuperAdminRoute] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname === '/super-admin' || window.location.hash === '#/super-admin';
  });
  const [activePage, setActivePage] = useState('home'); // 'home' | 'student-dashboard' | 'subject' | 'teacher-profile'
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [launchGameId, setLaunchGameId] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(() => {
    return typeof window !== 'undefined' ? (window.deferredInstallPrompt || null) : null;
  });
  const [isPwaInstalled, setIsPwaInstalled] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showSplash, setShowSplash] = useState(true);
  const [uninstallModalOpen, setUninstallModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [installStatus, setInstallStatus] = useState(null); // null | 'installing' | 'installed'
  const installTimerRef = useRef(null);

  // Game history stored per user/guest for isolated tracking
  const [gameHistory, setGameHistory] = useState(() => {
    try {
      const savedUser = localStorage.getItem('ajyal_user');
      const parsedUser = savedUser ? JSON.parse(savedUser) : null;
      return readScopedJson('ajyal_game_history', parsedUser, []);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setGameHistory(readScopedJson('ajyal_game_history', currentUser, []));
  }, [currentUser?.id, currentUser?.student_code, currentUser?.email]);

  // Detect if App is already running as standalone PWA
  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || 
                         window.navigator.standalone || 
                         document.referrer.includes('android-app://');
    setIsPwaInstalled(isStandalone);

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      window.deferredInstallPrompt = e;
      setDeferredPrompt(e);
    };

    const handlePwaAvailable = (e) => {
      if (e.detail) {
        setDeferredPrompt(e.detail);
      }
    };

    const completeInstallNotification = () => {
      if (installTimerRef.current) clearTimeout(installTimerRef.current);
      setIsPwaInstalled(true);
      setDeferredPrompt(null);
      window.deferredInstallPrompt = null;
      setInstallStatus('installed');
      installTimerRef.current = setTimeout(() => {
        setInstallStatus(null);
      }, 4000);
    };

    const handleAppInstalled = () => {
      completeInstallNotification();
    };

    if (window.deferredInstallPrompt) {
      setDeferredPrompt(window.deferredInstallPrompt);
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('ajyal-pwa-available', handlePwaAvailable);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('ajyal-pwa-available', handlePwaAvailable);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (installTimerRef.current) clearTimeout(installTimerRef.current);
    };
  }, []);

  const handleInstallPwa = () => {
    setInstallModalOpen(true);
  };

  const handleTriggerNativeInstall = async () => {
    const promptToUse = deferredPrompt || (typeof window !== 'undefined' ? window.deferredInstallPrompt : null);
    if (!promptToUse) {
      return { started: false, reason: 'no-prompt' };
    }
    try {
      await promptToUse.prompt();
      const { outcome } = await promptToUse.userChoice;
      setDeferredPrompt(null);
      if (typeof window !== 'undefined') window.deferredInstallPrompt = null;

      if (outcome === 'accepted') {
        setInstallModalOpen(false);
        setInstallStatus('installing');
        if (installTimerRef.current) clearTimeout(installTimerRef.current);
        // Fallback in case the browser doesn't fire 'appinstalled' promptly
        installTimerRef.current = setTimeout(() => {
          setIsPwaInstalled(true);
          setInstallStatus('installed');
          installTimerRef.current = setTimeout(() => {
            setInstallStatus(null);
          }, 4000);
        }, 2800);
        return { started: true };
      }
      return { started: false, reason: 'dismissed' };
    } catch (err) {
      console.log('Native install prompt error:', err);
      setDeferredPrompt(null);
      if (typeof window !== 'undefined') window.deferredInstallPrompt = null;
      return { started: false, reason: 'error' };
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 4500);
  };

  const handleOpenAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (user) => {
    let normalizedUser = user;
    if (user?.role === 'student' && !user.student_code) {
      normalizedUser = { ...user, student_code: generateLocalStudentCode() };
    } else if (user?.role === 'parent') {
      normalizedUser = { ...user, points: 0 };
    }
    if (Array.isArray(normalizedUser?.favorite_games)) {
      saveFavoritesForUser(normalizedUser, normalizedUser.favorite_games);
    }
    setCurrentUser(normalizedUser);
    localStorage.setItem('ajyal_user', JSON.stringify(normalizedUser));
    showToast(`تم تسجيل الدخول بنجاح! مرحباً بك يا ${normalizedUser.name} في منصة أجيال`);
  };

  const handleUpdateUser = (updatedUser) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('ajyal_user', JSON.stringify(updatedUser));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActivePage('home');
    setGameHistory(readScopedJson('ajyal_game_history', null, []));
    localStorage.removeItem('ajyal_user');
    showToast('تم تسجيل الخروج بنجاح. نراك قريباً يا بطل!');
  };

  const handleAddPoints = async (pts, meta = {}) => {
    if (!currentUser || currentUser.role !== 'student' || !pts || pts <= 0) {
      return;
    }
    const updated = { ...currentUser, points: (currentUser.points || 0) + pts };
    setCurrentUser(updated);
    localStorage.setItem('ajyal_user', JSON.stringify(updated));
    showToast(`عاش يا بطل! تم إضافة +${pts} نقطة تميز إلى رصيدك`);

    if (!meta.skipDbSync) {
      const res = await api.addPoints(updated, pts, meta.title || 'نشاط تعليمي', meta.activityType || 'game');
      if (res?.success && typeof res.points === 'number') {
        const synced = { ...updated, points: res.points };
        setCurrentUser(synced);
        localStorage.setItem('ajyal_user', JSON.stringify(synced));
      }
    }
  };

  const handleRecordGamePlay = (record) => {
    const updated = [record, ...gameHistory];
    setGameHistory(updated);
    writeScopedJson('ajyal_game_history', currentUser, updated);
  };

  const handleRemoveGameHistory = (index) => {
    const updated = gameHistory.filter((_, i) => i !== index);
    setGameHistory(updated);
    writeScopedJson('ajyal_game_history', currentUser, updated);
  };

  const handleRemoveFavorite = (gameId) => {
    try {
      const saved = getFavoritesForUser(currentUser);
      const updated = saved.filter(id => id !== gameId);
      saveFavoritesForUser(currentUser, updated);
      if (currentUser) {
        handleUpdateUser({ ...currentUser, favorite_games: updated });
      }
      showToast('تم حذف اللعبة من المفضلة بنجاح');
    } catch (e) {}
  };

  const handleNavigateSection = (sectionId) => {
    setActiveSection(sectionId);
    setActivePage('home');
    setTimeout(() => {
      if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }, 50);
  };

  const handleSelectSubject = (subject) => {
    setSelectedSubject(subject);
    setActivePage('subject');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTeacher = (teacher) => {
    setSelectedTeacher(teacher);
    setActivePage('teacher-profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayFavoriteGame = (gameId) => {
    setActivePage('home');
    setLaunchGameId(gameId);
    setTimeout(() => {
      const el = document.getElementById('games');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  if (isSuperAdminRoute) {
    return (
      <SuperAdminPage
        onBackToSite={() => {
          window.history.pushState({}, '', '/');
          setIsSuperAdminRoute(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800 font-readex">
      {/* Live PWA Install Progress & Completion Notification */}
      {installStatus && (
        <div
          dir="rtl"
          className={`fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-[70] rounded-2xl p-4 shadow-2xl border backdrop-blur-md flex items-center gap-3 transition-all duration-300 ${
            installStatus === 'installing'
              ? 'bg-slate-900/95 border-amber-400/50 text-white'
              : 'bg-emerald-700/95 border-emerald-300 text-white'
          }`}
        >
          <img
            src="/icon-192.png"
            alt="أجيال"
            className="w-10 h-10 rounded-xl border border-white/30 bg-white flex-shrink-0 object-cover"
          />
          <div className="flex-1 min-w-0">
            <div className="font-black text-sm flex items-center gap-2">
              {installStatus === 'installing' ? (
                <>
                  <Loader2 className="w-4 h-4 text-amber-300 animate-spin flex-shrink-0" />
                  <span>جاري تثبيت تطبيق أجيال...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-200 flex-shrink-0" />
                  <span>تم التثبيت بنجاح!</span>
                </>
              )}
            </div>
            <p className="text-[11px] text-white/85 mt-0.5 leading-snug">
              {installStatus === 'installing'
                ? 'يرجى الانتظار لحظات حتى تكتمل إضافة أيقونة المنصة على جهازك.'
                : 'تمت إضافة أيقونة منصة أجيال على شاشة جهازك بنجاح.'}
            </p>
          </div>
        </div>
      )}
      
      {/* Splash Screen - shown on first load */}
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      {/* Sticky Top Header Container (AnnouncementBar + Navbar stay together when scrolling) */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-md">
        {/* 1. Looping Announcement Bar */}
        <AnnouncementBar onOpenAuth={handleOpenAuth} />

        {/* 2. Navbar with dynamic PWA & Profile states */}
        <Navbar
          currentUser={currentUser}
          onLogout={handleLogout}
          onOpenAuth={handleOpenAuth}
          onOpenUpdate={() => setUpdateModalOpen(true)}
          onOpenAi={() => setAiModalOpen(true)}
          onOpenProfile={() => {
            setActivePage(currentUser?.role === 'parent' ? 'parent-dashboard' : 'student-dashboard');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          activeSection={activeSection}
          setActiveSection={handleNavigateSection}
          installPrompt={deferredPrompt}
          onInstallPwa={handleInstallPwa}
          isPwaInstalled={isPwaInstalled}
          onOpenUninstall={() => setUninstallModalOpen(true)}
        />
      </div>

      {/* Main Content Sections */}
      <main className="flex-1">
        {activePage === 'student-dashboard' && currentUser?.role === 'student' ? (
          <StudentDashboardPage
            currentUser={currentUser}
            onUpdateUser={handleUpdateUser}
            onBackHome={() => setActivePage('home')}
            onPlayGame={handlePlayFavoriteGame}
            gameHistory={gameHistory}
            onRemoveFavorite={handleRemoveFavorite}
          />
        ) : activePage === 'parent-dashboard' && currentUser?.role === 'parent' ? (
          <ParentDashboardPage
            currentUser={currentUser}
            onUpdateUser={handleUpdateUser}
            onBackHome={() => setActivePage('home')}
          />
        ) : activePage === 'teacher-profile' && selectedTeacher ? (
          <TeacherProfilePage
            teacher={selectedTeacher}
            currentUser={currentUser}
            onBack={() => setActivePage('home')}
          />
        ) : activePage === 'subject' && selectedSubject ? (
          <SubjectPage
            subject={selectedSubject}
            currentUser={currentUser}
            onBack={() => setActivePage('home')}
            onAddPoints={handleAddPoints}
            onOpenAuth={handleOpenAuth}
          />
        ) : (
          <>
            {/* Hero Section */}
            <HeroSection
              onOpenAuth={handleOpenAuth}
              onOpenAi={() => setAiModalOpen(true)}
              setActiveSection={handleNavigateSection}
            />

            {/* Teachers Marquee Section (Directly below Hero) */}
            <TeachersSection onSelectTeacher={handleSelectTeacher} />

            <SectionDivider variant="emerald" setIndex={0} />

            {/* Curriculum & Subjects Explorer (Strictly 6 subjects per grade, 9 cards for All) */}
            <CurriculumSection
              currentUser={currentUser}
              onOpenAuth={handleOpenAuth}
              onOpenAi={() => setAiModalOpen(true)}
              onAddPoints={handleAddPoints}
              onSelectSubject={handleSelectSubject}
            />

            <SectionDivider variant="amber" flip setIndex={1} />

            {/* Educational Games Hub (Mobile 2-per-row, 10 questions, 3 difficulty levels) */}
            <GamesSection
              currentUser={currentUser}
              onUpdateUser={handleUpdateUser}
              onAddPoints={handleAddPoints}
              onRecordGamePlay={handleRecordGamePlay}
              externalLaunchGameId={launchGameId}
              onClearExternalLaunch={() => setLaunchGameId(null)}
              onOpenAuth={handleOpenAuth}
            />

            <SectionDivider variant="indigo" setIndex={0} />

            {/* Parent Supervision Portal */}
            <ParentPortal
              currentUser={currentUser}
              gameHistory={gameHistory}
              onOpenAuth={handleOpenAuth}
              onUpdateUser={handleUpdateUser}
              onOpenParentDashboard={() => {
                setActivePage('parent-dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            <SectionDivider variant="rose" flip setIndex={1} />

            {/* Top Students / Honor Roll Section (Directly below Parent Portal) */}
            <TopStudentsSection />

            <SectionDivider variant="emerald" setIndex={0} />

            {/* About Us */}
            <AboutSection />

            <SectionDivider variant="amber" flip setIndex={1} />

            {/* Contact Us */}
            <ContactSection />
          </>
        )}
      </main>

      {/* Footer */}
      <Footer
        onOpenUpdate={() => setUpdateModalOpen(true)}
        onInstallPwa={handleInstallPwa}
        onOpenAuth={handleOpenAuth}
        isPwaInstalled={isPwaInstalled}
      />

      {/* TOP-RIGHT NOTIFICATION TOAST (NOT bottom) */}
      {toastMessage && (
        <div className="fixed top-20 right-4 sm:right-6 z-50 max-w-sm bg-slate-900/95 text-white px-4 py-3 rounded-2xl shadow-2xl border border-emerald-500/40 backdrop-blur-md flex items-center gap-3 animate-slide-down">
          <div className="w-8 h-8 rounded-xl bg-emerald-600/30 text-emerald-400 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-right">
            <p className="text-xs sm:text-sm font-bold leading-snug">{toastMessage}</p>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* PWA Version Update Checker Modal */}
      <UpdateCheckerModal
        isOpen={updateModalOpen}
        onClose={() => setUpdateModalOpen(false)}
      />

      {/* Felo AI Tutor Modal */}
      <AiTutorModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        currentUser={currentUser}
        onOpenAuth={handleOpenAuth}
      />

      {/* Student / Parent Profile & Certificate Modal */}
      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        currentUser={currentUser}
        gameHistory={gameHistory}
        onRemoveGameHistory={handleRemoveGameHistory}
        onRemoveFavorite={handleRemoveFavorite}
      />

      {/* PWA Uninstall Confirmation Modal */}
      <UninstallModal
        isOpen={uninstallModalOpen}
        onClose={() => setUninstallModalOpen(false)}
        onConfirmUninstall={() => {
          setCurrentUser(null);
          setActivePage('home');
          setIsPwaInstalled(false);
          try {
            window.close();
          } catch (e) {}
        }}
      />

      {/* PWA Install Guide & Native Prompt Modal */}
      <InstallModal
        isOpen={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        deferredPrompt={deferredPrompt}
        onTriggerNativeInstall={handleTriggerNativeInstall}
      />

    </div>
  );
}
