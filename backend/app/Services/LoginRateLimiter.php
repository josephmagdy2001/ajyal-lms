<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;

class LoginRateLimiter
{
    private const MAX_ATTEMPTS = 3;
    private const LOCK_DURATIONS_MINUTES = [2, 5, 10, 15];

    private function keyPrefix(string $ip, string $identifier): string
    {
        return 'ajyal_login:' . sha1($ip . '|' . mb_strtolower(trim($identifier)));
    }

    /**
     * Check if the user is currently locked out; returns remaining seconds or 0.
     */
    public function remainingLockSeconds(string $ip, string $identifier): int
    {
        $lockUntil = Cache::get($this->keyPrefix($ip, $identifier) . ':lock_until');
        if (!$lockUntil) {
            return 0;
        }
        $remaining = $lockUntil - time();
        return $remaining > 0 ? $remaining : 0;
    }

    /**
     * Record a failed login attempt and apply progressive lockout when threshold is hit.
     *
     * @return array{locked: bool, remaining_seconds: int, attempts_left: int, lock_minutes: int}
     */
    public function recordFailure(string $ip, string $identifier): array
    {
        $prefix = $this->keyPrefix($ip, $identifier);
        $attemptsKey = $prefix . ':attempts';
        $stageKey = $prefix . ':stage';
        $lockKey = $prefix . ':lock_until';

        $attempts = (int) Cache::get($attemptsKey, 0) + 1;
        $stage = (int) Cache::get($stageKey, 0);

        // If already past a prior lockout (stage >= 1), any new failure triggers the next escalated lockout immediately
        // or after 3 attempts on stage 0.
        $threshold = $stage >= 1 ? 1 : self::MAX_ATTEMPTS;

        if ($attempts >= $threshold) {
            $minutes = self::LOCK_DURATIONS_MINUTES[min($stage, count(self::LOCK_DURATIONS_MINUTES) - 1)];
            $seconds = $minutes * 60;
            Cache::put($lockKey, time() + $seconds, now()->addMinutes($minutes + 1));
            Cache::put($stageKey, $stage + 1, now()->addHours(2));
            Cache::forget($attemptsKey);

            return [
                'locked' => true,
                'remaining_seconds' => $seconds,
                'attempts_left' => 0,
                'lock_minutes' => $minutes,
            ];
        }

        Cache::put($attemptsKey, $attempts, now()->addMinutes(30));

        return [
            'locked' => false,
            'remaining_seconds' => 0,
            'attempts_left' => self::MAX_ATTEMPTS - $attempts,
            'lock_minutes' => 0,
        ];
    }

    public function clear(string $ip, string $identifier): void
    {
        $prefix = $this->keyPrefix($ip, $identifier);
        Cache::forget($prefix . ':attempts');
        Cache::forget($prefix . ':stage');
        Cache::forget($prefix . ':lock_until');
    }

    public static function formatArabicDuration(int $seconds): string
    {
        $mins = (int) ceil($seconds / 60);
        if ($mins <= 1) {
            return "{$seconds} ثانية";
        }
        return "{$mins} دقيقة";
    }
}
