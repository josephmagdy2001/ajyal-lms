import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Lock,
  CheckCircle2,
  XCircle,
  Award,
  Download,
  Bot,
  Send,
  ShieldAlert,
  Sparkles,
  ChevronLeft,
  Lightbulb,
  FileCheck2
} from 'lucide-react';
import { api, isUnsafeOrCodePrompt } from '../services/api';
import { buildRealLessonsForSubject, getStageLevelLabel } from '../data/realCurriculumLessons';
import { printLuxuryCertificate } from './CertificateShowcase';
import { readScopedJson, writeScopedJson } from '../utils/userStorage';

export default function SubjectPage({
  subject,
  currentUser,
  onBack,
  onAddPoints,
  onOpenAuth
}) {
  const lessons = useMemo(() => buildRealLessonsForSubject(subject), [subject]);
  const levelLabel = useMemo(() => getStageLevelLabel(subject.gradeId, subject.stage), [subject]);
  const subjectKey = subject.id || subject.name;

  const loadLocalSubjectScores = (user) => {
    const saved = readScopedJson('ajyal_lesson_scores', user, []);
    const map = {};
    const done = [];
    saved
      .filter((s) => (s.subject_key || s.subject) === subjectKey || s.subject === subject.name)
      .forEach((s) => {
        const idx = Number(s.lesson_index ?? 0);
        if (!map[idx]) map[idx] = s;
        if (!done.includes(idx)) done.push(idx);
      });
    return { map, done };
  };

  const [savedAttempts, setSavedAttempts] = useState(() => loadLocalSubjectScores(currentUser).map);
  const [completedLessons, setCompletedLessons] = useState(() => loadLocalSubjectScores(currentUser).done);

  const [activeLessonIdx, setActiveLessonIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { qIdx: optionIdx }
  const [quizReport, setQuizReport] = useState(null);

  // Embedded AI Tutor state
  const [aiInput, setAiInput] = useState('');
  const [aiMessages, setAiMessages] = useState([
    {
      sender: 'ai',
      text: `أهلاً بك يا بطل في مادة "${subject.name}"! لو في أي نقطة في الشرح أو سؤال من الـ 10 أسئلة مش واضح، اكتبلي سؤالك الدراسي هنا وهشرحهولك ببساطة.`
    }
  ]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSecurityWarning, setAiSecurityWarning] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const localState = loadLocalSubjectScores(currentUser);
    setSavedAttempts(localState.map);
    setCompletedLessons(localState.done);
    setQuizReport(null);
    if (currentUser?.id || currentUser?.student_code) {
      api.getLessonAttempts(currentUser.id, currentUser.student_code).then((res) => {
        if (res?.attempts?.length) {
          const matching = res.attempts.filter(
            (a) => a.subject_key === subjectKey || a.subject_name === subject.name
          );
          const doneIndices = matching.map((a) => Number(a.lesson_index));
          if (doneIndices.length > 0) {
            setCompletedLessons((prev) => Array.from(new Set([...prev, ...doneIndices])));
            setSavedAttempts((prev) => {
              const next = { ...prev };
              matching.forEach((a) => {
                const idx = Number(a.lesson_index);
                if (!next[idx]) next[idx] = a;
              });
              return next;
            });
          }
        }
      });
    }
  }, [subjectKey, subject.name, currentUser]);

  const currentLesson = lessons[activeLessonIdx] || lessons[0];
  const activeAttempt = quizReport || savedAttempts[activeLessonIdx] || null;
  const isAiUnlocked = Boolean(activeAttempt);
  const maxUnlockedIdx = completedLessons.length > 0 ? Math.min(lessons.length - 1, Math.max(...completedLessons) + 1) : 0;

  const handleSelectLesson = (idx) => {
    if (idx > maxUnlockedIdx) return;
    setActiveLessonIdx(idx);
    setAnswers({});
    setQuizReport(null);
  };

  const handleSubmitQuiz = async () => {
    // Prevent retake if already completed
    if (savedAttempts[activeLessonIdx]) return;

    const qs = currentLesson.questions;
    const correctList = [];
    const wrongList = [];

    qs.forEach((q, idx) => {
      const chosenIdx = answers[idx];
      if (chosenIdx === q.correct) {
        correctList.push({
          index: idx + 1,
          question: q.q,
          chosen: q.options[chosenIdx],
          correct: q.options[q.correct],
          exp: q.exp,
        });
      } else {
        wrongList.push({
          index: idx + 1,
          question: q.q,
          chosen: chosenIdx !== undefined ? q.options[chosenIdx] : 'لم يتم الاختيار',
          correct: q.options[q.correct],
          exp: q.exp,
        });
      }
    });

    const score = correctList.length;
    const percentage = Math.round((score / qs.length) * 100);
    const certCode = 'CERT-' + Math.random().toString(36).substring(2, 9).toUpperCase();

    const reportObj = {
      student_id: currentUser?.id || null,
      student_code: currentUser?.student_code || null,
      subject_key: subjectKey,
      subject_name: subject.name,
      lesson_index: activeLessonIdx,
      lesson_title: currentLesson.title,
      score,
      total_questions: qs.length,
      percentage,
      correct_answers: correctList,
      wrong_answers: wrongList,
      certificate_code: certCode,
      date: new Date().toISOString(),
    };

    setQuizReport(reportObj);
    setSavedAttempts((prev) => ({ ...prev, [activeLessonIdx]: reportObj }));
    setCompletedLessons((prev) => Array.from(new Set([...prev, activeLessonIdx])));

    // Save locally per user/guest
    try {
      const saved = readScopedJson('ajyal_lesson_scores', currentUser, []);
      const alreadyLocal = saved.some(
        (s) =>
          ((s.subject_key || s.subject) === subjectKey || s.subject === subject.name) &&
          Number(s.lesson_index ?? 0) === activeLessonIdx
      );
      if (!alreadyLocal) {
        saved.push(reportObj);
        writeScopedJson('ajyal_lesson_scores', currentUser, saved);
      }
    } catch {}

    // Save to DB (awards +10 points on first completion)
    const dbRes = await api.submitLessonAttempt({
      ...reportObj,
      student_id: currentUser?.id || null,
      student_code: currentUser?.student_code || null,
    });

    if (onAddPoints && !dbRes?.already_completed) {
      onAddPoints(10, { skipDbSync: true });
    }
  };

  const handleAskLessonAi = async (e) => {
    e.preventDefault();
    const q = aiInput.trim();
    if (!q || aiLoading) return;

    // Security Engineer Guardrail on Client
    if (isUnsafeOrCodePrompt(q)) {
      setAiSecurityWarning('تنبيه أمني: هذا المساعد مخصص للشرح التعليمي والمناهج الدراسية فقط. غير مسموح بإدخال أوامر SQL أو JavaScript أو أي محاولات اختراق.');
      setAiInput('');
      return;
    }

    setAiSecurityWarning('');
    setAiMessages((prev) => [...prev, { sender: 'user', text: q }]);
    setAiInput('');
    setAiLoading(true);

    const studentName = currentUser?.name?.split(' ')[0] || 'يا بطل';
    const res = await api.askAi(q, studentName, subject.gradeLabel || 'المرحلة الدراسية', subject.name);
    if (res.blocked) {
      setAiSecurityWarning(res.reply);
    } else {
      setAiMessages((prev) => [...prev, { sender: 'ai', text: res.reply }]);
    }
    setAiLoading(false);
  };

  const printLessonCertificate = () => {
    if (!activeAttempt) return;
    printLuxuryCertificate({
      studentName: currentUser?.name || 'طالب منصة أجيال',
      studentCode: currentUser?.student_code || 'AJY-STUDENT',
      title: `إتمام ${currentLesson.title} - ${subject.name} (${subject.gradeLabel})`,
      subtitle: 'شهادة إتمام درس تفاعلي',
      scorePct: activeAttempt.percentage ?? activeAttempt.score ?? 0,
      certCode: activeAttempt.certificate_code || 'AJY-CERT',
    });
  };

  if (currentUser?.role === 'parent') {
    return (
      <section className="py-12 bg-slate-50 min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-lg w-full bg-white rounded-3xl p-7 border border-rose-200 shadow-lg text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900">الدروس والاختبارات مخصصة للطلاب فقط</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            حساب ولي الأمر مخصص لمتابعة مستوى الأبناء، عرض شهاداتهم، وتقرير الأسئلة التفصيلي من بوابة ولي الأمر فقط، ولا يمكنه دخول الدروس أو حل الاختبارات.
          </p>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8 sm:py-12 bg-slate-50 min-h-[80vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Back Button */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold text-xs sm:text-sm border border-slate-200 shadow-2xs transition"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للمناهج الدراسية</span>
          </button>

          <div className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200">
            الدروس المكتملة: {completedLessons.length} من {lessons.length}
          </div>
        </div>

        {/* Subject Banner */}
        <div className={`rounded-3xl p-6 sm:p-8 bg-gradient-to-r ${subject.color || 'from-emerald-600 to-teal-700'} text-white shadow-xl`}>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-block text-[11px] font-bold bg-white/20 px-3 py-1 rounded-full">
              {subject.gradeLabel}
            </span>
            <span className="inline-block text-[11px] font-bold bg-amber-400/25 border border-amber-300/40 px-3 py-1 rounded-full">
              {levelLabel}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">{subject.name}</h1>
          <p className="text-xs sm:text-sm text-white/90 mt-1 max-w-2xl">{subject.desc}</p>
        </div>

        {/* Progressive Lessons Stepper (Locked until previous completed) */}
        <div className="flex gap-2.5 overflow-x-auto pb-2">
          {lessons.map((lsn, idx) => {
            const isCompleted = completedLessons.includes(idx);
            const isLocked = idx > maxUnlockedIdx;
            const isActive = idx === activeLessonIdx;

            if (currentUser?.role === 'parent') {
    return (
      <section className="py-12 bg-slate-50 min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-lg w-full bg-white rounded-3xl p-7 border border-rose-200 shadow-lg text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900">الدروس والاختبارات مخصصة للطلاب فقط</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            حساب ولي الأمر مخصص لمتابعة مستوى الأبناء، عرض شهاداتهم، وتقرير الأسئلة التفصيلي من بوابة ولي الأمر فقط، ولا يمكنه دخول الدروس أو حل الاختبارات.
          </p>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </button>
        </div>
      </section>
    );
  }

  return (
              <button
                key={idx}
                disabled={isLocked}
                onClick={() => handleSelectLesson(idx)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap border transition ${
                  isActive
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                    : isLocked
                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                }`}
              >
                {isLocked ? (
                  <Lock className="w-3.5 h-3.5" />
                ) : isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <BookOpen className="w-3.5 h-3.5" />
                )}
                <span>الدرس {idx + 1}</span>
              </button>
            );
          })}
        </div>

        {/* Main 2-Column Workspace: Left = Lesson Explanation + 10-Q Quiz, Right = Secure AI Tutor */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Lesson & Quiz (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Topic Explanation */}
            <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold">
                <Lightbulb className="w-4 h-4" />
                <span>شرح موضوع الدرس</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">{currentLesson.title}</h2>
              <p className="text-xs sm:text-sm font-bold text-emerald-700 bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-100">
                {currentLesson.topic}
              </p>

              <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                {currentLesson.explanation.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <h3 className="text-xs font-black text-slate-800">أهم نقاط الدرس:</h3>
                <ul className="space-y-1.5 text-xs text-slate-700 list-disc list-inside">
                  {currentLesson.keyPoints.map((kp, i) => (
                    <li key={i}>{kp}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 10-Question Quiz OR Saved Report & Certificate (Single Attempt Only) */}
            {!activeAttempt ? (
              <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-lg font-black text-slate-900">اختبار الدرس (10 أسئلة • +10 نقاط)</h3>
                    <p className="text-xs text-slate-500">محاولة واحدة فقط: أجب عن جميع الأسئلة للحصول على النتيجة والشهادة وفتح الذكاء الاصطناعي</p>
                  </div>
                  <span className="text-xs font-bold bg-amber-100 text-amber-800 px-3 py-1 rounded-full">
                    {Object.keys(answers).length} / 10
                  </span>
                </div>

                <div className="space-y-5">
                  {currentLesson.questions.map((q, qIdx) => (
                    <div key={qIdx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <h4 className="text-sm font-bold text-slate-900">
                        {qIdx + 1}. {q.q}
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const selected = answers[qIdx] === oIdx;
                          if (currentUser?.role === 'parent') {
    return (
      <section className="py-12 bg-slate-50 min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-lg w-full bg-white rounded-3xl p-7 border border-rose-200 shadow-lg text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900">الدروس والاختبارات مخصصة للطلاب فقط</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            حساب ولي الأمر مخصص لمتابعة مستوى الأبناء، عرض شهاداتهم، وتقرير الأسئلة التفصيلي من بوابة ولي الأمر فقط، ولا يمكنه دخول الدروس أو حل الاختبارات.
          </p>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </button>
        </div>
      </section>
    );
  }

  return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                              className={`p-3 rounded-xl border text-right text-xs font-bold transition ${
                                selected
                                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={Object.keys(answers).length < currentLesson.questions.length}
                  onClick={handleSubmitQuiz}
                  className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-black text-sm shadow-md transition"
                >
                  {Object.keys(answers).length < currentLesson.questions.length
                    ? `أجب عن باقي الأسئلة (${currentLesson.questions.length - Object.keys(answers).length} متبقية)`
                    : 'إنهاء الاختبار وعرض التقرير والشهادة'}
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-5 sm:p-7 border border-emerald-200 shadow-md space-y-6">
                {/* Summary Banner */}
                <div className="text-center p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 space-y-2">
                  <Award className="w-12 h-12 text-amber-500 mx-auto" />
                  <h3 className="text-xl font-black text-slate-900">تقرير نتيجة الاختبار</h3>
                  <div className="text-3xl font-black text-emerald-700">
                    {activeAttempt.score} من {activeAttempt.total_questions || 10} ({activeAttempt.percentage}%)
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black border border-amber-200">
                    <span>+10 نقاط تم حفظها في ملفك الشخصي</span>
                  </div>
                  <p className="text-xs text-slate-600 font-bold">
                    تم اجتياز هذا الاختبار وحفظ نتيجتك بنجاح (لا يمكن إعادة المحاولة) • تم فتح المعلم الذكي فيلو لمساعدتك!
                  </p>

                  <div className="pt-3 flex flex-wrap justify-center gap-3">
                    <button
                      onClick={printLessonCertificate}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition"
                    >
                      <Download className="w-4 h-4" />
                      <span>تحميل شهادة إتمام الدرس</span>
                    </button>

                    {activeLessonIdx + 1 < lessons.length && (
                      <button
                        onClick={() => handleSelectLesson(activeLessonIdx + 1)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs shadow-sm transition"
                      >
                        <span>الانتقال إلى الدرس {activeLessonIdx + 2} (مفتوح الآن)</span>
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Correct Answers List */}
                <div className="space-y-2">
                  <h4 className="text-sm font-black text-emerald-700 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>الإجابات الصحيحة ({(activeAttempt.correct_answers || []).length})</span>
                  </h4>
                  <div className="space-y-2">
                    {(activeAttempt.correct_answers || []).map((item, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs">
                        <div className="font-bold text-slate-900">{item.question}</div>
                        <div className="text-emerald-700 font-bold mt-0.5">إجابتك: {item.chosen}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Wrong Answers List */}
                {(activeAttempt.wrong_answers || []).length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-black text-rose-700 flex items-center gap-1.5">
                      <XCircle className="w-4 h-4" />
                      <span>الإجابات الخاطئة للمراجعة ({activeAttempt.wrong_answers.length})</span>
                    </h4>
                    <div className="space-y-2">
                      {activeAttempt.wrong_answers.map((item, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-rose-50/70 border border-rose-200 text-xs space-y-1">
                          <div className="font-bold text-slate-900">{item.question}</div>
                          <div className="text-rose-700">إجابتك: {item.chosen}</div>
                          <div className="text-emerald-700 font-bold">الإجابة الصحيحة: {item.correct}</div>
                          <div className="text-slate-600">{item.exp}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Embedded Educational-Only AI Tutor (Locked until lesson quiz is completed!) */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-emerald-200 shadow-md overflow-hidden sticky top-24">
            <div className="p-4 bg-gradient-to-r from-emerald-700 to-teal-800 text-white flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black">اسأل المعلم الذكي فيلو AI</h3>
                  <p className="text-[10px] text-emerald-100">للشرح التعليمي والمناهج الدراسية فقط</p>
                </div>
              </div>
              {!isAiUnlocked && <Lock className="w-4 h-4 text-amber-300 flex-shrink-0" />}
            </div>

            {!isAiUnlocked ? (
              <div className="p-6 text-center space-y-3 bg-slate-50">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
                  <Lock className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-black text-slate-900">المعلم الذكي مقفل حتى إتمام الاختبار</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  أكمل اختبار الدرس المكون من 10 أسئلة أولاً لتظهر نتيجتك وتحصل على +10 نقاط، وسيُفتح لك المعلم الذكي فيلو فوراً لمناقشة إجاباتك وشرح أي نقطة!
                </p>
              </div>
            ) : (
              <>
                <div className="p-4 space-y-3 max-h-80 overflow-y-auto bg-slate-50">
                  {aiMessages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-2xl text-xs leading-relaxed ${
                        m.sender === 'user'
                          ? 'bg-emerald-600 text-white mr-6'
                          : 'bg-white text-slate-800 border border-slate-200 ml-6'
                      }`}
                    >
                      {m.text}
                    </div>
                  ))}
                  {aiLoading && (
                    <div className="text-xs text-slate-400 font-bold">فيلو يجهز الشرح المبسط...</div>
                  )}
                </div>

                {aiSecurityWarning && (
                  <div className="mx-3 mt-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold flex items-start gap-1.5">
                    <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{aiSecurityWarning}</span>
                  </div>
                )}

                <form onSubmit={handleAskLessonAi} className="p-3 bg-white border-t border-slate-200 flex gap-2">
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="اسأل فيلو عن أي نقطة في الدرس..."
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs focus:outline-none focus:border-emerald-600"
                  />
                  <button
                    type="submit"
                    disabled={aiLoading}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
