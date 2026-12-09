import React, { useState, useEffect } from 'react';
import { 
  X, 
  RefreshCw, 
  CheckCircle2, 
  Sparkles, 
  Download, 
  HardDrive, 
  ShieldCheck, 
  Zap, 
  ArrowUpCircle 
} from 'lucide-react';
import { api } from '../services/api';

export default function UpdateCheckerModal({ isOpen, onClose }) {
  const [checking, setChecking] = useState(false);
  const [currentVersion, setCurrentVersion] = useState('1.2.0');
  const [serverVersion, setServerVersion] = useState('1.2.0');
  const [releaseName, setReleaseName] = useState('إصدار التفوق الذهبي');
  const [features, setFeatures] = useState([]);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [updatedSuccess, setUpdatedSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      checkForUpdates();
    }
  }, [isOpen]);

  const checkForUpdates = async () => {
    setChecking(true);
    setUpdatedSuccess(false);
    try {
      // Fetch latest version from server
      const data = await api.getVersion();
      setServerVersion(data.version || '1.2.0');
      setReleaseName(data.releaseName || 'إصدار التفوق الذهبي');
      setFeatures(data.features || []);

      // Check if installed version matches server version
      const localVer = localStorage.getItem('ajyal_app_version') || '1.2.0';
      setCurrentVersion(localVer);

      // If simulated or real mismatch
      if (data.version !== localVer) {
        setUpdateAvailable(true);
      } else {
        setUpdateAvailable(false);
      }
    } catch (e) {
      console.warn('Update check error', e);
    } finally {
      setTimeout(() => setChecking(false), 600);
    }
  };

  const handleSimulateNewVersion = () => {
    // Allows user to test the update mechanism
    setServerVersion('1.3.0');
    setReleaseName('تحديث الذكاء الاصطناعي والألعاب الكبرى');
    setFeatures([
      'إضافة لعبة مستكشف الفضاء ثلاثية الأبعاد',
      'تحسين خوارزمية متابعة مهارات الطلاب لأولياء الأمور',
      'تسريع أداء التطبيق بنسبة 40% في وضع عدم الاتصال',
      'دعم الاختبارات الصوتية التفاعلية مع المساعد فيلو'
    ]);
    setUpdateAvailable(true);
  };

  const applyUpdateNow = () => {
    setChecking(true);
    // Tell Service Worker to skipWaiting
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ action: 'skipWaiting' });
    }

    localStorage.setItem('ajyal_app_version', serverVersion);
    setCurrentVersion(serverVersion);
    setUpdateAvailable(false);

    setTimeout(() => {
      setChecking(false);
      setUpdatedSuccess(true);
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden">
        
        {/* Header gradient banner */}
        <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-700 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 left-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center border border-white/30">
              <RefreshCw className={`w-6 h-6 text-emerald-100 ${checking ? 'animate-spin' : ''}`} />
            </div>
            <div>
              <h3 className="text-xl font-black">مدير تحديثات منصة أجيال</h3>
              <p className="text-xs text-emerald-100 font-medium">
                مقارنة نسخة التطبيق المثبتة مع أحدث نسخة على السيرفر
              </p>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          
          {/* Version Comparison Card */}
          <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="text-right border-l border-slate-200 pl-3">
              <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                النسخة المثبتة على جهازك:
              </span>
              <div className="flex items-center gap-1.5">
                <HardDrive className="w-4 h-4 text-slate-600" />
                <span className="text-base font-black font-mono text-slate-800">
                  v{currentVersion}
                </span>
              </div>
            </div>

            <div className="text-right pr-2">
              <span className="text-[11px] font-semibold text-slate-500 block mb-0.5">
                النسخة المتاحة على السيرفر:
              </span>
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span className="text-base font-black font-mono text-emerald-700">
                  v{serverVersion}
                </span>
              </div>
            </div>
          </div>

          {/* Status Message */}
          {checking ? (
            <div className="py-6 text-center space-y-2">
              <div className="w-10 h-10 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-sm font-bold text-slate-700">جاري فحص السيرفر والتحقق من التحديثات...</p>
            </div>
          ) : updatedSuccess ? (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-1">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <h4 className="text-sm font-black text-emerald-900">تم التحديث بنجاح!</h4>
              <p className="text-xs text-emerald-700">جاري إعادة تشغيل التطبيق بالنسخة الجديدة فوراً...</p>
            </div>
          ) : updateAvailable ? (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="flex items-center gap-2 text-amber-800 font-black text-sm">
                <ArrowUpCircle className="w-5 h-5 text-amber-600" />
                <span>يوجد إصدار أحدث متوفر للتحميل الآن ({releaseName})!</span>
              </div>
              <p className="text-xs text-amber-700 leading-relaxed font-medium">
                تم رفع مميزات وإصلاحات جديدة على السيرفر. اضغط على الزر أدناه لجلب التحديث وتثبيته فوراً دون فقدان أي بيانات.
              </p>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-center gap-3">
              <ShieldCheck className="w-7 h-7 text-emerald-600 flex-shrink-0" />
              <div>
                <h4 className="text-xs font-black text-emerald-900">
                  تطبيقك محدث بالكامل لأحدث إصدار ({releaseName})
                </h4>
                <p className="text-[11px] text-emerald-700 mt-0.5">
                  أنت تستمتع بجميع الميزات الأحدث، والملفات مخزنة مؤقتاً للعمل بدون إنترنت.
                </p>
              </div>
            </div>
          )}

          {/* Release Highlights / Features */}
          <div>
            <h4 className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>أبرز مميزات الإصدار ({serverVersion}):</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {features.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-slate-50 p-2 rounded-xl border border-slate-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0"></span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2 pt-2">
            {updateAvailable ? (
              <button
                onClick={applyUpdateNow}
                disabled={checking}
                className="w-full py-3 px-4 rounded-xl font-black text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition"
              >
                <Download className="w-4 h-4" />
                <span>تحديث وتثبيت النسخة الجديدة الآن (v{serverVersion})</span>
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={checkForUpdates}
                  disabled={checking}
                  className="flex-1 py-2.5 px-3 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center gap-1.5 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>إعادة الفحص الآن</span>
                </button>
                <button
                  onClick={handleSimulateNewVersion}
                  className="py-2.5 px-3 rounded-xl font-bold text-xs bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 flex items-center justify-center gap-1.5 transition"
                  title="محاكاة وجود نسخة جديدة لتجربة زر التحديث"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>تجربة تحديث وهمي</span>
                </button>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}

