<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        if (!Schema::hasTable('student_notebooks')) {
            Schema::create('student_notebooks', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('student_id')->nullable()->index();
                $table->string('student_code', 20)->nullable()->index();
                $table->json('notes')->nullable();
                $table->json('todos')->nullable();
                $table->json('ai_plans')->nullable();
                $table->integer('demo_ai_count')->default(0);
                $table->timestamps();

                $table->foreign('student_id', 'fk_notebook_student_id')->references('id')->on('users')->cascadeOnDelete();
            });
        }
    }

    public function down()
    {
        Schema::dropIfExists('student_notebooks');
    }
};
