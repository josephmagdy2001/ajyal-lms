import React, { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCrown,
  faTrophy,
  faMedal,
  faStar,
  faUserGraduate,
  faAward,
  faBolt,
  faCheckCircle
} from '@fortawesome/free-solid-svg-icons';

const TOP_THREE = [
  {
    rank: 2,
    name: 'مريم طارق حسن',
    grade: 'ثانية إعدادي',
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=180&q=75',
    score: '98.9%',
    points: '4,820',
    badge: 'المركز الثاني',
    shortBadge: 'الثاني',
    ring: 'from-slate-300 via-slate-100 to-slate-400',
    cardBg: 'from-slate-800 to-slate-900 border-slate-300/40',
    medalColor: 'text-slate-200',
    orderClass: 'order-1 mt-4 sm:mt-6',
  },
  {
    rank: 1,
    name: 'يوسف محمود السيد',
    grade: 'سادسة ابتدائي',
    image: 'https://images.pexels.com/photos/29850888/pexels-photo-29850888.jpeg',
    score: '99.7%',
    points: '5,450',
    badge: 'المركز الأول على المنصة',
    shortBadge: 'الأول',
    ring: 'from-amber-300 via-yellow-400 to-amber-600',
    cardBg: 'from-emerald-800 via-emerald-900 to-teal-950 border-amber-400/60',
    medalColor: 'text-amber-300',
    orderClass: 'order-2 -mt-1 sm:-mt-2 scale-[1.03] sm:scale-105 z-10',
  },
  {
    rank: 3,
    name: 'آدم خالد إبراهيم',
    grade: 'أولى ثانوي',
    image: 'https://images.pexels.com/photos/16843622/pexels-photo-16843622.jpeg',
    score: '98.4%',
    points: '4,590',
    badge: 'المركز الثالث',
    shortBadge: 'الثالث',
    ring: 'from-amber-600 via-orange-400 to-amber-800',
    cardBg: 'from-slate-800 to-slate-900 border-amber-500/40',
    medalColor: 'text-amber-500',
    orderClass: 'order-3 mt-4 sm:mt-6',
  },
];

const HONOR_ROLL = [
  { name: 'جنى أحمد فتحي', grade: 'رابعة ابتدائي', image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=160&q=75', score: '97.8%', points: '4,210', color: 'from-emerald-500 to-teal-600' },
  { name: 'عمر شريف نبيل', grade: 'ثالثة إعدادي', image: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=160&q=75', score: '97.5%', points: '4,105', color: 'from-blue-500 to-indigo-600' },
  { name: 'ليان محمد علي', grade: 'KG 2', image: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=160&q=75', score: '99.0%', points: '3,980', color: 'from-pink-500 to-rose-600' },
  { name: 'سيف الدين وائل', grade: 'ثالثة ثانوي', image: 'https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=160&q=75', score: '96.9%', points: '3,890', color: 'from-amber-500 to-orange-600' },
];

function StudentAvatar({ image, name, fallbackIcon, iconClassName, wrapperClassName }) {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const showImage = Boolean(image && image.trim() && !imgError);

  return (
    <div className={wrapperClassName}>
      {showImage ? (
        <img
          src={image}
          alt={name}
          width={80}
          height={80}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
          className={`w-full h-full object-cover transition-opacity duration-300 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      ) : (
        <FontAwesomeIcon icon={fallbackIcon} className={iconClassName} />
      )}
    </div>
  );
}

export default function TopStudentsSection() {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.12 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="top-students"
      ref={sectionRef}
      className="py-14 sm:py-20 bg-gradient-to-b from-slate-50 via-emerald-50/40 to-white relative overflow-hidden"
    >
      {/* Decorative Animated Glow Orbs */}
      <div className="absolute top-10 right-10 w-64 h-64 bg-amber-300/20 rounded-full blur-3xl animate-pulse pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-72 h-72 bg-emerald-300/20 rounded-full blur-3xl animate-pulse pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div
          className={`text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-3 transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold border border-amber-200 shadow-2xs">
            <FontAwesomeIcon icon={faTrophy} className="text-amber-600" />
            <span>لوحة الشرف والطلاب الأوائل</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
            أبطال التفوق في منصة أجيال
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            تكريم أوائل الطلاب الحاصلين على أعلى الدرجات في الاختبارات التفاعلية وتحديات الذكاء
          </p>
        </div>

        {/* TOP 3 PODIUM CARDS WITH STAGGERED ENTRANCE ANIMATION (3 side-by-side on mobile & desktop!) */}
        <div className="grid grid-cols-3 gap-2 sm:gap-6 mb-8 sm:mb-10 items-start pt-2">
          {TOP_THREE.map((student, idx) => (
            <div
              key={student.rank}
              style={{ transitionDelay: `${idx * 140}ms` }}
              className={`${student.orderClass} relative rounded-2xl sm:rounded-3xl p-2.5 sm:p-6 bg-gradient-to-br ${student.cardBg} text-white border shadow-xl hover:shadow-2xl transition-all duration-700 group ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
              }`}
            >
              {/* Floating Crown / Medal */}
              <div className="flex items-center justify-between mb-2 sm:mb-4 gap-1">
                <span className="inline-flex items-center gap-1 px-1.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-white/10 border border-white/20 text-[9px] sm:text-[11px] font-bold text-white truncate">
                  <FontAwesomeIcon icon={student.rank === 1 ? faCrown : faMedal} className={student.medalColor} />
                  <span className="hidden sm:inline">{student.badge}</span>
                  <span className="sm:hidden">{student.shortBadge}</span>
                </span>
                <span className="w-5 h-5 sm:w-8 sm:h-8 rounded-full bg-white/15 flex items-center justify-center font-black text-[10px] sm:text-sm text-amber-300 flex-shrink-0">
                  #{student.rank}
                </span>
              </div>

              {/* Avatar & Name */}
              <div className="flex flex-col items-center text-center my-1 sm:my-2">
                <div className={`p-0.5 sm:p-1 rounded-full bg-gradient-to-tr ${student.ring} shadow-lg mb-1.5 sm:mb-3 group-hover:scale-110 transition-transform duration-300`}>
                  <StudentAvatar
                    image={student.image}
                    name={student.name}
                    fallbackIcon={student.rank === 1 ? faCrown : faUserGraduate}
                    iconClassName={`text-lg sm:text-3xl ${student.medalColor} ${student.rank === 1 ? 'animate-bounce' : ''}`}
                    wrapperClassName="w-11 h-11 sm:w-20 sm:h-20 rounded-full bg-slate-900 flex items-center justify-center text-white overflow-hidden"
                  />
                </div>

                <h3 className="text-[11px] sm:text-lg font-black text-white leading-tight line-clamp-1">{student.name}</h3>
                <p className="text-[9px] sm:text-xs text-emerald-300 font-semibold mt-0.5 line-clamp-1">{student.grade}</p>
              </div>

              {/* Score & Points Bar */}
              <div className="mt-2 sm:mt-4 pt-2 sm:pt-4 border-t border-white/15 space-y-1.5 sm:space-y-2">
                <div className="flex items-center justify-between text-[9px] sm:text-xs font-bold">
                  <span className="text-slate-300 flex items-center gap-0.5 sm:gap-1">
                    <FontAwesomeIcon icon={faStar} className="text-amber-400" />
                    <span className="hidden sm:inline">التقدير العام</span>
                  </span>
                  <span className="text-amber-300 text-[11px] sm:text-sm font-black">{student.score}</span>
                </div>

                {/* Animated Progress Fill */}
                <div className="w-full h-1.5 sm:h-2 bg-white/15 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all duration-1000 ease-out"
                    style={{ width: isVisible ? student.score : '0%' }}
                  />
                </div>

                <div className="flex items-center justify-between text-[9px] sm:text-[11px] text-slate-300 pt-0.5 sm:pt-1">
                  <span className="flex items-center gap-0.5 sm:gap-1">
                    <FontAwesomeIcon icon={faBolt} className="text-amber-400" />
                    <span className="hidden sm:inline">نقاط التميز</span>
                  </span>
                  <span className="font-bold text-white">{student.points}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* HONOR ROLL GRID (2 per row on mobile, 4 on desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {HONOR_ROLL.map((student, idx) => (
            <div
              key={student.name}
              style={{ transitionDelay: `${350 + idx * 100}ms` }}
              className={`bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200 hover:border-emerald-400 shadow-xs hover:shadow-lg transition-all duration-700 flex flex-col justify-between group ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
            >
              <div className="flex items-center gap-2.5 sm:gap-3 mb-2.5">
                <StudentAvatar
                  image={student.image}
                  name={student.name}
                  fallbackIcon={faAward}
                  iconClassName="text-lg sm:text-xl"
                  wrapperClassName={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${student.color} text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform flex-shrink-0 overflow-hidden`}
                />
                <div className="min-w-0">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">{student.name}</h4>
                  <p className="text-[10px] sm:text-xs text-slate-500 font-medium">{student.grade}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs font-bold">
                <span className="text-emerald-700 inline-flex items-center gap-1">
                  <FontAwesomeIcon icon={faCheckCircle} className="text-emerald-500" />
                  <span>{student.score}</span>
                </span>
                <span className="text-amber-700">{student.points} نقطة</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
