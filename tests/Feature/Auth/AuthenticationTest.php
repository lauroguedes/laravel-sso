<?php

use App\Models\User;
use Illuminate\Support\Facades\RateLimiter;
use Laravel\Fortify\Features;

test('login screen can be rendered', function () {
    $response = $this->get(route('login'));

    $response->assertOk();
});

test('language selection updates the login page and preference', function (string $previous, string $locale, string $label) {
    $this->withCookie('locale', $previous)
        ->get(route('login', ['lang' => $locale]))
        ->assertOk()
        ->assertCookie('locale', $locale)
        ->assertInertia(fn ($page) => $page
            ->where('locale', $locale)
            ->where('translations.Dashboard', $label));
})->with([
    ['en', 'de', 'Übersicht'],
    ['de', 'en', 'Dashboard'],
]);

test('language switch keeps the requested locale when no preference cookie exists', function () {
    $this->withHeaders([
        'Accept-Language' => 'en',
        'Referer' => route('login'),
    ])
        ->get(route('locale.switch', ['locale' => 'de']))
        ->assertRedirect(route('login'))
        ->assertCookie('locale', 'de');
});

test('choosing a history-restored locale updates the preference for later requests', function () {
    $this->withCookie('locale', 'de')
        ->get(route('login', ['lang' => 'en']))
        ->assertOk()
        ->assertCookie('locale', 'en')
        ->assertInertia(fn ($page) => $page->where('locale', 'en'));

    $this->withCookie('locale', 'en')
        ->get(route('login'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('locale', 'en'));
});

test('language switch rejects a referrer with a matching host prefix', function () {
    $parts = parse_url(route('home'));
    $attackerHost = $parts['host'].'.attacker.test';
    $referer = $parts['scheme'].'://'.$attackerHost.'/login';

    $this->withHeader('Referer', $referer)
        ->get(route('locale.switch', ['locale' => 'de']))
        ->assertRedirect(route('home'));
});

test('users can authenticate using the login screen', function () {
    $user = User::factory()->create();

    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('dashboard', absolute: false));
});

test('users with two factor enabled are redirected to two factor challenge', function () {
    $this->skipUnlessFortifyHas(Features::twoFactorAuthentication());

    Features::twoFactorAuthentication([
        'confirm' => true,
        'confirmPassword' => true,
    ]);

    $user = User::factory()->withTwoFactor()->create();

    $response = $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $response->assertRedirect(route('two-factor.login'));
    $response->assertSessionHas('login.id', $user->id);
    $this->assertGuest();
});

test('users can not authenticate with invalid password', function () {
    $user = User::factory()->create();

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
});

test('users can logout', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('logout'));

    $response->assertRedirect(route('home'));

    $this->assertGuest();
});

test('users are rate limited', function () {
    $user = User::factory()->create();

    RateLimiter::increment(md5('login'.implode('|', [$user->email, '127.0.0.1'])), amount: 5);

    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $response->assertTooManyRequests();
});
