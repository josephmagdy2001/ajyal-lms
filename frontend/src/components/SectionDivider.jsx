import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBookOpen,
  faAtom,
  faCalculator,
  faGraduationCap,
  faFlask,
  faGlobe,
  faLightbulb,
  faPencilAlt,
  faStar,
  faCompass,
  faLaptopCode,
  faPalette
} from '@fortawesome/free-solid-svg-icons';

const VARIANTS = {
  emerald: {
    gradStart: '#10b981',
    gradMid: '#14b8a6',
    gradEnd: '#f59e0b',
    bubbleBg: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-700',
    glowBg: 'bg-teal-400/20',
  },
  amber: {
    gradStart: '#f59e0b',
    gradMid: '#10b981',
    gradEnd: '#3b82f6',
    bubbleBg: 'bg-amber-500/15 border-amber-400/40 text-amber-700',
    glowBg: 'bg-amber-400/20',
  },
  indigo: {
    gradStart: '#6366f1',
    gradMid: '#06b6d4',
    gradEnd: '#10b981',
    bubbleBg: 'bg-indigo-500/15 border-indigo-400/40 text-indigo-700',
    glowBg: 'bg-indigo-400/20',
  },
  rose: {
    gradStart: '#f43f5e',
    gradMid: '#f59e0b',
    gradEnd: '#10b981',
    bubbleBg: 'bg-rose-500/15 border-rose-400/40 text-rose-700',
    glowBg: 'bg-rose-400/20',
  },
};

const ICON_SETS = [
  [faBookOpen, faAtom, faCalculator, faGraduationCap, faLightbulb, faStar],
  [faFlask, faGlobe, faPencilAlt, faCompass, faLaptopCode, faPalette],
];

export default function SectionDivider({ variant = 'emerald', flip = false, setIndex = 0 }) {
  const theme = VARIANTS[variant] || VARIANTS.emerald;
  const icons = ICON_SETS[setIndex % ICON_SETS.length];
  const gradId = `wave-grad-${variant}-${setIndex}-${flip ? 'f' : 'n'}`;

  const bubbles = [
    { icon: icons[0], left: '7%', top: '14%', size: 'w-9 h-9 sm:w-11 sm:h-11 text-sm sm:text-base', delay: '0s', slow: false },
    { icon: icons[1], left: '22%', top: '42%', size: 'w-7 h-7 sm:w-9 sm:h-9 text-xs sm:text-sm', delay: '0.7s', slow: true },
    { icon: icons[2], left: '38%', top: '12%', size: 'w-10 h-10 sm:w-12 sm:h-12 text-sm sm:text-lg', delay: '1.2s', slow: false },
    { icon: icons[3], left: '54%', top: '38%', size: 'w-8 h-8 sm:w-10 sm:h-10 text-xs sm:text-base', delay: '0.4s', slow: true },
    { icon: icons[4], left: '71%', top: '15%', size: 'w-9 h-9 sm:w-11 sm:h-11 text-sm sm:text-base', delay: '1.6s', slow: false },
    { icon: icons[5], left: '87%', top: '40%', size: 'w-8 h-8 sm:w-10 sm:h-10 text-xs sm:text-sm', delay: '0.9s', slow: true },
  ];

  return (
    <div className="relative w-full h-20 sm:h-24 overflow-hidden select-none pointer-events-none bg-transparent my-0">
      {/* Subtle Ambient Glow */}
      <div className={`absolute inset-x-10 top-1/2 -translate-y-1/2 h-8 ${theme.glowBg} blur-2xl rounded-full`} />

      {/* Multi-layered Gradient Wave SVG */}
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className={`w-full h-full ${flip ? 'scale-x-[-1]' : ''}`}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={theme.gradStart} stopOpacity="0.22" />
            <stop offset="50%" stopColor={theme.gradMid} stopOpacity="0.32" />
            <stop offset="100%" stopColor={theme.gradEnd} stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id={`${gradId}-stroke`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={theme.gradStart} stopOpacity="0.85" />
            <stop offset="50%" stopColor={theme.gradMid} stopOpacity="0.95" />
            <stop offset="100%" stopColor={theme.gradEnd} stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Soft Ribbon Wave */}
        <path
          d="M0,56 C180,104 360,12 540,56 C720,100 900,14 1080,58 C1260,102 1350,36 1440,56 L1440,76 C1350,56 1260,118 1080,76 C900,32 720,118 540,74 C360,30 180,118 0,74 Z"
          fill={`url(#${gradId})`}
        />

        {/* Crisp Gradient Wavy Line */}
        <path
          d="M0,56 C180,104 360,12 540,56 C720,100 900,14 1080,58 C1260,102 1350,36 1440,56"
          fill="none"
          stroke={`url(#${gradId}-stroke)`}
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Secondary Dashed Wave */}
        <path
          d="M0,74 C180,118 360,30 540,74 C720,118 900,32 1080,76 C1260,118 1350,56 1440,76"
          fill="none"
          stroke={`url(#${gradId}-stroke)`}
          strokeWidth="1.5"
          strokeDasharray="6 8"
          strokeOpacity="0.55"
        />
      </svg>

      {/* Floating Educational Bubbles */}
      {bubbles.map((b, idx) => (
        <div
          key={idx}
          style={{ left: b.left, top: b.top, animationDelay: b.delay }}
          className={`absolute ${b.size} rounded-full border backdrop-blur-md shadow-sm flex items-center justify-center ${theme.bubbleBg} ${
            b.slow ? 'animate-bubble-slow' : 'animate-bubble'
          }`}
        >
          <FontAwesomeIcon icon={b.icon} />
        </div>
      ))}

      {/* Small Decorative Water/Sparkle Bubbles */}
      <span style={{ left: '15%', top: '26%', animationDelay: '0.3s' }} className="absolute w-3 h-3 rounded-full bg-emerald-400/40 border border-white/60 animate-bubble" />
      <span style={{ left: '46%', top: '65%', animationDelay: '1.1s' }} className="absolute w-2.5 h-2.5 rounded-full bg-amber-400/45 border border-white/60 animate-bubble-slow" />
      <span style={{ left: '63%', top: '22%', animationDelay: '0.8s' }} className="absolute w-3.5 h-3.5 rounded-full bg-teal-400/40 border border-white/60 animate-bubble" />
      <span style={{ left: '80%', top: '62%', animationDelay: '1.5s' }} className="absolute w-2.5 h-2.5 rounded-full bg-cyan-400/45 border border-white/60 animate-bubble-slow" />
    </div>
  );
}
