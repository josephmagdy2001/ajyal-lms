<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'country_code',
        'role',
        'student_code',
        'grade',
        'parent_id',
        'points',
        'streak_days',
        'last_streak_date',
        'last_login_at',
        'avatar',
        'profile_image',
        'favorite_games',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'last_login_at' => 'datetime',
        'points' => 'integer',
        'streak_days' => 'integer',
        'favorite_games' => 'array',
    ];

    public function children()
    {
        return $this->hasMany(User::class, 'parent_id');
    }

    public function parent()
    {
        return $this->belongsTo(User::class, 'parent_id');
    }

    public function linkedStudents()
    {
        return $this->belongsToMany(User::class, 'parent_student', 'parent_id', 'student_id')->withTimestamps();
    }

    public function linkedParents()
    {
        return $this->belongsToMany(User::class, 'parent_student', 'student_id', 'parent_id')->withTimestamps();
    }

    public function isLinkedToStudent(int $studentId): bool
    {
        return $this->linkedStudents()->where('users.id', $studentId)->exists()
            || $this->children()->where('id', $studentId)->exists();
    }

    public function activities()
    {
        return $this->hasMany(StudentActivity::class, 'student_id');
    }

    public function subscriptions()
    {
        return $this->hasMany(ParentSubscription::class, 'parent_id');
    }
}
