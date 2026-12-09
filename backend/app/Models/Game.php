<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Game extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'title',
        'category',
        'grade_stage',
        'difficulty',
        'description',
        'points_reward',
        'icon',
        'color',
        'is_active',
    ];

    protected $casts = [
        'points_reward' => 'integer',
        'is_active' => 'boolean',
    ];
}

