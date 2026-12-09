<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Lesson extends Model
{
    use HasFactory;

    protected $fillable = [
        'subject_id',
        'title',
        'summary',
        'content_steps',
        'quiz_data',
        'points',
        'order_index',
    ];

    protected $casts = [
        'content_steps' => 'array',
        'quiz_data' => 'array',
        'points' => 'integer',
        'order_index' => 'integer',
    ];

    public function subject()
    {
        return $this->belongsTo(Subject::class);
    }
}

