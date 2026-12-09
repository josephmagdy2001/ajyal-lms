import React, { useState } from 'react';
import { 
  PhoneCall, 
  Mail, 
  MapPin, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  User, 
  Phone, 
  MessageSquare,
  Globe2
} from 'lucide-react';
import { COUNTRIES } from '../utils/countries';

export default function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+20');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Selected Country Info
  const selectedCountry = COUNTRIES.find((c) => c.code === countryCode) || COUNTRIES[0];
  const isEgyptianPhone = selectedCountry.code === '+20';

  // Phone validation
  const cleanPhone = phone.replace(/\D/g, '');
  const isValidEgyptianPhone = cleanPhone.length === 11 && /^(010|011|012|015)/.test(cleanPhone);
  const isValidIntlPhone = !isEgyptianPhone && cleanPhone.length >= (selectedCountry.minLen || 8);
  const isPhoneValid = isEgyptianPhone ? isValidEgyptianPhone : isValidIntlPhone;

  const handlePhoneChange = (e) => {
    const val = e.target.value.replace(/\D/g, '');
    const maxLen = isEgyptianPhone ? 11 : 16;
    if (val.length <= maxLen) {
      setPhone(val);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!name.trim()) {
      setErrorMsg('يرجى إدخال اسمك بالكامل');
      return;
    }

    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setErrorMsg('يرجى إدخال بريد إلكتروني صحيح');
      return;
    }

    if (isEgyptianPhone) {
      if (cleanPhone.length !== 11) {
        setErrorMsg('رقم الهاتف المصري يجب أن يتكون من 11 رقماً بالضبط');
        return;
      }
      if (!/^(010|011|012|015)/.test(cleanPhone)) {
        setErrorMsg('رقم الهاتف يجب أن يبدأ بـ 010 أو 011 أو 012 أو 015');
        return;
      }
    } else {
      if (cleanPhone.length < selectedCountry.minLen) {
        setErrorMsg(`رقم الهاتف لدولة ${selectedCountry.name} يجب ألا يقل عن ${selectedCountry.minLen} أرقام`);
        return;
      }
    }

    if (!message.trim()) {
      setErrorMsg('يرجى كتابة نص الرسالة أو الاستفسار');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSuccessMsg('شكراً لتواصلك معنا يا بطل! تم استلام رسالتك وسيقوم فريق الدعم بالرد عليك خلال ساعات قليلة.');
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    }, 1000);
  };

  return (
    <section id="contact" className="py-20 bg-slate-50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header with generous margin */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-full text-xs">
            <PhoneCall className="w-3.5 h-3.5" />
            <span>تواصل معنا — نحن دائماً في خدمتك</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-snug">
            هل لديك أي سؤال أو استفسار؟ <span className="text-emerald-600">فريقنا معك دائماً</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            يسعدنا استقبال استفسارات أولياء الأمور والطلاب ومساعدتكم في كل ما يخص المناهج والاشتراكات.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Contact Details Card (5 cols) */}
          <div className="lg:col-span-5 bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-900 p-8 rounded-3xl text-white shadow-xl space-y-7">
            <div className="space-y-2">
              <h3 className="text-2xl font-black">قنوات التواصل المباشرة</h3>
              <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed font-normal">
                فريق خدمة العملاء والدعم التربوي متاح للرد على استفساراتكم طوال أيام الأسبوع من 9 صباحاً حتى 9 مساءً.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/15">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0 text-emerald-200">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-emerald-200 block mb-0.5">الهاتف والدعم الفني:</span>
                  <span className="text-sm font-bold font-mono" dir="ltr">+20 101 234 5678</span>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/15">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0 text-emerald-200">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-emerald-200 block mb-0.5">البريد الإلكتروني الرسمي:</span>
                  <span className="text-sm font-bold font-mono" dir="ltr">support@ajyal.edu.eg</span>
                </div>
              </div>

              <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl border border-white/15">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0 text-emerald-200">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-emerald-200 block mb-0.5">المقر الرئيسي:</span>
                  <span className="text-sm font-bold">القاهرة، جمهورية مصر العربية</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/15">
              <span className="text-xs text-emerald-200 font-medium">
                 جميع بياناتك واتصالاتك مشفرة ومحمية بأعلى معايير الأمان والخصوصية.
              </span>
            </div>
          </div>

          {/* Interactive Contact Form (7 cols) */}
          <div className="lg:col-span-7 bg-white p-7 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
            <h3 className="text-xl font-black text-slate-900">أرسل لنا رسالة فورية</h3>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span className="font-bold">{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="الاسم بالكامل"
                    className="w-full pr-10 pl-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  />
                </div>

                {/* Email */}
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="البريد الإلكتروني"
                    className="w-full pr-10 pl-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition text-right"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Full Countries List Dropdown & Phone Row */}
              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-5 relative">
                  <select
                    value={countryCode}
                    onChange={(e) => {
                      setCountryCode(e.target.value);
                      setPhone('');
                    }}
                    className="w-full appearance-none pr-7 pl-2 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none cursor-pointer font-medium"
                  >
                    {COUNTRIES.map((c, i) => (
                      <option key={i} value={c.code}>
                        {c.flag} {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none text-slate-400">
                    <Globe2 className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="col-span-7 relative">
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={handlePhoneChange}
                    placeholder={isEgyptianPhone ? 'رقم الهاتف (11 رقماً)' : 'رقم الهاتف'}
                    className={`w-full pr-9 pl-12 py-3 rounded-xl bg-slate-50 border text-xs sm:text-sm focus:outline-none transition text-right ${
                      phone.length > 0 && isPhoneValid 
                        ? 'border-emerald-500 bg-emerald-50/20' 
                        : phone.length > 0 && !isPhoneValid 
                        ? 'border-rose-400' 
                        : 'border-slate-200'
                    }`}
                    dir="ltr"
                  />
                  <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-[10px] font-mono font-bold text-slate-400">
                    {phone.length}{isEgyptianPhone ? '/11' : ''}
                  </span>
                </div>
              </div>

              {/* Message */}
              <div className="relative">
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="اكتب استفسارك أو رسالتك بالتفصيل هنا..."
                  className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition resize-none"
                ></textarea>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 rounded-xl font-black text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/30 transition-all hover:scale-101 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <span>إرسال الرسالة الآن</span>
                    <Send className="w-4 h-4 rotate-180" />
                  </>
                )}
              </button>

            </form>
          </div>

        </div>

      </div>
    </section>
  );
}
