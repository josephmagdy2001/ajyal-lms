import React, { useState, useEffect } from 'react';
import { readScopedJson, writeScopedJson } from '../utils/userStorage';
import { 
  BookOpen, 
  Sparkles, 
  Calculator, 
  Atom, 
  Globe, 
  Cpu, 
  Languages, 
  FlaskConical, 
  Sigma, 
  Zap, 
  Compass, 
  CheckCircle, 
  Play, 
  X, 
  Award,
  ChevronLeft,
  Filter,
  UserCheck
} from 'lucide-react';

export default function CurriculumSection({ currentUser, onOpenAuth, onOpenAi, onAddPoints, onSelectSubject }) {
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [parentNotice, setParentNotice] = useState('');
  const [activeModalSubject, setActiveModalSubject] = useState(null);
  const [selectedLessonIndex, setSelectedLessonIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [dbLessons, setDbLessons] = useState({});

  // Auto-filter to student's registered grade if logged in
  useEffect(() => {
    if (currentUser && currentUser.role === 'student' && currentUser.grade) {
      setSelectedGrade(currentUser.grade);
    }
  }, [currentUser]);

  const grades = [
    { id: 'all', label: 'جميع الصفوف الدراسية' },
    { id: 'kg1', label: 'روضة أولى (KG 1)' },
    { id: 'kg2', label: 'روضة ثانية (KG 2)' },
    { id: 'primary_1', label: 'أولى ابتدائي' },
    { id: 'primary_2', label: 'تانية ابتدائي' },
    { id: 'primary_3', label: 'تالتة ابتدائي' },
    { id: 'primary_4', label: 'رابعة ابتدائي' },
    { id: 'primary_5', label: 'خامسة ابتدائي' },
    { id: 'primary_6', label: 'سادسة ابتدائي' },
    { id: 'prep_1', label: 'أولى إعدادي' },
    { id: 'prep_2', label: 'تانية إعدادي' },
    { id: 'prep_3', label: 'تالتة إعدادي' },
    { id: 'sec_1', label: 'أولى ثانوي' },
    { id: 'sec_2', label: 'تانية ثانوي' },
    { id: 'sec_3', label: 'تالتة ثانوي (شهادة)' },
  ];

  // Helper to generate 6 dedicated subjects per grade
  const generateSubjectsForGrade = (gradeId, gradeLabel, stage) => {
    if (gradeId === 'kg1') {
      return [
        { id: 'kg1_1', gradeId, gradeLabel, stage, name: 'حروف الهجاء والكلمات المصورة', icon: Sparkles, color: 'from-emerald-500 to-teal-600', lessonsCount: 14, desc: 'التعرف على الحروف بالأناشيد والرسم وتكوين الكلمات الأولى' },
        { id: 'kg1_2', gradeId, gradeLabel, stage, name: 'الرياضيات والعد التأسيسي', icon: Calculator, color: 'from-amber-500 to-orange-600', lessonsCount: 12, desc: 'العد بالأشكال والمجموعات والعمليات البسيطة وتنمية التفكير' },
        { id: 'kg1_3', gradeId, gradeLabel, stage, name: 'اللغة الإنجليزية والأصوات الأولى', icon: Languages, color: 'from-blue-500 to-indigo-600', lessonsCount: 14, desc: 'الحروف الإنجليزية، النطق الصحيح، والكلمات اليومية المصورة' },
        { id: 'kg1_4', gradeId, gradeLabel, stage, name: 'استكشاف الطبيعة والحيوانات', icon: Globe, color: 'from-teal-600 to-emerald-700', lessonsCount: 10, desc: 'الكائنات الحية، الفصول الأربعة، والنظافة الشخصية' },
        { id: 'kg1_5', gradeId, gradeLabel, stage, name: 'السلوكيات الإيجابية والآداب', icon: Award, color: 'from-purple-500 to-pink-600', lessonsCount: 10, desc: 'القيم الأخلاقية، التعاون مع الزملاء، والآداب العامة' },
        { id: 'kg1_6', gradeId, gradeLabel, stage, name: 'ألعاب المكعبات والذكاء البصري', icon: Zap, color: 'from-rose-500 to-red-600', lessonsCount: 10, desc: 'توصيل ومطابقة الأنماط وحل الألغاز وتوسيع مدارك الطفل' },
      ];
    }

    if (gradeId === 'kg2') {
      return [
        { id: 'kg2_1', gradeId, gradeLabel, stage, name: 'القراءة والتعبير اللغوي المبكر', icon: Sparkles, color: 'from-emerald-600 to-teal-700', lessonsCount: 16, desc: 'تركيب الجمل البسيطة، التهجئة الصحيحة، والقصص التفاعلية' },
        { id: 'kg2_2', gradeId, gradeLabel, stage, name: 'الجمع والطرح التفاعلي والمنطق', icon: Calculator, color: 'from-amber-600 to-orange-700', lessonsCount: 14, desc: 'مقارنة الأعداد، الترتيب التصاعدي، ومسائل الجمع المصورة' },
        { id: 'kg2_3', gradeId, gradeLabel, stage, name: 'English Connect Phonics', icon: Languages, color: 'from-blue-600 to-indigo-700', lessonsCount: 14, desc: 'Phonics sounds, short vowels, vocabulary & simple sentences' },
        { id: 'kg2_4', gradeId, gradeLabel, stage, name: 'تجارب العلوم المرحة للأطفال', icon: Globe, color: 'from-teal-600 to-emerald-800', lessonsCount: 12, desc: 'الماء، الهواء، النباتات، وحواس الإنسان الخمس' },
        { id: 'kg2_5', gradeId, gradeLabel, stage, name: 'بناء الشخصية والتربية الإيجابية', icon: Award, color: 'from-purple-600 to-pink-700', lessonsCount: 10, desc: 'الاعتماد على النفس، الثقة، ومساعدة الآخرين' },
        { id: 'kg2_6', gradeId, gradeLabel, stage, name: 'حل الألغاز والأنماط الذكية', icon: Zap, color: 'from-rose-600 to-red-700', lessonsCount: 10, desc: 'تمارين قوة الملاحظة، المتاهات، والتفكير الإبداعي' },
      ];
    }

    if (gradeId.startsWith('primary')) {
      return [
        { id: `${gradeId}_1`, gradeId, gradeLabel, stage: 'primary', name: 'اللغة العربية والتواصل', icon: BookOpen, color: 'from-emerald-600 to-teal-700', lessonsCount: 16, desc: 'نصوص القراءة، الإملاء، وأساسيات القواعد والنحو' },
        { id: `${gradeId}_2`, gradeId, gradeLabel, stage: 'primary', name: 'الرياضيات والعمليات الحسابية', icon: Calculator, color: 'from-blue-600 to-indigo-700', lessonsCount: 18, desc: 'العمليات الحسابية، القياس، والكسور والهندسة' },
        { id: `${gradeId}_3`, gradeId, gradeLabel, stage: 'primary', name: 'اللغة الإنجليزية (Connect)', icon: Languages, color: 'from-amber-500 to-orange-600', lessonsCount: 14, desc: 'Grammar, Phonics, Story reading & Writing' },
        { id: `${gradeId}_4`, gradeId, gradeLabel, stage: 'primary', name: 'العلوم واستكشاف الطبيعة والبيئة', icon: Atom, color: 'from-teal-500 to-emerald-600', lessonsCount: 12, desc: 'الكائنات الحية، المادة، والطاقة والتكيف' },
        { id: `${gradeId}_5`, gradeId, gradeLabel, stage: 'primary', name: 'الدراسات الاجتماعية وتاريخ مصر', icon: Globe, color: 'from-purple-600 to-indigo-800', lessonsCount: 12, desc: 'تاريخ مصر العظيم وجغرافية محافظاتنا' },
        { id: `${gradeId}_6`, gradeId, gradeLabel, stage: 'primary', name: 'تكنولوجيا المعلومات والاتصالات (ICT)', icon: Cpu, color: 'from-cyan-600 to-blue-700', lessonsCount: 10, desc: 'مهارات الحاسب، الأمان الرقمي، والبرمجة' },
      ];
    }

    if (gradeId.startsWith('prep')) {
      return [
        { id: `${gradeId}_1`, gradeId, gradeLabel, stage: 'prep', name: 'اللغة العربية والقصة والنصوص', icon: BookOpen, color: 'from-emerald-600 to-teal-700', lessonsCount: 20, desc: 'النصوص الأدبية والنحو التحليلي وقصة الكفاح' },
        { id: `${gradeId}_2`, gradeId, gradeLabel, stage: 'prep', name: 'الجبر والإحصاء والهندسة', icon: Sigma, color: 'from-blue-600 to-indigo-700', lessonsCount: 22, desc: 'المعادلات، التحليل الرياضي، ونظريات الهندسة' },
        { id: `${gradeId}_3`, gradeId, gradeLabel, stage: 'prep', name: 'اللغة الإنجليزية المتقدمة', icon: Languages, color: 'from-amber-500 to-orange-600', lessonsCount: 16, desc: 'Reading comprehension, tenses & vocabulary' },
        { id: `${gradeId}_4`, gradeId, gradeLabel, stage: 'prep', name: 'العلوم العامة والتفاعلات الكيميائية', icon: FlaskConical, color: 'from-teal-600 to-emerald-800', lessonsCount: 16, desc: 'التفاعلات الكيميائية، القوى والحركة، والفلك' },
        { id: `${gradeId}_5`, gradeId, gradeLabel, stage: 'prep', name: 'الدراسات وجغرافية العالم والتاريخ', icon: Globe, color: 'from-purple-600 to-pink-700', lessonsCount: 14, desc: 'تضاريس العالم، وتاريخ مصر الحديث والمعاصر' },
        { id: `${gradeId}_6`, gradeId, gradeLabel, stage: 'prep', name: 'الحاسب الآلي وتطوير الخوارزميات', icon: Cpu, color: 'from-cyan-600 to-blue-800', lessonsCount: 12, desc: 'مبادئ البرمجة وتصميم المواقع وتدفق البيانات' },
      ];
    }

    // Secondary
    return [
      { id: `${gradeId}_1`, gradeId, gradeLabel, stage: 'secondary', name: 'اللغة العربية والبلاغة والأدب', icon: BookOpen, color: 'from-emerald-700 to-teal-900', lessonsCount: 24, desc: 'البلاغة، الأدب، النحو المتقدم، والنصوص المتحررة' },
      { id: `${gradeId}_2`, gradeId, gradeLabel, stage: 'secondary', name: 'الرياضيات البحتة والتفاضل والتكامل', icon: Sigma, color: 'from-blue-600 to-indigo-800', lessonsCount: 26, desc: 'التفاضل والتكامل، الجبر الفراغي، والميكانيكا' },
      { id: `${gradeId}_3`, gradeId, gradeLabel, stage: 'secondary', name: 'الفيزياء الحديثة والميكانيكا', icon: Atom, color: 'from-amber-600 to-orange-700', lessonsCount: 20, desc: 'الكهربية والتيار، المغناطيسية، والفيزياء الحديثة' },
      { id: `${gradeId}_4`, gradeId, gradeLabel, stage: 'secondary', name: 'الكيمياء العامة والعضوية', icon: FlaskConical, color: 'from-teal-600 to-emerald-700', lessonsCount: 20, desc: 'الجدول الدوري، الاتزان الكيميائي، والهيدروكربونات' },
      { id: `${gradeId}_5`, gradeId, gradeLabel, stage: 'secondary', name: 'الأحياء والبيولوجيا الجزيئية', icon: Compass, color: 'from-purple-600 to-indigo-900', lessonsCount: 18, desc: 'البيولوجيا الجزيئية (DNA)، المناعة، وعلوم الأرض' },
      { id: `${gradeId}_6`, gradeId, gradeLabel, stage: 'secondary', name: 'اللغة الأجنبية الأولى (English)', icon: Languages, color: 'from-cyan-600 to-blue-800', lessonsCount: 18, desc: 'Advanced grammar, composition & critical reading' },
    ];
  };

  // Build all 6-subject sets across all grades
  const allSubjects = grades
    .filter(g => g.id !== 'all')
    .flatMap(g => generateSubjectsForGrade(g.id, g.label, g.id.startsWith('kg') ? 'kg' : g.id.startsWith('primary') ? 'primary' : g.id.startsWith('prep') ? 'prep' : 'secondary'));

  // Multi-stage curated showcase when "all" is selected: No duplicate names, balanced across all stages
  const showcaseSubjects = [
    { id: 'sc_1', gradeId: 'kg1', gradeLabel: 'روضة أولى (KG 1)', stage: 'kg', name: 'حروف الهجاء والكلمات المصورة', icon: Sparkles, color: 'from-emerald-500 to-teal-600', lessonsCount: 14, desc: 'التعرف على الحروف بالأناشيد والرسم وتكوين الكلمات الأولى' },
    { id: 'sc_2', gradeId: 'kg2', gradeLabel: 'روضة ثانية (KG 2)', stage: 'kg', name: 'الجمع والطرح التفاعلي والمنطق', icon: Calculator, color: 'from-amber-600 to-orange-700', lessonsCount: 14, desc: 'مقارنة الأعداد، الترتيب، والعمليات الحسابية للأطفال' },
    { id: 'sc_3', gradeId: 'primary_1', gradeLabel: 'أولى ابتدائي', stage: 'primary', name: 'اللغة العربية والقراءة التأسيسية', icon: BookOpen, color: 'from-emerald-600 to-teal-700', lessonsCount: 16, desc: 'قصص القراءة، الإملاء، وتكوين الجمل الصحيحة' },
    { id: 'sc_4', gradeId: 'primary_2', gradeLabel: 'تانية ابتدائي', stage: 'primary', name: 'الرياضيات والأشكال الهندسية', icon: Calculator, color: 'from-blue-600 to-indigo-700', lessonsCount: 18, desc: 'جدول الضرب، القياس، والأنماط الهندسية' },
    { id: 'sc_5', gradeId: 'primary_3', gradeLabel: 'تالتة ابتدائي', stage: 'primary', name: 'English Connect Phonics', icon: Languages, color: 'from-amber-500 to-orange-600', lessonsCount: 14, desc: 'Grammar, Phonics, Story reading & Writing' },
    { id: 'sc_6', gradeId: 'primary_4', gradeLabel: 'رابعة ابتدائي', stage: 'primary', name: 'العلوم واستكشاف الطبيعة والبيئة', icon: Atom, color: 'from-teal-500 to-emerald-600', lessonsCount: 12, desc: 'التكيف والبقاء، الضوء، ومصادر الطاقة' },
    { id: 'sc_7', gradeId: 'primary_5', gradeLabel: 'خامسة ابتدائي', stage: 'primary', name: 'الدراسات الاجتماعية وتاريخ مصر', icon: Globe, color: 'from-purple-600 to-indigo-800', lessonsCount: 12, desc: 'تاريخ مصر والحضارة الفرعونية والموارد المائية' },
    { id: 'sc_8', gradeId: 'primary_6', gradeLabel: 'سادسة ابتدائي', stage: 'primary', name: 'تكنولوجيا المعلومات والاتصالات (ICT)', icon: Cpu, color: 'from-cyan-600 to-blue-700', lessonsCount: 10, desc: 'الأمن السيبراني، الذكاء الاصطناعي، ومعالجة البيانات' },
    { id: 'sc_9', gradeId: 'prep_1', gradeLabel: 'أولى إعدادي', stage: 'prep', name: 'الجبر والإحصاء والأنماط', icon: Sigma, color: 'from-blue-600 to-indigo-700', lessonsCount: 22, desc: 'الأعداد النسبية، الحدود الجبرية، والإحصاء' },
    { id: 'sc_10', gradeId: 'prep_2', gradeLabel: 'تانية إعدادي', stage: 'prep', name: 'العلوم العامة والتفاعلات الكيميائية', icon: FlaskConical, color: 'from-teal-600 to-emerald-800', lessonsCount: 16, desc: 'تدرج خواص العناصر والماء وطبقات الغلاف الجوي' },
    { id: 'sc_11', gradeId: 'prep_3', gradeLabel: 'تالتة إعدادي', stage: 'prep', name: 'الدراسات وجغرافية العالم والتاريخ', icon: Globe, color: 'from-purple-600 to-pink-700', lessonsCount: 14, desc: 'تضاريس العالم، وتاريخ مصر الحديث والمعاصر' },
    { id: 'sc_12', gradeId: 'sec_1', gradeLabel: 'أولى ثانوي', stage: 'secondary', name: 'الفيزياء الحديثة والميكانيكا', icon: Atom, color: 'from-amber-600 to-orange-700', lessonsCount: 20, desc: 'الكميات الفيزيائية، الحركة، وقوانين نيوتن' },
    { id: 'sc_13', gradeId: 'sec_2', gradeLabel: 'تانية ثانوي', stage: 'secondary', name: 'الكيمياء العامة والعضوية', icon: FlaskConical, color: 'from-teal-600 to-emerald-700', lessonsCount: 20, desc: 'بنية الذرة، الروابط الكيميائية، والجدول الدوري' },
    { id: 'sc_14', gradeId: 'sec_3', gradeLabel: 'تالتة ثانوي (شهادة)', stage: 'secondary', name: 'الرياضيات البحتة والتفاضل والتكامل', icon: Sigma, color: 'from-blue-600 to-indigo-800', lessonsCount: 26, desc: 'تفاضل وتكامل الدوال، الهندسة الفراغية، والجبر المتقدم' },
  ];

  // Filter logic: If grade selected, show strictly its 6 subjects. If "all", show 9 diverse showcase cards across all stages!
  const displayedSubjects = selectedGrade === 'all'
    ? showcaseSubjects.slice(0, 9)
    : allSubjects.filter(s => s.gradeId === selectedGrade);

  // Fetch database lessons on load
  useEffect(() => {
    fetch('/api/curriculum')
      .then(r => r.json())
      .then(data => {
        if (data && data.success && Array.isArray(data.subjects)) {
          const map = {};
          data.subjects.forEach(s => {
            if (s.name && s.lessons && s.lessons.length > 0) {
              map[s.name] = s.lessons;
            }
          });
          setDbLessons(map);
        }
      })
      .catch(() => {});
  }, []);

  const openLesson = (subject) => {
    // If not logged in, prompt registration / login
    if (!currentUser) {
      onOpenAuth('register');
      return;
    }

    if (currentUser.role === 'parent') {
      setParentNotice('قسم الدروس والاختبارات مخصص للطلاب فقط. يمكنك متابعة دروس ابنك ونتائجه من بوابة ولي الأمر.');
      setTimeout(() => setParentNotice(''), 5000);
      return;
    }

    if (onSelectSubject) {
      onSelectSubject(subject);
      return;
    }

    const lessonsList = (dbLessons[subject.name] && dbLessons[subject.name].length > 0)
      ? dbLessons[subject.name]
      : [
          {
            id: 1,
            title: `الدرس الأول: مدخل وتأسيس في ${subject.name}`,
            summary: 'استكشاف الأفكار الجوهرية بأسلوب مشوق وتطبيقات واقعية ومبسطة.',
            content_steps: [
              { icon: 'Lightbulb', text: 'فهم الفكرة الأساسية وربطها بالتطبيقات الواقعية.' },
              { icon: 'Sparkles', text: 'شرح تفاعلي خطوة بخطوة مع فيلو AI لتبسيط المفاهيم.' },
              { icon: 'CheckCircle', text: 'حل تدريب عملي مباشر لقياس مدى الاستيعاب.' }
            ],
            quiz_data: {
              question: `ما هي أهم قاعدة لتفوق الطالب في مادة (${subject.name})؟`,
              options: [
                'الفهم العميق وحل التمارين التفاعلية بانتظام',
                'الحفظ الآلي دون فهم',
                'تجاهل التطبيق العملي'
              ],
              correct: 0,
              explanation: 'ممتاز! الفهم والممارسة المستمرة يضمنان لك الدرجة النهائية.'
            },
            points: 25
          },
          {
            id: 2,
            title: `الدرس الثاني: مفاهيم وتدريبات المستوى الثاني في ${subject.name}`,
            summary: 'تطبيقات على المسائل والأفكار الذكية مع نماذج قياس الأداء.',
            content_steps: [
              { icon: 'Lightbulb', text: 'استنتاج العلاقات بين القواعد المختلفة في المنهج.' },
              { icon: 'Sparkles', text: 'خطوات إرشادية لحل التمارين الذكية بدون أخطاء.' }
            ],
            quiz_data: {
              question: `كيف تتأكد من إتقانك لأفكار هذا الدرس؟`,
              options: [
                'بحل الاختبار الذكي ومراجعة الشرح مع فيلو AI',
                'بقراءة الدرس مرة واحدة سريعة',
                'بالاعتماد على التخمين'
              ],
              correct: 0,
              explanation: 'رائع جداً! الاختبارات الذكية والمراجعة هي طريق الإتقان.'
            },
            points: 30
          },
          {
            id: 3,
            title: `الدرس الثالث: اختبار التميز والشهادة في ${subject.name}`,
            summary: 'تحدي الإتقان للحصول على التقدير والشهادة المعتمدة.',
            content_steps: [
              { icon: 'Lightbulb', text: 'مراجعة ختامية شاملة لكل محاور المنهج.' },
              { icon: 'Sparkles', text: 'التقييم الشامل لقياس الجاهزية للشهادة الدراسية.' }
            ],
            quiz_data: {
              question: `ما هو المعيار المعتمد للحصول على الشهادة بتقدير امتياز؟`,
              options: [
                'اجتياز التقييمات والحصول على نسبة تفوق أعلى من 85%',
                'عدم حل الواجبات',
                'تخطي الأسئلة'
              ],
              correct: 0,
              explanation: 'أحسنت! التفوق بنسبة أعلى من 85% يمنحك شهادة الامتياز.'
            },
            points: 35
          }
        ];

    setActiveModalSubject({
      ...subject,
      lessons: lessonsList
    });
    setSelectedLessonIndex(0);
    setQuizAnswer(null);
    setQuizSubmitted(false);
  };

  return (
    <section id="curriculum" className="py-14 sm:py-20 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12 space-y-3">
          {parentNotice && (
            <div className="mb-3 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold shadow-sm">
              {parentNotice}
            </div>
          )}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
            <BookOpen className="w-4 h-4 text-emerald-700" />
            <span>المناهج الدراسية المصرية المعتمدة</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
            المناهج التخصصية لكل صف دراسي 
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
            {currentUser && currentUser.role === 'student' && currentUser.grade ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                <UserCheck className="w-4 h-4" />
                <span>تم تخصيص المواد الخاصة بصفك الدراسي تلقائياً ({grades.find(g => g.id === currentUser.grade)?.label || currentUser.grade})</span>
              </span>
            ) : (
              'اختر صفك الدراسي لعرض المواد المعتمدة مع الدروس التفاعلية والاختبارات الفورية.'
            )}
          </p>

          {/* Grades Filter Dropdown / Horizontal Scroll */}
          <div className="flex items-center justify-center gap-2 pt-2 overflow-x-auto pb-2">
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 shadow-2xs"
            >
              {grades.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Subjects Grid - Mobile: strictly 2 cards per row (grid-cols-2), Tablet/Desktop: 2 and 3 cols */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
          {displayedSubjects.map((sub) => {
            const Icon = sub.icon;
            return (
              <div
                key={sub.id}
                onClick={() => openLesson(sub)}
                className="group bg-slate-50 hover:bg-white rounded-xl sm:rounded-2xl p-2.5 sm:p-5 border border-slate-200 hover:border-emerald-500 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between min-h-[130px] sm:min-h-auto"
              >
                <div>
                  <div className="flex items-center justify-between mb-2 sm:mb-3">
                    <div className={`w-8 h-8 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-gradient-to-br ${sub.color} text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform flex-shrink-0`}>
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <span className="text-[8px] sm:text-[10px] font-bold text-slate-500 bg-white px-1 sm:px-2.5 py-0.5 sm:py-1 rounded-md sm:rounded-lg border border-slate-200 text-left leading-tight max-w-[70px] sm:max-w-none">
                      {sub.gradeLabel}
                    </span>
                  </div>

                  <h3 className="text-[11px] sm:text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition mb-0.5 sm:mb-1 leading-snug">
                    {sub.name}
                  </h3>

                  <p className="hidden sm:block text-[10px] sm:text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {sub.desc}
                  </p>
                </div>

                <div className="mt-2 sm:mt-4 pt-2 sm:pt-3 border-t border-slate-200/70 flex items-center justify-between text-[10px] sm:text-xs font-bold">
                  <span className="text-slate-400 font-medium">
                    {sub.lessonsCount} درس
                  </span>
                  <span className="text-emerald-700 flex items-center gap-0.5 sm:gap-1 group-hover:translate-x-[-2px] transition-transform">
                    <span className="hidden sm:inline">استكشف المنهج</span>
                    <span className="sm:hidden">ابدأ</span>
                    <ChevronLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Subject Modal */}
      {activeModalSubject && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className={`p-5 bg-gradient-to-r ${activeModalSubject.color} text-white flex items-center justify-between`}>
              <div>
                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold">
                  {activeModalSubject.gradeLabel}
                </span>
                <h3 className="text-base sm:text-lg font-bold mt-1">
                  {activeModalSubject.name}
                </h3>
              </div>
              <button
                onClick={() => setActiveModalSubject(null)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {/* Lesson Selector Pills */}
              {activeModalSubject.lessons && activeModalSubject.lessons.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {activeModalSubject.lessons.map((lsn, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSelectedLessonIndex(idx);
                        setQuizAnswer(null);
                        setQuizSubmitted(false);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                        selectedLessonIndex === idx
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {lsn.title.split(':')[0] || `الدرس ${idx + 1}`}
                    </button>
                  ))}
                </div>
              )}

              {(() => {
                const curLesson = (activeModalSubject.lessons && activeModalSubject.lessons[selectedLessonIndex]) || {};
                const steps = curLesson.content_steps || [];
                const quiz = curLesson.quiz_data || {};

                return (
                  <>
                    <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-100 text-xs text-emerald-900 font-medium leading-relaxed">
                      <h4 className="font-bold text-sm mb-1">{curLesson.title}</h4>
                      <p className="text-slate-600">{curLesson.summary}</p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-700">خطوات التعلم في هذا الدرس:</h4>
                      <ul className="space-y-1.5 text-xs text-slate-600 list-disc list-inside">
                        {steps.map((st, i) => (
                          <li key={i}>{typeof st === 'string' ? st : st.text}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Quiz */}
                    {quiz.question && (
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[11px] font-bold text-amber-600">
                            تحدي الفهم السريع (+{curLesson.points || 20} نقطة)
                          </span>
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                            احتساب درجات وشهادة
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-800 mb-2.5">
                          {quiz.question}
                        </p>

                        <div className="space-y-2">
                          {quiz.options && quiz.options.map((opt, oIdx) => (
                            <button
                              key={oIdx}
                              onClick={() => {
                                if (quizSubmitted) return;
                                setQuizAnswer(oIdx);
                                setQuizSubmitted(true);
                                const isCorrect = oIdx === quiz.correct;
                                if (isCorrect && onAddPoints) {
                                  onAddPoints(curLesson.points || 20);
                                }
                                // Record activity in scoped localStorage for certificate calculation
                                try {
                                  const saved = readScopedJson('ajyal_lesson_scores', currentUser, []);
                                  saved.push({
                                    subject: activeModalSubject.name,
                                    lesson: curLesson.title,
                                    score: isCorrect ? 100 : 50,
                                    date: new Date().toISOString()
                                  });
                                  writeScopedJson('ajyal_lesson_scores', currentUser, saved);
                                } catch (e) {}
                              }}
                              className={`w-full text-right p-2.5 rounded-xl text-xs font-bold border transition ${
                                quizSubmitted && oIdx === quiz.correct
                                  ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                                  : quizAnswer === oIdx
                                  ? 'bg-rose-50 border-rose-300 text-rose-800'
                                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>

                        {quizSubmitted && (
                          <div className="mt-2.5 p-2 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 font-bold">
                            {quizAnswer === quiz.correct ? 'إجابة صحيحة وممتازة! تم إضافة الدرجات إلى ملفك الشخصي للحصول على الشهادة' : 'إجابة تحتاج لمراجعة! يمكنك إعادة قراءة خطوات الدرس'}
                            <p className="text-[11px] font-normal text-slate-600 mt-1">{quiz.explanation}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

          </div>
        </div>
      )}

    </section>
  );
}
