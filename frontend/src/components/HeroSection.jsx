import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ArrowLeft, 
  GraduationCap, 
  Users, 
  Star, 
  Atom,
  BookOpen,
  Award,
  Compass,
  Lightbulb,
  Brain,
  Rocket
} from 'lucide-react';
import heroKidsImg from '../assets/hero-kids.jpg';

const CAROUSEL_SLIDES = [
  {
    id: 1,
    tag: 'رحلة تميز تبدأ من هنا',
    title: 'منصة أجيال التعليمية',
    gradientText: 'تعلّم، ابتكر، واكتشف شغفك',
    description: 'بيئة تعليمية عربية معاصرة تجمع بين المناهج المعتمدة من مرحلة رياض الأطفال وحتى الثانوية العامة، مع توجيه ذكي بالذكاء الاصطناعي ومتابعة مباشرة لولي الأمر.',
    bgStyle: 'from-emerald-50 via-teal-50/50 to-slate-50',
    accentColor: 'emerald'
  },
  {
    id: 2,
    tag: 'مناهج مصرية تفاعلية حديثة',
    title: 'شرح مبسط وتدريبات ذكية',
    gradientText: 'تفوقك الدراسي خطوة بخطوة',
    description: 'اكتشف دروساً مصممة لكل صف دراسي باحترافية، تدعم الفهم العميق وتمنحك اختبارات تقييمية فورية لقياس مستواك والتطوير المستمر.',
    bgStyle: 'from-blue-50 via-indigo-50/50 to-slate-50',
    accentColor: 'blue'
  },
  {
    id: 3,
    tag: 'تنمية المهارات والذكاء الاصطناعي',
    title: 'ألعاب ذهنية ومساعد شخصي',
    gradientText: 'مع فيلو AI وألعاب الذكاء',
    description: 'تحديات كروية، وألغاز منطقية، وتلوين ورسم تفاعلي بجانب المساعد الذكي فيلو لمساعدتك في فهم كل المفاهيم الصعبة بطريقة شيقة وممتعة.',
    bgStyle: 'from-amber-50 via-orange-50/50 to-slate-50',
    accentColor: 'amber'
  }
];

export default function HeroSection({ onOpenAuth, onOpenAi, setActiveSection }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [imgErr, setImgErr] = useState(false);

  // Auto-play carousel slides every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const slide = CAROUSEL_SLIDES[currentSlide];

  return (
    <section className={`relative overflow-hidden pt-10 pb-16 lg:pt-14 lg:pb-20 bg-gradient-to-b ${slide.bgStyle} transition-colors duration-1000`}>
      
      {/* 1. Subtle, Clean Minimal Background Pattern */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.04] bg-[radial-gradient(#059669_1px,transparent_1px)] [background-size:20px_20px]"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Right Column: Hero Content & Typography (7 cols on desktop) */}
          <div className="lg:col-span-7 text-right">
            
            {/* Tag badge with comfortable margin and smooth transition */}
            <div className="mb-4">
              <span className="text-xs font-semibold text-emerald-800 tracking-wide inline-flex items-center gap-1.5 bg-emerald-100/90 px-3.5 py-1.5 rounded-full border border-emerald-200 shadow-2xs transition-all duration-500">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                <span>{slide.tag}</span>
              </span>
            </div>

            {/* Main Title - Responsive, Balanced, Non-bloated font */}
            <div className="min-h-[110px] sm:min-h-[130px] flex flex-col justify-center">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 leading-tight mb-2 max-w-[640px] transition-opacity duration-500">
                {slide.title}
                <span className="block mt-2 text-transparent bg-clip-text bg-gradient-to-l from-emerald-700 via-teal-700 to-emerald-900">
                  {slide.gradientText}
                </span>
              </h1>
            </div>

            {/* Subtitle with generous paragraph spacing */}
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal mb-8 max-w-[620px] min-h-[60px] transition-opacity duration-500">
              {slide.description}
            </p>

            {/* Action Buttons - Fixed, Solid, Responsive */}
            <div className="flex flex-wrap items-center gap-3.5 mb-8">
              <button
                onClick={() => onOpenAuth('register')}
                className="px-6 py-3 rounded-xl font-semibold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-700/20 transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
              >
                <span>ابدأ التعلم الآن مجاناً</span>
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveSection('parent')}
                className="px-5 py-3 rounded-xl font-semibold text-sm bg-white hover:bg-slate-50 text-emerald-800 border border-slate-300 shadow-2xs transition hover:border-emerald-500 flex items-center gap-2"
              >
                <Users className="w-4 h-4 text-emerald-600" />
                <span>بوابة ولي الأمر</span>
              </button>

              <button
                onClick={onOpenAi}
                className="px-5 py-3 rounded-xl font-semibold text-sm bg-amber-500 hover:bg-amber-600 text-white shadow-xs transition flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>فيلو AI</span>
              </button>
            </div>

            {/* Carousel Navigation Dots & Indicators */}
            <div className="flex items-center gap-2 mb-6">
              {CAROUSEL_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    currentSlide === idx 
                      ? 'w-7 bg-emerald-600' 
                      : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                  aria-label={`الشريحة ${idx + 1}`}
                />
              ))}
              <span className="text-[11px] font-medium text-slate-400 mr-2">
                0{currentSlide + 1} / 0{CAROUSEL_SLIDES.length}
              </span>
            </div>

            {/* Social Proof */}
            <div className="pt-6 border-t border-slate-200/80 flex items-center gap-6 text-slate-500 text-xs">
              <div className="flex items-center gap-2.5">
                <div className="flex -space-x-2 space-x-reverse">
                  <div className="w-7 h-7 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">عمر</div>
                  <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">مريم</div>
                  <div className="w-7 h-7 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">يوسف</div>
                  <div className="w-7 h-7 rounded-full bg-teal-800 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">+5k</div>
                </div>
                <span className="font-semibold text-slate-800">أكثر من 5,000 طالب متفوق</span>
              </div>
              <div className="flex items-center gap-1.5 text-amber-500 font-semibold">
                <Star className="w-4 h-4 fill-amber-400" />
                <span className="text-slate-800 font-bold">4.9/5</span>
                <span className="text-slate-400 font-normal hidden sm:inline">(تقييم أولياء الأمور)</span>
              </div>
            </div>

          </div>

          {/* Left Column: Kids studying visual + educational orbiting planetary icons */}
          <div className="lg:col-span-5 relative flex items-center justify-center py-4">
            <div className="relative w-full max-w-[420px] aspect-square flex items-center justify-center">
              
              {/* Outer orbit ring with 4 educational symbols */}
              <div className="absolute inset-1 sm:inset-2 rounded-full border border-dashed border-emerald-400/50 animate-orbit pointer-events-none">
                {/* 1. Graduation Cap (Top) */}
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white shadow-md border border-emerald-200 text-emerald-700 flex items-center justify-center animate-counter-rotate">
                  <GraduationCap className="w-4 h-4" />
                </div>
                {/* 2. Atom / Science (Right) */}
                <div className="absolute top-1/2 -right-3.5 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-md border border-blue-200 text-blue-600 flex items-center justify-center animate-counter-rotate">
                  <Atom className="w-4 h-4" />
                </div>
                {/* 3. Book (Bottom) */}
                <div className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white shadow-md border border-amber-200 text-amber-600 flex items-center justify-center animate-counter-rotate">
                  <BookOpen className="w-4 h-4" />
                </div>
                {/* 4. Trophy / Award (Left) */}
                <div className="absolute top-1/2 -left-3.5 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-md border border-teal-200 text-teal-700 flex items-center justify-center animate-counter-rotate">
                  <Award className="w-4 h-4" />
                </div>
              </div>

              {/* Inner reverse orbit with 3 educational symbols */}
              <div className="absolute inset-8 sm:inset-10 rounded-full border border-emerald-300/40 animate-orbit-reverse pointer-events-none">
                {/* 1. Lightbulb (Top) */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-amber-50 text-amber-600 shadow-sm border border-amber-200 flex items-center justify-center animate-counter-rotate-reverse">
                  <Lightbulb className="w-3.5 h-3.5" />
                </div>
                {/* 2. Brain / Intelligence (Right) */}
                <div className="absolute top-1/2 -right-3 -translate-y-1/2 w-7 h-7 rounded-full bg-purple-50 text-purple-600 shadow-sm border border-purple-200 flex items-center justify-center animate-counter-rotate-reverse">
                  <Brain className="w-3.5 h-3.5" />
                </div>
                {/* 3. Rocket / Exploration (Bottom) */}
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 shadow-sm border border-emerald-200 flex items-center justify-center animate-counter-rotate-reverse">
                  <Rocket className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Center Image Container: Children Studying */}
              <div className="relative z-10 w-[82%] aspect-square rounded-3xl overflow-hidden shadow-2xl border border-slate-100 bg-white/70 backdrop-blur-xs flex items-center justify-center">
                {!imgErr ? (
                  <img 
                    src={heroKidsImg} 
                    alt="أطفال يدرسون بتفوق على منصة أجيال" 
                    onError={() => setImgErr(true)}
                    className="w-full h-full object-cover mix-blend-multiply transition-transform duration-700 hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-emerald-700 text-white flex flex-col items-center justify-center p-6 text-center">
                    <GraduationCap className="w-16 h-16 mb-3 text-emerald-200" />
                    <span className="font-bold text-lg">منصة أجيال التعليمية</span>
                    <span className="text-xs text-emerald-200 mt-1">تعلّم مع أفضل تجربة دراسية</span>
                  </div>
                )}
              </div>

            </div>
          </div>

        </div>
      </div>

    </section>
  );
}
