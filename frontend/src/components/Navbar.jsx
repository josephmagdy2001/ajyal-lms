import React, { useState } from 'react';
import { 
  Sparkles, 
  Download, 
  RefreshCw, 
  LogIn, 
  UserPlus, 
  Menu, 
  X, 
  Gamepad2, 
  GraduationCap, 
  Bot, 
  Users, 
  PhoneCall, 
  Info,
  LogOut,
  Lock,
  User,
  Heart,
  Trash2
} from 'lucide-react';
import logoImg from '../assets/logoNew.jpeg';

export default function Navbar({ 
  currentUser, 
  onLogout, 
  onOpenAuth, 
  onOpenUpdate, 
  onOpenAi, 
  onOpenProfile,
  activeSection, 
  setActiveSection, 
  installPrompt, 
  onInstallPwa,
  isPwaInstalled,
  onOpenUninstall
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const navLinks = [
    { id: 'home', label: 'الرئيسية' },
    { id: 'curriculum', label: 'المناهج' },
    { id: 'games', label: 'الألعاب' },
    { id: 'parent', label: 'ولي الأمر' },
    { id: 'about', label: 'من نحن' },
    { id: 'contact', label: 'تواصل' },
  ];

  return (
    <header className="border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Platform Name */}
          <div 
            className="flex items-center gap-2.5 cursor-pointer flex-shrink-0" 
            onClick={() => setActiveSection('home')}
          >
            <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-emerald-500/20 shadow-xs bg-emerald-50 flex items-center justify-center flex-shrink-0">
              {!imgError ? (
                <img 
                  src={logoImg} 
                  alt="شعار أجيال" 
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover" 
                />
              ) : (
                <GraduationCap className="w-6 h-6 text-emerald-600" />
              )}
            </div>
            
            <div className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="text-xl font-black text-emerald-800 tracking-tight">أجـيـال</span>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-md">
                LMS
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2 whitespace-nowrap">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveSection(link.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs xl:text-sm font-semibold transition whitespace-nowrap ${
                    isActive 
                      ? 'bg-emerald-50 text-emerald-700 font-bold' 
                      : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}

            {/* AI Assistant Button */}
            <button
              onClick={onOpenAi}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap shadow-xs ${
                currentUser 
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:scale-102' 
                  : 'bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100'
              }`}
              title={currentUser ? 'تحدث مع فيلو AI' : 'سجل دخولك للتحدث مع المساعد الذكي'}
            >
              <Bot className="w-3.5 h-3.5 text-amber-500" />
              <span>فيلو AI</span>
              {!currentUser && <Lock className="w-3 h-3 text-amber-700 opacity-70" />}
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-2 whitespace-nowrap flex-shrink-0">
            
            {/* Version Check Pill - ONLY shown if App is installed as PWA or in standalone mode */}
            {isPwaInstalled && (
              <button
                onClick={onOpenUpdate}
                title="التحقق من التحديثات السحابية"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-emerald-50 text-slate-700 border border-slate-200 transition"
              >
                <RefreshCw className="w-3 h-3 text-emerald-600" />
                <span className="text-[11px]">تحديث التطبيق</span>
              </button>
            )}

            {/* Uninstall PWA Button - Only shown when installed */}
            {isPwaInstalled && onOpenUninstall && (
              <button
                onClick={onOpenUninstall}
                title="إلغاء تثبيت التطبيق"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition"
              >
                <Trash2 className="w-3 h-3 text-rose-500" />
                <span className="text-[11px]">إلغاء التثبيت</span>
              </button>
            )}

            {/* Install Button - Shown when NOT yet installed */}
            {!isPwaInstalled && (
              <button
                onClick={onInstallPwa}
                title="تثبيت التطبيق على الجهاز"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition"
              >
                <Download className="w-3 h-3 text-emerald-600" />
                <span className="text-[11px]">تثبيت التطبيق</span>
              </button>
            )}

            {/* Auth / Profile States */}
            {currentUser ? (
              <div className="flex items-center gap-2 pr-1 border-r border-slate-200">
                <button 
                  onClick={onOpenProfile}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition shadow-2xs"
                  title="فتح الملف الشخصي والشهادة"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                    {currentUser.name ? currentUser.name.charAt(0) : 'م'}
                  </div>
                  <span className="text-xs font-bold text-slate-800 max-w-[90px] truncate">
                    {currentUser.name.split(' ')[0]}
                  </span>
                  {currentUser.role === 'parent' ? (
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-1.5 py-0.5 rounded">
                      ولي أمر
                    </span>
                  ) : (
                    <span className="text-[10px] text-amber-600 font-bold bg-amber-100 px-1 rounded">
                      {currentUser.points ?? 0} نقطة
                    </span>
                  )}
                </button>
                <button
                  onClick={onLogout}
                  title="تسجيل الخروج"
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 pr-1 border-r border-slate-200">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 hover:text-emerald-700 hover:bg-slate-50 transition"
                >
                  تسجيل الدخول
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition"
                >
                  حساب جديد
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex items-center gap-2 lg:hidden">
            {currentUser && (
              <button
                onClick={onOpenProfile}
                className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-xs"
              >
                {currentUser.name ? currentUser.name.charAt(0) : 'م'}
              </button>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:text-emerald-700 hover:bg-slate-100 transition"
              aria-label="القائمة"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 p-4 space-y-3 shadow-xl">
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-slate-100">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => {
                  setActiveSection(link.id);
                  setMobileMenuOpen(false);
                }}
                className={`p-2.5 rounded-xl text-xs font-bold text-right transition ${
                  activeSection === link.id
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Action Row */}
          <div className="flex flex-col gap-2 pt-1">
            <button
              onClick={() => {
                onOpenAi();
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-center gap-2 shadow-xs"
            >
              <Bot className="w-4 h-4" />
              <span>المساعد الذكي (فيلو AI)</span>
            </button>

            {currentUser && (
              <button
                onClick={() => {
                  onOpenProfile();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center gap-2"
              >
                <User className="w-4 h-4" />
                <span>{currentUser.role === 'parent' ? 'لوحة متابعة ولي الأمر' : 'الملف الشخصي والشهادة'}</span>
              </button>
            )}

            {isPwaInstalled ? (
              <>
                <button
                  onClick={() => {
                    onOpenUpdate();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
                  <span>تحديث التطبيق</span>
                </button>
                {onOpenUninstall && (
                  <button
                    onClick={() => {
                      onOpenUninstall();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full py-2 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center justify-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                    <span>إلغاء تثبيت التطبيق</span>
                  </button>
                )}
              </>
            ) : (
              <button
                onClick={() => {
                  onInstallPwa();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تثبيت التطبيق على الجهاز</span>
              </button>
            )}

            {currentUser ? (
              <button
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 flex items-center justify-center gap-1.5 mt-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>تسجيل الخروج ({currentUser.name})</span>
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2 mt-1">
                <button
                  onClick={() => {
                    onOpenAuth('login');
                    setMobileMenuOpen(false);
                  }}
                  className="py-2.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-800 text-center"
                >
                  تسجيل الدخول
                </button>
                <button
                  onClick={() => {
                    onOpenAuth('register');
                    setMobileMenuOpen(false);
                  }}
                  className="py-2.5 rounded-xl text-xs font-bold bg-emerald-600 text-white text-center"
                >
                  حساب جديد
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
