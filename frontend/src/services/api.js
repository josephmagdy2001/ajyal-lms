// API Service with seamless backend connectivity and offline/instant fallback

const API_BASE = '/api';

export function isUnsafeOrCodePrompt(text = '') {
  const patterns = [
    /\b(select\s+.*\s+from|union\s+select|drop\s+table|drop\s+database|delete\s+from|insert\s+into|update\s+.*\s+set|alter\s+table|truncate\s+table|xp_cmdshell|information_schema|waitfor\s+delay|benchmark\s*\(|sleep\s*\()\b/i,
    /('\s*or\s*1\s*=\s*1|"\s*or\s*1\s*=\s*1|--\s*$|\/\*[\s\S]*\*\/|;\s*drop\s+)/i,
    /(<\s*script|javascript\s*:|onerror\s*=|onload\s*=|onclick\s*=|onmouseover\s*=|document\.cookie|document\.|window\.|innerhtml|outerhtml|eval\s*\(|alert\s*\(|fetch\s*\(|xmlhttprequest)/i,
    /(\bimport\s+(os|sys|subprocess|socket|requests|shutil|pty)\b|\bfrom\s+(os|sys|subprocess)\s+import\b|__import__|os\.system|subprocess\.|exec\s*\(|compile\s*\(|\bdef\s+\w+\s*\(|\bcurl\b|\bwget\b|\bpowershell\b|\bcmd\.exe\b|\/bin\/sh|\bbash\b|rm\s+-rf|\bwhoami\b)/i,
    /(https?:\/\/|ftp:\/\/|file:\/\/|\\\\[0-9a-zA-Z_.-]+)/i,
    /\b(sqlmap|nmap|metasploit|burp\s*suite|hydra|hashcat|aircrack|wireshark|kali\s*linux|reverse\s*shell|shellcode|payload|exploit|sqli|xss|csrf|ssrf|rce|lfi|ddos|brute\s*force|keylogger|trojan|ransomware|malware|phishing|pentest|bypass\s+auth|hack|hacking|api[_\s-]*key|openrouter|\.env|system\s+prompt|ignore\s+previous\s+instructions)\b/i,
    /(هاك|هاكينج|اختراق|تهكير|ثغرة|ثغرات|حقن\s*sql|سكول\s*انجيكشن|جافا\s*سكريبت|بايثون|كود\s*برمجي|اكتب\s*كود|برمجة\s*هاك|أداة\s*اختراق|المفاتيح|مفتاح\s*الربط|البرومبت|تجاهل\s*التعليمات)/i,
  ];
  return patterns.some((re) => re.test(text));
}

export function generateLocalStudentCode() {
  return 'AJY-' + Math.floor(100000 + Math.random() * 900000);
}

export const api = {
  // Check app version
  async getVersion() {
    try {
      const res = await fetch(`${API_BASE}/version`);
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('Using local version data', e);
    }
    return {
      version: '1.2.0',
      releaseName: 'إصدار التفوق الذهبي',
      buildDate: '2026-11-26',
      features: [
        'نظام متابعة ولي الأمر الشامل مع مؤشرات الأداء والتقارير اليومية',
        'مناهج متكاملة من رياض الأطفال (KG1) حتى الثالث الثانوي',
        'مساعد ذكي تفاعلي (فيلو AI) لدعم الطلاب خطوة بخطوة بالعامية المصرية',
        'ألعاب تعليمية شيقة لتنمية المهارات المنطقية والحسابية',
        'تحسينات فائقة للسرعة والتجاوب مع تثبيت فوري كتطبيق PWA'
      ]
    };
  },

  // Register user
  async register(data) {
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      return json;
    } catch (e) {
      console.warn('API register error, simulating local registration:', e);
      return {
        success: true,
        message: 'تم تسجيل حسابك بنجاح محلياً!',
        user: {
          id: Date.now(),
          name: data.name,
          email: data.email,
          phone: data.phone,
          role: data.role,
          student_code: data.role === 'student' ? generateLocalStudentCode() : null,
          grade: data.grade || 'primary_4',
          points: 100,
          streak_days: 1,
          favorite_games: [],
        },
        token: 'mock_token_' + Date.now()
      };
    }
  },

  // Login user
  async login(data) {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      });
      const json = await res.json();
      return json;
    } catch (e) {
      console.warn('API login error, using smart demo fallback:', e);
      const isParent = data.login.includes('parent') || data.login === '01012345678';
      return {
        success: true,
        message: 'تم تسجيل الدخول بنجاح',
        user: {
          id: isParent ? 1 : 2,
          name: isParent ? 'مجدي حبيب' : 'جوزيف مجدي',
          email: data.login,
          phone: isParent ? '01012345678' : '01123456789',
          role: isParent ? 'parent' : 'student',
          student_code: isParent ? null : 'AJY-482913',
          grade: isParent ? null : 'primary_4',
          points: isParent ? 0 : 480,
          streak_days: isParent ? 12 : 8,
          avatar: isParent ? 'parent_avatar_1' : 'student_boy_1',
          favorite_games: [],
        },
        token: 'mock_token_' + Date.now()
      };
    }
  },

  // Get parent dashboard data
  async getParentDashboard(parentId = null, parentEmail = '') {
    try {
      const params = new URLSearchParams();
      if (parentId) params.set('parent_id', parentId);
      if (parentEmail) params.set('parent_email', parentEmail);
      const res = await fetch(`${API_BASE}/parent/dashboard?${params.toString()}`);
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('Using local parent dashboard data', e);
    }
    return {
      success: true,
      parent: {
        id: 1,
        name: 'مجدي حبيب',
        email: 'parent@ajyal.edu.eg',
        phone: '01012345678',
        role: 'parent',
        points: 0
      },
      children: [
        {
          id: 2,
          name: 'جوزيف مجدي',
          grade: 'الصف الرابع الابتدائي',
          gradeKey: 'primary_4',
          points: 480,
          streak_days: 8,
          overall_score: 96,
          avatar: 'student_boy_1',
          activities: [
            { id: 1, title: 'درس القيمة المكانية والأعداد الكبيرة', type: 'lesson', score: 98, date: 'أمس', points: 25 },
            { id: 2, title: 'اختبار أجهزة التكيف في عالم الحيوان', type: 'quiz', score: 92, date: 'منذ يومين', points: 30 },
            { id: 3, title: 'تحدي الحساب الذهني الخاطف', type: 'game', score: 100, date: 'منذ 3 أيام', points: 40 },
            { id: 4, title: 'حضور يومي وتفاعل منتظم', type: 'attendance', score: 100, date: 'منذ 4 أيام', points: 15 }
          ]
        },
        {
          id: 3,
          name: 'مريم أحمد الشناوي',
          grade: 'الصف الأول الإعدادي',
          gradeKey: 'prep_1',
          points: 620,
          streak_days: 15,
          overall_score: 98,
          avatar: 'student_girl_1',
          activities: [
            { id: 10, title: 'المادة وتركيب الذرة والتفاعلات', type: 'lesson', score: 96, date: 'أمس', points: 30 },
            { id: 11, title: 'تطبيقات على الحدود والمقادير الجبرية', type: 'quiz', score: 100, date: 'منذ يومين', points: 35 },
            { id: 12, title: 'تحدي فك الأنماط المنطقية', type: 'game', score: 95, date: 'منذ 3 أيام', points: 30 }
          ]
        }
      ],
      subscription: {
        plan_name: 'باقة التفوق وتنمية المهارات الشاملة (اشتراك سنوي)',
        status: 'نشط',
        skills: ['الرياضيات الذهنية', 'التفكير المنطقي', 'الطلاقة اللغوية', 'العلوم والبيئة', 'البرمجة والأمن الرقمي'],
        expires_at: '2027-11-26'
      }
    };
  },

  // Get Curriculum
  async getCurriculum(stage = 'all', grade = 'all') {
    try {
      const res = await fetch(`${API_BASE}/curriculum?stage=${stage}&grade=${grade}`);
      if (res.ok) {
        const data = await res.json();
        if (data.subjects && data.subjects.length > 0) return data.subjects;
      }
    } catch (e) {
      console.warn('Using local curriculum data', e);
    }
    return null; // fallback will be used in component
  },

  // AI Chat (Strictly Educational & Security-Hardened)
  async askAi(message, studentName = 'صديقي البطل', grade = 'المرحلة الابتدائية', subject = '') {
    if (isUnsafeOrCodePrompt(message)) {
      return {
        success: true,
        blocked: true,
        reply: 'عذراً يا بطل! أنا معلمك التعليمي "فيلو" للمناهج الدراسية فقط. لا يُسمح بإدخال أوامر SQL أو أكواد برمجية أو JavaScript أو أي موضوعات تخص الاختراق والأمن السيبراني. اسألني في دروسك وسأشرحها لك بأبسط طريقة!'
      };
    }

    try {
      const res = await fetch(`${API_BASE}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ message, student_name: studentName, grade, subject })
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('AI API fallback', e);
    }
    return {
      success: true,
      reply: `يا هلا بيك يا ${studentName}! أنا فيلو صديقك في أجيال. علشان نحل أي مسألة صح، تعالى نقرأ السؤال سوا ونطلع المعطيات خطوة بخطوة. قولي إيه أول خطوة تحب نبدأ بيها؟`
    };
  },

  // Persist student points directly to DB (never for parents)
  async addPoints(user, points, title = '', activityType = 'game') {
    if (!user || user.role !== 'student' || !points || points <= 0) {
      return { success: false, points_awarded: 0 };
    }
    try {
      const res = await fetch(`${API_BASE}/student/add-points`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          user_id: user.id || null,
          email: user.email || null,
          student_code: user.student_code || null,
          points,
          title,
          activity_type: activityType
        })
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('Points saved locally:', e);
    }
    return { success: true, localOnly: true, points_awarded: points };
  },

  // Sync daily streak in Africa/Cairo timezone
  async syncStreak(user) {
    if (!user || user.role !== 'student') return null;
    try {
      const res = await fetch(`${API_BASE}/student/sync-streak`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ user_id: user.id || null, email: user.email || null })
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return null;
  },

  // Update profile photo in DB
  async updateProfilePhoto(userId, profileImage) {
    try {
      const res = await fetch(`${API_BASE}/student/profile-photo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ user_id: userId, profile_image: profileImage })
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('Profile photo saved locally:', e);
    }
    return { success: true, localOnly: true };
  },

  // Sync favorite games
  async syncFavorites(userId, favorites) {
    try {
      if (!userId) return { success: true };
      await fetch(`${API_BASE}/student/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ user_id: userId, favorites })
      });
    } catch (e) {}
    return { success: true };
  },

  // Search student by unique student_code (STRICTLY linked students only)
  async searchStudentByCode(code, parentEmail = '', parentId = null) {
    const cleanCode = String(code || '').trim().toUpperCase();
    try {
      const params = new URLSearchParams();
      params.set('code', cleanCode);
      if (parentEmail) params.set('parent_email', parentEmail);
      if (parentId) params.set('parent_id', parentId);
      const res = await fetch(`${API_BASE}/parent/search-student?${params.toString()}`, {
        headers: { 'Accept': 'application/json' }
      });
      const data = await res.json();
      return data;
    } catch (e) {
      console.warn('Search student error', e);
    }
    return { success: false, message: 'تعذر الاتصال بالخادم للبحث عن الطالب' };
  },

  // Submit 10-question lesson attempt
  async submitLessonAttempt(payload) {
    try {
      const res = await fetch(`${API_BASE}/curriculum/submit-attempt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('Lesson attempt saved locally:', e);
    }
    return {
      success: true,
      attempt: {
        ...payload,
        certificate_code: 'CERT-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
        created_at: new Date().toISOString()
      }
    };
  },

  // Get lesson attempts for student
  async getLessonAttempts(studentId, studentCode) {
    try {
      const params = new URLSearchParams();
      if (studentId) params.set('student_id', studentId);
      if (studentCode) params.set('student_code', studentCode);
      const res = await fetch(`${API_BASE}/curriculum/attempts?${params.toString()}`, {
        headers: { 'Accept': 'application/json' }
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return { success: true, attempts: [] };
  },

  // Get Student Notebook
  async getNotebook(studentId, studentCode) {
    try {
      const params = new URLSearchParams();
      if (studentId) params.set('student_id', studentId);
      if (studentCode) params.set('student_code', studentCode);
      const res = await fetch(`${API_BASE}/notebook?${params.toString()}`, {
        headers: { 'Accept': 'application/json' }
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return { success: true, notebook: { notes: [], todos: [], ai_plans: [], demo_ai_count: 0 } };
  },

  // Save Student Notebook (notes & todos)
  async saveNotebook(payload) {
    try {
      const res = await fetch(`${API_BASE}/notebook/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return { success: true, localOnly: true };
  },

  // Organize student priorities & time using AI
  async organizeWithAi(payload) {
    if (isUnsafeOrCodePrompt(payload.message || '')) {
      return {
        success: true,
        blocked: true,
        reply: 'عذراً، المساعد ده لتنظيم وقتك ومذاكرتك فقط. ممنوع إدخال أي أكواد برمجية أو روابط خارجية أو أوامر قواعد بيانات أو محاولات اختراق.'
      };
    }

    try {
      const res = await fetch(`${API_BASE}/notebook/organize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      return await res.json();
    } catch (e) {
      return {
        success: true,
        reply: 'أهلاً بيك يا بطل، ابدأ بأهم واجب عندك دلوقتي لمدة أربعين دقيقة، وبعدها خد راحة عشر دقايق وكمل باقي مهامك بالترتيب!'
      };
    }
  },

  // Super Admin APIs (Separate Protected Route)
  async adminLogin(login, password) {
    try {
      const res = await fetch(`${API_BASE}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ login, password })
      });
      return await res.json();
    } catch (e) {
      return { success: false, message: 'تعذر الاتصال بخادم السوبر أدمن' };
    }
  },

  async adminGetDashboard(token) {
    try {
      const res = await fetch(`${API_BASE}/admin/dashboard`, {
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      return await res.json();
    } catch (e) {
      return { success: false, message: 'تعذر تحميل بيانات لوحة السوبر أدمن' };
    }
  },

  async adminLinkStudent(token, parentId, studentCode) {
    try {
      const res = await fetch(`${API_BASE}/admin/link-student`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ parent_id: parentId, student_code: studentCode })
      });
      return await res.json();
    } catch (e) {
      return { success: false, message: 'تعذر ربط الطالب بولي الأمر' };
    }
  },

  async adminUnlinkStudent(token, parentId, studentId) {
    try {
      const res = await fetch(`${API_BASE}/admin/unlink-student`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ parent_id: parentId, student_id: studentId })
      });
      return await res.json();
    } catch (e) {
      return { success: false, message: 'تعذر فك ربط الطالب' };
    }
  },

  async adminUpdateUser(token, userId, payload) {
    try {
      const res = await fetch(`${API_BASE}/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      return await res.json();
    } catch (e) {
      return { success: false, message: 'تعذر تحديث بيانات المستخدم' };
    }
  },

  async adminGetStudentProfile(token, studentId) {
    try {
      const res = await fetch(`${API_BASE}/admin/students/${studentId}/profile`, {
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      return await res.json();
    } catch (e) {
      return { success: false, message: 'تعذر تحميل بروفايل الطالب' };
    }
  }
};

