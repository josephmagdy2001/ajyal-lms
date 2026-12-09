<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'student_code')) {
                $table->string('student_code', 20)->nullable()->unique()->after('role');
            }
            if (!Schema::hasColumn('users', 'profile_image')) {
                $table->longText('profile_image')->nullable()->after('avatar');
            }
            if (!Schema::hasColumn('users', 'favorite_games')) {
                $table->json('favorite_games')->nullable()->after('profile_image');
            }
        });

        if (!Schema::hasTable('lesson_attempts')) {
            Schema::create('lesson_attempts', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('student_id')->nullable()->index();
                $table->string('student_code', 20)->nullable()->index();
                $table->string('subject_key', 100)->index();
                $table->string('subject_name');
                $table->integer('lesson_index')->default(0);
                $table->string('lesson_title');
                $table->integer('score')->default(0);
                $table->integer('total_questions')->default(10);
                $table->integer('percentage')->default(0);
                $table->json('correct_answers')->nullable();
                $table->json('wrong_answers')->nullable();
                $table->string('certificate_code', 40)->nullable();
                $table->timestamps();

                $table->foreign('student_id', 'fk_attempt_student_id')->references('id')->on('users')->nullOnDelete();
                $table->index(['student_id', 'subject_key']);
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('lesson_attempts');
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['student_code', 'profile_image', 'favorite_games']);
        });
    }
};
