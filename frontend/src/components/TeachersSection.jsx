import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChalkboardTeacher,
  faCalculator,
  faAtom,
  faBookOpen,
  faLanguage,
  faFlask,
  faLaptopCode,
  faGlobe,
  faSquareRootAlt,
  faMicroscope,
  faFeatherAlt,
  faCompass,
  faPalette,
  faAward
} from '@fortawesome/free-solid-svg-icons';

const TEACHERS_ROW_1 = [
  {
    name: 'أ. أحمد المنصور',
    subject: 'الرياضيات والهندسة',
    image: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&w=180&q=75',
    icon: faCalculator,
    gradient: 'from-blue-500 to-indigo-600',
    badge: 'خبرة 12 عاماً',
  },
  {
    name: 'د. سارة العتيبي',
    subject: 'الفيزياء الحديثة',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=180&q=75',
    icon: faAtom,
    gradient: 'from-amber-500 to-orange-600',
    badge: 'دكتوراه فيزياء',
  },
  {
    name: 'أ. محمد الشريف',
    subject: 'اللغة العربية والنحو',
    image: 'https://images.pexels.com/photos/39974540/pexels-photo-39974540.jpeg?auto=format&fit=crop&w=180&q=75',
    icon: faBookOpen,
    gradient: 'from-emerald-500 to-teal-600',
    badge: 'كبير معلمين',
  },
  {
    name: 'أ. ندى عبدالرحمن',
    subject: 'English Connect',
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=180&q=75',
    icon: faLanguage,
    gradient: 'from-rose-500 to-pink-600',
    badge: 'Phonics & IELTS',
  },
  {
    name: 'د. طارق زكي',
    subject: 'الكيمياء والعلوم',
    image: 'https://images.pexels.com/photos/5439472/pexels-photo-5439472.jpeg',
    icon: faFlask,
    gradient: 'from-teal-500 to-cyan-700',
    badge: 'تجارب تفاعلية',
  },
  {
    name: 'أ. كريم عادل',
    subject: 'البرمجة و ICT',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=180&q=75',
    icon: faLaptopCode,
    gradient: 'from-violet-500 to-purple-700',
    badge: 'ذكاء اصطناعي',
  },
];

const TEACHERS_ROW_2 = [
  {
    name: 'أ. ياسمين فؤاد',
    subject: 'الدراسات والتاريخ',
    image: 'https://images.pexels.com/photos/8278977/pexels-photo-8278977.jpeg',
    icon: faGlobe,
    gradient: 'from-cyan-500 to-blue-600',
    badge: 'خرائط ذهنية',
  },
  {
    name: 'د. ريم الحسيني',
    subject: 'الأحياء والطبيعة',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=180&q=75',
    icon: faMicroscope,
    gradient: 'from-green-500 to-emerald-700',
    badge: 'علوم متقدمة',
  },
  {
    name: 'أ. مصطفى كمال',
    subject: 'التفاضل والتكامل',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=180&q=75',
    icon: faSquareRootAlt,
    gradient: 'from-indigo-500 to-blue-700',
    badge: 'ثانوية عامة',
  },
  {
    name: 'أ. هبة الله محمود',
    subject: 'تأسيس KG والمهارات',
    image: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=180&q=75',
    icon: faPalette,
    gradient: 'from-pink-500 to-rose-600',
    badge: 'تعلم باللعب',
  },
  {
    name: 'أ. عمر فاروق',
    subject: 'الجغرافيا والفلك',
    image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=180&q=75',
    icon: faCompass,
    gradient: 'from-amber-600 to-yellow-600',
    badge: 'أطلس تفاعلي',
  },
  {
    name: 'د. ليلى إبراهيم',
    subject: 'البلاغة والأدب',
    image: 'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?auto=format&fit=crop&w=180&q=75',
    icon: faFeatherAlt,
    gradient: 'from-emerald-600 to-green-800',
    badge: 'تذوق أدبي',
  },
];

function TeacherCard({ teacher, onSelect }) {
  const [imgError, setImgError] = React.useState(false);
  const [imgLoaded, setImgLoaded] = React.useState(false);
  const showImage = Boolean(teacher.image && teacher.image.trim() && !imgError);

  return (
    <button
      type="button"
      onClick={() => onSelect && onSelect(teacher)}
      className="flex-shrink-0 w-52 sm:w-64 mx-2 sm:mx-2.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 hover:border-emerald-400/70 rounded-2xl p-3 sm:p-3.5 shadow-lg hover:shadow-emerald-500/20 transition-all duration-300 group flex items-center gap-3 text-right cursor-pointer"
    >
      {/* Teacher Photo (Ultra-Fast Lazy Loaded) or Fallback Icon */}
      <div className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br ${teacher.gradient} text-white flex items-center justify-center shadow-md flex-shrink-0 overflow-hidden group-hover:scale-105 group-hover:rotate-3 transition-transform`}>
        {showImage ? (
          <img
            src={teacher.image}
            alt={teacher.name}
            width={56}
            height={56}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover transition-opacity duration-300 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          />
        ) : (
          <FontAwesomeIcon icon={teacher.icon} className="text-xl sm:text-2xl" />
        )}
      </div>

      {/* Teacher Info */}
      <div className="min-w-0 flex-1 text-right">
        <h3 className="text-xs sm:text-sm font-bold text-white truncate group-hover:text-emerald-300 transition-colors">
          {teacher.name}
        </h3>
        <p className="text-[11px] sm:text-xs font-semibold text-emerald-400 truncate mt-0.5">
          {teacher.subject}
        </p>
        <div className="flex items-center justify-between gap-1 mt-1">
          <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] text-slate-300 bg-white/10 px-2 py-0.5 rounded-md">
            <FontAwesomeIcon icon={faAward} className="text-amber-400 text-[9px]" />
            <span>{teacher.badge}</span>
          </span>
          <span className="text-[9px] font-bold text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity">
            البروفايل ←
          </span>
        </div>
      </div>
    </button>
  );
}

export default function TeachersSection({ onSelectTeacher }) {
  return (
    <section id="teachers" className="py-10 sm:py-14 bg-slate-950 text-white relative overflow-hidden">
      {/* Subtle Ambient Background */}
      <div className="absolute top-0 left-1/4 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 sm:mb-8 text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold mb-2">
          <FontAwesomeIcon icon={faChalkboardTeacher} />
          <span>نخبة المعلمين والخبراء المعتمدين</span>
        </div>
        <h2 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-white">
          تعلم مع أفضل المعلمين في جميع المواد
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          كوكبة من المعلمين المتخصصين في المناهج المصرية لتبسيط العلوم وبناء التفوق
        </p>
      </div>

      {/* Dual Infinite Scrolling Marquee Container */}
      <div className="marquee-wrapper relative space-y-3 sm:space-y-4 overflow-hidden" dir="ltr">
        {/* Left & Right Edge Fade Masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 bg-gradient-to-r from-slate-950 to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 bg-gradient-to-l from-slate-950 to-transparent z-10" />

        {/* Row 1: Scrolls Left Continuously */}
        <div className="animate-marquee-left">
          {[...TEACHERS_ROW_1, ...TEACHERS_ROW_1, ...TEACHERS_ROW_1].map((teacher, idx) => (
            <div key={`r1-${idx}`} dir="rtl">
              <TeacherCard teacher={teacher} onSelect={onSelectTeacher} />
            </div>
          ))}
        </div>

        {/* Row 2: Scrolls Right Continuously */}
        <div className="animate-marquee-right">
          {[...TEACHERS_ROW_2, ...TEACHERS_ROW_2, ...TEACHERS_ROW_2].map((teacher, idx) => (
            <div key={`r2-${idx}`} dir="rtl">
              <TeacherCard teacher={teacher} onSelect={onSelectTeacher} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
