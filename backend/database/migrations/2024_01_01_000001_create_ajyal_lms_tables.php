<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        // 1. Subjects table
        Schema::create('subjects', function (Blueprint $table) {
            $table->id();
            $table->enum('stage', ['kg', 'primary', 'prep', 'secondary'])->index();
            $table->string('grade', 50)->index(); // kg1, kg2, primary_1..6, prep_1..3, sec_1..3
            $table->string('name');
            $table->string('icon')->default('BookOpen');
            $table->string('color')->default('#10b981');
            $table->text('description')->nullable();
            $table->integer('lessons_count')->default(5);
            $table->timestamps();

            $table->index(['stage', 'grade']);
        });

        // 2. Lessons table
        Schema::create('lessons', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('subject_id')->index();
            $table->string('title');
            $table->string('summary')->nullable();
            $table->json('content_steps')->nullable();
            $table->json('quiz_data')->nullable();
            $table->integer('points')->default(20);
            $table->integer('order_index')->default(1)->index();
            $table->timestamps();

            $table->foreign('subject_id', 'fk_lessons_subject_id')->references('id')->on('subjects')->cascadeOnDelete();
        });

        // 3. Educational Games table
        Schema::create('games', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->enum('category', ['math', 'memory', 'puzzle', 'language', 'science', 'logic'])->index();
            $table->enum('grade_stage', ['all', 'kg', 'primary', 'prep', 'secondary'])->default('all')->index();
            $table->enum('difficulty', ['easy', 'medium', 'hard'])->default('easy');
            $table->text('description');
            $table->integer('points_reward')->default(30);
            $table->string('icon')->default('Gamepad2');
            $table->string('color')->default('#3b82f6');
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        // 4. Parent Subscriptions and Skill Tracking
        Schema::create('parent_subscriptions', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('parent_id')->index();
            $table->unsignedBigInteger('student_id')->index();
            $table->string('plan_name');
            $table->json('skills_tracked'); // e.g. ["الحساب الذهني", "التفكير الإبداعي", "اللغات", "العلوم"]
            $table->enum('status', ['active', 'expired', 'pending'])->default('active')->index();
            $table->decimal('price', 8, 2)->default(250.00);
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();

            $table->foreign('parent_id', 'fk_sub_parent_id')->references('id')->on('users')->cascadeOnDelete();
            $table->foreign('student_id', 'fk_sub_student_id')->references('id')->on('users')->cascadeOnDelete();
            $table->index(['parent_id', 'status']);
        });

        // 5. Student Activities & Performance Tracking
        Schema::create('student_activities', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('student_id')->index();
            $table->enum('activity_type', ['lesson', 'game', 'quiz', 'attendance', 'eco_challenge'])->index();
            $table->string('reference_id')->nullable();
            $table->string('title');
            $table->integer('score')->default(100);
            $table->integer('points_earned')->default(20);
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->foreign('student_id', 'fk_act_student_id')->references('id')->on('users')->cascadeOnDelete();
            $table->index(['student_id', 'activity_type']);
            $table->index(['student_id', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('student_activities');
        Schema::dropIfExists('parent_subscriptions');
        Schema::dropIfExists('games');
        Schema::dropIfExists('lessons');
        Schema::dropIfExists('subjects');
    }
};
