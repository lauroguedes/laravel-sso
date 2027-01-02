<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    private const SUPPORTED_LOCALES = ['en', 'de'];

    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->query('lang');

        if (! is_string($locale)) {
            $locale = $request->routeIs('locale.switch')
                ? $request->route('locale')
                : $request->cookie('locale');
        }

        if (! is_string($locale) || ! in_array($locale, self::SUPPORTED_LOCALES, true)) {
            $locale = $this->preferredLocale($request);
        }

        app()->setLocale($locale);

        $response = $next($request);

        if (! $request->routeIs('locale.switch') && $request->cookie('locale') !== $locale) {
            $response->headers->setCookie(
                cookie('locale', $locale, 60 * 24 * 365, '/', null, true, true, false, 'lax')
            );
        }

        return $response;
    }

    private function preferredLocale(Request $request): string
    {
        foreach ($request->getLanguages() as $locale) {
            $locale = strtolower(substr($locale, 0, 2));

            if (in_array($locale, self::SUPPORTED_LOCALES, true)) {
                return $locale;
            }
        }

        return config('app.locale', 'en');
    }
}
