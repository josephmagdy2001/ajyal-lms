<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\LessonAttempt;
use App\Models\StudentActivity;
use App\Services\LoginRateLimiter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class SuperAdminController extends Controller
{
    public function __construct(private LoginRateLimiter $rateLimiter)
    {
    }

    /**
     * Super Admin Login with progressive rate limiting (3 tries -> 2m -> 5m -> 10m -> 15m)
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'login' => ['required', 'string'],
            'password' => ['required', 'string'],
        ], [
            'login.required' => 'يرجى إدخال البريد الإلكتروني للسوبر أدمن',
            'password.required' => 'يرجى إدخال كلمة المرور',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $ip = (string) $request->ip();
        $login = trim((string) $request->input('login'));

        $remaining = $this->rateLimiter->remainingLockSeconds($ip, 'admin|' . $login);
        if ($remaining > 0) {
            return response()->json([
                'success' => false,
                'locked' => true,
                'retry_after' => $remaining,
                'message' => 'تم حظر تسجيل الدخول مؤقتاً بسبب تكرار المحاولات الخاطئة. يرجى الانتظار ' . LoginRateLimiter::formatArabicDuration($remaining) . '.',
            ], 429);
        }

        $user = User::where('role', 'super_admin')
            ->where(function ($q) use ($login) {
                $q->where('email', $login)->orWhere('phone', $login);
            })
            ->first();

        if (!$user || !Hash::check($request->input('password'), $user->password)) {
            $fail = $this->rateLimiter->recordFailure($ip, 'admin|' . $login);
            if ($fail['locked']) {
                return response()->json([
                    'success' => false,
                    'locked' => true,
                    'retry_after' => $fail['remaining_seconds'],
                    'message' => "تجاوزت الحد المسموح لمحاولات الدخول! تم الإيقاف لمدة {$fail['lock_minutes']} دقيقة.",
                ], 429);
            }

            return response()->json([
                'success' => false,
                'attempts_left' => $fail['attempts_left'],
                'message' => "بيانات السوبر أدمن غير صحيحة (متبقي {$fail['attempts_left']} محاولات قبل الحظر المؤقت)",
            ], 401);
        }

        $this->rateLimiter->clear($ip, 'admin|' . $login);
        $token = $user->createToken('ajyal_super_admin_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'تم تسجيل الدخول إلى لوحة السوبر أدمن بنجاح',
            'user' => $user,
            'token' => $token,
        ]);
    }

    /**
     * List Students, Parents, and current Parent-Student links
     */
    public function dashboard()
    {
        // Ensure every student always has a unique student_code
        User::where('role', 'student')
            ->where(function ($q) {
                $q->whereNull('student_code')->orWhere('student_code', '');
            })
            ->get()
            ->each(function (User $student) {
                do {
                    $code = 'AJY-' . random_int(100000, 999999);
                } while (User::where('student_code', $code)->exists());
                $student->student_code = $code;
                $student->save();
            });

        $students = User::where('role', 'student')
            ->with(['linkedParents:id,name,email,phone'])
            ->orderByDesc('created_at')
            ->get(['id', 'name', 'email', 'phone', 'grade', 'student_code', 'points', 'streak_days', 'parent_id', 'created_at', 'last_login_at']);

        $parents = User::where('role', 'parent')
            ->with(['linkedStudents:id,name,email,grade,student_code,points'])
            ->orderByDesc('created_at')
            ->get(['id', 'name', 'email', 'phone', 'created_at']);

        $totalLinks = DB::table('parent_student')->count();
        $totalPoints = (int) $students->sum('points');
        $avgStreak = $students->count() > 0 ? round($students->avg('streak_days'), 1) : 0;

        $stageBreakdown = [
            'kg' => $students->filter(fn ($s) => str_starts_with((string) $s->grade, 'kg'))->count(),
            'primary' => $students->filter(fn ($s) => str_starts_with((string) $s->grade, 'primary'))->count(),
            'prep' => $students->filter(fn ($s) => str_starts_with((string) $s->grade, 'prep'))->count(),
            'secondary' => $students->filter(fn ($s) => str_starts_with((string) $s->grade, 'sec'))->count(),
        ];

        return response()->json([
            'success' => true,
            'students' => $students,
            'parents' => $parents,
            'stats' => [
                'total_students' => $students->count(),
                'total_parents' => $parents->count(),
                'total_links' => $totalLinks,
                'total_points' => $totalPoints,
                'avg_streak' => $avgStreak,
                'stage_breakdown' => $stageBreakdown,
            ],
        ]);
    }

    /**
     * Update Student or Parent login/account details from Super Admin
     */
    public function updateUser(Request $request, int $id)
    {
        $user = User::whereIn('role', ['student', 'parent'])->find($id);
        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'المستخدم غير موجود',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'min:3', 'max:100'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email,' . $user->id],
            'phone' => ['required', 'regex:/^01[0125][0-9]{8}$/'],
            'grade' => ['nullable', 'string', 'max:50'],
            'password' => ['nullable', 'string', 'min:6'],
        ], [
            'name.required' => 'الاسم مطلوب',
            'email.unique' => 'البريد الإلكتروني مستخدم بالفعل',
            'phone.regex' => 'رقم الهاتف المصري يجب أن يتكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015',
            'password.min' => 'كلمة المرور يجب ألا تقل عن 6 أحرف',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $user->name = trim((string) $request->input('name'));
        $user->email = trim((string) $request->input('email'));
        $user->phone = trim((string) $request->input('phone'));
        if ($user->role === 'student' && $request->filled('grade')) {
            $user->grade = trim((string) $request->input('grade'));
        }
        if ($request->filled('password')) {
            $user->password = Hash::make((string) $request->input('password'));
        }
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'تم تحديث بيانات الحساب بنجاح',
            'user' => $user,
        ]);
    }

    /**
     * Link a student (by student_code) to a parent (by parent_id)
     */
    public function linkStudent(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'parent_id' => ['required', 'integer', 'exists:users,id'],
            'student_code' => ['required', 'string', 'max:32'],
        ], [
            'parent_id.required' => 'يرجى اختيار ولي الأمر',
            'student_code.required' => 'يرجى إدخال كود الطالب',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $parent = User::where('id', $request->integer('parent_id'))
            ->where('role', 'parent')
            ->first();

        if (!$parent) {
            return response()->json([
                'success' => false,
                'message' => 'المستخدم المحدد ليس حساب ولي أمر صالح',
            ], 422);
        }

        $code = strtoupper(trim((string) $request->input('student_code')));
        $student = User::where('role', 'student')
            ->where('student_code', $code)
            ->first();

        if (!$student) {
            return response()->json([
                'success' => false,
                'message' => "لم يتم العثور على طالب بالكود ({$code})",
            ], 404);
        }

        $parent->linkedStudents()->syncWithoutDetaching([$student->id]);
        if (empty($student->parent_id)) {
            $student->parent_id = $parent->id;
            $student->save();
        }

        return response()->json([
            'success' => true,
            'message' => "تم ربط الطالب ({$student->name} - {$student->student_code}) بولي الأمر ({$parent->name}) بنجاح!",
        ]);
    }

    /**
     * Unlink a student from a parent
     */
    public function unlinkStudent(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'parent_id' => ['required', 'integer'],
            'student_id' => ['required', 'integer'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
            ], 422);
        }

        $parent = User::where('id', $request->integer('parent_id'))->where('role', 'parent')->first();
        if ($parent) {
            $parent->linkedStudents()->detach($request->integer('student_id'));
        }

        User::where('id', $request->integer('student_id'))
            ->where('parent_id', $request->integer('parent_id'))
            ->update(['parent_id' => null]);

        return response()->json([
            'success' => true,
            'message' => 'تم فك ربط الطالب عن ولي الأمر بنجاح',
        ]);
    }

    /**
     * Full Student Profile view for Super Admin ("زيارة البروفايل")
     */
    public function studentProfile(int $id)
    {
        $student = User::where('role', 'student')
            ->with(['linkedParents:id,name,email,phone'])
            ->find($id);

        if (!$student) {
            return response()->json([
                'success' => false,
                'message' => 'الطالب غير موجود',
            ], 404);
        }

        $attempts = LessonAttempt::where('student_id', $student->id)
            ->orWhere('student_code', $student->student_code)
            ->orderByDesc('created_at')
            ->get();

        $activities = StudentActivity::where('student_id', $student->id)
            ->orderByDesc('created_at')
            ->take(50)
            ->get();

        $pts = (int) ($student->points ?? 0);
        $excellence = 0.0;
        if ($pts > 0 && $pts <= 500) {
            $excellence = round(($pts / 500) * 60, 1);
        } elseif ($pts > 500 && $pts <= 2000) {
            $excellence = round(60 + (($pts - 500) / 1500) * 25, 1);
        } elseif ($pts > 2000 && $pts <= 4500) {
            $excellence = round(85 + (($pts - 2000) / 2500) * 13, 1);
        } elseif ($pts > 4500 && $pts < 5700) {
            $excellence = round(98 + (($pts - 4500) / 1200) * 2, 1);
        } elseif ($pts >= 5700) {
            $excellence = 100.0;
        }

        return response()->json([
            'success' => true,
            'student' => [
                'id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'phone' => $student->phone,
                'grade' => $student->grade,
                'student_code' => $student->student_code,
                'points' => $pts,
                'streak_days' => (int) ($student->streak_days ?? 0),
                'last_streak_date' => $student->last_streak_date,
                'created_at' => $student->created_at,
                'last_login_at' => $student->last_login_at,
                'profile_image' => $student->profile_image,
                'favorite_games' => $student->favorite_games ?? [],
                'linked_parents' => $student->linkedParents,
                'overall_percentage' => $excellence,
                'completed_lessons_count' => $attempts->count(),
                'attempts' => $attempts,
                'activities' => $activities,
            ],
        ]);
    }
}
