<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Carbon\Carbon;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('users', 'last_streak_date')) {
            Schema::table('users', function (Blueprint $table) {
                $table->date('last_streak_date')->nullable()->after('streak_days');
            });
        }

        $todayCairo = Carbon::now('Africa/Cairo')->toDateString();

        // Initialize last_streak_date for existing students
        DB::table('users')
            ->where('role', 'student')
            ->whereNull('last_streak_date')
            ->update(['last_streak_date' => $todayCairo]);

        // Seed additional realistic students for Admin Dashboard & Search
        $demoStudents = [
            ['name' => 'مارك عماد فؤاد', 'email' => 'mark.emad@ajyal.edu.eg', 'phone' => '01033445561', 'grade' => 'primary_5', 'student_code' => 'AJY-314205', 'points' => 640, 'streak_days' => 11],
            ['name' => 'مريم هاني لطفي', 'email' => 'mariam.hany@ajyal.edu.eg', 'phone' => '01144556672', 'grade' => 'primary_6', 'student_code' => 'AJY-528194', 'points' => 790, 'streak_days' => 14],
            ['name' => 'كيرلس باسم ناجي', 'email' => 'kirollos.basem@ajyal.edu.eg', 'phone' => '01255667783', 'grade' => 'prep_1', 'student_code' => 'AJY-649301', 'points' => 530, 'streak_days' => 6],
            ['name' => 'سلمى طارق حسام', 'email' => 'salma.tarek@ajyal.edu.eg', 'phone' => '01566778894', 'grade' => 'prep_2', 'student_code' => 'AJY-731842', 'points' => 860, 'streak_days' => 19],
            ['name' => 'بيتر روماني عادل', 'email' => 'peter.romany@ajyal.edu.eg', 'phone' => '01077889905', 'grade' => 'sec_1', 'student_code' => 'AJY-845120', 'points' => 710, 'streak_days' => 9],
            ['name' => 'نوران وليد سمير', 'email' => 'nouran.walid@ajyal.edu.eg', 'phone' => '01188990016', 'grade' => 'sec_3', 'student_code' => 'AJY-962417', 'points' => 940, 'streak_days' => 23],
        ];

        $defaultPassword = Hash::make('Student@12345');
        foreach ($demoStudents as $st) {
            if (!DB::table('users')->where('email', $st['email'])->exists()) {
                DB::table('users')->insert([
                    'name' => $st['name'],
                    'email' => $st['email'],
                    'phone' => $st['phone'],
                    'country_code' => '+20',
                    'role' => 'student',
                    'student_code' => $st['student_code'],
                    'grade' => $st['grade'],
                    'parent_id' => null,
                    'points' => $st['points'],
                    'streak_days' => $st['streak_days'],
                    'last_streak_date' => $todayCairo,
                    'avatar' => 'student_boy_1',
                    'password' => $defaultPassword,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('users', 'last_streak_date')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('last_streak_date');
            });
        }
    }
};
