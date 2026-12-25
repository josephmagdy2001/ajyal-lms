import React, { useState, useEffect } from 'react';
import { Trash2, CheckCircle2, MonitorSmartphone } from 'lucide-react';
import logoImg from '../assets/logoNew.jpeg';

export default function UninstallModal({ isOpen, onClose, onConfirmUninstall }) {
  const [uninstalling, setUninstalling] = useState(false);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setUninstalling(false);
      setProgress(0);
      setCompleted(false);
    }
  }, [isOpen]);

  useEffect(() => {
    let interval;
    if (uninstalling && !completed) {
      // Perform real PWA cleanup (Service Worker + Cache Storage + Storage)
      (async () => {
        try {
          if ('caches' in window) {
            const keys = await caches.keys();
            await Promise.all(keys.map((k) => caches.delete(k)));
          }
          if ('serviceWorker' in navigator) {
            const regs = await navigator.serviceWorker.getRegistrations();
            await Promise.all(regs.map((r) => r.unregister()));
          }
          localStorage.clear();
          sessionStorage.clear();
        } catch (err) {
          console.warn('PWA cleanup warning:', err);
        }
      })();

      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setCompleted(true);
            setTimeout(() => {
              onConfirmUninstall();
            }, 400);
            return 100;
          }
          return prev + 10;
        });
      }, 80);
    }
    return () => clearInterval(interval);
  }, [uninstalling, completed, onConfirmUninstall]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-rose-200 overflow-hidden p-6 text-center space-y-5">
        {!uninstalling ? (
          <>
            <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center text-2xl shadow-inner">
              <Trash2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-black text-slate-900">
                إلغاء تثبيت تطبيق أجيال؟
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                سيتم مسح ملفات التطبيق المؤقتة وإلغاء تسجيل الخدمة الخلفية (Service Worker) وإغلاق نافذة التطبيق فوراً.
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setUninstalling(true)}
                className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md transition"
              >
                تأكيد إلغاء التثبيت والخروج
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition"
              >
                تراجع
              </button>
            </div>
          </>
        ) : !completed ? (
          <div className="space-y-4 py-4">
            <div className="w-16 h-16 mx-auto rounded-2xl overflow-hidden border-2 border-slate-200 shadow animate-pulse">
              <img src={logoImg} alt="لوجو أجيال" className="w-full h-full object-cover" />
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-slate-900">
                جاري مسح بيانات التطبيق والملفات المؤقتة...
              </h4>
              <p className="text-xs font-mono font-bold text-rose-600">
                {progress}%
              </p>
            </div>

            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden p-0.5 border border-slate-200">
              <div
                className="bg-gradient-to-r from-rose-500 to-red-600 h-full rounded-full transition-all duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="text-[11px] text-slate-400">
              يتم الآن إيقاف الخدمة الخلفية والخروج من التطبيق...
            </p>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-black text-slate-900">
              تم مسح بيانات التطبيق بنجاح
            </h4>
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-right text-xs text-amber-950 space-y-1.5 leading-relaxed">
              <div className="font-black flex items-center gap-1.5 text-amber-800">
                <MonitorSmartphone className="w-4 h-4 flex-shrink-0" />
                <span>خطوة إزالة الأيقونة من الجهاز:</span>
              </div>
              <p>
                لأسباب أمنية في أنظمة التشغيل والمتصفحات، لا يُسمح لأي موقع بحذف أيقونة سطح المكتب أو شاشة الموبايل تلقائياً:
              </p>
              <p>• <strong>الديسك توب:</strong> اضغط على قائمة المتصفح (⋮) أعلى نافذة التطبيق ثم اختر <strong>إلغاء تثبيت أجيال</strong>.</p>
              <p>• <strong>الموبايل:</strong> اضغط مطوّلاً على أيقونة التطبيق في الشاشة الرئيسية ثم اختر <strong>إلغاء التثبيت</strong>.</p>
            </div>
            <button
              onClick={() => {
                window.close();
                window.location.replace('about:blank');
              }}
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition"
            >
              إغلاق التطبيق الآن
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
