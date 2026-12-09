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
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('phone', 20)->index();
            $table->string('country_code', 10)->default('+20');
            $table->enum('role', ['student', 'parent', 'admin'])->default('student')->index();
            $table->string('grade', 50)->nullable()->index(); // kg1, kg2, primary_1..6, prep_1..3, sec_1..3
            $table->unsignedBigInteger('parent_id')->nullable()->index();
            $table->integer('points')->default(50)->index();
            $table->integer('streak_days')->default(1);
            $table->string('avatar')->default('avatar_1');
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->timestamps();

            $table->foreign('parent_id', 'fk_users_parent_id')->references('id')->on('users')->nullOnDelete();
            // Composite indexes for query acceleration
            $table->index(['role', 'grade']);
            $table->index(['parent_id', 'role']);
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('users');
    }
};
