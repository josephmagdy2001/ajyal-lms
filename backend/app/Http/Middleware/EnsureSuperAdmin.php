<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsureSuperAdmin
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        if (!$user || $user->role !== 'super_admin') {
            return response()->json([
                'success' => false,
                'message' => 'غير مصرح لك بالوصول إلى لوحة تحكم السوبر أدمن',
            ], 403);
        }

        return $next($request);
    }
}
