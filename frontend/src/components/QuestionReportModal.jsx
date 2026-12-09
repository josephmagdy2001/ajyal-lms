import React from 'react';
import { X, CheckCircle2, XCircle, FileText, Award } from 'lucide-react';

export default function QuestionReportModal({ isOpen, onClose, attempt }) {
  if (!isOpen || !attempt) return null;

  const correctItems = (Array.isArray(attempt.correct_answers) ? attempt.correct_answers : []).map((item, i) => ({
    ...item,
    isCorrect: true,
    order: item.index ?? i + 1,
  }));

  const wrongItems = (Array.isArray(attempt.wrong_answers) ? attempt.wrong_answers : []).map((item, i) => ({
    ...item,
    isCorrect: false,
    order: item.index ?? correctItems.length + i + 1,
  }));

  const allQuestions = [...correctItems, ...wrongItems].sort((a, b) => a.order - b.order);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-700 text-white p-4 sm:p-5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black truncate">
                تقرير الأسئلة: {attempt.lesson_title || attempt.lesson}
              </h3>
              <p className="text-[11px] text-emerald-100 truncate">
                {attempt.subject_name || attempt.subject} • النتيجة: {attempt.score ?? correctItems.length} من {attempt.total_questions || allQuestions.length || 10} ({attempt.percentage ?? 0}%)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary Strip */}
        <div className="px-4 sm:px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              صحيحة: {correctItems.length}
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
              <XCircle className="w-3.5 h-3.5" />
              خاطئة: {wrongItems.length}
            </span>
          </div>
          {attempt.certificate_code && (
            <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
              <Award className="w-3.5 h-3.5 text-amber-600" />
              {attempt.certificate_code}
            </span>
          )}
        </div>

        {/* Questions List */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3 flex-1">
          {allQuestions.length === 0 ? (
            <div className="text-center py-8 text-xs sm:text-sm text-slate-500">
              لا توجد تفاصيل أسئلة مسجلة لهذا الاختبار.
            </div>
          ) : (
            allQuestions.map((item, idx) => (
              <div
                key={idx}
                className={`p-3.5 sm:p-4 rounded-2xl border ${
                  item.isCorrect
                    ? 'bg-emerald-50/40 border-emerald-200'
                    : 'bg-rose-50/40 border-rose-200'
                } space-y-2`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs sm:text-sm font-black text-slate-900">
                    <span className="text-slate-500 ml-1">س{item.order}:</span>
                    {item.question || item.q}
                  </div>
                  <span
                    className={`flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.isCorrect
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {item.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" />
                        <span>صح</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3 h-3" />
                        <span>خطأ</span>
                      </>
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className={`p-2 rounded-xl border ${item.isCorrect ? 'bg-white border-emerald-200 text-emerald-800' : 'bg-white border-rose-200 text-rose-700'}`}>
                    <span className="font-bold text-slate-500 block text-[10px]">اختيار الطالب:</span>
                    <span className="font-bold">{item.chosen || 'لم يتم الاختيار'}</span>
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-emerald-200 text-emerald-800">
                    <span className="font-bold text-slate-500 block text-[10px]">الإجابة الصحيحة:</span>
                    <span className="font-bold">{item.correct || item.chosen}</span>
                  </div>
                </div>

                {item.exp && (
                  <p className="text-[11px] text-slate-600 bg-white/80 p-2 rounded-lg border border-slate-200/70">
                    <strong>التوضيح:</strong> {item.exp}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
