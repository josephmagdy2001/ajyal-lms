import React, { useState } from 'react';
import { 
  GraduationCap, 
  Heart, 
  ShieldCheck, 
  Mail, 
  Phone,
  RefreshCw,
  Download
} from 'lucide-react';
import logoImg from '../assets/logoNew.jpeg';

export default function Footer({ onOpenUpdate, onInstallPwa, onOpenAuth, isPwaInstalled }) {
  const [logoErr, setLogoErr] = useState(false);

  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          
          {/* Brand Info (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl overflow-hidden border border-emerald-500/30 bg-emerald-950 flex items-center justify-center flex-shrink-0">
                {!logoErr ? (
                  <img 
                    src={logoImg} 
                    alt="شعار أجيال" 
                    onError={() => setLogoErr(true)}
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  <GraduationCap className="w-6 h-6 text-emerald-400" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black text-white tracking-tight">أجـيـال</span>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-800">
                    LMS Egypt
                  </span>
                </div>
                <p className="text-xs text-slate-400">المنصة التعليمية المتكاملة للطلاب وأولياء الأمور</p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
              منصة مصرية متطورة تمزج بين المناهج التعليمية الرسمية من رياض الأطفال حتى الثانوية العامة، والذكاء الاصطناعي التوجيهي، والألعاب الذهنية لتمكين كل طالب من الوصول لأعلى درجات التفوق والإبداع.
            </p>

            {/* PWA Action: Update button only appears if installed */}
            <div className="flex items-center gap-2.5 pt-2">
              {isPwaInstalled ? (
                <button
                  onClick={onOpenUpdate}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition border border-slate-700"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                  <span>تحديث التطبيق المثبت v1.2</span>
                </button>
              ) : (
                <button
                  onClick={onInstallPwa}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-emerald-400 border border-emerald-800 text-xs font-semibold transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تثبيت التطبيق</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-black text-white">روابط سريعة</h4>
            <ul className="space-y-2 text-xs text-slate-400 font-medium">
              <li><a href="#curriculum" className="hover:text-emerald-400 transition">المراحل والمناهج</a></li>
              <li><a href="#games" className="hover:text-emerald-400 transition">الألعاب التعليمية</a></li>
              <li><a href="#parent" className="hover:text-emerald-400 transition">بوابة ولي الأمر</a></li>
              <li><a href="#about" className="hover:text-emerald-400 transition">ماذا عنا (عن أجيال)</a></li>
              <li><a href="#contact" className="hover:text-emerald-400 transition">تواصل مع الدعم</a></li>
            </ul>
          </div>

          {/* Educational Stages */}
          <div className="space-y-3">
            <h4 className="text-sm font-black text-white">المراحل الدراسية</h4>
            <ul className="space-y-2 text-xs text-slate-400 font-medium">
              <li>رياض الأطفال (KG1 & KG2)</li>
              <li>المرحلة الابتدائية (1 - 6)</li>
              <li>المرحلة الإعدادية (1 - 3)</li>
              <li>المرحلة الثانوية (1 - 3)</li>
              <li>باقة التأسيس والمهارات</li>
            </ul>
          </div>

          {/* Privacy & Safety */}
          <div className="space-y-3">
            <h4 className="text-sm font-black text-white">الأمان والخصوصية</h4>
            <ul className="space-y-2 text-xs text-slate-400 font-medium">
              <li className="flex items-center gap-1.5 text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>حماية متقدمة لبيانات الطلاب</span>
              </li>
              <li>تشفير كلمات المرور والاتصال</li>
              <li>موافقة ومتابعة ولي الأمر</li>
              <li>تطبيق سياسات الخصوصية المصرية</li>
            </ul>
          </div>

        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} منصة أجيال التعليمية (AjYAL LMS). جميع الحقوق محفوظة.</p>
          <div className="flex flex-wrap items-center justify-center gap-2 text-slate-400">
            <span>صُنع بحب</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>•</span>
            <span dir="ltr" className="inline-flex items-center gap-1.5">
              <span>Powered by</span>
              <span className="font-black text-emerald-400 hover:text-amber-300 transition-colors duration-200">
                Felo &amp; Theador
              </span>
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
}
