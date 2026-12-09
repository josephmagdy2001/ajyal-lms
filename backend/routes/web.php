<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes for AjYAL LMS Platform
|--------------------------------------------------------------------------
*/

Route::get('/', function () {
    return view('ajyal_app');
});

// Single Page Application Fallback Route
Route::get('/{any}', function () {
    return view('ajyal_app');
})->where('any', '^(?!api).*$');
