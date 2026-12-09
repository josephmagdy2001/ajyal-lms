<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StudentActivity extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'activity_type',
        'reference_id',
        'title',
        'score',
        'points_earned',
        'notes',
    ];

    protected $casts = [
        'score' => 'integer',
        'points_earned' => 'integer',
    ];

    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }
}

