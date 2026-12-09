<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StudentNotebook extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'student_code',
        'notes',
        'todos',
        'ai_plans',
        'demo_ai_count',
    ];

    protected $casts = [
        'notes' => 'array',
        'todos' => 'array',
        'ai_plans' => 'array',
        'demo_ai_count' => 'integer',
    ];

    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }
}
