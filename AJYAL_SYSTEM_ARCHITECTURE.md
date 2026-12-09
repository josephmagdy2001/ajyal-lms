# منصة أجيال التعليمية — AjYAL LMS
## الدليل التقني الشامل ومعمارية النظام (System Architecture & Documentation)

---

### 1. نظرة عامة على المشروع (Overview)
منصة **أجيال (AjYAL LMS)** هي منصة تعليمية عربية متكاملة مصممة خصيصاً للمنهج المصري، تغطي كافة المراحل التعليمية من **رياض الأطفال (KG1 & KG2)** حتى **الثانوية العامة (الصف الثالث الثانوي)**.
تتميز المنصة بتقديم تجربة تفاعلية تجمع بين:
1. **متابعة ولي الأمر (Parent Supervision Portal)**: لوحة تحكم حصرية لمتابعة تحصيل الابن الدراسي، نسب الإنجاز، مؤشرات المهارات (Skill Radar)، والاشتراك في باقات تطوير المهارات.
2. **تسجيل دخول وخيارات متعددة (Student vs Parent)**: شاشة تسجيل منقسمة (Split-Screen Auth) تطابق أحدث معايير UI/UX المتقدمة المأخوذة من مرجع `cuellarfr/design-skills`.
3. **تطبيق ويب تقدمي (PWA)**: قابل للتثبيت على الهواتف والأجهزة مع دعم كامل للتخزين المؤقت والعمل بدون إنترنت (Offline-First)، وزر تحقق وتثبيت التحديثات بمقارنة إصدار السيرفر مع إصدار الجهاز.
4. **المساعد الذكي (فيلو AI Tutor)**: مساعد ذكي تفاعلي يشرح للطلاب بالعامية المصرية الودودة ويوجههم خطوة بخطوة في حل الواجب دون إعطاء الإجابات النهائية بشكل مباشر.
5. **ركن الألعاب التعليمية**: باقة ألعاب منظمة (حساب ذهني خاطف، بطاقات ذاكرة بصرية، أنماط وذكاء منطقي، معجم ولغات).
6. **التحقق الصارم من المدخلات (Strict Egyptian Validation)**: تحقق دقيق من الاسم، والبريد، والتحقق أن رقم الهاتف المصري 11 رقماً بالضبط ويبدأ بـ `010 / 011 / 012 / 015` ولا يقبل أي حروف، مع قائمة شروط كلمة المرور التفاعلية التي تضيء بالأخضر وعلامة الصح عند استيفاء كل شرط.

---

### 2. البنية التقنية (Tech Stack)
| الطبقة | التقنية المستخدمة | التفاصيل |
|---|---|---|
| **Backend API** | **Laravel (PHP 8.2)** | RESTful API, Sanctum Auth, Eloquent Models, Form Request Validation |
| **Database** | **MySQL (InnoDB)** | فهارس سريعة (Composite Indexing), العلاقات (Foreign Keys مع Cascade/SetNull) |
| **Frontend** | **React 18 + Vite** | تطبيق فائق السرعة، انعدام وقت التحميل (Instant Zero-Lag SPA) |
| **Styling** | **Tailwind CSS v3** | معايير التصميم الرفيعة المستوحاة من `cuellarfr/design-skills`، Glassmorphism، خطوط Cairo & Tajawal |
| **Icons & UI** | **Lucide-React** | أيقونات حديثة متوافقة مع الاتجاه العربي (RTL) |
| **PWA & Offline** | **Service Worker + Web Manifest** | Caching Strategy (Cache-First للأصول و Network-First للتحديثات) |

---

### 3. بنية قاعدة البيانات والفهارس السريعة (Database & Indexing Optimization)

تم تجهيز قاعدة البيانات `ajyal_lms` بفهارس ذكية لضمان أعلى سرعة استجابة واستعلام:
- **`users` Table**:
  - `id` (Primary Key)
  - `name`, `email` (Unique + Index)
  - `phone` (Indexed - 11 digits Egyptian number)
  - `role` (Indexed: `student`, `parent`, `admin`)
  - `grade` (Indexed: `kg1`, `kg2`, `primary_1`..`primary_6`, `prep_1`..`prep_3`, `sec_1`..`sec_3`)
  - `parent_id` (Indexed Foreign Key linked to `users.id`)
  - `points` (Indexed for Leaderboard ranking)
  - `streak_days` (Daily learning habit counter)
  - **Composite Indexes**: `['role', 'grade']` و `['parent_id', 'role']` لتسريع جلب أبناء ولي الأمر والمراحل في أجزاء من الميلي ثانية.

- **`subjects` Table**:
  - `stage` (Index: `kg`, `primary`, `prep`, `secondary`)
  - `grade` (Index)
  - `name`, `icon`, `color`, `lessons_count`
  - Composite Index: `['stage', 'grade']`

- **`lessons` Table**:
  - `subject_id` (Foreign Key -> `subjects.id` Cascade)
  - `title`, `summary`, `content_steps` (JSON), `quiz_data` (JSON), `points`, `order_index` (Index)

- **`games` Table**:
  - `slug` (Unique Index), `title`, `category` (Index: `math`, `memory`, `puzzle`, `logic`, `language`, `science`)
  - `grade_stage` (Index), `difficulty`, `points_reward`, `icon`, `is_active` (Index)

- **`parent_subscriptions` Table**:
  - `parent_id`, `student_id` (Foreign Keys -> `users.id`)
  - `plan_name`, `skills_tracked` (JSON), `status` (Index: `active`, `expired`, `pending`), `price`, `expires_at`

- **`student_activities` Table**:
  - `student_id` (Foreign Key), `activity_type` (Index: `lesson`, `game`, `quiz`, `attendance`, `eco_challenge`)
  - `score`, `points_earned`, `notes`, `created_at` (Index)

---

### 4. حسابات تجريبية جاهزة للاختبار (Demo Accounts)

| الحساب | البريد الإلكتروني | الهاتف المصري | كلمة المرور | الدور والصف |
|---|---|---|---|---|
| **ولي الأمر** | `parent@ajyal.edu.eg` | `01012345678` | `Parent@12345` | ولي أمر الطالبين (عمر ومريم) |
| **الطالب 1** | `student@ajyal.edu.eg` | `01123456789` | `Student@12345` | الصف الرابع الابتدائي (ابن) |
| **الطالبة 2** | `mariam@ajyal.edu.eg` | `01234567890` | `Mariam@12345` | الصف الأول الإعدادي (ابنة) |

---

### 5. مسارات الـ API الرئيسية (API Endpoints)
- `POST /api/auth/register`: إنشاء حساب جديد مع فحص دقيق للهاتف المصري (11 رقم) وشروط كلمة المرور.
- `POST /api/auth/login`: تسجيل الدخول بالبريد أو رقم الهاتف.
- `GET /api/version`: فحص إصدار التطبيق ومقارنة النسخ وتفاصيل التحديث لـ PWA.
- `GET /api/curriculum`: جلب المواد والدروس مصنفة حسب المرحلة والصف.
- `GET /api/games`: جلب قائمة الألعاب التعليمية وتصنيفاتها.
- `POST /api/games/submit-score`: حفظ نتيجة الطالب في اللعبة وإضافة نقاط التميز.
- `GET /api/parent/dashboard`: جلب بيانات متابعة الأبناء ومعدل الدرجات وتفاصيل الاشتراك.
- `POST /api/ai/chat`: محادثة المساعد فيلو AI التعليمي بالعامية المصرية.

---

### 6. تشغيل المشروع (How to Run)
1. **الخادم الخلفي (Laravel Server)**:
   ```bash
   cd E:\AjYAL\backend
   php artisan serve --port=8000
   ```
2. **الواجهة الأمامية (React Vite PWA)**:
   ```bash
   cd E:\AjYAL\frontend
   npm run dev
   # أو فتح النسخة المدمجة مباشرة على: http://localhost:8000
   ```

