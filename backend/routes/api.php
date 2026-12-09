<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AjyalApiController;
use App\Http\Controllers\SuperAdminController;

/*
|--------------------------------------------------------------------------
| API Routes for AjYAL LMS Platform
|--------------------------------------------------------------------------
*/

// Authentication
Route::post('/auth/register', [AjyalApiController::class, 'register']);
Route::post('/auth/login', [AjyalApiController::class, 'login']);

// App Version & PWA Update Checker
Route::get('/version', [AjyalApiController::class, 'getVersion']);

// Curriculum & Content
Route::get('/curriculum', [AjyalApiController::class, 'getCurriculum']);

// Educational Games
Route::get('/games', [AjyalApiController::class, 'getGames']);
Route::post('/games/submit-score', [AjyalApiController::class, 'submitGameScore']);

// AI Educational Tutor (Felo AI) with Rate Limiting
Route::post('/ai/chat', [AjyalApiController::class, 'aiChat'])->middleware('throttle:25,1');

// Student Smart Notebook, To-Do List & AI Priority Organizer
Route::get('/notebook', [AjyalApiController::class, 'getNotebook']);
Route::post('/notebook/save', [AjyalApiController::class, 'saveNotebook']);
Route::post('/notebook/organize', [AjyalApiController::class, 'organizeWithAi'])->middleware('throttle:20,1');

// Parent Zone & Dashboard
Route::get('/parent/dashboard', [AjyalApiController::class, 'getParentDashboard']);
Route::get('/parent/search-student', [AjyalApiController::class, 'searchStudentByCode']);
Route::post('/parent/subscribe', [AjyalApiController::class, 'subscribeSkill']);

// Student Profile & Curriculum Attempts
Route::post('/student/profile-photo', [AjyalApiController::class, 'updateProfilePhoto']);
Route::post('/student/favorites', [AjyalApiController::class, 'syncFavorites']);
Route::post('/student/add-points', [AjyalApiController::class, 'addPoints']);
Route::post('/student/sync-streak', [AjyalApiController::class, 'syncStreak']);
Route::post('/curriculum/submit-attempt', [AjyalApiController::class, 'submitLessonAttempt']);
Route::get('/curriculum/attempts', [AjyalApiController::class, 'getLessonAttempts']);

// Super Admin Separate Route & Protected APIs
Route::post('/admin/login', [SuperAdminController::class, 'login']);
Route::middleware(['auth:sanctum', 'super_admin'])->prefix('admin')->group(function () {
    Route::get('/dashboard', [SuperAdminController::class, 'dashboard']);
    Route::post('/link-student', [SuperAdminController::class, 'linkStudent']);
    Route::post('/unlink-student', [SuperAdminController::class, 'unlinkStudent']);
    Route::put('/users/{id}', [SuperAdminController::class, 'updateUser']);
    Route::get('/students/{id}/profile', [SuperAdminController::class, 'studentProfile']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user/profile', function (Request $request) {
        return response()->json([
            'success' => true,
            'user' => $request->user(),
        ]);
    });
});
