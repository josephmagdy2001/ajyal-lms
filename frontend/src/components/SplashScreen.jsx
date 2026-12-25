import React, { useEffect, useState } from 'react';
import logoImg from '../assets/logoNew.jpeg';
import { Sparkles } from 'lucide-react';

export default function SplashScreen({ onFinish }) {
  const [progress, setProgress] = useState(0);
  const [fade, setFade] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setFade(true), 300);
          setTimeout(() => onFinish(), 700);
          return 100;
        }
        return prev + 10;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [onFinish]);

  return (
    <div className={`fixed inset-0 z-[100] bg-gradient-to-br from-emerald-800 via-teal-900 to-slate-950 flex flex-col items-center justify-center p-6 text-white transition-opacity duration-500 ${fade ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
      
      {/* Ambient background glow */}
      <div className="absolute w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none animate-pulse"></div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-xs w-full space-y-6">
        
        {/* Animated Logo Container */}
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden border-4 border-white/30 shadow-2xl bg-white/10 backdrop-blur-md p-1 animate-bounce">
          <img 
            src={logoImg} 
            alt="شعار أجيال" 
            className="w-full h-full object-cover rounded-2xl shadow-inner"
          />
          <div className="absolute inset-0 rounded-2xl ring-4 ring-emerald-400/40 animate-ping pointer-events-none"></div>
        </div>

        {/* Title & Tagline */}
        <div className="space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white flex items-center justify-center gap-2">
            <span>منصة أجيـال</span>
            <Sparkles className="w-5 h-5 text-amber-400" />
          </h1>
          <p className="text-xs sm:text-sm text-emerald-200/90 font-medium">
            تعلّم، ابتكر، واكتشف شغفك التعليمي 
          </p>
        </div>

        {/* Modern Animated Progress Bar */}
        <div className="w-full space-y-2">
          <div className="flex justify-between items-center text-xs font-mono font-bold text-emerald-300">
            <span>جاري تهيئة البيئة التعليمية...</span>
            <span>{progress}%</span>
          </div>

          <div className="w-full bg-white/20 h-2.5 rounded-full overflow-hidden p-0.5 border border-white/20 backdrop-blur-sm">
            <div 
              className="bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-300 h-full rounded-full transition-all duration-150 shadow-md"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

      </div>

    </div>
  );
}
