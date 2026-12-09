import React, { useState, useEffect } from 'react';
import {
  X,
  BookMarked,
  CheckSquare,
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Send,
  ShieldAlert,
  Lock,
  LogIn,
  Clock,
  Save
} from 'lucide-react';
import { api, isUnsafeOrCodePrompt } from '../../services/api';

export default function NotebookModal({ isOpen, onClose, currentUser, onOpenAuth }) {
  const [activeTab, setActiveTab] = useState('notes'); // 'notes' | 'todos' | 'ai'
  const [notes, setNotes] = useState([]);
  const [todos, setTodos] = useState([]);
  const [aiPlans, setAiPlans] = useState([]);
  const [demoAiCount, setDemoAiCount] = useState(0);

  // Note form
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');

  // Todo form
  const [todoText, setTodoText] = useState('');
  const [todoPriority, setTodoPriority] = useState('high');

  // AI Organizer form
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [securityAlert, setSecurityAlert] = useState('');
  const [showDemoLimitModal, setShowDemoLimitModal] = useState(false);
  const [saveToast, setSaveToast] = useState('');

  const isStudent = currentUser && currentUser.role === 'student';
  const isDemoStudent = Boolean(
    isStudent &&
      (currentUser.isDemo ||
        currentUser.email === 'student@ajyal.edu.eg' ||
        currentUser.phone === '01123456789')
  );
  const storageKey = `ajyal_notebook_${currentUser?.student_code || currentUser?.id || 'guest'}`;

  useEffect(() => {
    if (!isOpen || !isStudent) return;

    // Load local first for instant display
    try {
      const local = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (local) {
        setNotes(local.notes || []);
        setTodos(local.todos || []);
        setAiPlans(local.ai_plans || []);
        if (typeof local.demo_ai_count === 'number') setDemoAiCount(local.demo_ai_count);
      }
    } catch {}

    // Sync from DB
    api.getNotebook(currentUser.id, currentUser.student_code).then((res) => {
      if (res?.success && res.notebook) {
        const nb = res.notebook;
        if (Array.isArray(nb.notes) && nb.notes.length > 0) setNotes(nb.notes);
        if (Array.isArray(nb.todos) && nb.todos.length > 0) setTodos(nb.todos);
        if (Array.isArray(nb.ai_plans) && nb.ai_plans.length > 0) setAiPlans(nb.ai_plans);
        if (typeof nb.demo_ai_count === 'number') {
          setDemoAiCount((prev) => Math.max(prev, nb.demo_ai_count));
        }
      }
    });
  }, [isOpen, isStudent, currentUser, storageKey]);

  if (!isOpen) return null;

  const persistNotebook = async (nextNotes, nextTodos, nextPlans = aiPlans, nextDemoCount = demoAiCount) => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          notes: nextNotes,
          todos: nextTodos,
          ai_plans: nextPlans,
          demo_ai_count: nextDemoCount,
        })
      );
    } catch {}

    if (isStudent) {
      await api.saveNotebook({
        student_id: currentUser.id,
        student_code: currentUser.student_code,
        notes: nextNotes,
        todos: nextTodos,
      });
      setSaveToast('تم الحفظ في حسابك');
      setTimeout(() => setSaveToast(''), 2000);
    }
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!noteTitle.trim() && !noteBody.trim()) return;
    if (isUnsafeOrCodePrompt(noteTitle) || isUnsafeOrCodePrompt(noteBody)) {
      setSecurityAlert('تنبيه أمني: غير مسموح بكتابة أكواد برمجية أو روابط خارجية داخل الملاحظات.');
      return;
    }
    setSecurityAlert('');
    const newNote = {
      id: Date.now().toString(),
      title: noteTitle.trim() || 'ملاحظة جديدة',
      body: noteBody.trim(),
      updated_at: new Date().toISOString(),
    };
    const nextNotes = [newNote, ...notes];
    setNotes(nextNotes);
    setNoteTitle('');
    setNoteBody('');
    persistNotebook(nextNotes, todos);
  };

  const handleDeleteNote = (id) => {
    const nextNotes = notes.filter((n) => n.id !== id);
    setNotes(nextNotes);
    persistNotebook(nextNotes, todos);
  };

  const handleAddTodo = (e) => {
    e.preventDefault();
    if (!todoText.trim()) return;
    if (isUnsafeOrCodePrompt(todoText)) {
      setSecurityAlert('تنبيه أمني: غير مسموح بكتابة أكواد أو روابط في قائمة المهام.');
      return;
    }
    setSecurityAlert('');
    const newTodo = {
      id: Date.now().toString(),
      text: todoText.trim(),
      done: false,
      priority: todoPriority,
    };
    const nextTodos = [newTodo, ...todos];
    setTodos(nextTodos);
    setTodoText('');
    persistNotebook(notes, nextTodos);
  };

  const handleToggleTodo = (id) => {
    const nextTodos = todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    setTodos(nextTodos);
    persistNotebook(notes, nextTodos);
  };

  const handleDeleteTodo = (id) => {
    const nextTodos = todos.filter((t) => t.id !== id);
    setTodos(nextTodos);
    persistNotebook(notes, nextTodos);
  };

  const handleImportTodosToAi = () => {
    const pending = todos.filter((t) => !t.done).map((t) => t.text);
    if (pending.length === 0) return;
    setAiInput(`عندي المهام دي النهاردة ومحتاج أرتبها: ${pending.join('، ')}`);
  };

  const handleOrganizeWithAi = async (e) => {
    e.preventDefault();
    const msg = aiInput.trim();
    if (!msg || aiLoading) return;

    if (isDemoStudent && demoAiCount >= 5) {
      setShowDemoLimitModal(true);
      return;
    }

    if (isUnsafeOrCodePrompt(msg)) {
      setSecurityAlert('تنبيه أمني: منظم الأولويات مخصص لترتيب وقتك ومذاكرتك بالعربي فقط. ممنوع إدخال أكواد أو روابط خارجية أو أوامر قواعد بيانات.');
      return;
    }

    setSecurityAlert('');
    setAiLoading(true);

    const res = await api.organizeWithAi({
      message: msg,
      student_id: currentUser?.id,
      student_code: currentUser?.student_code,
      student_email: currentUser?.email,
      student_name: currentUser?.name?.split(' ')[0] || 'يا بطل',
      is_demo: isDemoStudent,
    });

    setAiLoading(false);

    if (res.limit_reached) {
      setDemoAiCount(5);
      setShowDemoLimitModal(true);
      return;
    }

    if (res.blocked) {
      setSecurityAlert(res.reply);
      return;
    }

    const newPlan = res.plan || {
      id: Date.now().toString(),
      prompt: msg,
      plan: res.reply,
      created_at: new Date().toISOString(),
    };

    const nextPlans = [newPlan, ...aiPlans];
    const nextDemoCount = isDemoStudent ? Math.min(5, (res.demo_ai_count ?? demoAiCount + 1)) : demoAiCount;

    setAiPlans(nextPlans);
    setDemoAiCount(nextDemoCount);
    setAiInput('');
    persistNotebook(notes, todos, nextPlans, nextDemoCount);

    if (isDemoStudent && nextDemoCount >= 5) {
      setShowDemoLimitModal(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-emerald-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center">
              <BookMarked className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black">دفتر الملاحظات ومنظم الأولويات الذكي</h3>
              <p className="text-[11px] text-emerald-100">
                اكتب ملاحظاتك، تابع مهامك، ورتب أولوياتك بالذكاء الاصطناعي بالعربي
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {saveToast && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold bg-white/20 px-2.5 py-1 rounded-full">
                <Save className="w-3 h-3" />
                <span>{saveToast}</span>
              </span>
            )}
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Access Gate if not logged in as Student */}
        {!isStudent ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Lock className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-black text-slate-900">النوت بوك مخصص لحسابات الطلاب فقط</h4>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
              سجل دخول بحساب الطالب الحقيقي لحفظ ملاحظاتك ومهامك وأولوياتك، أو جرب الحساب التجريبي للطالب بحد 5 رسائل ذكية.
            </p>
            <button
              onClick={() => {
                onClose();
                if (onOpenAuth) onOpenAuth('login');
              }}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition"
            >
              <LogIn className="w-4 h-4" />
              <span>تسجيل الدخول كطالب</span>
            </button>
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="p-2.5 bg-slate-100 border-b border-slate-200 flex gap-2 overflow-x-auto">
              <button
                onClick={() => setActiveTab('notes')}
                className={`flex-1 min-w-[110px] py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  activeTab === 'notes' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <BookMarked className="w-4 h-4" />
                <span>الملاحظات ({notes.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('todos')}
                className={`flex-1 min-w-[110px] py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  activeTab === 'todos' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <CheckSquare className="w-4 h-4" />
                <span>قائمة المهام ({todos.filter((t) => !t.done).length})</span>
              </button>
              <button
                onClick={() => setActiveTab('ai')}
                className={`flex-1 min-w-[130px] py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  activeTab === 'ai' ? 'bg-amber-500 text-slate-950 shadow-xs' : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>رتب أولوياتك بالذكاء</span>
              </button>
            </div>

            {/* Security Alert */}
            {securityAlert && (
              <div className="mx-4 mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                <span>{securityAlert}</span>
              </div>
            )}

            {/* Content Area */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5">
              {/* TAB 1: NOTES */}
              {activeTab === 'notes' && (
                <div className="space-y-4">
                  <form onSubmit={handleAddNote} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <input
                      type="text"
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      placeholder="عنوان الملاحظة (مثال: ملخص درس العلوم)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-bold focus:outline-none focus:border-emerald-600"
                    />
                    <textarea
                      rows={3}
                      value={noteBody}
                      onChange={(e) => setNoteBody(e.target.value)}
                      placeholder="اكتب ملاحظاتك الخاصة هنا..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-emerald-600"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                    >
                      <Plus className="w-4 h-4" />
                      <span>حفظ الملاحظة</span>
                    </button>
                  </form>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {notes.length === 0 ? (
                      <p className="col-span-full text-center text-xs text-slate-400 py-6">
                        لا توجد ملاحظات بعد. اكتب أول ملاحظة لك الآن!
                      </p>
                    ) : (
                      notes.map((n) => (
                        <div key={n.id} className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-1.5 relative group">
                          <button
                            onClick={() => handleDeleteNote(n.id)}
                            className="absolute top-3 left-3 text-slate-400 hover:text-rose-600 transition"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <h4 className="text-sm font-black text-slate-900 pl-6">{n.title}</h4>
                          <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{n.body}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: TO-DO LIST */}
              {activeTab === 'todos' && (
                <div className="space-y-4">
                  <form onSubmit={handleAddTodo} className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={todoText}
                      onChange={(e) => setTodoText(e.target.value)}
                      placeholder="أضف مهمة جديدة (مثال: حل 10 مسائل رياضيات)"
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs sm:text-sm font-bold focus:outline-none focus:border-emerald-600"
                    />
                    <select
                      value={todoPriority}
                      onChange={(e) => setTodoPriority(e.target.value)}
                      className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold text-slate-700"
                    >
                      <option value="high">أولوية عالية</option>
                      <option value="medium">أولوية متوسطة</option>
                      <option value="low">لاحقاً</option>
                    </select>
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                    >
                      <Plus className="w-4 h-4" />
                      <span>إضافة</span>
                    </button>
                  </form>

                  <div className="space-y-2">
                    {todos.length === 0 ? (
                      <p className="text-center text-xs text-slate-400 py-6">قائمة مهامك فارغة حالياً.</p>
                    ) : (
                      todos.map((t) => (
                        <div
                          key={t.id}
                          className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition ${
                            t.done ? 'bg-slate-50 border-slate-200 opacity-70' : 'bg-white border-slate-200 hover:border-emerald-400'
                          }`}
                        >
                          <button
                            onClick={() => handleToggleTodo(t.id)}
                            className="flex items-center gap-2.5 text-right flex-1"
                          >
                            {t.done ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                            ) : (
                              <Circle className="w-5 h-5 text-slate-400 flex-shrink-0" />
                            )}
                            <span className={`text-xs sm:text-sm font-bold ${t.done ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                              {t.text}
                            </span>
                          </button>

                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                t.priority === 'high'
                                  ? 'bg-rose-50 text-rose-700'
                                  : t.priority === 'medium'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {t.priority === 'high' ? 'مهم جداً' : t.priority === 'medium' ? 'متوسط' : 'عادي'}
                            </span>
                            <button
                              onClick={() => handleDeleteTodo(t.id)}
                              className="text-slate-400 hover:text-rose-600 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: AI PRIORITY & TIME ORGANIZER */}
              {activeTab === 'ai' && (
                <div className="space-y-4">
                  {isDemoStudent && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-center justify-between">
                      <span>وضع التجربة المجاني: متاح 5 رسائل فقط لتنظيم أولوياتك</span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-white border border-amber-300">
                        المستخدم: {demoAiCount} / 5
                      </span>
                    </div>
                  )}

                  <form onSubmit={handleOrganizeWithAi} className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-black text-emerald-900">
                        اكتب اللي وراك النهاردة والذكاء الاصطناعي هيرتبلك وقتك وأولوياتك:
                      </label>
                      {todos.some((t) => !t.done) && (
                        <button
                          type="button"
                          onClick={handleImportTodosToAi}
                          className="text-[11px] font-bold text-emerald-700 hover:underline"
                        >
                          + استيراد مهامي الحالية
                        </button>
                      )}
                    </div>

                    <textarea
                      rows={3}
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                      placeholder="مثال: عندي امتحان علوم بكرة وواجب عربي ومحتاج أراجع جدول الضرب وألعب شوية..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-emerald-200 text-xs sm:text-sm focus:outline-none focus:border-emerald-600"
                    />

                    <button
                      type="submit"
                      disabled={aiLoading}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 shadow-sm transition"
                    >
                      <Send className="w-4 h-4" />
                      <span>{aiLoading ? 'جاري ترتيب أولوياتك...' : 'رتبلي أولوياتي ونظم وقتي'}</span>
                    </button>
                  </form>

                  <div className="space-y-3">
                    {aiPlans.map((p) => (
                      <div key={p.id} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span className="font-bold text-emerald-700 inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>خطة الأولويات المقترحة</span>
                          </span>
                          <span>{new Date(p.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="text-xs text-slate-500 font-bold bg-slate-50 p-2 rounded-lg">طلبك: {p.prompt}</p>
                        <div className="space-y-1.5 pt-1">
                          {String(p.plan || '')
                            .split('\n')
                            .map((line) => line.replace(/^\*+|\*+$/g, '').trim())
                            .filter(Boolean)
                            .map((line, lIdx) => (
                              <div
                                key={lIdx}
                                className="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-100 text-xs sm:text-sm text-slate-800 leading-relaxed font-semibold"
                              >
                                {line}
                              </div>
                            ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* CENTER SCREEN NOTICE FOR DEMO STUDENT AFTER 5 MESSAGES */}
      {showDemoLimitModal && (
        <div className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 text-center shadow-2xl border-2 border-amber-400 space-y-4 animate-bounce-once">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Lock className="w-8 h-8" />
            </div>
            <h4 className="text-lg sm:text-xl font-black text-slate-900">
              انتهت الرسائل التجريبية (5 / 5)
            </h4>
            <p className="text-sm font-bold text-slate-700 leading-relaxed">
              يجب عليك تسجيل دخول بإيميل حقيقي لاستخدام النوت بوك بشكل ممتاز وشكراً لك
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                onClick={() => {
                  setShowDemoLimitModal(false);
                  onClose();
                  if (onOpenAuth) onOpenAuth('register');
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm transition"
              >
                تسجيل دخول / حساب حقيقي
              </button>
              <button
                onClick={() => setShowDemoLimitModal(false)}
                className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
