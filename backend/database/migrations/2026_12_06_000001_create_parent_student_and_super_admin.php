<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Extend role enum to include super_admin
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('student', 'parent', 'admin', 'super_admin') NOT NULL DEFAULT 'student'");

        if (!Schema::hasTable('parent_student')) {
            Schema::create('parent_student', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('parent_id')->index();
                $table->unsignedBigInteger('student_id')->index();
                $table->timestamps();

                $table->unique(['parent_id', 'student_id']);
                $table->foreign('parent_id')->references('id')->on('users')->cascadeOnDelete();
                $table->foreign('student_id')->references('id')->on('users')->cascadeOnDelete();
            });
        }

        // Backfill existing parent_id relations into parent_student
        $existingLinks = DB::table('users')
            ->where('role', 'student')
            ->whereNotNull('parent_id')
            ->get(['id', 'parent_id']);

        foreach ($existingLinks as $row) {
            DB::table('parent_student')->updateOrInsert(
                ['parent_id' => $row->parent_id, 'student_id' => $row->id],
                ['created_at' => now(), 'updated_at' => now()]
            );
        }

        // Ensure demo parent is linked to demo student (جوزيف مجدي)
        $demoParent = DB::table('users')->where('email', 'parent@ajyal.edu.eg')->first();
        $demoStudent = DB::table('users')->where('email', 'student@ajyal.edu.eg')->first();
        if ($demoParent && $demoStudent) {
            DB::table('parent_student')->updateOrInsert(
                ['parent_id' => $demoParent->id, 'student_id' => $demoStudent->id],
                ['created_at' => now(), 'updated_at' => now()]
            );
        }

        // Seed Super Admin account
        if (!DB::table('users')->where('email', 'admin@ajyal.edu.eg')->exists()) {
            DB::table('users')->insert([
                'name' => 'مالك منصة أجيال (Super Admin)',
                'email' => 'admin@ajyal.edu.eg',
                'phone' => '01000000001',
                'country_code' => '+20',
                'role' => 'super_admin',
                'grade' => null,
                'parent_id' => null,
                'points' => 0,
                'streak_days' => 1,
                'avatar' => 'admin_avatar',
                'password' => Hash::make('SuperAdmin@2026!'),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('parent_student');
        DB::table('users')->where('role', 'super_admin')->delete();
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('student', 'parent', 'admin') NOT NULL DEFAULT 'student'");
    }
};
