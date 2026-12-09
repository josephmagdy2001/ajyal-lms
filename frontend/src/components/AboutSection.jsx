import React from 'react';
import { 
  ShieldCheck, 
  Target, 
  Heart, 
  Lightbulb, 
  GraduationCap, 
  Sparkles, 
  Users, 
  Award 
} from 'lucide-react';

export default function AboutSection() {
  const values = [
    {
      icon: Target,
      title: 'رؤيتنا التعليمية',
      desc: 'بناء جيل مصري وعربي متفوق ومبتكر قادر على حل المشكلات والتفكير النقدي بعيداً عن أسلوب التلقين والحفظ الأعمى.',
      color: 'text-emerald-600 bg-emerald-50'
    },
    {
      icon: Lightbulb,
      title: 'الذكاء الاصطناعي كمرشد',
      desc: 'نستخدم أحدث تقنيات الذكاء الاصطناعي كمعلم مساعد يوجه الطالب بالأسئلة الإرشادية حتى يكتشف الحل بنفسه.',
      color: 'text-amber-600 bg-amber-50'
    },
    {
      icon: Users,
      title: 'شراكة حقيقية مع ولي الأمر',
      desc: 'ولي الأمر شريك نجاح أساسي؛ نوفر له تقارير دقيقة ومؤشرات مهارات واضحة تضمن متابعة حقيقية ومطمئنة.',
      color: 'text-blue-600 bg-blue-50'
    },
    {
      icon: Heart,
      title: 'بيئة آمنة ومبهجة',
      desc: 'منصة خالية من الإعلانات المشوشة، صممت بألوان جذابة وألعاب هادفة تجعل من وقت المذاكرة تجربة محبوبة للطفل.',
      color: 'text-rose-600 bg-rose-50'
    }
  ];

  return (
    <section id="about" className="py-20 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-full text-xs mb-3">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>ماذا عنا — قصة أجيال</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            نحن هنا لنصنع <span className="text-emerald-600">جيلاً يصنع الفارق</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-2">
            انطلقت منصة أجيال (AjYAL) بإشراف نخبة من التربويين ومهندسي البرمجيات في مصر لتقديم تجربة تعليمية عربية معاصرة تجمع بين المنهج الرسمي والذكاء الاصطناعي والألعاب التفاعلية.
          </p>
        </div>

        {/* Core Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((v, i) => {
            const Icon = v.icon;
            return (
              <div 
                key={i}
                className="bg-slate-50 p-6 rounded-3xl border border-slate-100 hover:border-emerald-200 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                <div className={`w-12 h-12 rounded-2xl ${v.color} flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-black text-slate-900 mb-2">{v.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">{v.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Milestone Banner */}
        <div className="mt-16 bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 rounded-3xl p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-right">
            <span className="text-xs font-bold text-emerald-300">أرقام تتحدث عن ثقتكم:</span>
            <h3 className="text-2xl sm:text-3xl font-black">أكثر من 50,000 ساعة تعلم تفاعلي أُنجزت هذا العام</h3>
            <p className="text-xs sm:text-sm text-emerald-100/90 font-medium max-w-xl">
              انضم معنا الآن واكتشف الفارق الكبير في مستوى استيعاب ابنك وحبه للتعلم من اليوم الأول!
            </p>
          </div>

          <div className="flex items-center gap-4 flex-shrink-0">
            <div className="text-center p-4 bg-white/10 rounded-2xl border border-white/20">
              <span className="text-2xl font-black font-mono text-amber-300">100%</span>
              <span className="text-[11px] text-emerald-100 block">لغة عربية مصرية</span>
            </div>
            <div className="text-center p-4 bg-white/10 rounded-2xl border border-white/20">
              <span className="text-2xl font-black font-mono text-white">12</span>
              <span className="text-[11px] text-emerald-100 block">مرحلة دراسية</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

