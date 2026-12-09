import React, { useEffect, useState } from 'react';
import { 
  Download, 
  Smartphone, 
  Share2, 
  PlusSquare, 
  MoreVertical, 
  Monitor, 
  X, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles,
  ArrowDownCircle,
  Apple,
  Check
} from 'lucide-react';
import logoImg from '../assets/logo.jpeg';

export default function InstallModal({ isOpen, onClose, deferredPrompt, onTriggerNativeInstall }) {
  if (!isOpen) return null;

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isIOS = /iphone|ipad|ipod/i.test(ua);
  const isAndroid = /android/i.test(ua);

  const activePrompt = deferredPrompt || (typeof window !== 'undefined' ? window.deferredInstallPrompt : null);

  const handleInstallClick = async () => {
    if (activePrompt) {
      try {
        activePrompt.prompt();
        const choice = await activePrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          if (onTriggerNativeInstall) onTriggerNativeInstall();
          onClose();
          return;
        }
      } catch (err) {
        console.log('Install prompt error:', err);
      }
    }

    if (onTriggerNativeInstall) {
      onTriggerNativeInstall();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border-2 border-emerald-500/30 overflow-hidden text-right">
        
        {/* Top Decorative Header */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-200" />
            <span className="text-xs font-bold tracking-wide">تثبيت التطبيق الرسمي المعتمد</span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          
          {/* App Branding & Icon */}
          <div className="flex items-center gap-3.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
            <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-emerald-500/40 shadow-md bg-white flex-shrink-0">
              <img src="/icon-192.png" alt="شعار منصة أجيال" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-black text-slate-900 truncate">
                منصة أجيال التعليمية (AjYAL)
              </h3>
              <p className="text-xs text-slate-500">ajyal.edu.eg • تطبيق خفيف وسريع</p>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md">
                  تطبيق مجاني
                </span>
                <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-md">
                  آمن للأطفال 100%
                </span>
              </div>
            </div>
          </div>

          {/* Direct Question Header */}
          <div className="text-center space-y-1">
            <h4 className="text-lg font-black text-slate-900">
              هل تريد تثبيت التطبيق على جهازك؟
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              ثبّت تطبيق أجيال الآن لتجربة تعليمية كاملة وسريعة مع أيقونة مستقلة على شاشة جهازك.
            </p>
          </div>

          {/* Device Specific Content */}
          <div className="bg-emerald-50/80 rounded-2xl p-4 border border-emerald-200/80 space-y-3 text-xs text-slate-800">
            <div className="flex items-center justify-between font-bold text-emerald-900 border-b border-emerald-200/60 pb-2">
              <span className="flex items-center gap-1.5">
                {isIOS ? <Apple className="w-4 h-4 text-slate-800" /> : <Smartphone className="w-4 h-4 text-emerald-700" />}
                <span>
                  {isIOS 
                    ? 'جهاز Apple (iPhone / iPad)' 
                    : isAndroid 
                    ? 'جهاز Android' 
                    : 'جهاز الكمبيوتر / سطح المكتب'}
                </span>
              </span>
              <span className="text-[10px] text-emerald-700 font-normal">جاهز للإضافة فوراً</span>
            </div>

            {isIOS ? (
              <div className="space-y-2.5 text-slate-700">
                <p className="font-bold text-slate-900">لإضافة أيقونة التطبيق لشاشة الآيفون:</p>
                <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-emerald-200">
                  <Share2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
                  <span>1. اضغط على زر <strong>المشاركة</strong> في أسفل شاشة Safari.</span>
                </div>
                <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-emerald-200">
                  <PlusSquare className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>2. اختر <strong>«إضافة إلى الشاشة الرئيسية»</strong> (Add to Home Screen).</span>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-slate-700">
                <div className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>اضغط على الزر الأخضر بالأسفل لتثبيت التطبيق وظهور أيقونته فوراً على جهازك.</span>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pt-1">
            <button
              onClick={handleInstallClick}
              className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg shadow-emerald-600/30 transition flex items-center justify-center gap-2 active:scale-98 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>تثبيت التطبيق على الجهاز الآن</span>
            </button>

            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs transition"
            >
              لاحقاً
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
