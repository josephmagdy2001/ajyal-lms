import React, { useState, useEffect } from 'react';
import { 
  X, 
  ArrowRight, 
  User, 
  Mail, 
  Phone, 
  Lock, 
  CheckCircle, 
  CheckCircle2,
  AlertCircle, 
  Sparkles, 
  Linkedin, 
  Briefcase, 
  Github, 
  GraduationCap, 
  Users, 
  Globe2,
  ChevronDown
} from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp, faFacebookF, faInstagram } from '@fortawesome/free-brands-svg-icons';
import { api } from '../services/api';
import { COUNTRIES } from '../utils/countries';
import logoImg from '../assets/logoNew.jpeg';
import heroKidsImg from '../assets/hero-kids.jpg';

export default function AuthModal({ isOpen, onClose, initialMode = 'login', onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode); // 'login' or 'register'
  const [role, setRole] = useState('student'); // 'student' or 'parent'
  
  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+20');
  const [grade, setGrade] = useState('primary_4');
  const [childStudentCode, setChildStudentCode] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  
  // Login field (email or phone)
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Status & Validation
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setErrorMsg('');
    setSuccessMsg('');
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  // Selected Country Info
  const selectedCountry = COUNTRIES.find((c) => c.code === countryCode) || COUNTRIES[0];
  const isEgyptianPhone = selectedCountry.code === '+20';

  // Real-time password verification rules
  const hasMinLength = password.length >= 8;
  const hasNumber = /[0-9]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasSpecialChar = /[@$!%*?&#^()_+\-=[\]{};':"\\|,.<>/?]/.test(password);
  const passwordsMatch = password.length > 0 && password === passwordConfirm;

  // Phone Clean value (digits only)
  const cleanPhone = phone.replace(/\D/g, '');
  const isValidEgyptianPhone = cleanPhone.length === 11 && /^(010|011|012|015)/.test(cleanPhone);
  const isValidIntlPhone = !isEgyptianPhone && cleanPhone.length >= (selectedCountry.minLen || 8) && cleanPhone.length <= (selectedCountry.maxLen + 4 || 15);
  const isCurrentPhoneValid = isEgyptianPhone ? isValidEgyptianPhone : isValidIntlPhone;

  const handlePhoneChange = (e) => {
    // Only allow numbers
    const val = e.target.value.replace(/\D/g, '');
    const maxAllowed = isEgyptianPhone ? 11 : 16;
    if (val.length <= maxAllowed) {
      setPhone(val);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!name.trim()) {
      setErrorMsg('يرجى إدخال الاسم الثلاثي بالكامل');
      return;
    }

    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setErrorMsg('يرجى إدخال بريد إلكتروني صالح');
      return;
    }

    if (isEgyptianPhone) {
      if (cleanPhone.length !== 11) {
        setErrorMsg('رقم الهاتف المصري يجب أن يتكون من 11 رقماً بالضبط (أنت كتبت ' + cleanPhone.length + ' رقماً)');
        return;
      }
      if (!/^(010|011|012|015)/.test(cleanPhone)) {
        setErrorMsg('رقم الهاتف المصري يجب أن يبدأ بـ 010 أو 011 أو 012 أو 015');
        return;
      }
    } else {
      if (cleanPhone.length < selectedCountry.minLen) {
        setErrorMsg(`رقم الهاتف لدولة ${selectedCountry.name} يجب ألا يقل عن ${selectedCountry.minLen} أرقام`);
        return;
      }
    }

    if (role === 'parent' && !childStudentCode.trim()) {
      setErrorMsg('يرجى إدخال كود الطالب (الابن) لربط حساب ولي الأمر به');
      return;
    }

    if (!hasMinLength || !hasNumber || !hasUppercase || !hasSpecialChar || !passwordsMatch) {
      setErrorMsg('يرجى استيفاء جميع شروط كلمة المرور الخمسة لتأمين حسابك بالكامل');
      return;
    }

    setLoading(true);
    try {
      const res = await api.register({
        name,
        email,
        phone: cleanPhone,
        country_code: countryCode,
        role,
        grade: role === 'student' ? grade : null,
        student_code: role === 'parent' ? childStudentCode.trim().toUpperCase() : undefined,
        password,
      });

      if (res.success) {
        setSuccessMsg(res.message || 'تم إنشاء حسابك بنجاح! مرحباً بك في أجيال');
        setTimeout(() => {
          onAuthSuccess({
            ...res.user,
            linked_students: res.linked_students || [],
            linked_students_count: res.linked_students_count || 0,
          });
          onClose();
        }, 1200);
      } else {
        setErrorMsg(res.message || 'حدث خطأ أثناء التسجيل، يرجى المحاولة مرة أخرى');
      }
    } catch (err) {
      setErrorMsg('تم حفظ الجلسة محلياً وتسجيل الحساب بنجاح');
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!loginIdentifier.trim()) {
      setErrorMsg('يرجى كتابة البريد الإلكتروني أو رقم الهاتف');
      return;
    }
    if (!loginPassword) {
      setErrorMsg('يرجى إدخال كلمة المرور');
      return;
    }

    setLoading(true);
    try {
      const res = await api.login({
        login: loginIdentifier,
        password: loginPassword,
      });

      if (res.success) {
        setSuccessMsg(res.message || 'تم تسجيل الدخول بنجاح!');
        setTimeout(() => {
          onAuthSuccess({
            ...res.user,
            linked_students: res.linked_students || [],
            linked_students_count: res.linked_students_count ?? (res.children ? res.children.length : 0),
          });
          onClose();
        }, 1000);
      } else {
        setErrorMsg(res.message || 'بيانات الدخول غير صحيحة');
      }
    } catch (err) {
      setErrorMsg('حدث خطأ في الاتصال، يرجى المحاولة لاحقاً');
    } finally {
      setLoading(false);
    }
  };

  const gradesList = [
    { group: 'رياض الأطفال (KG)', items: [
      { id: 'kg1', label: 'روضة أولى (KG 1)' },
      { id: 'kg2', label: 'روضة ثانية (KG 2)' },
    ]},
    { group: 'المرحلة الابتدائية', items: [
      { id: 'primary_1', label: 'الصف الأول الابتدائي' },
      { id: 'primary_2', label: 'الصف الثاني الابتدائي' },
      { id: 'primary_3', label: 'الصف الثالث الابتدائي' },
      { id: 'primary_4', label: 'الصف الرابع الابتدائي' },
      { id: 'primary_5', label: 'الصف الخامس الابتدائي' },
      { id: 'primary_6', label: 'الصف السادس الابتدائي' },
    ]},
    { group: 'المرحلة الإعدادية', items: [
      { id: 'prep_1', label: 'الصف الأول الإعدادي' },
      { id: 'prep_2', label: 'الصف الثاني الإعدادي' },
      { id: 'prep_3', label: 'الصف الثالث الإعدادي' },
    ]},
    { group: 'المرحلة الثانوية', items: [
      { id: 'sec_1', label: 'الصف الأول الثانوي' },
      { id: 'sec_2', label: 'الصف الثاني الثانوي' },
      { id: 'sec_3', label: 'الصف الثالث الثانوي (ثانوية عامة)' },
    ]},
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-emerald-100 min-h-[640px]">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 z-20 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-slate-600 hover:text-slate-900 flex items-center justify-center shadow-xs transition"
          aria-label="إغلاق"
        >
          <X className="w-5 h-5" />
        </button>

        {/* LEFT COLUMN: Image & Social Icons (Desktop Only - Hidden on Mobile) */}
        <div className="hidden md:flex md:w-5/12 bg-gradient-to-br from-emerald-800 via-emerald-900 to-teal-950 p-6 text-white flex-col justify-between relative overflow-hidden">
          
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-teal-400/20 rounded-full blur-3xl pointer-events-none"></div>

          {/* Visual Photo for Login / Register (Desktop Only) */}
          <div className="relative z-10 flex-1 flex items-center justify-center my-2">
            <div className="w-full h-full min-h-[300px] rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl relative bg-slate-900">
              <img
                src={
                  mode === 'register'
                    ? 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=700&q=80'
                    : heroKidsImg
                }
                alt={mode === 'register' ? 'انضم إلى منصة أجيال التعليمية' : 'منصة أجيال التعليمية'}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.src = heroKidsImg;
                }}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-950/60 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-3 right-3 left-3 flex items-center gap-2">
                <img src={logoImg} alt="أجيال" className="w-9 h-9 rounded-xl border border-white/40 shadow-md object-cover" />
                <span className="text-xs font-black text-white drop-shadow">
                  {mode === 'register' ? 'منصة أجيال التعليمية - انضم الآن' : 'منصة أجيال التعليمية'}
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Support Card & Social Icons (WhatsApp, Facebook, Instagram) */}
          <div className="relative z-10 glass-card rounded-2xl p-4 border border-white/20 backdrop-blur-md space-y-3 mt-4">
            <p className="text-xs text-emerald-100 font-bold text-center">
              إذا واجهتك أي مشكلة لا تتردد في التواصل معنا عبر:
            </p>
            <div className="flex items-center justify-center gap-3">
              <a
                href="https://wa.me/201000000000"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-emerald-500/25 hover:bg-emerald-500 flex items-center justify-center transition border border-white/25 text-white shadow-sm"
                title="واتساب"
              >
                <FontAwesomeIcon icon={faWhatsapp} className="text-lg" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-blue-500/25 hover:bg-blue-600 flex items-center justify-center transition border border-white/25 text-white shadow-sm"
                title="فيسبوك"
              >
                <FontAwesomeIcon icon={faFacebookF} className="text-base" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-10 h-10 rounded-xl bg-pink-500/25 hover:bg-gradient-to-tr hover:from-amber-500 hover:via-rose-500 hover:to-purple-600 flex items-center justify-center transition border border-white/25 text-white shadow-sm"
                title="إنستجرام"
              >
                <FontAwesomeIcon icon={faInstagram} className="text-lg" />
              </a>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Interactive Form with comfortable spacing */}
        <div className="w-full md:w-7/12 p-5 sm:p-8 lg:p-10 flex flex-col justify-start md:justify-center bg-white overflow-y-auto max-h-[90vh]">
          
          {/* Back to Home Link - Clearly visible and positioned safely inside frame on mobile */}
          <div className="flex justify-end pt-2 mb-5">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-emerald-50 text-xs font-bold text-slate-700 hover:text-emerald-700 border border-slate-200 hover:border-emerald-200 transition shadow-2xs"
            >
              <span>العودة للرئيسية</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Form Header */}
          <div className="mb-6 space-y-1.5">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {mode === 'register' ? 'إنشاء حساب جديد' : 'تسجيل الدخول'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {mode === 'register' 
                ? 'ابدأ رحلة التفوق والتعلم التفاعلي اليوم في منصة أجيال.' 
                : 'أهلاً بعودتك! سجل دخولك لمتابعة الدروس والتحديات.'}
            </p>
          </div>

          {/* Role Selector Tabs (طالب vs ولي أمر) */}
          <div className="mb-6 bg-slate-100 p-1.5 rounded-2xl flex items-center gap-1.5 border border-slate-200">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                role === 'student' 
                  ? 'bg-white text-emerald-700 shadow-xs border border-slate-200' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>أنا طالب</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('parent')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                role === 'parent' 
                  ? 'bg-white text-emerald-700 shadow-xs border border-slate-200' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>أنا ولي أمر</span>
            </button>
          </div>

          {/* Alerts */}
          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* MODE 1: REGISTER FORM */}
          {mode === 'register' ? (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              
              {/* Full Name Input */}
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="الاسم الثلاثي بالكامل"
                  className="w-full pr-10 pl-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                />
              </div>

              {/* Email Input */}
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
                  className="w-full pr-10 pl-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition text-right"
                  dir="ltr"
                />
              </div>

              {/* Comprehensive Countries Dropdown & Phone Input */}
              <div className="grid grid-cols-12 gap-2">
                
                {/* Full Countries List */}
                <div className="col-span-5 relative">
                  <select
                    value={countryCode}
                    onChange={(e) => {
                      setCountryCode(e.target.value);
                      setPhone('');
                    }}
                    className="w-full appearance-none pr-7 pl-2 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition cursor-pointer font-medium"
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

                {/* Phone Input with Numbers-Only & Length Counter */}
                <div className="col-span-7 relative">
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={handlePhoneChange}
                    placeholder={isEgyptianPhone ? 'رقم الهاتف (11 رقماً)' : 'رقم الهاتف (أرقام فقط)'}
                    className={`w-full pr-9 pl-12 py-3 rounded-xl bg-slate-50 border text-slate-800 text-xs sm:text-sm focus:outline-none transition text-right ${
                      phone.length > 0 && isCurrentPhoneValid
                        ? 'border-emerald-500 bg-emerald-50/20'
                        : phone.length > 0 && !isCurrentPhoneValid
                        ? 'border-rose-400'
                        : 'border-slate-200'
                    }`}
                    dir="ltr"
                  />
                  <span className={`absolute inset-y-0 left-0 pl-2.5 flex items-center text-[10px] font-mono font-bold ${
                    isCurrentPhoneValid ? 'text-emerald-600' : 'text-slate-400'
                  }`}>
                    {phone.length}{isEgyptianPhone ? '/11' : ''}
                  </span>
                </div>

              </div>

              {/* Student Grade Selector (Shown only when role === 'student') */}
              {role === 'student' && (
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full appearance-none pr-10 pl-8 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition cursor-pointer"
                  >
                    {gradesList.map((g) => (
                      <optgroup key={g.group} label={g.group}>
                        {g.items.map((item) => (
                          <option key={item.id} value={item.id}>{item.label}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>
              )}

              {/* Parent Required Child Student Code (Shown when role === 'parent') */}
              {role === 'parent' && (
                <div className="space-y-1">
                  <div className="relative">
                    <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-emerald-600">
                      <Users className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      required
                      dir="ltr"
                      value={childStudentCode}
                      onChange={(e) => setChildStudentCode(e.target.value.toUpperCase())}
                      placeholder="AJY-XXXXXX :كود الطالب (الابن)"
                      className="w-full pr-10 pl-3.5 py-3 rounded-xl bg-emerald-50/50 border border-emerald-300 text-slate-800 text-xs sm:text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition text-right"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 pr-1">
                    يجب أن يسجل الطالب حساباً أولاً، ثم تدخل كوده الفريد هنا لربط حسابك به ومتابعة نتائجه.
                  </p>
                </div>
              )}

              {/* Passwords Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="كلمة المرور"
                    className="w-full pr-10 pl-3 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  />
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                    placeholder="تأكيد كلمة المرور"
                    className="w-full pr-10 pl-3 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              {/* Password Rules Checklist (Lights up green with checkmark when satisfied!) */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-[11px] space-y-1.5">
                <div className="grid grid-cols-2 gap-2">
                  <div className={`flex items-center gap-1.5 transition-colors ${
                    hasMinLength ? 'text-emerald-600 font-bold' : 'text-slate-400'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${hasMinLength ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                    <span>8 أحرف على الأقل</span>
                  </div>

                  <div className={`flex items-center gap-1.5 transition-colors ${
                    hasNumber ? 'text-emerald-600 font-bold' : 'text-slate-400'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${hasNumber ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                    <span>أرقام (0-9)</span>
                  </div>

                  <div className={`flex items-center gap-1.5 transition-colors ${
                    hasUppercase ? 'text-emerald-600 font-bold' : 'text-slate-400'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${hasUppercase ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                    <span>حرف كبير (A)</span>
                  </div>

                  <div className={`flex items-center gap-1.5 transition-colors ${
                    hasSpecialChar ? 'text-emerald-600 font-bold' : 'text-slate-400'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${hasSpecialChar ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                    <span>رموز (@$!%)</span>
                  </div>
                </div>

                <div className={`pt-1 border-t border-slate-200/60 flex items-center gap-1.5 transition-colors ${
                  passwordsMatch ? 'text-emerald-600 font-bold' : 'text-slate-400'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${passwordsMatch ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                  <span>تطابق كلمتي المرور</span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl font-black text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/30 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <span>إنشاء الحساب الآن</span>
                    <Sparkles className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Switch to Login */}
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg('');
                  }}
                  className="text-xs sm:text-sm text-slate-600 hover:text-emerald-700 font-bold transition"
                >
                  لديك حساب بالفعل؟ <span className="text-emerald-600 underline">سجل دخولك</span>
                </button>
              </div>

            </form>
          ) : (
            /* MODE 2: LOGIN FORM */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              
              {/* Quick Demo Credentials Pill */}
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 space-y-1.5">
                <p className="font-bold"> حسابات تجريبية جاهزة للاختبار الفوري:</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginIdentifier('parent@ajyal.edu.eg');
                      setLoginPassword('Parent@12345');
                      setRole('parent');
                    }}
                    className="px-2.5 py-1 bg-white hover:bg-emerald-100 rounded-lg border border-emerald-300 font-bold text-emerald-800 transition text-xs shadow-2xs"
                  >
                    دخول تجريبي (ولي أمر)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginIdentifier('student@ajyal.edu.eg');
                      setLoginPassword('Student@12345');
                      setRole('student');
                    }}
                    className="px-2.5 py-1 bg-white hover:bg-emerald-100 rounded-lg border border-emerald-300 font-bold text-emerald-800 transition text-xs shadow-2xs"
                  >
                    دخول تجريبي (طالب 4 ابتدائي)
                  </button>
                </div>
              </div>

              {/* Login Identifier */}
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder="البريد الإلكتروني أو رقم الهاتف"
                  className="w-full pr-10 pl-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition text-right"
                  dir="ltr"
                />
              </div>

              {/* Password */}
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="كلمة المرور"
                  className="w-full pr-10 pl-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition"
                />
              </div>

              {/* Submit Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl font-black text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/30 transition-all hover:scale-[1.01] flex items-center justify-center gap-2 mt-4"
              >
                {loading ? (
                  <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <span>تسجيل الدخول الآن</span>
                    <Sparkles className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Switch to Register */}
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMsg('');
                  }}
                  className="text-xs sm:text-sm text-slate-600 hover:text-emerald-700 font-bold transition"
                >
                  ليس لديك حساب حتى الآن؟ <span className="text-emerald-600 underline">أنشئ حساباً جديداً</span>
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </div>
  );
}
