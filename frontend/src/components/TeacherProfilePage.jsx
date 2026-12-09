import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Star,
  Users
} from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faWhatsapp,
  faFacebookF,
  faInstagram,
  faYoutube,
  faTelegramPlane
} from '@fortawesome/free-brands-svg-icons';

function buildTeacherDetails(teacher) {
  const cleanHandle = (teacher.name || 'teacher')
    .replace(/[^\u0600-\u06FFa-zA-Z0-9]+/g, '')
    .slice(0, 12);
  const indexSeed = (teacher.name || '').length % 5;

  const phoneNumbers = [
    '01024589631',
    '01148752369',
    '01236985412',
    '01554789632',
    '01098745612',
  ];
  const phone = phoneNumbers[indexSeed];

  return {
    ...teacher,
    phone,
    email: `support.${indexSeed + 1}@ajyal.edu.eg`,
    rating: (4.8 + (indexSeed % 2) * 0.1).toFixed(1),
    studentsHelped: 420 + indexSeed * 135,
    responseTime: 'خلال 15 - 30 دقيقة',
    supportHours: 'يومياً من 4:00 عصراً حتى 10:00 مساءً',
    stages: ['المرحلة الابتدائية', 'المرحلة الإعدادية', 'المرحلة الثانوية'],
    bio: `${teacher.name} متخصص في ${teacher.subject} (${teacher.badge})، يقدّم شرحاً مبسطاً ومتدرجاً للطلاب مع متابعة مستمرة لحل الواجبات والاختبارات التدريبية وتجهيز الطالب للامتحانات بثقة كاملة.`,
    helpTopics: [
      'شرح الدروس الصعبة خطوة بخطوة',
      'مراجعة وحل أسئلة الاختبارات النهائية',
      'متابعة الواجبات الأسبوعية وتصحيح الأخطاء',
      'تأسيس المهارات الأساسية قبل الامتحان'
    ],
    socials: [
      {
        label: 'واتساب',
        handle: `+20 ${phone}`,
        href: `https://wa.me/20${phone.slice(1)}`,
        icon: faWhatsapp,
        bg: 'bg-emerald-600 hover:bg-emerald-700 text-white'
      },
      {
        label: 'فيسبوك',
        handle: `fb.com/ajyal.${cleanHandle || 'teacher'}`,
        href: 'https://www.facebook.com',
        icon: faFacebookF,
        bg: 'bg-blue-600 hover:bg-blue-700 text-white'
      },
      {
        label: 'إنستجرام',
        handle: `@ajyal_academy`,
        href: 'https://www.instagram.com',
        icon: faInstagram,
        bg: 'bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white'
      },
      {
        label: 'يوتيوب',
        handle: 'شروحات أجيال',
        href: 'https://www.youtube.com',
        icon: faYoutube,
        bg: 'bg-red-600 hover:bg-red-700 text-white'
      },
      {
        label: 'تليجرام',
        handle: '@AjyalSupport',
        href: 'https://t.me',
        icon: faTelegramPlane,
        bg: 'bg-sky-500 hover:bg-sky-600 text-white'
      }
    ]
  };
}

export default function TeacherProfilePage({ teacher, currentUser, onBack }) {
  const details = buildTeacherDetails(teacher);
  const [imgError, setImgError] = useState(false);
  const [studentMsg, setStudentMsg] = useState('');
  const [selectedTopic, setSelectedTopic] = useState(details.helpTopics[0]);
  const [sentNotice, setSentNotice] = useState('');

  const handleSendHelpRequest = (e) => {
    e.preventDefault();
    if (!studentMsg.trim()) return;
    setSentNotice(
      `تم إرسال طلب المساعدة إلى ${details.name} بنجاح! سيتواصل معك المعلم قريباً (${details.responseTime}).`
    );
    setStudentMsg('');
  };

  return (
    <section className="py-6 sm:py-10 bg-slate-50 min-h-[80vh]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Back Button */}
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold text-xs sm:text-sm border border-slate-200 shadow-2xs transition"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى قائمة المعلمين</span>
          </button>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] sm:text-xs font-bold border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>معلم معتمد متاح للمساعدة</span>
          </span>
        </div>

        {/* Hero Profile Card */}
        <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white p-5 sm:p-8 shadow-xl overflow-hidden">
          <div className="absolute -top-16 -left-16 w-56 h-56 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -right-16 w-56 h-56 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-7 text-center sm:text-right">
            <div className={`w-24 h-24 sm:w-32 sm:h-32 rounded-3xl bg-gradient-to-br ${details.gradient || 'from-emerald-500 to-teal-700'} p-1 shadow-xl flex-shrink-0 overflow-hidden`}>
              {details.image && !imgError ? (
                <img
                  src={details.image}
                  alt={details.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover rounded-2xl bg-slate-800"
                />
              ) : (
                <div className="w-full h-full rounded-2xl flex items-center justify-center">
                  {details.icon && <FontAwesomeIcon icon={details.icon} className="text-4xl text-white" />}
                </div>
              )}
            </div>

            <div className="flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-bold inline-flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  <span>{details.badge}</span>
                </span>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>تقييم {details.rating} / 5</span>
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{details.name}</h1>
              <p className="text-sm sm:text-base font-bold text-emerald-300">{details.subject}</p>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                {details.bio}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
                <div className="rounded-xl bg-white/10 border border-white/10 px-3 py-2 text-center sm:text-right">
                  <div className="text-[10px] text-slate-300 flex items-center justify-center sm:justify-start gap-1">
                    <Users className="w-3 h-3 text-emerald-400" />
                    <span>الطلاب المستفيدون</span>
                  </div>
                  <div className="text-sm font-black text-white mt-0.5">+{details.studentsHelped} طالب</div>
                </div>
                <div className="rounded-xl bg-white/10 border border-white/10 px-3 py-2 text-center sm:text-right">
                  <div className="text-[10px] text-slate-300 flex items-center justify-center sm:justify-start gap-1">
                    <Clock className="w-3 h-3 text-amber-400" />
                    <span>سرعة الرد</span>
                  </div>
                  <div className="text-xs sm:text-sm font-black text-white mt-0.5">{details.responseTime}</div>
                </div>
                <div className="col-span-2 sm:col-span-1 rounded-xl bg-white/10 border border-white/10 px-3 py-2 text-center sm:text-right">
                  <div className="text-[10px] text-slate-300 flex items-center justify-center sm:justify-start gap-1">
                    <Calendar className="w-3 h-3 text-sky-400" />
                    <span>ساعات الدعم</span>
                  </div>
                  <div className="text-xs font-bold text-white mt-0.5">{details.supportHours}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Contact & Social Media Channels */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-emerald-600" />
                <span>وسائل التواصل والسوشيال ميديا</span>
              </h2>

              {/* Direct Phone & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                <a
                  href={`tel:${details.phone}`}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 transition"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500 font-bold">الهاتف المباشر</div>
                      <div className="text-xs sm:text-sm font-black text-slate-800 font-mono" dir="ltr">{details.phone}</div>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700">اتصال</span>
                </a>

                <a
                  href={`mailto:${details.email}`}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 transition"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] text-slate-500 font-bold">البريد الأكاديمي</div>
                      <div className="text-xs font-black text-slate-800 truncate" dir="ltr">{details.email}</div>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-blue-700 flex-shrink-0">مراسلة</span>
                </a>
              </div>

              {/* Social Media Buttons */}
              <div className="pt-1">
                <p className="text-xs font-bold text-slate-500 mb-2.5">حسابات التواصل الاجتماعي للمعلم:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {details.socials.map((soc, idx) => (
                    <a
                      key={idx}
                      href={soc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl shadow-xs transition hover:scale-[1.02] ${soc.bg}`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
                        <FontAwesomeIcon icon={soc.icon} className="text-sm" />
                      </div>
                      <div className="min-w-0 text-right">
                        <div className="text-xs font-black leading-tight">{soc.label}</div>
                        <div className="text-[10px] opacity-90 truncate" dir="ltr">{soc.handle}</div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Academic Stages Taught */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-amber-500" />
                <span>المراحل الدراسية المتاحة</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {details.stages.map((st, i) => (
                  <span key={i} className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                    {st}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Student Help & Support Request Box */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-600" />
                <span>كيف يساعدك {details.name}؟</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {details.helpTopics.map((topic, i) => (
                  <div key={i} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm font-bold text-slate-700">{topic}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 sm:p-7 border border-emerald-200 shadow-xs space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  اطلب مساعدة دراسية مباشرة من المعلم
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  اكتب سؤالك أو الجزء الذي تحتاج شرحه وسيتم توجيهه إلى {details.name} فوراً.
                </p>
              </div>

              {sentNotice && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{sentNotice}</span>
                </div>
              )}

              <form onSubmit={handleSendHelpRequest} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">نوع المساعدة المطلوبة</label>
                  <select
                    value={selectedTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    {details.helpTopics.map((t, idx) => (
                      <option key={idx} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    رسالتك للمعلم {currentUser ? `(باسم: ${currentUser.name})` : ''}
                  </label>
                  <textarea
                    rows={4}
                    value={studentMsg}
                    onChange={(e) => setStudentMsg(e.target.value)}
                    placeholder="اكتب سؤالك أو اسم الدرس الذي تحتاج مساعدة فيه..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm shadow-md transition inline-flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>إرسال طلب المساعدة للمعلم</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
