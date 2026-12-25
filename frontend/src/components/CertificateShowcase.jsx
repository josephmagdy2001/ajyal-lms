import React, { useState } from 'react';
import { Award, CheckCircle2, Download, Sparkles, Trophy } from 'lucide-react';
import logoImg from '../assets/logoNew.jpeg';

const GRADE_LABELS = {
  kg1: 'روضة أولى (KG 1)',
  kg2: 'روضة ثانية (KG 2)',
  primary_1: 'الصف الأول الابتدائي',
  primary_2: 'الصف الثاني الابتدائي',
  primary_3: 'الصف الثالث الابتدائي',
  primary_4: 'الصف الرابع الابتدائي',
  primary_5: 'الصف الخامس الابتدائي',
  primary_6: 'الصف السادس الابتدائي',
  prep_1: 'الصف الأول الإعدادي',
  prep_2: 'الصف الثاني الإعدادي',
  prep_3: 'الصف الثالث الإعدادي',
  sec_1: 'الصف الأول الثانوي',
  sec_2: 'الصف الثاني الثانوي',
  sec_3: 'الصف الثالث الثانوي',
};

export function formatGradeArabic(grade) {
  return GRADE_LABELS[grade] || grade || 'المرحلة الدراسية';
}

export function printLuxuryCertificate({ studentName, studentCode, title, subtitle, scorePct, certCode }) {
  const win = window.open('', '', 'width=1050,height=760');
  if (!win) return;
  const gradeText = scorePct >= 90 ? 'امتياز مع مرتبة الشرف' : scorePct >= 75 ? 'جيد جداً' : 'ناجح ومجتهد';
  const issueDate = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  win.document.write(`
    <html dir="rtl" lang="ar">
      <head>
        <title>شهادة تفوق رسمية - ${studentName}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');
          @page { size: A4 landscape; margin: 10mm; }
          * { box-sizing: border-box; }
          body { font-family: 'Cairo', sans-serif; margin: 0; padding: 24px; background: #e2e8f0; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
          .sheet { width: 960px; background: radial-gradient(circle at top right, #fffdf6, #ffffff 55%, #f0fdf4); padding: 18px; border-radius: 20px; box-shadow: 0 25px 60px rgba(15,23,42,.18); }
          .outer-frame { position: relative; border: 4px solid #065f46; border-radius: 14px; padding: 10px; }
          .inner-frame { position: relative; border: 2px solid #d97706; border-radius: 10px; padding: 34px 44px; text-align: center; overflow: hidden; }
          .corner { position: absolute; width: 34px; height: 34px; border-color: #d97706; border-style: solid; }
          .c-tr { top: 10px; right: 10px; border-width: 4px 4px 0 0; border-top-right-radius: 6px; }
          .c-tl { top: 10px; left: 10px; border-width: 4px 0 0 4px; border-top-left-radius: 6px; }
          .c-br { bottom: 10px; right: 10px; border-width: 0 4px 4px 0; border-bottom-right-radius: 6px; }
          .c-bl { bottom: 10px; left: 10px; border-width: 0 0 4px 4px; border-bottom-left-radius: 6px; }
          .top-row { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #475569; font-weight: 700; margin-bottom: 10px; }
          .crest { width: 76px; height: 76px; border-radius: 50%; padding: 4px; background: linear-gradient(135deg, #f59e0b, #059669); margin: 0 auto 10px; box-shadow: 0 8px 20px rgba(5,150,105,.25); }
          .crest img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; background: #fff; }
          .ribbon { display: inline-block; padding: 6px 24px; border-radius: 999px; background: linear-gradient(90deg, #065f46, #047857); color: #fef3c7; font-size: 13px; font-weight: 900; border: 1px solid #f59e0b; }
          .title { font-size: 34px; font-weight: 900; color: #064e3b; margin: 12px 0 4px; }
          .subtitle { font-size: 14px; color: #64748b; margin: 0 0 14px; }
          .student-name { font-size: 36px; font-weight: 900; color: #0f172a; display: inline-block; padding: 4px 36px 8px; border-bottom: 3px solid #f59e0b; margin: 6px 0 12px; }
          .desc { font-size: 16px; font-weight: 700; color: #047857; margin: 6px 0 18px; }
          .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; max-width: 680px; margin: 0 auto 24px; }
          .stat-box { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 10px 12px; }
          .stat-lbl { font-size: 11px; color: #64748b; font-weight: 700; }
          .stat-val { font-size: 16px; color: #065f46; font-weight: 900; margin-top: 2px; }
          .footer { display: flex; justify-content: space-between; align-items: flex-end; padding-top: 14px; border-top: 1px dashed #cbd5e1; margin-top: 8px; }
          .sig-box { text-align: center; min-width: 180px; }
          .sig-line { font-family: 'Cairo', sans-serif; font-size: 18px; font-weight: 900; color: #0f172a; font-style: italic; border-bottom: 1.5px solid #94a3b8; padding-bottom: 4px; margin-bottom: 4px; }
          .sig-lbl { font-size: 11px; color: #64748b; font-weight: 700; }
          .seal { width: 88px; height: 88px; border-radius: 50%; background: radial-gradient(circle, #fef3c7, #f59e0b); border: 3px dashed #92400e; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #78350f; font-weight: 900; font-size: 11px; box-shadow: 0 6px 16px rgba(217,119,6,.3); }
          @media print { body { background: #fff; padding: 0; } .sheet { box-shadow: none; width: 100%; } }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="outer-frame">
            <div class="inner-frame">
              <div class="corner c-tr"></div>
              <div class="corner c-tl"></div>
              <div class="corner c-br"></div>
              <div class="corner c-bl"></div>
              <div class="top-row">
                <div>أكاديمية أجيال للتعليم الذكي • مصر</div>
                <div>رقم التوثيق: ${certCode || 'AJY-CERT'}</div>
              </div>
              <div class="crest">
                <img src="${window.location.origin}/icon-192.png" alt="AjYAL" />
              </div>
              <div class="ribbon">${subtitle}</div>
              <div class="title">شهادة تقدير وتفوّق أكاديمي</div>
              <p class="subtitle">تتشرف إدارة منصة أجيال التعليمية بمنح هذه الشهادة المعتمدة إلى الطالب المتفوق:</p>
              <div class="student-name">${studentName}</div>
              <div class="desc">${title}</div>
              <div class="stats">
                <div class="stat-box">
                  <div class="stat-lbl">المعدل المحقق</div>
                  <div class="stat-val">${scorePct}%</div>
                </div>
                <div class="stat-box">
                  <div class="stat-lbl">التقدير العام</div>
                  <div class="stat-val">${gradeText}</div>
                </div>
                <div class="stat-box">
                  <div class="stat-lbl">كود الطالب الموحد</div>
                  <div class="stat-val">${studentCode || 'AJY-STUDENT'}</div>
                </div>
              </div>
              <div class="footer">
                <div class="sig-box">
                  <div class="sig-line">Felo Elkes &amp; Theador</div>
                  <div class="sig-lbl">مدير الإدارة</div>
                </div>
                <div class="seal">
                  <span>معتمد رسمياً</span>
                  <span style="font-size:13px;">أجيال</span>
                  <span>2026</span>
                </div>
                <div class="sig-box">
                  <div class="sig-line" style="font-style:normal;font-size:14px;">${issueDate}</div>
                  <div class="sig-lbl">تاريخ الإصدار والتوثيق</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <script>setTimeout(()=>window.print(), 450);</script>
      </body>
    </html>
  `);
  win.document.close();
}

export default function CertificateShowcase({ studentName, studentCode, grade, avgPercentage = 95 }) {
  const [selectedCertLevel, setSelectedCertLevel] = useState(1);

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base sm:text-xl font-black text-slate-900">شهادة التفوق المعتمدة للابن</h3>
          <p className="text-xs text-slate-500">
            اختر المستوى لعرض أو تحميل شهادة {studentName} بتقديره الفعلي ({avgPercentage}%)
          </p>
        </div>
        <div className="flex gap-2">
          {[1, 2, 3].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setSelectedCertLevel(lvl)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedCertLevel === lvl ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              المستوى {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Luxury Academic Certificate Preview (Compact Landscape Miniature Card on Mobile) */}
      <div className="relative rounded-2xl sm:rounded-3xl p-1 sm:p-3 bg-gradient-to-br from-amber-100/70 via-white to-emerald-100/70 shadow-xl border border-amber-300/60">
        <div className="relative rounded-xl sm:rounded-2xl border-2 sm:border-4 border-emerald-800 p-1 sm:p-2 bg-gradient-to-br from-[#fffdf7] via-white to-[#f0fdf4]">
          <div className="relative rounded-lg sm:rounded-xl border border-amber-400/90 sm:border-2 px-2.5 py-3 sm:px-10 sm:py-10 text-center overflow-hidden">
            <span className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 w-3.5 h-3.5 sm:w-8 sm:h-8 border-t-2 border-r-2 sm:border-t-4 sm:border-r-4 border-amber-500 rounded-tr-sm sm:rounded-tr-md pointer-events-none" />
            <span className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 w-3.5 h-3.5 sm:w-8 sm:h-8 border-t-2 border-l-2 sm:border-t-4 sm:border-l-4 border-amber-500 rounded-tl-sm sm:rounded-tl-md pointer-events-none" />
            <span className="absolute bottom-1.5 right-1.5 sm:bottom-2.5 sm:right-2.5 w-3.5 h-3.5 sm:w-8 sm:h-8 border-b-2 border-r-2 sm:border-b-4 sm:border-r-4 border-amber-500 rounded-br-sm sm:rounded-br-md pointer-events-none" />
            <span className="absolute bottom-1.5 left-1.5 sm:bottom-2.5 sm:left-2.5 w-3.5 h-3.5 sm:w-8 sm:h-8 border-b-2 border-l-2 sm:border-b-4 sm:border-l-4 border-amber-500 rounded-bl-sm sm:rounded-bl-md pointer-events-none" />

            <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.04]">
              <Award className="w-32 h-32 sm:w-64 sm:h-64 text-emerald-900" />
            </div>

            <div className="relative flex items-center justify-between gap-1 text-[8px] sm:text-xs font-bold text-slate-500 mb-2 sm:mb-4 pb-1.5 sm:pb-3 border-b border-amber-200/70">
              <span className="inline-flex items-center gap-1 text-emerald-800 truncate">
                <Sparkles className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-amber-500 flex-shrink-0" />
                <span className="truncate">أكاديمية أجيال • مصر</span>
              </span>
              <span className="font-mono bg-amber-50 text-amber-900 px-1.5 sm:px-2.5 py-0.5 rounded-full border border-amber-200 flex-shrink-0">
                LVL{selectedCertLevel}-{studentCode || 'AJY'}
              </span>
            </div>

            <div className="relative flex sm:flex-col items-center justify-center gap-2.5 sm:gap-0">
              <div className="relative inline-flex p-0.5 sm:p-1 rounded-full bg-gradient-to-br from-amber-400 via-yellow-300 to-emerald-600 shadow-md sm:shadow-lg sm:mb-3 flex-shrink-0">
                <img
                  src={logoImg}
                  alt="AjYAL"
                  className="w-9 h-9 sm:w-20 sm:h-20 rounded-full object-cover bg-white border border-white sm:border-2"
                />
              </div>

              <div className="text-right sm:text-center">
                <span className="inline-flex items-center gap-1 px-2 sm:px-4 py-0.5 sm:py-1 rounded-full bg-gradient-to-r from-emerald-800 to-emerald-700 text-amber-100 text-[8px] sm:text-xs font-black border border-amber-400 shadow-xs">
                  <Trophy className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-amber-300" />
                  شهادة تفوق • المستوى {selectedCertLevel}
                </span>
                <h3 className="text-xs sm:text-3xl font-black text-emerald-950 mt-1 sm:mt-4 leading-tight">
                  شهادة تقدير وإتمام معتمدة
                </h3>
              </div>
            </div>

            <p className="relative hidden sm:block text-sm text-slate-600 mt-1.5">
              تتشرف إدارة منصة أجيال التعليمية بمنح هذه الشهادة للطالب المتفوق:
            </p>

            <div className="relative my-1.5 sm:my-4">
              <div className="inline-block px-3 sm:px-10 py-0.5 sm:py-2 border-b-2 sm:border-b-4 border-amber-400">
                <div className="text-sm sm:text-4xl font-black text-slate-900 tracking-tight">
                  {studentName}
                </div>
              </div>
            </div>

            <p className="relative text-[9px] sm:text-sm font-bold text-emerald-800 max-w-xl mx-auto leading-snug sm:leading-relaxed line-clamp-1 sm:line-clamp-none">
              لإتمامه متطلبات <span className="underline decoration-amber-400">المستوى {selectedCertLevel}</span> في {formatGradeArabic(grade)} بتفوق.
            </p>

            <div className="relative grid grid-cols-3 gap-1.5 sm:gap-4 max-w-xl mx-auto my-2.5 sm:my-6">
              <div className="rounded-lg sm:rounded-xl bg-white/90 border border-emerald-200 p-1 sm:p-3 shadow-2xs">
                <div className="text-[8px] sm:text-xs text-slate-500 font-bold">المعدل</div>
                <div className="text-xs sm:text-xl font-black text-emerald-700">{avgPercentage}%</div>
              </div>
              <div className="rounded-lg sm:rounded-xl bg-white/90 border border-amber-200 p-1 sm:p-3 shadow-2xs">
                <div className="text-[8px] sm:text-xs text-slate-500 font-bold">التقدير</div>
                <div className="text-[9px] sm:text-sm font-black text-amber-700 truncate">
                  {avgPercentage >= 90 ? 'امتياز' : avgPercentage >= 75 ? 'جيد جداً' : 'ناجح'}
                </div>
              </div>
              <div className="rounded-lg sm:rounded-xl bg-white/90 border border-slate-200 p-1 sm:p-3 shadow-2xs">
                <div className="text-[8px] sm:text-xs text-slate-500 font-bold">الكود</div>
                <div className="text-[9px] sm:text-sm font-black text-slate-800 font-mono truncate">
                  {studentCode || 'AJY'}
                </div>
              </div>
            </div>

            <div className="relative flex flex-row items-center justify-between gap-1.5 sm:gap-4 pt-2 sm:pt-5 mt-1 sm:mt-4 border-t border-dashed border-slate-300">
              <div className="text-center flex-1 min-w-0">
                <div className="text-[9px] sm:text-base font-black text-slate-800 italic border-b border-slate-400 pb-0.5 sm:pb-1 px-1 sm:px-4 truncate" dir="ltr">
                  Felo Elkes &amp; Theador
                </div>
                <div className="text-[7px] sm:text-xs text-slate-500 font-bold mt-0.5 sm:mt-1">مدير الإدارة</div>
              </div>

              <div className="w-10 h-10 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-amber-500 border border-dashed sm:border-2 border-amber-800 flex flex-col items-center justify-center text-amber-950 shadow-sm sm:shadow-md flex-shrink-0">
                <CheckCircle2 className="w-2.5 h-2.5 sm:w-4 sm:h-4 text-amber-900" />
                <span className="text-[6px] sm:text-[9px] font-black leading-none">معتمد</span>
                <span className="text-[7px] sm:text-xs font-black leading-tight">2026</span>
              </div>

              <div className="text-center flex-1 min-w-0">
                <div className="text-[9px] sm:text-sm font-black text-slate-800 border-b border-slate-400 pb-0.5 sm:pb-1 px-1 sm:px-4 truncate">
                  {new Date().toLocaleDateString('ar-EG')}
                </div>
                <div className="text-[7px] sm:text-xs text-slate-500 font-bold mt-0.5 sm:mt-1">تاريخ الإصدار</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={() =>
            printLuxuryCertificate({
              studentName,
              studentCode,
              title: `إتمام متطلبات المستوى ${selectedCertLevel} بنجاح`,
              subtitle: `شهادة تفوق - المستوى ${selectedCertLevel}`,
              scorePct: avgPercentage,
              certCode: `LVL${selectedCertLevel}-${studentCode || 'AJY'}`,
            })
          }
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-800 hover:to-emerald-700 text-white font-black text-xs sm:text-sm shadow-lg hover:shadow-xl transition"
        >
          <Download className="w-4 h-4" />
          <span>تحميل وطباعة الشهادة الرسمية (PDF)</span>
        </button>
      </div>
    </div>
  );
}
