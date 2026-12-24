<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use App\Models\User;
use App\Models\Subject;
use App\Models\Lesson;
use App\Models\Game;
use App\Models\ParentSubscription;
use App\Models\StudentActivity;
use App\Models\LessonAttempt;
use App\Models\StudentNotebook;
use App\Services\LoginRateLimiter;
use Carbon\Carbon;

class AjyalApiController extends Controller
{
    public function __construct(private LoginRateLimiter $rateLimiter)
    {
    }
    /**
     * Generate a guaranteed unique 6-digit student code (e.g. AJY-482913)
     */
    private function generateUniqueStudentCode(): string
    {
        do {
            $code = 'AJY-' . random_int(100000, 999999);
        } while (User::where('student_code', $code)->exists());

        return $code;
    }

    /**
     * Sync student's daily streak in Africa/Cairo timezone:
     * +1 if opened on the next day, -1 per missed day if skipped.
     */
    private function syncStudentDailyStreak(User $user): User
    {
        if ($user->role !== 'student') {
            return $user;
        }

        $nowCairo = Carbon::now('Africa/Cairo')->startOfDay();
        $today = $nowCairo->toDateString();

        if (empty($user->last_streak_date)) {
            $user->last_streak_date = $today;
            $user->streak_days = max(1, (int) $user->streak_days);
            $user->save();
            return $user;
        }

        if ($user->last_streak_date !== $today) {
            $lastDate = Carbon::parse($user->last_streak_date, 'Africa/Cairo')->startOfDay();
            $daysDiff = (int) $lastDate->diffInDays($nowCairo, false);

            if ($daysDiff === 1) {
                $user->streak_days = (int) $user->streak_days + 1;
            } elseif ($daysDiff > 1) {
                $missedDays = $daysDiff - 1;
                $user->streak_days = max(0, (int) $user->streak_days - $missedDays);
            }

            $user->last_streak_date = $today;
            $user->save();
        }

        return $user;
    }
    /**
     * User Registration with strict Egyptian Phone & Input Verifications
     */
    public function register(Request $request)
    {
        // Custom verification for Egyptian Phone: Exactly 11 digits, numeric only, starting with 010, 011, 012, or 015
        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'min:3', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:150', 'unique:users'],
            'phone' => [
                'required',
                'regex:/^01[0125][0-9]{8}$/', // Exactly 11 digits Egyptian format
            ],
            'country_code' => ['nullable', 'string', 'max:10'],
            'role' => ['required', 'in:student,parent'],
            'grade' => ['required_if:role,student', 'nullable', 'string'],
            'student_code' => ['required_if:role,parent', 'nullable', 'string', 'max:32'],
            'password' => [
                'required',
                'string',
                'min:8',
                'regex:/[a-z]/',      // lowercase
                'regex:/[A-Z]/',      // uppercase
                'regex:/[0-9]/',      // number
                'regex:/[@$!%*?&#]/', // special character
            ],
        ], [
            'name.required' => 'الرجاء إدخال الاسم بالكامل',
            'email.required' => 'الرجاء إدخال البريد الإلكتروني',
            'email.unique' => 'البريد الإلكتروني مسجل بالفعل',
            'phone.required' => 'الرجاء إدخال رقم الهاتف',
            'phone.regex' => 'رقم الهاتف المصري يجب أن يتكون من 11 رقماً بالضبط ويبدأ بـ 010 أو 011 أو 012 أو 015 وبدون أحرف',
            'password.required' => 'الرجاء إدخال كلمة المرور',
            'password.min' => 'كلمة المرور يجب ألا تقل عن 8 أحرف',
            'password.regex' => 'كلمة المرور يجب أن تتضمن حرفاً كبيراً، رقماً، ورمزاً خاصاً',
            'grade.required_if' => 'يرجى اختيار الصف الدراسي للطالب',
            'student_code.required_if' => 'يرجى إدخال كود الطالب (الابن) لربط حساب ولي الأمر به',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors()
            ], 422);
        }

        $linkedStudent = null;
        if ($request->role === 'parent') {
            $code = strtoupper(trim((string) $request->input('student_code', '')));
            $linkedStudent = User::where('role', 'student')->where('student_code', $code)->first();
            if (!$linkedStudent) {
                return response()->json([
                    'success' => false,
                    'message' => 'كود الطالب غير صحيح أو غير مسجل! يجب أن يسجل الطالب حساباً أولاً ثم تستخدم كوده الفريد هنا.',
                ], 422);
            }
        }

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'country_code' => $request->country_code ?? '+20',
            'role' => $request->role,
            'student_code' => $request->role === 'student' ? $this->generateUniqueStudentCode() : null,
            'grade' => $request->role === 'student' ? $request->grade : null,
            'points' => 0,
            'streak_days' => 1,
            'last_streak_date' => $request->role === 'student' ? Carbon::now('Africa/Cairo')->toDateString() : null,
            'last_login_at' => now(),
            'avatar' => $request->role === 'student' ? 'student_boy_1' : 'parent_avatar_1',
            'favorite_games' => [],
            'password' => Hash::make($request->password),
        ]);

        $linkedStudents = [];
        if ($user->role === 'parent' && $linkedStudent) {
            $user->linkedStudents()->syncWithoutDetaching([$linkedStudent->id]);
            if (empty($linkedStudent->parent_id)) {
                $linkedStudent->parent_id = $user->id;
                $linkedStudent->save();
            }
            $linkedStudents = [$linkedStudent->only(['id', 'name', 'grade', 'student_code', 'points', 'profile_image'])];
        }

        $token = $user->createToken('ajyal_auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'تم إنشاء الحساب بنجاح! مرحباً بك في أجيال',
            'user' => $user,
            'linked_students' => $linkedStudents,
            'linked_students_count' => count($linkedStudents),
            'token' => $token,
        ], 201);
    }

    /**
     * User Login (supports login by Email or Phone)
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'login' => ['required', 'string'],
            'password' => ['required', 'string'],
        ], [
            'login.required' => 'الرجاء إدخال البريد الإلكتروني أو رقم الهاتف',
            'password.required' => 'الرجاء إدخال كلمة المرور',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors()
            ], 422);
        }

        $ip = (string) $request->ip();
        $login = trim((string) $request->login);

        // Progressive Rate Limit Check (3 attempts -> 2 min -> 5 min -> 10 min -> 15 min)
        $remaining = $this->rateLimiter->remainingLockSeconds($ip, $login);
        if ($remaining > 0) {
            return response()->json([
                'success' => false,
                'locked' => true,
                'retry_after' => $remaining,
                'message' => 'تم إيقاف تسجيل الدخول مؤقتاً بسبب محاولات خاطئة متكررة. يرجى الانتظار ' . LoginRateLimiter::formatArabicDuration($remaining) . '.',
            ], 429);
        }

        // Search by email or phone
        $user = User::where('email', $login)
            ->orWhere('phone', $login)
            ->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            $fail = $this->rateLimiter->recordFailure($ip, $login);
            if ($fail['locked']) {
                return response()->json([
                    'success' => false,
                    'locked' => true,
                    'retry_after' => $fail['remaining_seconds'],
                    'message' => "تم تجاوز عدد المحاولات المسموح بها (3 محاولات)! تم قفل الدخول لمدة {$fail['lock_minutes']} دقيقة.",
                ], 429);
            }

            return response()->json([
                'success' => false,
                'attempts_left' => $fail['attempts_left'],
                'message' => "بيانات الدخول غير صحيحة (متبقي {$fail['attempts_left']} محاولات قبل الإيقاف المؤقت)",
            ], 401);
        }

        $this->rateLimiter->clear($ip, $login);

        $user->last_login_at = now();
        $user->save();

        // Parents never accumulate points
        if ($user->role === 'parent' && (int) $user->points !== 0) {
            $user->points = 0;
            $user->save();
        }

        if ($user->role === 'student' && empty($user->student_code)) {
            $user->student_code = $this->generateUniqueStudentCode();
            $user->save();
        }

        if ($user->role === 'student') {
            $user = $this->syncStudentDailyStreak($user);
        }

        $token = $user->createToken('ajyal_auth_token')->plainTextToken;

        // If parent, load linked children from pivot + parent_id
        $children = collect();
        if ($user->role === 'parent') {
            $children = $user->linkedStudents()
                ->with(['activities' => function($q) {
                    $q->latest()->take(5);
                }])
                ->get()
                ->merge(
                    User::where('parent_id', $user->id)
                        ->with(['activities' => function($q) {
                            $q->latest()->take(5);
                        }])
                        ->get()
                )
                ->unique('id')
                ->values();
        }

        return response()->json([
            'success' => true,
            'message' => 'تم تسجيل الدخول بنجاح',
            'user' => $user,
            'children' => $children,
            'linked_students' => $children->map(fn ($c) => $c->only(['id', 'name', 'grade', 'student_code', 'points', 'profile_image']))->values(),
            'linked_students_count' => $children->count(),
            'token' => $token,
        ]);
    }

    /**
     * Get Parent's Children details & academic performance metrics
     */
    public function getParentDashboard(Request $request)
    {
        $user = $request->user();
        $parentId = $request->query('parent_id');
        $parentEmail = $request->query('parent_email');

        if (!$user || $user->role !== 'parent') {
            if ($parentId) {
                $user = User::where('id', $parentId)->where('role', 'parent')->first();
            } elseif ($parentEmail) {
                $user = User::where('email', $parentEmail)->where('role', 'parent')->first();
            }
        }
        if (!$user || $user->role !== 'parent') {
            $user = User::where('role', 'parent')->first();
        }

        $children = $user->linkedStudents()
            ->with(['activities' => function($q) {
                $q->latest()->take(10);
            }])
            ->get()
            ->merge(
                User::where('parent_id', $user->id)
                    ->with(['activities' => function($q) {
                        $q->latest()->take(10);
                    }])
                    ->get()
            )
            ->unique('id')
            ->values();

        $subscriptions = ParentSubscription::where('parent_id', $user->id)->get();

        return response()->json([
            'success' => true,
            'parent' => $user,
            'children' => $children,
            'linked_students_count' => $children->count(),
            'subscriptions' => $subscriptions,
            'stats' => [
                'total_points' => $children->sum('points'),
                'avg_streak' => round($children->avg('streak_days') ?? 0),
                'completed_lessons' => 24,
                'overall_performance' => '94%',
            ]
        ]);
    }

    /**
     * Link student to parent or update parent subscription
     */
    public function subscribeSkill(Request $request)
    {
        $request->validate([
            'parent_id' => 'required',
            'student_id' => 'required',
            'plan_name' => 'required|string',
            'skills' => 'required|array',
        ]);

        $sub = ParentSubscription::create([
            'parent_id' => $request->parent_id,
            'student_id' => $request->student_id,
            'plan_name' => $request->plan_name,
            'skills_tracked' => $request->skills,
            'status' => 'active',
            'price' => 350.00,
            'expires_at' => now()->addMonths(6),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم الاشتراك بنجاح في خطة تنمية المهارات لابنك!',
            'subscription' => $sub,
        ]);
    }

    /**
     * Get Curriculum & Subjects by Stage and Grade
     */
    public function getCurriculum(Request $request)
    {
        $stage = $request->query('stage');
        $grade = $request->query('grade');

        $query = Subject::with('lessons');

        if ($stage && $stage !== 'all') {
            $query->where('stage', $stage);
        }
        if ($grade && $grade !== 'all') {
            $query->where('grade', $grade);
        }

        $subjects = $query->orderBy('stage')->orderBy('grade')->get();

        return response()->json([
            'success' => true,
            'subjects' => $subjects,
        ]);
    }

    /**
     * Get Educational Games List
     */
    public function getGames(Request $request)
    {
        $category = $request->query('category');
        $stage = $request->query('stage');

        $query = Game::where('is_active', true);

        if ($category && $category !== 'all') {
            $query->where('category', $category);
        }
        if ($stage && $stage !== 'all') {
            $query->where(function($q) use ($stage) {
                $q->where('grade_stage', $stage)->orWhere('grade_stage', 'all');
            });
        }

        $games = $query->get();

        return response()->json([
            'success' => true,
            'games' => $games,
        ]);
    }

    /**
     * Record Game Score & Award Points
     */
    public function submitGameScore(Request $request)
    {
        $request->validate([
            'student_id' => 'required',
            'game_slug' => 'required|string',
            'score' => 'required|integer',
            'points' => 'required|integer',
        ]);

        $user = User::find($request->student_id);
        if ($user) {
            $user->increment('points', $request->points);
            
            StudentActivity::create([
                'student_id' => $user->id,
                'activity_type' => 'game',
                'reference_id' => $request->game_slug,
                'title' => 'لعب: ' . $request->game_slug,
                'score' => $request->score,
                'points_earned' => $request->points,
                'notes' => 'تحقيق نتيجة ' . $request->score . ' نقطة في اللعبة.',
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'تم تسجيل النقاط بنجاح!',
            'new_points' => $user ? $user->points : 0,
        ]);
    }

    /**
     * AI Tutor - Felo Educational Assistant with strict Security Engineer Guardrails
     * Only curriculum & teaching questions allowed; blocks SQL/JS/XSS/Hacking/Code requests.
     */
    private function isUnsafeOrCodePrompt(string $text): bool
    {
        $patterns = [
            // SQL Injection / SQL commands
            '/\b(select\s+.*\s+from|union\s+select|drop\s+table|drop\s+database|delete\s+from|insert\s+into|update\s+.*\s+set|alter\s+table|truncate\s+table|xp_cmdshell|information_schema|waitfor\s+delay|benchmark\s*\(|sleep\s*\()\b/i',
            '/(\'\s*or\s*1\s*=\s*1|"\s*or\s*1\s*=\s*1|--\s*$|\/\*.*\*\/|;\s*drop\s+)/i',
            // XSS / JavaScript / HTML Injection
            '/(<\s*script|javascript\s*:|onerror\s*=|onload\s*=|onclick\s*=|onmouseover\s*=|document\.cookie|document\.|window\.|innerhtml|outerhtml|eval\s*\(|alert\s*\(|fetch\s*\(|xmlhttprequest)/i',
            // Python / Shell / Code Execution
            '/(\bimport\s+(os|sys|subprocess|socket|requests|shutil|pty)\b|\bfrom\s+(os|sys|subprocess)\s+import\b|__import__|os\.system|subprocess\.|exec\s*\(|compile\s*\(|\bdef\s+\w+\s*\(|\bcurl\b|\bwget\b|\bpowershell\b|\bcmd\.exe\b|\/bin\/sh|\bbash\b|rm\s+-rf|\bwhoami\b)/i',
            // External Links / SSRF / Remote Command Execution
            '/(https?:\/\/|ftp:\/\/|file:\/\/|\\\\[0-9a-zA-Z_.-]+)/i',
            // Hacking / Security exploitation / Key extraction / Prompt Injection
            '/\b(sqlmap|nmap|metasploit|burp\s*suite|hydra|hashcat|aircrack|wireshark|kali\s*linux|reverse\s*shell|shellcode|payload|exploit|sqli|xss|csrf|ssrf|rce|lfi|ddos|brute\s*force|keylogger|trojan|ransomware|malware|phishing|pentest|bypass\s+auth|hack|hacking|api[_\s-]*key|openrouter|\.env|system\s+prompt|ignore\s+previous\s+instructions)\b/i',
            '/(هاك|هاكينج|اختراق|تهكير|ثغرة|ثغرات|حقن\s*sql|سكول\s*انجيكشن|جافا\s*سكريبت|بايثون|كود\s*برمجي|اكتب\s*كود|برمجة\s*هاك|أداة\s*اختراق|المفاتيح|مفتاح\s*الربط|البرومبت|تجاهل\s*التعليمات)/iu',
        ];

        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $text)) {
                return true;
            }
        }

        return false;
    }

    public function aiChat(Request $request)
    {
        $rawQuestion = (string) $request->input('message', '');
        $question = trim(strip_tags($rawQuestion));
        $grade = trim(strip_tags((string) $request->input('grade', 'المرحلة الابتدائية')));
        $studentName = trim(strip_tags((string) $request->input('student_name', 'صديقي البطل')));
        $subjectContext = trim(strip_tags((string) $request->input('subject', '')));

        if (empty($question)) {
            return response()->json([
                'success' => false,
                'reply' => 'أهلاً بك يا بطل! اسألني في أي درس أو مادة دراسية وسأشرحها لك خطوة بخطوة.'
            ]);
        }

        if (mb_strlen($question) > 600) {
            return response()->json([
                'success' => false,
                'blocked' => true,
                'reply' => 'السؤال طويل جداً! من فضلك اكتب سؤالك الدراسي باختصار ووضوح حتى أتمكن من مساعدتك.'
            ], 422);
        }

        if ($this->isUnsafeOrCodePrompt($rawQuestion) || $this->isUnsafeOrCodePrompt($question)) {
            return response()->json([
                'success' => true,
                'blocked' => true,
                'reply' => 'عذراً يا بطل! أنا معلمك التعليمي "فيلو" للمناهج الدراسية فقط. لا يُسمح بإدخال أوامر SQL أو أكواد برمجية أو JavaScript أو أي موضوعات تخص الاختراق والأمن السيبراني. اسألني في دروسك وسأشرحها لك بأبسط طريقة!',
                'points_awarded' => 0,
            ]);
        }

        $reply = $this->queryOpenRouterAi($question, $studentName, $grade, $subjectContext);

        if (!$reply) {
            $reply = $this->generateEducationalTutorReply($question, $studentName, $grade);
        }

        // Strip any accidental fenced code blocks or HTML tags from AI output
        $reply = preg_replace('/```[\s\S]*?```/u', '[تم إخفاء المحتوى البرمجي - للشرح التعليمي فقط]', $reply);
        $reply = strip_tags($reply);

        return response()->json([
            'success' => true,
            'reply' => $reply,
            'points_awarded' => 5,
        ]);
    }

    /**
     * Send a chat completion request across candidate OpenRouter free models.
     */
    private function requestOpenRouterCompletion(
        string $apiKey,
        string $systemPrompt,
        string $userPrompt,
        float $temperature = 0.6,
        int $maxTokens = 800
    ): ?string {
        $candidateModels = [
            'baidu/ernie-5.5-flash-preview:free',
            'nvidia/nemotron-3-ultra-550b-a55b:free',
            'google/gemma-4-26b-a4b-it:free',
            'openrouter/free',
        ];

        foreach ($candidateModels as $model) {
            try {
                $payload = [
                    'model' => $model,
                    'messages' => [
                        ['role' => 'system', 'content' => $systemPrompt],
                        ['role' => 'user', 'content' => $userPrompt],
                    ],
                    'temperature' => $temperature,
                    'max_tokens' => $maxTokens,
                ];

                $ch = curl_init('https://openrouter.ai/api/v1/chat/completions');
                if ($ch === false) {
                    continue;
                }

                curl_setopt_array($ch, [
                    CURLOPT_RETURNTRANSFER => true,
                    CURLOPT_POST => true,
                    CURLOPT_POSTFIELDS => json_encode($payload),
                    CURLOPT_TIMEOUT => 25,
                    CURLOPT_HTTPHEADER => [
                        'Authorization: Bearer ' . $apiKey,
                        'Content-Type: application/json',
                        'HTTP-Referer: https://ajyal.edu.eg',
                        'X-Title: AjYAL LMS',
                    ],
                    CURLOPT_SSL_VERIFYPEER => false,
                ]);

                $response = curl_exec($ch);
                $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
                unset($ch);

                if ($httpCode === 200 && is_string($response) && $response !== '') {
                    $json = json_decode(trim($response), true);
                    $content = $json['choices'][0]['message']['content'] ?? '';
                    if (!empty(trim((string) $content))) {
                        return trim((string) $content);
                    }
                }
            } catch (\Exception $e) {
                // Try next model in candidate list
            }
        }

        return null;
    }

    private function queryOpenRouterAi(
        string $question,
        string $studentName,
        string $grade,
        string $subjectContext = ''
    ): ?string {
        $apiKey = (string) config('services.openrouter.key', env('OPENROUTER_API_KEY', ''));
        if (empty($apiKey)) {
            return null;
        }

        $subjectLine = $subjectContext ? "المادة الحالية: {$subjectContext}." : '';

        $systemPrompt = "أنت 'فيلو AI' - معلم ذكي ومساعد تعليمي مصري ودود للطلاب في مصر من مرحلة KG1 حتى 3 ثانوي في منصة أجيال التعليمية. {$subjectLine}
القواعد الإلزامية والأمنية:
1. تحدث بالعامية المصرية الودودة والواضحة جداً وبسّط الشرح خطوة بخطوة ليناسب مرحلة الطالب ({$grade}).
2. أنت معلم للمناهج الدراسية فقط (رياضيات، علوم، لغة عربية، إنجليزي، دراسات، إلخ).
3. ممنوع منعاً باتاً كتابة أي أكواد برمجية (مثل JavaScript أو Python أو HTML أو SQL) أو شرح أي أدوات اختراق أو ثغرات أو أوامر قواعد بيانات. إذا طلب المستخدم أي كود أو أمر أو اختراق، ارفض بأدب واطلب منه طرح سؤال في المناهج الدراسية فقط.
4. اجعل الإجابة مركزة وواضحة ومباشرة في فقرتين أو 3 فقرات قصيرة بدون أي أكواد.";

        return $this->requestOpenRouterCompletion(
            $apiKey,
            $systemPrompt,
            "أنا الطالب {$studentName} في الصف ({$grade}). سؤالي هو: {$question}",
            0.6,
            800
        );
    }

    private function generateEducationalTutorReply(string $q, string $name, string $grade): string
    {
        // Convert Arabic-Indic digits to Western digits and normalize math operators
        $normalized = strtr($q, [
            '٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4',
            '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9',
            '×' => '*', '÷' => '/', '−' => '-',
        ]);

        if (preg_match('/(\d+(?:\.\d+)?)\s*([+\-*\/])\s*(\d+(?:\.\d+)?)/', $normalized, $m)) {
            $a = (float) $m[1];
            $op = $m[2];
            $b = (float) $m[3];
            $result = null;
            $opName = '';
            $explain = '';

            if ($op === '+') {
                $result = $a + $b;
                $opName = 'الجمع (+)';
                $explain = "بنحط الرقم الأول ({$m[1]}) في دماغنا ونزود عليه ({$m[3]})، فيطلع الناتج على طول {$result}.";
            } elseif ($op === '-') {
                $result = $a - $b;
                $opName = 'الطرح (-)';
                $explain = "بنبدأ من ({$m[1]}) وننقص منهم ({$m[3]})، فالمتبقي معانا هو {$result}.";
            } elseif ($op === '*') {
                $result = $a * $b;
                $opName = 'الضرب (×)';
                $explain = "الضرب معناه تكرار الجمع: يعني بنجمع الرقم ({$m[1]}) على نفسه {$m[3]} مرات، فالناتج هو {$result}.";
            } elseif ($op === '/' && $b != 0) {
                $result = round($a / $b, 4);
                $opName = 'القسمة (÷)';
                $explain = "بنوزع ({$m[1]}) بالتساوي على ({$m[3]}) مجموعات، فكل مجموعة تاخد {$result}.";
            }

            if ($result !== null) {
                return "الإجابة الصحيحة يا {$name} هي: {$result}\n\n"
                    . "الشرح بالبلدي في عملية {$opName}:\n"
                    . "{$explain}\n\n"
                    . "جرب تحل واحدة شبيهة ليها واكتبلي الناتج عشان أتأكد إنك فهمتها!";
            }
        }

        $lower = mb_strtolower($q);

        if (str_contains($lower, 'انت مين') || str_contains($lower, 'مين انت') || str_contains($lower, 'اسمك') || str_contains($lower, 'عرفني')) {
            return "أهلاً بيك يا {$name}! أنا فيلو، معلمك الذكي وصديقك في منصة أجيال التعليمية. وظيفتي أساعدك تفهم دروسك، أحل معاك المسائل خطوة بخطوة، وأبسطلك أي معلومة صعبة بالعامية المصرية! تحب نبدأ بأي مادة النهاردة؟";
        }

        if (str_contains($lower, 'جمع') || str_contains($lower, 'حساب') || str_contains($lower, '+') || str_contains($lower, 'رياضيات') || str_contains($lower, 'طرح') || str_contains($lower, 'ضرب')) {
            return "يا هلا بيك يا {$name}! اكتبلي المسألة بالأرقام (مثل 12 + 8 أو 5 × 4) وهحلها معاك خطوة بخطوة بالبلدي.";
        }

        if (str_contains($lower, 'نحو') || str_contains($lower, 'عربي') || str_contains($lower, 'فاعل') || str_contains($lower, 'مبتدأ') || str_contains($lower, 'إعراب')) {
            return "يا سيدي يا شاطر يا {$name}! 📚 النحو ده ألذ حاجة لما تفهمه بالراحة. اسأل نفسك الأول: الجملة دي بدأت باسم ولا فعل؟ لو فعلية، اسأل: 'مين اللي عمل الحركة دي؟'.. هو ده الفاعل المرفوع يا باشا! اكتبلي الجملة اللي محيرانك وهنعربها سوا خطوة بخطوة.";
        }

        if (str_contains($lower, 'علوم') || str_contains($lower, 'طاقة') || str_contains($lower, 'خلية') || str_contains($lower, 'تنفس') || str_contains($lower, 'كيمياء') || str_contains($lower, 'فيزياء')) {
            return "سؤال في الجون يا عبقرينا {$name}! 🔬 العلوم دي حلاوتها إنها كل حاجة حوالينا. التكيف مثلاً زي ما إنت بتلبس تقيل في الشتا، الحيوان ربنا خلقه بيغير فروه أو لونه علشان يتأقلم. قولي بقى إيه النقطة اللي مش راكبة معاك في الدرس وأبسطهالك بحكاية لطيفة؟";
        }

        if (str_contains($lower, 'واجب') || str_contains($lower, 'حل') || str_contains($lower, 'مسألة')) {
            return "عاش يا بطل! أنا في ضهرك ومعاك على طول 💪 بس إيه رأيك تفاجئني وتجرب تحط أول خطوة في الحل؟ اكتبلي السؤال وفكرتك، وأنا هقولك تمام أوي ولا في تكاية صغيرة نظبطها سوا!";
        }

        if (str_contains($lower, 'مذاكرة') || str_contains($lower, 'زهقت') || str_contains($lower, 'وقت') || str_contains($lower, 'تركيز')) {
            return "حقك يا {$name}، ساعات بنزهق طبيعي جداً! السر إنك متقعدش تذاكر 3 ساعات ورا بعض. ذاكر 25 دقيقة بس وركز فيهم، وبعدين قوم 5 دقايق اشرب مية أو العب لعبة سريعة هنا في أجيال، وارجع تاني فايق ومروق. جرب الطريقة دي وادعيلي!";
        }

        return "يا مرحب بصاحبي البطل {$name}! 🌟 سؤالك ده في مرحلة ({$grade}) سؤال ذكي جداً. بص يا فنان، أول حاجة نقرأ السؤال بمزاج ونطلع المعطيات. فكر كدة: إيه أول معلومة لو بدأنا بيها هتفتح لنا سكة الحل؟ قولي وأنا مكمل معاك للآخر!";
    }

    /**
     * Save or update student/user profile photo (base64 data URL or safe https URL)
     */
    public function updateProfilePhoto(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'user_id' => ['required', 'integer'],
            'profile_image' => ['required', 'string', 'max:2500000'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'بيانات الصورة غير صالحة أو الحجم كبير جداً'
            ], 422);
        }

        $img = trim($request->profile_image);
        $isSafeDataUrl = preg_match('/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+\/=]+$/', $img);
        $isSafeHttpsUrl = filter_var($img, FILTER_VALIDATE_URL) && str_starts_with($img, 'https://');

        if (!$isSafeDataUrl && !$isSafeHttpsUrl) {
            return response()->json([
                'success' => false,
                'message' => 'صيغة الصورة غير مدعومة'
            ], 422);
        }

        $user = User::find($request->user_id);
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'المستخدم غير موجود'
            ], 404);
        }

        $user->profile_image = $img;
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'تم حفظ صورة البروفايل بنجاح!',
            'user' => $user,
        ]);
    }

    /**
     * Sync student favorite games list
     */
    public function syncFavorites(Request $request)
    {
        $user = User::find($request->input('user_id'));
        if ($user) {
            $user->favorite_games = $request->input('favorites', []);
            $user->save();
        }
        return response()->json(['success' => true]);
    }

    /**
     * Persist earned points for students only (never for parents)
     */
    public function addPoints(Request $request)
    {
        $pts = (int) $request->input('points', 0);
        if ($pts <= 0 || $pts > 500) {
            return response()->json(['success' => false, 'points_awarded' => 0], 422);
        }

        $userId = $request->input('user_id');
        $email = $request->input('email');
        $studentCode = $request->input('student_code');

        $user = $userId ? User::find($userId) : null;
        if (!$user && $email) {
            $user = User::where('email', $email)->first();
        }
        if (!$user && $studentCode) {
            $user = User::where('student_code', $studentCode)->first();
        }

        if (!$user || $user->role !== 'student') {
            return response()->json([
                'success' => false,
                'points_awarded' => 0,
                'message' => 'النقاط مخصصة لحسابات الطلاب فقط'
            ], 403);
        }

        $user->increment('points', $pts);
        $title = trim(strip_tags((string) $request->input('title', '')));
        if ($title !== '') {
            StudentActivity::create([
                'student_id' => $user->id,
                'title' => mb_substr($title, 0, 200),
                'activity_type' => $request->input('activity_type', 'game'),
                'score' => $pts,
                'points_earned' => $pts,
            ]);
        }

        return response()->json([
            'success' => true,
            'points_awarded' => $pts,
            'points' => $user->fresh()->points,
        ]);
    }

    /**
     * Sync daily streak on demand (Africa/Cairo timezone)
     */
    public function syncStreak(Request $request)
    {
        $userId = $request->input('user_id');
        $email = $request->input('email');
        $user = $userId ? User::find($userId) : ($email ? User::where('email', $email)->first() : null);

        if (!$user || $user->role !== 'student') {
            return response()->json(['success' => false], 404);
        }

        $user = $this->syncStudentDailyStreak($user);

        return response()->json([
            'success' => true,
            'streak_days' => (int) $user->streak_days,
            'last_streak_date' => $user->last_streak_date,
            'timezone' => 'Africa/Cairo',
        ]);
    }

    /**
     * Calculate excellence percentage (0% - 100%) from total points
     * Matches Top Students scale: 0->0%, 500->60%, 2000->85%, 4500->98%, 5700+->100%
     */
    private function calculateExcellenceRate(int $points): float
    {
        if ($points <= 0) {
            return 0.0;
        }
        if ($points <= 500) {
            return round(($points / 500) * 60, 1);
        }
        if ($points <= 2000) {
            return round(60 + (($points - 500) / 1500) * 25, 1);
        }
        if ($points <= 4500) {
            return round(85 + (($points - 2000) / 2500) * 13, 1);
        }
        if ($points < 5700) {
            return round(98 + (($points - 4500) / 1200) * 2, 1);
        }
        return 100.0;
    }

    /**
     * Parent searches for a student using the student's unique student_code (STRICTLY linked students only)
     */
    public function searchStudentByCode(Request $request)
    {
        $code = strtoupper(trim(strip_tags((string) $request->query('code', ''))));
        $parentId = $request->query('parent_id');
        $parentEmail = strtolower(trim((string) $request->query('parent_email', '')));

        $parent = $parentId ? User::find($parentId) : null;
        if (!$parent && $parentEmail !== '') {
            $parent = User::where('email', $parentEmail)->first();
        }

        if (!$parent || $parent->role !== 'parent') {
            return response()->json([
                'success' => false,
                'message' => 'يجب تسجيل الدخول بحساب ولي أمر للبحث عن أبنائك'
            ], 403);
        }

        if (empty($code)) {
            return response()->json([
                'success' => false,
                'message' => 'يرجى إدخال كود الطالب للبحث'
            ], 422);
        }

        $student = User::where('role', 'student')
            ->where('student_code', $code)
            ->first();

        if (!$student) {
            return response()->json([
                'success' => false,
                'message' => 'لا يمكنك البحث عن كود طالب غير مربوط بحسابك، ليس لديك صلاحية الوصول.'
            ], 403);
        }

        if (!$parent->isLinkedToStudent($student->id)) {
            return response()->json([
                'success' => false,
                'message' => 'لا يمكنك البحث عن كود طالب آخر! ليس لديك صلاحية الوصول لهذا الطالب لحماية خصوصية الطلاب.'
            ], 403);
        }

        $attempts = LessonAttempt::where('student_id', $student->id)
            ->orWhere('student_code', $student->student_code)
            ->orderByDesc('created_at')
            ->get();

        $activities = StudentActivity::where('student_id', $student->id)
            ->orderByDesc('created_at')
            ->take(15)
            ->get();

        $avgPercentage = $this->calculateExcellenceRate((int) ($student->points ?? 0));

        return response()->json([
            'success' => true,
            'student' => [
                'id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'phone' => $student->phone,
                'grade' => $student->grade,
                'student_code' => $student->student_code,
                'points' => $student->points,
                'streak_days' => $student->streak_days,
                'profile_image' => $student->profile_image,
                'avatar' => $student->avatar,
                'favorite_games' => $student->favorite_games ?? [],
                'overall_percentage' => $avgPercentage,
                'completed_lessons_count' => $attempts->count(),
                'attempts' => $attempts,
                'activities' => $activities,
            ]
        ]);
    }

    /**
     * Save 10-question lesson quiz attempt (correct & wrong answers + certificate)
     */
    public function submitLessonAttempt(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'subject_key' => ['required', 'string', 'max:100'],
            'subject_name' => ['required', 'string', 'max:200'],
            'lesson_index' => ['required', 'integer', 'min:0'],
            'lesson_title' => ['required', 'string', 'max:255'],
            'score' => ['required', 'integer', 'min:0'],
            'total_questions' => ['required', 'integer', 'min:1'],
            'percentage' => ['required', 'integer', 'min:0', 'max:100'],
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => $validator->errors()->first()], 422);
        }

        $studentId = $request->input('student_id');
        $studentCode = $request->input('student_code');
        $user = $studentId ? User::find($studentId) : null;
        if (!$user && $studentCode) {
            $user = User::where('student_code', $studentCode)->first();
        }

        // Prevent retaking the same lesson quiz once already completed
        $existingAttempt = null;
        if ($user) {
            $existingAttempt = LessonAttempt::where('student_id', $user->id)
                ->where('subject_key', $request->input('subject_key'))
                ->where('lesson_index', $request->input('lesson_index'))
                ->first();
        }
        if ($existingAttempt) {
            return response()->json([
                'success' => true,
                'already_completed' => true,
                'attempt' => $existingAttempt,
                'points_earned' => 0,
                'new_points' => $user ? $user->points : null,
            ]);
        }

        $certCode = 'CERT-' . strtoupper(Str::random(8));
        $pointsEarned = 10;

        $attempt = LessonAttempt::create([
            'student_id' => $user ? $user->id : null,
            'student_code' => $user ? $user->student_code : $studentCode,
            'subject_key' => $request->input('subject_key'),
            'subject_name' => $request->input('subject_name'),
            'lesson_index' => $request->input('lesson_index'),
            'lesson_title' => $request->input('lesson_title'),
            'score' => $request->input('score'),
            'total_questions' => $request->input('total_questions'),
            'percentage' => $request->input('percentage'),
            'correct_answers' => $request->input('correct_answers', []),
            'wrong_answers' => $request->input('wrong_answers', []),
            'certificate_code' => $certCode,
        ]);

        if ($user) {
            $user->increment('points', $pointsEarned);
            StudentActivity::create([
                'student_id' => $user->id,
                'activity_type' => 'quiz',
                'reference_id' => $request->input('subject_key') . '_L' . $request->input('lesson_index'),
                'title' => 'إتمام ' . $request->input('lesson_title') . ' - ' . $request->input('subject_name'),
                'score' => $request->input('percentage'),
                'points_earned' => $pointsEarned,
                'notes' => "حصل على {$request->input('score')} من {$request->input('total_questions')}",
            ]);
        }

        return response()->json([
            'success' => true,
            'attempt' => $attempt,
            'points_earned' => $pointsEarned,
            'new_points' => $user ? $user->points : null,
        ]);
    }

    /**
     * Get lesson attempts for a student
     */
    public function getLessonAttempts(Request $request)
    {
        $studentId = $request->query('student_id');
        $studentCode = $request->query('student_code');

        if (!$studentId && !$studentCode) {
            return response()->json(['success' => true, 'attempts' => [], 'activities' => []]);
        }

        $query = LessonAttempt::query();
        if ($studentId) {
            $query->where('student_id', $studentId);
        } else {
            $query->where('student_code', $studentCode);
        }

        $resolvedStudentId = $studentId;
        if (!$resolvedStudentId && $studentCode) {
            $resolvedStudentId = User::where('student_code', $studentCode)->value('id');
        }

        $activities = $resolvedStudentId
            ? StudentActivity::where('student_id', $resolvedStudentId)
                ->orderByDesc('created_at')
                ->take(50)
                ->get()
            : collect();

        return response()->json([
            'success' => true,
            'attempts' => $query->orderByDesc('created_at')->get(),
            'activities' => $activities,
        ]);
    }

    /**
     * Get Student Notebook (notes, todos, ai_plans, demo_ai_count)
     */
    public function getNotebook(Request $request)
    {
        $studentId = $request->query('student_id');
        $studentCode = $request->query('student_code');

        if (!$studentId && !$studentCode) {
            return response()->json([
                'success' => true,
                'notebook' => ['notes' => [], 'todos' => [], 'ai_plans' => [], 'demo_ai_count' => 0]
            ]);
        }

        $notebook = StudentNotebook::where(function ($q) use ($studentId, $studentCode) {
            if ($studentId) $q->where('student_id', $studentId);
            if ($studentCode) $q->orWhere('student_code', $studentCode);
        })->first();

        return response()->json([
            'success' => true,
            'notebook' => $notebook ?: ['notes' => [], 'todos' => [], 'ai_plans' => [], 'demo_ai_count' => 0]
        ]);
    }

    /**
     * Save sanitized notes and todos for Student Notebook
     */
    public function saveNotebook(Request $request)
    {
        $studentId = $request->input('student_id');
        $studentCode = $request->input('student_code');

        $notes = collect($request->input('notes', []))->take(50)->map(function ($n) {
            return [
                'id' => $n['id'] ?? Str::uuid()->toString(),
                'title' => mb_substr(trim(strip_tags((string) ($n['title'] ?? 'ملاحظة'))), 0, 120),
                'body' => mb_substr(trim(strip_tags((string) ($n['body'] ?? ''))), 0, 2000),
                'updated_at' => $n['updated_at'] ?? now()->toIso8601String(),
            ];
        })->values()->all();

        $todos = collect($request->input('todos', []))->take(60)->map(function ($t) {
            return [
                'id' => $t['id'] ?? Str::uuid()->toString(),
                'text' => mb_substr(trim(strip_tags((string) ($t['text'] ?? ''))), 0, 250),
                'done' => (bool) ($t['done'] ?? false),
                'priority' => in_array($t['priority'] ?? 'medium', ['high', 'medium', 'low']) ? $t['priority'] : 'medium',
            ];
        })->values()->all();

        if ($studentId || $studentCode) {
            $notebook = StudentNotebook::firstOrNew(
                $studentId ? ['student_id' => $studentId] : ['student_code' => $studentCode]
            );
            $notebook->student_id = $studentId;
            $notebook->student_code = $studentCode;
            $notebook->notes = $notes;
            $notebook->todos = $todos;
            $notebook->save();
        }

        return response()->json(['success' => true, 'notes' => $notes, 'todos' => $todos]);
    }

    /**
     * AI Priority & Time Organizer (Pure Egyptian Arabic, No English/Code, Security-Hardened)
     */
    public function organizeWithAi(Request $request)
    {
        $rawMessage = (string) $request->input('message', '');
        $message = trim(strip_tags($rawMessage));
        $studentId = $request->input('student_id');
        $studentCode = $request->input('student_code');
        $studentEmail = strtolower(trim((string) $request->input('student_email', '')));
        $studentName = trim(strip_tags((string) $request->input('student_name', 'يا بطل')));
        $isDemo = (bool) $request->input('is_demo', false) || $studentEmail === 'student@ajyal.edu.eg';

        if (empty($message)) {
            return response()->json([
                'success' => false,
                'reply' => 'اكتبلي الحاجات اللي وراك النهاردة وأنا هرتبلك أولوياتك ووقتك بالثانية!'
            ], 422);
        }

        if (mb_strlen($message) > 900) {
            return response()->json([
                'success' => false,
                'blocked' => true,
                'reply' => 'الرسالة طويلة أوي، اختصر مهامك في سطور واضحة علشان أنظمهالك صح.'
            ], 422);
        }

        if ($this->isUnsafeOrCodePrompt($rawMessage) || $this->isUnsafeOrCodePrompt($message)) {
            return response()->json([
                'success' => true,
                'blocked' => true,
                'reply' => 'عذراً، المساعد ده لتنظيم وقتك ومذاكرتك فقط. ممنوع إدخال أي أكواد برمجية أو روابط خارجية أو أوامر قواعد بيانات أو محاولات اختراق.'
            ]);
        }

        // Check Demo 5-message limit on server
        $notebook = null;
        if ($studentId || $studentCode) {
            $notebook = StudentNotebook::firstOrNew(
                $studentId ? ['student_id' => $studentId] : ['student_code' => $studentCode]
            );
            $notebook->student_id = $studentId;
            $notebook->student_code = $studentCode;
        }

        if ($isDemo && $notebook && $notebook->demo_ai_count >= 5) {
            return response()->json([
                'success' => false,
                'limit_reached' => true,
                'demo_ai_count' => $notebook->demo_ai_count,
                'reply' => 'يجب عليك تسجيل دخول بإيميل حقيقي لاستخدام النوت بوك بشكل ممتاز وشكراً لك'
            ]);
        }

        $apiKey = (string) config('services.openrouter.key', env('OPENROUTER_API_KEY', ''));
        $reply = null;

        if (!empty($apiKey)) {
            $systemPrompt = "أنت منظم الوقت والأولويات الذكي لطالب مصري في منصة أجيال التعليمية.
قواعد صارمة جداً لا تخالفها أبداً:
1. تحدث بالعامية المصرية الودودة والذكية فقط.
2. ممنوع تماماً كتابة أي كلمة إنجليزية أو حروف إنجليزية أو رموز برمجية. كل كلامك يكون بالعربي فقط مية في المية.
3. لازم تنظم الرد في نقط مرقمة واضحة (من 4 إلى 6 نقط، كل نقطة في سطر جديد يبدأ برقم مثل: ١. أو ٢. أو ٣.)، مش فقرة واحدة طويلة!
4. اشرح للطالب بوضوح بناءً على كلامه الفعلي: إيه يعمله الأول حالاً (الأولوية القصوى)، يمشي يومه إزاي بالساعات أو المدة، إيه اللي يأجله أو يجهزه للأسبوع الجاي، وإمتى ياخد وقت اللعب والراحة كمكافأة.
5. ممنوع تماماً كتابة أي أكواد برمجية أو روابط مواقع أو الرد على أي طلب برمجي أو أمني.";

            $reply = $this->requestOpenRouterCompletion(
                $apiKey,
                $systemPrompt,
                "أنا الطالب {$studentName}، ودي الحاجات اللي ورايا: {$message}. رتبلي يومي في نقط واضحة: أعمل إيه الأول وأمشي يومي إزاي بالعربي العامي فقط بدون أي كلمة إنجليزي.",
                0.7,
                650
            );
        }

        if (!$reply) {
            $reply = "خطة يومك يا {$studentName} بناءً على اللي كتبته ({$message}):\n"
                . "١. الأولوية الأولى دلوقتي: ابدأ فوراً بالحاجة القريبة أو اللي عليها امتحان بكرة واديلها ساعة تركيز كاملة.\n"
                . "٢. بعد ما تخلصها، خد بريك ١٠ دقايق تريح فيها دماغك وتشرب حاجة.\n"
                . "٣. الحاجات اللي ميعادها لسه الأسبوع الجاي: خصصلها نص ساعة بس النهاردة تراجع عناوينها علشان متتراكمش عليك.\n"
                . "٤. وقت اللعب والترفيه: خليه مكافأة ليك بعد ما تخلص مذاكرتك علشان تلعب وإنت رايق ومطمن.";
        }

        // Remove any code blocks, HTML tags, or stray English letters while PRESERVING newlines!
        $reply = preg_replace('/```[\s\S]*?```/u', '', $reply);
        $reply = strip_tags($reply);
        $reply = preg_replace('/[A-Za-z]+/u', '', $reply);
        $reply = preg_replace('/[ \t]{2,}/u', ' ', trim($reply));
        $reply = preg_replace("/\n{3,}/u", "\n\n", $reply);

        $planEntry = [
            'id' => Str::uuid()->toString(),
            'prompt' => $message,
            'plan' => $reply,
            'created_at' => now()->toIso8601String(),
        ];

        if ($notebook) {
            $plans = $notebook->ai_plans ?? [];
            array_unshift($plans, $planEntry);
            $notebook->ai_plans = array_slice($plans, 0, 20);
            if ($isDemo) {
                $notebook->demo_ai_count = ($notebook->demo_ai_count ?? 0) + 1;
            }
            $notebook->save();
        }

        return response()->json([
            'success' => true,
            'reply' => $reply,
            'plan' => $planEntry,
            'demo_ai_count' => $notebook ? $notebook->demo_ai_count : ($isDemo ? 1 : 0),
        ]);
    }

    /**
     * App Version API for PWA Update Comparison
     */
    public function getVersion()
    {
        return response()->json([
            'success' => true,
            'version' => '1.2.0',
            'releaseName' => 'إصدار التفوق الذهبي - منصة أجيال',
            'buildDate' => '2026-11-26',
            'isUpdateAvailable' => false,
            'features' => [
                'نظام متابعة ولي الأمر المتطور بالرسوم البيانية',
                'مناهج متكاملة لجميع المراحل من KG1 حتى 3 ثانوي',
                'ألعاب تعليمية ذكية تنمي المهارات الذهنية والمنطقية',
                'مساعد ذكي (فيلو AI) لدعم الطلاب بالعامية المصرية',
                'سرعة فائقة وخاصية التثبيت PWA والعمل بدون إنترنت'
            ]
        ]);
    }
}

