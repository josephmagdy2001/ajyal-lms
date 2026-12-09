import React, { useState } from 'react';
import { ArrowRight, Leaf, CheckCircle2, RotateCcw, Award } from 'lucide-react';

export default function ClimateModal({ isOpen, onClose, onAddPoints }) {
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // 10 Comprehensive Climate & Environmental questions
  const climateQuestions = [
    {
      q: 'كيف تذهب إلى مدرستك أو مشاويرك القريبة غالباً؟',
      options: [
        { text: 'مشيًا على الأقدام أو بالدراجة ', pts: 2 },
        { text: 'بالمواصلات العامة أو حافلة المدرسة ', pts: 1 },
        { text: 'بسيارة خاصة بمفردي ', pts: 0 },
      ]
    },
    {
      q: 'ماذا تفعل بالمصابيح والأنوار عند مغادرة غرفتك؟',
      options: [
        { text: 'أطفئها دائماً لتوفير الطاقة ', pts: 2 },
        { text: 'أحياناً أنسى وأحياناً أطفئها ', pts: 1 },
        { text: 'أتركها مضاءة طوال الوقت ', pts: 0 },
      ]
    },
    {
      q: 'عند غسيل أسنانك بالفرشاة والمعجون، كيف تتعامل مع الصنبور؟',
      options: [
        { text: 'أغلق الصنبور تماماً وأفتحه فقط للمضمضة ', pts: 2 },
        { text: 'أقلل تدفق الماء قليلاً ', pts: 1 },
        { text: 'أتركه مفتوحاً طوال دقيقتين ', pts: 0 },
      ]
    },
    {
      q: 'كيف تتعامل مع المخلفات والقمامة في المنزل والمدرسة؟',
      options: [
        { text: 'أفصل الورق والبلاستيك لإعادة التدوير ️', pts: 2 },
        { text: 'أرميها في السلة المخصصة دون فصل ️', pts: 1 },
        { text: 'لا أهتم وأرميها عشوائياً ', pts: 0 },
      ]
    },
    {
      q: 'عند شراء الأغراض من السوبرماركت، ما هي الحقائب المفضلة لديك؟',
      options: [
        { text: 'حقيبة قماشية صديقة للبيئة قابلة للاستخدام ️', pts: 2 },
        { text: 'أستخدم نفس الكيس البلاستيكي عدة مرات ️', pts: 1 },
        { text: 'أطلب أكياس بلاستيكية جديدة في كل مرة ️', pts: 0 },
      ]
    },
    {
      q: 'ماذا تفعل بزجاجة المياه أثناء الذهاب للمدرسة أو التمارين؟',
      options: [
        { text: 'أستخدم زمزمية قابلة لإعادة التعبئة يومياً ', pts: 2 },
        { text: 'أعيد استخدام زجاجة المياه المعدنية لعدة أيام ', pts: 1 },
        { text: 'أشتري زجاجة بلاستيكية جديدة كل يوم وأرميها ', pts: 0 },
      ]
    },
    {
      q: 'ما هو موقفك من الأشجار والحدائق العامة والنباتات؟',
      options: [
        { text: 'أزرع النباتات وأحافظ على خضرة بيئتي ', pts: 2 },
        { text: 'أحب الجلوس في الحديقة دون إتلافها ', pts: 1 },
        { text: 'أقطف الأزهار وأكسر الأغصان أثناء اللعب ', pts: 0 },
      ]
    },
    {
      q: 'عند طباعة الأوراق والمذكرات الدراسية، كيف تطبع؟',
      options: [
        { text: 'أقرأ رقمياً أو أطبع على وجهي الورقة ', pts: 2 },
        { text: 'أطبع فقط الأوراق الضرورية جداً ️', pts: 1 },
        { text: 'أطبع كل شيء على وجه واحد وأهدر الورق ', pts: 0 },
      ]
    },
    {
      q: 'ماذا تفعل ببقايا الطعام الصالحة بعد الوجبات؟',
      options: [
        { text: 'نحفظها في الثلاجة أو نطعم بها الطيور والحيوانات ️', pts: 2 },
        { text: 'نأكلها في الوجبة التالية ', pts: 1 },
        { text: 'نلقيها مباشرة في سلة المهملات ', pts: 0 },
      ]
    },
    {
      q: 'كيف تضبط درجة حرارة المكيف في فصل الصيف؟',
      options: [
        { text: 'على 24 أو 25 درجة مئوية معتدلة وموفرة ️', pts: 2 },
        { text: 'أعتمد على المراوح وتهوية الغرفة طبيعياً ️', pts: 2 },
        { text: 'على 16 أو 18 درجة وأترك النوافذ مفتوحة ', pts: 0 },
      ]
    }
  ];

  if (!isOpen) return null;

  const handleSelect = (pts) => {
    const nextScore = score + pts;
    setScore(nextScore);

    if (qIndex + 1 < climateQuestions.length) {
      setQIndex(qIndex + 1);
    } else {
      setFinished(true);
      const percentage = Math.round((nextScore / 20) * 100);
      onAddPoints(percentage >= 70 ? 30 : 15);
    }
  };

  const resetQuiz = () => {
    setQIndex(0);
    setScore(0);
    setFinished(false);
  };

  const percentage = Math.round((score / 20) * 100);
  const isEcoFriendly = percentage >= 70;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-emerald-600 via-teal-700 to-emerald-800 text-white flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <button 
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/20 text-white transition"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1.5 font-black text-sm">
              <span>تحدي أبطال المناخ والبصمة البيئية </span>
            </div>
          </div>

          <div className="text-xs font-bold bg-white/20 px-2.5 py-1 rounded-full">
            {finished ? 'النتيجة' : `السؤال ${qIndex + 1} / 10`}
          </div>
        </div>

        {/* Content */}
        <div className="p-5 flex-1 flex flex-col justify-center bg-slate-50">
          {!finished ? (
            <div className="space-y-4">
              {/* Progress */}
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-600 h-full rounded-full transition-all duration-300"
                  style={{ width: `${((qIndex + 1) / 10) * 100}%` }}
                ></div>
              </div>

              {/* Question */}
              <div className="p-4 bg-white rounded-2xl border border-emerald-100 shadow-2xs text-right">
                <span className="text-[11px] font-bold text-emerald-700 block mb-1"> سلوكياتك اليومية:</span>
                <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                  {climateQuestions[qIndex].q}
                </h4>
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {climateQuestions[qIndex].options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleSelect(opt.pts)}
                    className="w-full text-right p-3.5 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-400 rounded-xl text-xs sm:text-sm font-bold text-slate-800 transition shadow-2xs flex items-center justify-between"
                  >
                    <span>{opt.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Results Screen */
            <div className="text-center py-4 space-y-4">
              <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-100 border-2 border-emerald-300 text-emerald-700 flex items-center justify-center text-4xl shadow-inner">
                {isEcoFriendly ? '' : ''}
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-black text-slate-900">
                  {isEcoFriendly ? 'أنت بطل حقيقي وصديق رائع للبيئة! ' : 'بداية طيبة نحو حماية كوكبنا! '}
                </h3>
                <p className="text-xs text-slate-500">
                  معدل التوافق البيئي وسلوكيات الاستدامة الخاصة بك:
                </p>
              </div>

              {/* Meter */}
              <div className="p-4 bg-white rounded-2xl border border-emerald-200 shadow-xs inline-block w-full max-w-xs">
                <span className="text-3xl font-black text-emerald-700 block mb-1 font-mono">
                  {percentage}%
                </span>
                <span className="text-xs font-bold text-slate-700 block">
                  {isEcoFriendly ? 'سلوكيات خضراء ممتازة تحافظ على الطبيعة' : 'تحتاج لخطوات بسيطة لتصبح بطل بيئة متكامل'}
                </span>
              </div>

              {/* Environmental Tips */}
              <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 text-right text-xs text-emerald-950 space-y-1">
                <div className="font-bold mb-1"> نصائح فيلو الذهبية للبيئة:</div>
                <p>• أغلق صنبور المياه أثناء غسيل الأسنان.</p>
                <p>• افصل القمامة البلاستيكية والورقية لإعادة التدوير.</p>
                <p>• ازرع شجرة أو نبتة في شرفتك لتنقية الهواء.</p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={resetQuiz}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة الاختبار</span>
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl transition"
                >
                  إغلاق
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
