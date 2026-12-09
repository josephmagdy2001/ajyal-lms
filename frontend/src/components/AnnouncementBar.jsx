import React, { useState } from 'react';
import { Bell, Sparkles, X, ChevronLeft } from 'lucide-react';

export default function AnnouncementBar({ onOpenAuth }) {
  const [visible, setVisible] = useState(() => {
    try {
      return localStorage.getItem('ajyal_hide_announcement') !== 'true';
    } catch {
      return true;
    }
  });

  const handleClose = () => {
    setVisible(false);
    try {
      localStorage.setItem('ajyal_hide_announcement', 'true');
    } catch (e) {}
  };

  if (!visible) return null;

  return (
    <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white text-xs md:text-sm py-1.5 px-3 sm:px-4 shadow-sm relative overflow-hidden z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2 flex-1 overflow-hidden">
          <span className="inline-flex items-center gap-1 bg-amber-400 text-emerald-950 font-bold px-2 py-0.5 rounded-full text-xs shadow-sm flex-shrink-0 animate-pulse">
            <Sparkles className="w-3 h-3" />
            جديد أجيال
          </span>

          <div className="overflow-hidden whitespace-nowrap w-full">
            <div className="inline-block animate-marquee hover:[animation-play-state:paused] cursor-pointer">
              <span className="mx-4 font-medium">
                 إطلاق نظام متابعة ولي الأمر المتطور لمتابعة تفوق ابنك خطوة بخطوة
              </span>
              <span className="mx-2 text-emerald-300">|</span>
              <span className="mx-4 font-medium">
                 المساعد الذكي "فيلو AI" متاح الآن لشرح الدروس والواجبات بدون إعطاء إجابات مباشرة
              </span>
              <span className="mx-2 text-emerald-300">|</span>
              <span className="mx-4 font-medium">
                 10 ألعاب تعليمية ذكية تنمي الذكاء الحسابي والمنطقي لكل المراحل من KG إلى 3 ثانوي
              </span>
              <span className="mx-2 text-emerald-300">|</span>
              <span className="mx-4 font-medium">
                 ثبت منصة أجيال كتطبيق على جهازك (PWA) واستمتع بسرعة فائقة وتحديثات تلقائية
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 mr-4 flex-shrink-0">
          <button
            onClick={() => onOpenAuth('register')}
            className="hidden sm:inline-flex items-center gap-1 bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-semibold px-2.5 py-1 rounded-md transition shadow-sm"
          >
            سجل الآن مجاناً
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleClose}
            className="text-emerald-200 hover:text-white p-1 rounded-full hover:bg-white/10 transition"
            aria-label="إغلاق الشريط الإعلاني"
            title="إخفاء الشريط الإعلاني"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

