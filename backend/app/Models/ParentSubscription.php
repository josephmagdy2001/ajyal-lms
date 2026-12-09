<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ParentSubscription extends Model
{
    use HasFactory;

    protected $fillable = [
        'parent_id',
        'student_id',
        'plan_name',
        'skills_tracked',
        'status',
        'price',
        'expires_at',
    ];

    protected $casts = [
        'skills_tracked' => 'array',
        'price' => 'float',
        'expires_at' => 'datetime',
    ];

    public function parent()
    {
        return $this->belongsTo(User::class, 'parent_id');
    }

    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }
}

