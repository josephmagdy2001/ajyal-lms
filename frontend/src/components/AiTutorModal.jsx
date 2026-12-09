import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  Volume2, 
  Pause,
  Lightbulb, 
  Lock, 
  LogIn, 
  UserPlus, 
  GraduationCap, 
  CheckCircle2, 
  Award 
} from 'lucide-react';
import { api, isUnsafeOrCodePrompt } from '../services/api';

export default function AiTutorModal({ isOpen, onClose, currentUser, onOpenAuth }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [voicePreset, setVoicePreset] = useState('philo_warm');
  const messagesEndRef = useRef(null);

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMsgId(null);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      setAvailableVoices(voices);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      stopSpeaking();
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (currentUser) {
      const firstName = currentUser.name ? currentUser.name.split(' ')[0] : 'يا بطل';
      setMessages([
        {
          id: 1,
          sender: 'ai',
          text: `يا هلا بيك يا ${firstName}!  أنا "فيلو" صاحبك ومعاك في كل خطوة في المذاكرة. قولي بتذاكر إيه النهاردة ومحتاج نفكر في إيه سوا؟ اسألني في أي مسألة أو قاعدة نحو، ومش هسيبك إلا وإنت فاهمها وحاللها بإيدك يا فنان! `,
          time: 'الآن'
        }
      ]);
    }
  }, [currentUser, isOpen]);

  const quickPrompts = [
    'مسألة حساب ملخبطاني ',
    'إعراب جملة في النحو ',
    'فهمني تجربة العلوم بالبلدي ',
    'ازاي اذاكر ومزهقش يا فيلو؟ ',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen && currentUser) {
      scrollToBottom();
    }
  }, [messages, isOpen, currentUser]);

  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim() || loading) return;

    if (isUnsafeOrCodePrompt(text)) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          sender: 'ai',
          text: 'عذراً يا بطل! أنا معلمك التعليمي "فيلو" للمناهج الدراسية فقط. لا يُسمح بإدخال أوامر SQL أو أكواد برمجية أو JavaScript أو أي موضوعات تخص الاختراق والأمن السيبراني. اسألني في دروسك وسأشرحها لك بأبسط طريقة!',
          time: 'الآن'
        }
      ]);
      setInput('');
      return;
    }

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const studentName = currentUser ? currentUser.name.split(' ')[0] : 'يا بطل';
      const grade = currentUser ? currentUser.grade || 'المرحلة الابتدائية' : 'المرحلة الابتدائية';
      
      const res = await api.askAi(text, studentName, grade);
      const aiReply = {
        id: Date.now() + 1,
        sender: 'ai',
        text: res.reply || `جدع يا ${studentName}! بص يا سيدي، تعال نقرأ السؤال سوا بهدوء ونطلع المعطيات خطوة بخطوة. قولي إيه أول رقم أو كلمة لفتت نظرك؟`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, aiReply]);
    } catch (e) {
      const fallbackReply = {
        id: Date.now() + 1,
        sender: 'ai',
        text: 'ولا تشيل هم خالص يا صاحبي! تعال نقسم المسألة حتتين، قول لي إيه المطلوب وإحنا نجيبه في ثانية.',
        time: 'الآن'
      };
      setMessages((prev) => [...prev, fallbackReply]);
    } finally {
      setLoading(false);
    }
  };

  const pickBestEgyptianVoice = (voices, preset) => {
    const arVoices = voices.filter((v) => {
      const lang = (v.lang || '').toLowerCase();
      const name = (v.name || '').toLowerCase();
      return lang.startsWith('ar') || name.includes('arabic');
    });

    if (arVoices.length === 0) return null;

    // Prefer natural / Egyptian male or warm voices and avoid robotic offline Hoda when alternatives exist
    const nonHoda = arVoices.filter((v) => !v.name.toLowerCase().includes('hoda'));
    const pool = nonHoda.length > 0 ? nonHoda : arVoices;

    if (preset === 'philo_warm') {
      return (
        pool.find((v) => /shakir/i.test(v.name) && /natural|online/i.test(v.name)) ||
        pool.find((v) => /shakir/i.test(v.name)) ||
        pool.find((v) => /ar[-_]eg/i.test(v.lang) && /natural|online/i.test(v.name)) ||
        pool.find((v) => /google/i.test(v.name)) ||
        pool.find((v) => /ar[-_]eg/i.test(v.lang)) ||
        pool[0]
      );
    }

    if (preset === 'salma_eg') {
      return (
        pool.find((v) => /salma/i.test(v.name) && /natural|online/i.test(v.name)) ||
        pool.find((v) => /salma/i.test(v.name)) ||
        pool.find((v) => /ar[-_]eg/i.test(v.lang)) ||
        pool[0]
      );
    }

    // philo_youth: slightly deeper/clearer Arabic voice
    return (
      pool.find((v) => /hamed|bassel|tarek|shakir/i.test(v.name)) ||
      pool.find((v) => /natural|online/i.test(v.name)) ||
      pool.find((v) => /ar[-_]eg/i.test(v.lang)) ||
      pool[0]
    );
  };

  const handleToggleSpeak = (msgId, text) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    // Clicking the same message while it is speaking stops playback immediately
    if (speakingMsgId === msgId) {
      stopSpeaking();
      return;
    }

    window.speechSynthesis.cancel();
    setSpeakingMsgId(null);

    // Strip emojis and markdown symbols for smooth Egyptian pronunciation
    const cleanText = text
      .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
      .replace(/[*_`#]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const voices = availableVoices.length > 0 ? availableVoices : window.speechSynthesis.getVoices() || [];
    const chosenVoice = pickBestEgyptianVoice(voices, voicePreset);

    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    utterance.lang = 'ar-EG';
    if (voicePreset === 'philo_warm') {
      utterance.pitch = 0.92; // Warm Egyptian conversational tone
      utterance.rate = 0.98;
    } else if (voicePreset === 'salma_eg') {
      utterance.pitch = 1.02;
      utterance.rate = 0.96;
    } else {
      utterance.pitch = 0.85; // Deeper calm mentor tone
      utterance.rate = 1.0;
    }

    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);

    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-amber-200 overflow-hidden flex flex-col h-[640px] max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 p-4 sm:p-5 text-white flex items-center justify-between flex-shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center border border-white/30 text-2xl shadow-inner">
              
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black tracking-tight">المساعد الذكي (فيلو AI)</h3>
                <span className="bg-emerald-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></span>
                  بالعامية المصرية 
                </span>
              </div>
              <p className="text-[11px] text-amber-100 font-medium">
                رفيقك التعليمي لشرح الدروس والواجبات خطوة بخطوة
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {currentUser && (
              <select
                value={voicePreset}
                onChange={(e) => {
                  stopSpeaking();
                  setVoicePreset(e.target.value);
                }}
                title="اختيار شخصية ونبرة الصوت"
                className="bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold px-2.5 py-1.5 rounded-xl border border-white/30 focus:outline-none cursor-pointer"
              >
                <option value="philo_warm" className="text-slate-800">صوت فيلو المصري (دافئ)</option>
                <option value="philo_youth" className="text-slate-800">صوت المعلم المصري (عميق)</option>
                <option value="salma_eg" className="text-slate-800">صوت سلمى المصري</option>
              </select>
            )}
            <button
              onClick={() => {
                stopSpeaking();
                onClose();
              }}
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* CONDITION: If user is NOT logged in, show permission lock */}
        {!currentUser ? (
          <div className="flex-1 p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-5 bg-gradient-to-b from-amber-50/50 to-white">
            <div className="w-20 h-20 rounded-3xl bg-amber-100 border-2 border-amber-300 text-amber-600 flex items-center justify-center text-3xl shadow-md">
              <Lock className="w-10 h-10" />
            </div>

            <div className="space-y-2 max-w-md">
              <h4 className="text-xl font-black text-slate-900">
                تسجيل الدخول مطلوب للتحدث مع فيلو AI 
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                عشان فيلو يقدر يعرف اسمك وصفك الدراسي، ويشرحلك المنهج الخاص بيك، ويحفظ نقاطك وإجاباتك اليومية، لازم تسجل دخولك أولاً يا بطل!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs pt-2">
              <button
                onClick={() => {
                  onClose();
                  onOpenAuth('login');
                }}
                className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>تسجيل الدخول</span>
              </button>
              <button
                onClick={() => {
                  onClose();
                  onOpenAuth('register');
                }}
                className="flex-1 py-3 px-4 bg-white hover:bg-amber-50 text-slate-800 border border-slate-300 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>حساب جديد مجاناً</span>
              </button>
            </div>

            <div className="pt-4 border-t border-slate-200/80 text-[11px] text-slate-400">
               متاح تجربة الدخول السريع بضغطة زر داخل شاشة تسجيل الدخول
            </div>
          </div>
        ) : (
          /* AUTHENTICATED CHAT VIEW */
          <>
            {/* Quick Prompts Bar */}
            <div className="p-2.5 bg-amber-50/70 border-b border-amber-100 flex items-center gap-2 overflow-x-auto whitespace-nowrap text-xs">
              <span className="font-bold text-amber-900 text-[11px] flex items-center gap-1 flex-shrink-0">
                <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                اقتراحات سريعة:
              </span>
              {quickPrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(p)}
                  className="bg-white hover:bg-amber-100 text-slate-700 hover:text-amber-900 px-3 py-1 rounded-lg border border-amber-200 font-semibold transition text-xs shadow-2xs flex-shrink-0"
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Chat Messages Body */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${
                    msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold shadow-xs ${
                    msg.sender === 'user' 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-amber-500 text-white'
                  }`}>
                    {msg.sender === 'user' ? 'أنت' : ''}
                  </div>

                  <div className={`max-w-[82%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed shadow-xs relative ${
                    msg.sender === 'user'
                      ? 'bg-emerald-600 text-white rounded-tr-none'
                      : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    
                    <div className={`flex items-center justify-between gap-2 mt-2 pt-1 border-t text-[10px] ${
                      msg.sender === 'user' ? 'border-white/20 text-emerald-200' : 'border-slate-100 text-slate-400'
                    }`}>
                      <span>{msg.time}</span>
                      {msg.sender === 'ai' && (
                        <button
                          onClick={() => handleToggleSpeak(msg.id, msg.text)}
                          title={speakingMsgId === msg.id ? 'إيقاف القراءة الصوتية' : 'استماع بصوت مصري'}
                          className={
                            speakingMsgId === msg.id
                              ? 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] shadow-sm transition'
                              : 'inline-flex items-center gap-1 px-2 py-1 rounded-full text-slate-500 hover:text-amber-700 hover:bg-amber-50 transition'
                          }
                        >
                          {speakingMsgId === msg.id ? (
                            <>
                              <Pause className="w-3 h-3 fill-current" />
                              <span>إيقاف</span>
                            </>
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 p-3 rounded-2xl w-fit border border-amber-200 animate-pulse">
                  <span> فيلو بيفكر معاك ويبسطهالك دلوقتي...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-3 bg-white border-t border-slate-200 flex-shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="اسأل فيلو في أي حاجة واقفة قدامك في المذاكرة..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white shadow-sm disabled:opacity-50 transition"
                >
                  <Send className="w-4 h-4 rotate-180" />
                </button>
              </form>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
