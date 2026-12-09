<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Subject;
use App\Models\Lesson;

// Clean up old repeated KG subjects
Subject::where('stage', 'kg')->whereIn('name', [
    'الأرقام والعد الممتع',
    'الإنجليزية للأطفال (Phonics)',
    'استكشف عالمي الصغير',
    'الفنون والموسيقى والأناشيد',
    'حروف وأصوات مبهجة',
    'عالم الأرقام والأشكال',
    'كلماتي الأولى (عربي)',
    'English Phonics Fun'
])->delete();

$newSubjects = [
    // KG 1
    ['stage' => 'kg', 'grade' => 'kg1', 'name' => 'حروف الهجاء والكلمات الذكية', 'icon' => 'Sparkles', 'color' => '#10b981', 'description' => 'التعرف على الحروف بالأناشيد وتكوين الكلمات الأولى'],
    ['stage' => 'kg', 'grade' => 'kg1', 'name' => 'الرياضيات والمنطق التأسيسي', 'icon' => 'Calculator', 'color' => '#f59e0b', 'description' => 'العد بالأشكال والمجموعات وتنمية التفكير'],
    ['stage' => 'kg', 'grade' => 'kg1', 'name' => 'اللغة الإنجليزية والمحادثة المبكرة', 'icon' => 'Languages', 'color' => '#3b82f6', 'description' => 'الحروف الإنجليزية والنطق الصحيح والكلمات اليومية'],
    ['stage' => 'kg', 'grade' => 'kg1', 'name' => 'العلوم واستكشاف الطبيعة والبيئة', 'icon' => 'Globe', 'color' => '#059669', 'description' => 'الكائنات الحية والبيئة والنظافة الشخصية'],
    ['stage' => 'kg', 'grade' => 'kg1', 'name' => 'تنمية المهارات السلوكية والاجتماعية', 'icon' => 'Award', 'color' => '#8b5cf6', 'description' => 'القيم الأخلاقية والتعاون مع الزملاء والآداب'],
    ['stage' => 'kg', 'grade' => 'kg1', 'name' => 'الابتكار والتفكير الحسابي الإبداعي', 'icon' => 'Zap', 'color' => '#ef4444', 'description' => 'توصيل ومطابقة الأنماط وحل الألغاز'],

    // KG 2
    ['stage' => 'kg', 'grade' => 'kg2', 'name' => 'القراءة والتعبير اللغوي المبكر', 'icon' => 'BookOpen', 'color' => '#10b981', 'description' => 'قراءة الجمل البسيطة والتعبير بالرسم والكلام'],
    ['stage' => 'kg', 'grade' => 'kg2', 'name' => 'الحساب التفاعلي والعمليات الأولية', 'icon' => 'Calculator', 'color' => '#f59e0b', 'description' => 'الجمع والطرح بالصور والمكعبات الذكية'],
    ['stage' => 'kg', 'grade' => 'kg2', 'name' => 'English Connect Phonics', 'icon' => 'Languages', 'color' => '#3b82f6', 'description' => 'Phonics sounds, vocabulary & joyful stories'],
    ['stage' => 'kg', 'grade' => 'kg2', 'name' => 'تجارب العلوم المرحة للأطفال', 'icon' => 'FlaskConical', 'color' => '#059669', 'description' => 'الماء، الهواء، الضوء والظل ونباتات حديقتي'],
    ['stage' => 'kg', 'grade' => 'kg2', 'name' => 'التربية الإيجابية وبناء الشخصية', 'icon' => 'Award', 'color' => '#8b5cf6', 'description' => 'الاعتماد على النفس والصداقة والآداب'],
    ['stage' => 'kg', 'grade' => 'kg2', 'name' => 'ألعاب الذكاء المنطقي والمكعبات', 'icon' => 'Puzzle', 'color' => '#ef4444', 'description' => 'ترتيب الأنماط وحل المشكلات البسيطة']
];

foreach ($newSubjects as $sub) {
    $s = Subject::updateOrCreate(
        ['grade' => $sub['grade'], 'name' => $sub['name']],
        [
            'stage' => $sub['stage'],
            'icon' => $sub['icon'],
            'color' => $sub['color'],
            'description' => $sub['description'],
            'lessons_count' => 6
        ]
    );

    if ($s->lessons()->count() === 0) {
        for ($i = 1; $i <= 3; $i++) {
            Lesson::create([
                'subject_id' => $s->id,
                'title' => 'الدرس ' . $i . ': تأسيس ومفاهيم في ' . $s->name,
                'summary' => 'شرح تفاعلي خطوة بخطوة مع تدريبات ذكية',
                'content_steps' => [
                    ['icon' => 'Lightbulb', 'text' => 'مقدمة واستكشاف الفكرة بأسلوب مبسط بالأمثلة الواقعية.'],
                    ['icon' => 'Sparkles', 'text' => 'أمثلة توضيحية وتدريب تفاعلي مباشر مع الذكاء الاصطناعي.'],
                    ['icon' => 'CheckCircle', 'text' => 'ملخص النتيجة واستنتاج الملاحظة الذهبية للتفوق.']
                ],
                'quiz_data' => [
                    'question' => 'ما هو الاستنتاج الرئيسي من درس اليوم في ' . $s->name . '؟',
                    'options' => [
                        'الفهم والتطبيق العملي المستمر',
                        'الحفظ السريع دون تدريب',
                        'تخطي الأسئلة الصعبة'
                    ],
                    'correct' => 0,
                    'explanation' => 'أحسنت! الفهم والممارسة المستمرة هما سر التفوق.'
                ],
                'points' => 20,
                'order_index' => $i
            ]);
        }
    }
}

echo "Database Seed Complete. Total Subjects: " . Subject::count() . " | Total Lessons: " . Lesson::count() . "\n";
