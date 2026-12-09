<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * @return void
     */
    public function run()
    {
        // 1. Create Demo Parent User
        $parentId = DB::table('users')->insertGetId([
            'name' => 'مجدي حبيب',
            'email' => 'parent@ajyal.edu.eg',
            'phone' => '01012345678',
            'country_code' => '+20',
            'role' => 'parent',
            'grade' => null,
            'parent_id' => null,
            'points' => 0,
            'streak_days' => 12,
            'avatar' => 'parent_avatar_1',
            'password' => Hash::make('Parent@12345'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // 2. Create Demo Student User (Son of the parent)
        $studentId = DB::table('users')->insertGetId([
            'name' => 'جوزيف مجدي',
            'email' => 'student@ajyal.edu.eg',
            'phone' => '01123456789',
            'country_code' => '+20',
            'role' => 'student',
            'grade' => 'primary_4',
            'parent_id' => $parentId,
            'points' => 480,
            'streak_days' => 8,
            'avatar' => 'student_boy_1',
            'password' => Hash::make('Student@12345'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Second student for demo parent (Daughter in Prep 1)
        $daughterId = DB::table('users')->insertGetId([
            'name' => 'مريم أحمد الشناوي',
            'email' => 'mariam@ajyal.edu.eg',
            'phone' => '01234567890',
            'country_code' => '+20',
            'role' => 'student',
            'grade' => 'prep_1',
            'parent_id' => $parentId,
            'points' => 620,
            'streak_days' => 15,
            'avatar' => 'student_girl_1',
            'password' => Hash::make('Mariam@12345'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // 3. Populate Subjects for all stages
        $subjectsData = [
            // KG1 & KG2
            ['stage' => 'kg', 'grade' => 'kg1', 'name' => 'حروف وأصوات مبهجة', 'icon' => 'Sparkles', 'color' => '#10b981', 'description' => 'تعلم الحروف الأبجدية بالأناشيد والقصص المصورة.'],
            ['stage' => 'kg', 'grade' => 'kg1', 'name' => 'عالم الأرقام والأشكال', 'icon' => 'Shapes', 'color' => '#3b82f6', 'description' => 'العد من 1 إلى 10 والتعرف على الدائرة والمربع والمثلث.'],
            ['stage' => 'kg', 'grade' => 'kg2', 'name' => 'كلماتي الأولى (عربي)', 'icon' => 'BookOpen', 'color' => '#f59e0b', 'description' => 'تكوين الكلمات البسيطة والحركات القصيرة والطويلة.'],
            ['stage' => 'kg', 'grade' => 'kg2', 'name' => 'English Phonics Fun', 'icon' => 'Globe', 'color' => '#8b5cf6', 'description' => 'Letter sounds, blends, and basic sight words.'],

            // Primary 1 to 6
            ['stage' => 'primary', 'grade' => 'primary_1', 'name' => 'اللغة العربية (تواصل)', 'icon' => 'BookOpen', 'color' => '#10b981', 'description' => 'القصص الموجهة والمفردات اللغوية وقواعد الإملاء.'],
            ['stage' => 'primary', 'grade' => 'primary_2', 'name' => 'الرياضيات والجمع والطرح', 'icon' => 'Calculator', 'color' => '#3b82f6', 'description' => 'العمليات الحسابية والقياس والنقود والكسور البسيطة.'],
            ['stage' => 'primary', 'grade' => 'primary_3', 'name' => 'اكتشف (العلوم والبيئة)', 'icon' => 'Compass', 'color' => '#06b6d4', 'description' => 'الكائنات الحية والأنظمة البيئية وتغيرات الطقس.'],
            ['stage' => 'primary', 'grade' => 'primary_4', 'name' => 'العلوم المتطورة', 'icon' => 'Atom', 'color' => '#10b981', 'description' => 'التكيف والبقاء، الجهاز الهضمي والتنفسي، والطاقة والحركة.'],
            ['stage' => 'primary', 'grade' => 'primary_4', 'name' => 'الرياضيات الحديثة', 'icon' => 'Binary', 'color' => '#3b82f6', 'description' => 'القيمة المكانية، الكسور الاعتيادية والعشرية، والهندسة.'],
            ['stage' => 'primary', 'grade' => 'primary_4', 'name' => 'الدراسات الاجتماعية (مصر عبر التاريخ)', 'icon' => 'MapPin', 'color' => '#d97706', 'description' => 'معالم مصر الجغرافية، الأهرامات، والتراث الثقافي.'],
            ['stage' => 'primary', 'grade' => 'primary_5', 'name' => 'تكنولوجيا المعلومات (ICT)', 'icon' => 'Cpu', 'color' => '#6366f1', 'description' => 'المواطنة الرقمية، الأمن السيبراني للأطفال، وأساسيات البحث.'],
            ['stage' => 'primary', 'grade' => 'primary_6', 'name' => 'اللغة الإنجليزية (Connect+)', 'icon' => 'Languages', 'color' => '#ec4899', 'description' => 'Advanced vocabulary, grammar, and communicative skills.'],

            // Prep 1 to 3
            ['stage' => 'prep', 'grade' => 'prep_1', 'name' => 'العلوم (المادة وتركيبها والطاقة)', 'icon' => 'FlaskConical', 'color' => '#10b981', 'description' => 'الذرة، العناصر، تحولات الطاقة، والتنوع والتكيف في الكائنات.'],
            ['stage' => 'prep', 'grade' => 'prep_1', 'name' => 'الرياضيات (الجبر والإحصاء)', 'icon' => 'Sigma', 'color' => '#2563eb', 'description' => 'الأعداد النسبية، الحدود والمقادير الجبرية، ومقاييس النزعة المركزية.'],
            ['stage' => 'prep', 'grade' => 'prep_2', 'name' => 'اللغة العربية وفنون البلاغة والنحو', 'icon' => 'BookMarked', 'color' => '#7c3aed', 'description' => 'الإعراب، التوكيد، النعت، وقراءة روائع الأدب العربي.'],
            ['stage' => 'prep', 'grade' => 'prep_3', 'name' => 'الهندسة المستوية وحساب المثلثات', 'icon' => 'Layers', 'color' => '#059669', 'description' => 'الدائرة، الزوايا المحيطية والمركزية، والنسب المثلثية الأساسية.'],

            // Secondary 1 to 3
            ['stage' => 'secondary', 'grade' => 'sec_1', 'name' => 'الفيزياء (القياس والحركة الدائرية)', 'icon' => 'Zap', 'color' => '#f59e0b', 'description' => 'معادلات الحركة بعجلة منتظمة وقوانين نيوتن والجاذبية الكونية.'],
            ['stage' => 'secondary', 'grade' => 'sec_1', 'name' => 'الكيمياء (المول والمعادلة الكيميائية)', 'icon' => 'TestTubes', 'color' => '#0ea5e9', 'description' => 'الحساب الكيميائي، النانوتكنولوجي، وحرارة التفاعل.'],
            ['stage' => 'secondary', 'grade' => 'sec_2', 'name' => 'الأحياء (التغذية والنقل والتنفس)', 'icon' => 'Dna', 'color' => '#10b981', 'description' => 'البيولوجيا الجزيئية ووظائف الأعضاء في الإنسان والنبات.'],
            ['stage' => 'secondary', 'grade' => 'sec_3', 'name' => 'الرياضيات التطبيقية (استاتيكا وديناميكا)', 'icon' => 'Activity', 'color' => '#dc2626', 'description' => 'عزوم القوى، الاحتكاك، حركة الأجسام، والقدرة والشغل.'],
            ['stage' => 'secondary', 'grade' => 'sec_3', 'name' => 'اللغة الإنجليزية للثانوية العامة', 'icon' => 'GraduationCap', 'color' => '#4f46e5', 'description' => 'إتقان مهارات المقال، الترجمة، والقصة المقررة وفق أحدث مواصفات الامتحان.'],
        ];

        foreach ($subjectsData as $sub) {
            $subId = DB::table('subjects')->insertGetId(array_merge($sub, [
                'lessons_count' => 6,
                'created_at' => now(),
                'updated_at' => now(),
            ]));

            // Add sample interactive lessons for this subject
            DB::table('lessons')->insert([
                [
                    'subject_id' => $subId,
                    'title' => 'الدرس الأول: مقدمة وتأسيس المفاهيم',
                    'summary' => 'استكشاف الأفكار الجوهرية بأسلوب مشوق وتطبيقات واقعية.',
                    'content_steps' => json_encode([
                        ['icon' => 'Lightbulb', 'text' => 'فهم الفكرة الأساسية وربطها بالحياة اليومية.'],
                        ['icon' => 'Sparkles', 'text' => 'شرح تفاعلي خطوة بخطوة مع أمثلة بصرية مبهرة.'],
                        ['icon' => 'CheckCircle', 'text' => 'تطبيق عملي وتحدي ذكاء لتثبيت المعلومة.'],
                    ], JSON_UNESCAPED_UNICODE),
                    'quiz_data' => json_encode([
                        'question' => 'ما هي الخطوة الأولى لحل أي مسألة أو فهم مفهوم جديد؟',
                        'options' => ['قراءة المسألة واستخراج المعطيات بدقة', 'التخمين العشوائي السريع', 'تخطي السؤال دون تفكير'],
                        'correct' => 0,
                        'explanation' => 'أحسنت! استخراج المعطيات وتحديد المطلوب هو نصف الإجابة دائماً.'
                    ], JSON_UNESCAPED_UNICODE),
                    'points' => 25,
                    'order_index' => 1,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'subject_id' => $subId,
                    'title' => 'الدرس الثاني: تطبيقات متقدمة وتدريبات تفوق',
                    'summary' => 'حل مسائل التفكير العليا ونماذج الامتحانات المتميزة.',
                    'content_steps' => json_encode([
                        ['icon' => 'Target', 'text' => 'تحليل الأفكار المركبة واستراتيجيات الحل السريع.'],
                        ['icon' => 'Award', 'text' => 'تمارين مستوى أوائل الطلبة مع التلميحات الذكية.'],
                    ], JSON_UNESCAPED_UNICODE),
                    'quiz_data' => json_encode([
                        'question' => 'كيف تطور مهارتك في هذا الموضوع باستمرار؟',
                        'options' => ['التدريب اليومي المستمر وحل الأسئلة التفاعلية', 'الحفظ دون فهم', 'المذاكرة ليلة الامتحان فقط'],
                        'correct' => 0,
                        'explanation' => 'رائع! الاستمرارية والممارسة العملية تصنع العباقرة.'
                    ], JSON_UNESCAPED_UNICODE),
                    'points' => 30,
                    'order_index' => 2,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            ]);
        }

        // 4. Populate Educational Games
        $gamesData = [
            [
                'slug' => 'memory-cards',
                'title' => 'تحدي الذاكرة وقوة الملاحظة',
                'category' => 'memory',
                'grade_stage' => 'all',
                'difficulty' => 'easy',
                'description' => 'اقلب البطاقات وطابق الأزواج المتشابهة في أسرع وقت لتنشيط الذاكرة قصيرة المدى.',
                'points_reward' => 30,
                'icon' => 'Brain',
                'color' => '#10b981',
                'is_active' => true,
            ],
            [
                'slug' => 'quick-math',
                'title' => 'سباق الحساب الذهني الخاطف',
                'category' => 'math',
                'grade_stage' => 'primary',
                'difficulty' => 'medium',
                'description' => 'حل أكبر عدد من العمليات الحسابية المتتالية في 60 ثانية قبل انتهاء الوقت!',
                'points_reward' => 40,
                'icon' => 'Zap',
                'color' => '#f59e0b',
                'is_active' => true,
            ],
            [
                'slug' => 'puzzle-slider',
                'title' => 'لغز ترتيب القطع والتركيز',
                'category' => 'puzzle',
                'grade_stage' => 'all',
                'difficulty' => 'medium',
                'description' => 'رتب مربعات الصور الرقمية لاكتشاف الصورة المخفية بأقل عدد من الحركات.',
                'points_reward' => 35,
                'icon' => 'Puzzle',
                'color' => '#3b82f6',
                'is_active' => true,
            ],
            [
                'slug' => 'word-explorer',
                'title' => 'مستكشف مفردات اللغة الذكي',
                'category' => 'language',
                'grade_stage' => 'all',
                'difficulty' => 'easy',
                'description' => 'كون الكلمات ورتب الحروف لتجاوز مراحل المعجم التعليمي وكسب النقاط.',
                'points_reward' => 25,
                'icon' => 'Sparkles',
                'color' => '#8b5cf6',
                'is_active' => true,
            ],
            [
                'slug' => 'odd-one-out',
                'title' => 'اكتشف العنصر المختلف',
                'category' => 'logic',
                'grade_stage' => 'kg',
                'difficulty' => 'easy',
                'description' => 'فكر وحلل المجموعة وحدد العنصر الذي لا ينتمي إليها بدقة وذكاء.',
                'points_reward' => 20,
                'icon' => 'HelpCircle',
                'color' => '#ec4899',
                'is_active' => true,
            ],
            [
                'slug' => 'space-journey',
                'title' => 'رحلة كواكب المجموعة الشمسية',
                'category' => 'science',
                'grade_stage' => 'primary',
                'difficulty' => 'hard',
                'description' => 'أجب عن أسئلة الفضاء والعلوم لتقود مركبتك الفضائية بنجاح إلى المريخ.',
                'points_reward' => 50,
                'icon' => 'Rocket',
                'color' => '#06b6d4',
                'is_active' => true,
            ],
        ];

        foreach ($gamesData as $g) {
            DB::table('games')->insert(array_merge($g, [
                'created_at' => now(),
                'updated_at' => now(),
            ]));
        }

        // 5. Parent Subscription for Demo Parent
        DB::table('parent_subscriptions')->insert([
            'parent_id' => $parentId,
            'student_id' => $studentId,
            'plan_name' => 'باقة التفوق والمهارات الشاملة (اشتراك سنوي)',
            'skills_tracked' => json_encode([
                'الرياضيات والحساب الذهني',
                'التفكير المنطقي وحل المشكلات',
                'مهارات القراءة والطلاقة اللغوية',
                'الوعي البيئي والمسؤولية المجتمعية',
                'أساسيات البرمجة والتكنولوجيا'
            ], JSON_UNESCAPED_UNICODE),
            'status' => 'active',
            'price' => 450.00,
            'expires_at' => now()->addYear(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // 6. Student Activities and Progress for Demo Student
        $activities = [
            [
                'student_id' => $studentId,
                'activity_type' => 'lesson',
                'reference_id' => 'primary_4_math_1',
                'title' => 'إكمال درس: القيمة المكانية والأعداد الكبيرة',
                'score' => 98,
                'points_earned' => 25,
                'notes' => 'أداء متميز وسرعة استيعاب فائقة للمفاهيم.',
                'created_at' => now()->subDays(1),
            ],
            [
                'student_id' => $studentId,
                'activity_type' => 'quiz',
                'reference_id' => 'primary_4_science_q1',
                'title' => 'اختبار قصير: أجهزة التكيف في عالم الحيوان',
                'score' => 92,
                'points_earned' => 30,
                'notes' => 'إجابة صحيحة على 9 أسئلة من أصل 10.',
                'created_at' => now()->subDays(2),
            ],
            [
                'student_id' => $studentId,
                'activity_type' => 'game',
                'reference_id' => 'quick-math',
                'title' => 'تحقيق رقم قياسي في سباق الحساب الذهني',
                'score' => 100,
                'points_earned' => 40,
                'notes' => 'حل 18 مسألة صحيحة متتالية في 60 ثانية.',
                'created_at' => now()->subDays(3),
            ],
            [
                'student_id' => $studentId,
                'activity_type' => 'attendance',
                'reference_id' => 'daily_streak',
                'title' => 'تسجيل حضور وتفاعل يومي (اليوم الثامن متتالياً)',
                'score' => 100,
                'points_earned' => 15,
                'notes' => 'حضور مستمر والتزام بأوقات المذاكرة المحددة.',
                'created_at' => now()->subDays(4),
            ],
            [
                'student_id' => $studentId,
                'activity_type' => 'eco_challenge',
                'reference_id' => 'eco_day_3',
                'title' => 'إتمام التحدي البيئي اليومي: توفير الطاقة بالمنزل',
                'score' => 100,
                'points_earned' => 20,
                'notes' => 'تم توثيق إطفاء الأجهزة غير المستخدمة وترشيد الاستهلاك.',
                'created_at' => now()->subDays(5),
            ],
        ];

        foreach ($activities as $act) {
            DB::table('student_activities')->insert(array_merge($act, [
                'updated_at' => now(),
            ]));
        }
    }
}
