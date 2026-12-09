<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LessonAttempt extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'student_code',
        'subject_key',
        'subject_name',
        'lesson_index',
        'lesson_title',
        'score',
        'total_questions',
        'percentage',
        'correct_answers',
        'wrong_answers',
        'certificate_code',
    ];

    protected $casts = [
        'correct_answers' => 'array',
        'wrong_answers' => 'array',
        'score' => 'integer',
        'total_questions' => 'integer',
        'percentage' => 'integer',
        'lesson_index' => 'integer',
    ];

    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }
}
