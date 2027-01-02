import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { createInertiaApp } from '@inertiajs/vue3';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h, nextTick, ref } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { createServer } from 'vite';

const translations = JSON.parse(await readFile('lang/de.json', 'utf8'));
let server;
let Pagination;
let RedirectUriFields;
let PasskeyItem;
let AuthLayout;
let Login;
let ForgotPassword;
let ResetPassword;
let Dashboard;
let Users;
let AccessDenied;
let Register;
let TwoFactorChallenge;
let i18n;

before(async () => {
    server = await createServer({
        configFile: false,
        plugins: [vue()],
        resolve: { alias: { '@': `${process.cwd()}/resources/js` } },
        server: { middlewareMode: true },
        appType: 'custom',
        logLevel: 'error',
    });
    Pagination = (
        await server.ssrLoadModule('/resources/js/components/Pagination.vue')
    ).default;
    RedirectUriFields = (
        await server.ssrLoadModule(
            '/resources/js/components/applications/RedirectUriFields.vue',
        )
    ).default;
    PasskeyItem = (
        await server.ssrLoadModule('/resources/js/components/PasskeyItem.vue')
    ).default;
    AuthLayout = (
        await server.ssrLoadModule('/resources/js/layouts/AuthLayout.vue')
    ).default;
    Login = (await server.ssrLoadModule('/resources/js/pages/auth/Login.vue'))
        .default;
    ForgotPassword = (
        await server.ssrLoadModule(
            '/resources/js/pages/auth/ForgotPassword.vue',
        )
    ).default;
    ResetPassword = (
        await server.ssrLoadModule('/resources/js/pages/auth/ResetPassword.vue')
    ).default;
    Dashboard = (
        await server.ssrLoadModule('/resources/js/pages/Dashboard.vue')
    ).default;
    Users = (await server.ssrLoadModule('/resources/js/pages/users/Index.vue'))
        .default;
    AccessDenied = (
        await server.ssrLoadModule('/resources/js/pages/oauth/AccessDenied.vue')
    ).default;
    Register = (
        await server.ssrLoadModule('/resources/js/pages/auth/Register.vue')
    ).default;
    TwoFactorChallenge = (
        await server.ssrLoadModule(
            '/resources/js/pages/auth/TwoFactorChallenge.vue',
        )
    ).default;
    i18n = await server.ssrLoadModule('/resources/js/lib/i18n.ts');
});

after(async () => {
    await server?.close();
});

async function render(component, props, locale) {
    const result = await createInertiaApp({
        page: {
            component: 'Test',
            props: {
                ...props,
                locale,
                translations: locale === 'de' ? translations : {},
                branding: {
                    authLayout: 'simple',
                    name: 'Example',
                    logo: null,
                    authBackground: null,
                },
            },
            url: '/',
            version: null,
        },
        resolve: () => component,
        setup: ({ App, props, plugin }) =>
            createSSRApp({ render: () => h(App, props) }).use(plugin),
        render: renderToString,
    });

    // Inertia also embeds the full dictionary in the page's JSON script.
    const html = result.body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');

    return result.head.join('') + html;
}

void test('pagination translates its full range in both languages', async () => {
    const props = {
        paginator: {
            from: 16,
            to: 25,
            total: 25,
            per_page: 15,
            current_page: 2,
            last_page: 2,
        },
    };

    assert.match(await render(Pagination, props, 'en'), /Showing 16–25 of 25/);
    const german = await render(Pagination, props, 'de');
    assert.match(german, /16–25 von 25 angezeigt/);
    assert.match(german, /aria-label="Seite 2"/);
    assert.match(german, /aria-label="Vorherige Seite"/);
});

void test('users list translates headings, table controls and actions but not names or roles', async () => {
    const props = {
        auth: { user: { id: 1 } },
        users: {
            data: [
                {
                    id: 2,
                    name: 'Rose',
                    email: 'rose@example.test',
                    email_verified: true,
                    disabled: false,
                    roles: ['Security'],
                    last_login_at: null,
                    created_at: null,
                },
            ],
            from: 1,
            to: 1,
            total: 1,
            current_page: 1,
            last_page: 1,
            per_page: 15,
        },
        filters: { search: null },
        availableRoles: ['Security'],
        canManage: true,
    };
    const english = await render(Users, props, 'en');
    const german = await render(Users, props, 'de');

    assert.match(
        english,
        /People who can authenticate through this Identity Provider/,
    );
    assert.match(english, /aria-label="Actions for Rose"/);
    assert.match(
        german,
        /Personen, die sich über diesen Identity Provider authentifizieren können/,
    );
    assert.match(german, /Benutzer hinzufügen/);
    assert.match(german, /placeholder="Nach Name oder E-Mail suchen"/);
    assert.match(german, /aria-label="Sortieren nach: Letzte Anmeldung"/);
    assert.match(german, /aria-label="Aktionen für Rose"/);
    assert.match(german, />\s*Rose\s*</);
    assert.match(german, />\s*Security\s*</);
    assert.doesNotMatch(
        german,
        /Rosa|People who can authenticate|Last sign-in|Search users/,
    );
});

void test('translated messages insert application names literally', async () => {
    const html = await render(
        AccessDenied,
        { application: { name: 'Rose $&' } },
        'de',
    );

    assert.match(
        html,
        /Ihr Konto ist nicht berechtigt, Rose \$&amp; zu verwenden\./,
    );
    assert.match(html, /Zurück zur Übersicht/);
});

void test('redirect URI controls translate without changing form values', async () => {
    const props = { modelValue: ['https://example.test/callback'], errors: {} };
    const english = await render(RedirectUriFields, props, 'en');
    const german = await render(RedirectUriFields, props, 'de');
    const logout = await render(
        RedirectUriFields,
        { ...props, label: 'post-logout URI' },
        'de',
    );

    assert.match(english, /Add redirect URI/);
    assert.match(german, /Weiterleitungs-URI hinzufügen/);
    assert.match(german, /aria-label="Weiterleitungs-URI 1 entfernen"/);
    assert.match(german, /name="redirect_uris\[\]"/);
    assert.match(german, /https:\/\/example\.test\/callback/);
    assert.match(logout, /URI nach der Abmeldung hinzufügen/);
});

void test('passkey relative-time labels translate without changing the time', async () => {
    const html = await render(
        PasskeyItem,
        {
            passkey: {
                id: 1,
                name: 'Laptop',
                authenticator: null,
                created_at_diff: 'vor 1 Tag',
                last_used_at_diff: 'vor 0 Sekunden',
            },
        },
        'de',
    );

    assert.match(html, /Hinzugefügt vor 1 Tag/);
    assert.match(html, /Zuletzt verwendet: vor 0 Sekunden/);
});

void test('custom consent copy is marked as non-translatable', async () => {
    const html = await render(
        AuthLayout,
        {
            title: 'Signed in',
            description: 'Rose',
            preserveContent: true,
        },
        'de',
    );

    assert.match(html, /translate="no">Signed in/);
    assert.match(html, /translate="no">[\s\n]*Rose/);
});

void test('auth layout translates its static title and description', async () => {
    const html = await render(
        AuthLayout,
        {
            title: 'Log in to your account',
            description: 'Enter your email and password below to log in',
        },
        'de',
    );

    assert.match(html, /Bei Ihrem Konto anmelden/);
    assert.match(
        html,
        /Geben Sie unten Ihre E-Mail-Adresse und Ihr Passwort ein/,
    );
});

void test('locale synchronization only updates the document language', () => {
    const previousDocument = globalThis.document;
    globalThis.document = { documentElement: { lang: 'en' } };

    try {
        i18n.setTranslationLocale('de');
        assert.equal(document.documentElement.lang, 'de');
        i18n.setTranslationLocale('en');
        assert.equal(document.documentElement.lang, 'en');
    } finally {
        globalThis.document = previousDocument;
    }
});

void test('locale synchronization follows history-restored page props', async () => {
    const previousDocument = globalThis.document;
    globalThis.document = { documentElement: { lang: 'en' } };
    const restoredLocale = ref('en');

    try {
        const stop = i18n.watchTranslationLocale(restoredLocale);
        assert.equal(document.documentElement.lang, 'en');

        restoredLocale.value = 'de';
        await nextTick();
        assert.equal(document.documentElement.lang, 'de');

        restoredLocale.value = 'en';
        await nextTick();
        assert.equal(document.documentElement.lang, 'en');
        stop();
    } finally {
        globalThis.document = previousDocument;
    }
});

void test('login, password reset and dashboard use explicit translations', async () => {
    const login = await render(
        Login,
        { canResetPassword: true, registerUrl: '/register' },
        'de',
    );
    const forgotPassword = await render(ForgotPassword, {}, 'de');
    const resetPassword = await render(
        ResetPassword,
        { token: 'test-token', email: 'rose@example.test', passwordRules: '' },
        'de',
    );
    const dashboard = await render(
        Dashboard,
        {
            counts: {
                applications: 1,
                users: 2,
                disabled_users: 0,
                sessions: 1,
                tokens: 3,
            },
            recent: null,
        },
        'de',
    );

    assert.match(login, /E-Mail-Adresse/);
    assert.match(login, /Passwort vergessen\?/);
    assert.match(login, /Angemeldet bleiben/);
    assert.match(login, /Anmelden/);
    assert.match(forgotPassword, /Passwort vergessen/);
    assert.match(forgotPassword, /Link zum Zurücksetzen des Passworts senden/);
    assert.match(resetPassword, /Passwort zurücksetzen/);
    assert.match(resetPassword, /Passwort bestätigen/);
    assert.match(dashboard, /Übersicht/);
    assert.match(dashboard, /Der aktuelle Status dieses Identity Providers/);
    assert.match(dashboard, /Anwendungen/);
    assert.match(dashboard, /Deaktivierte Benutzer/);
});

void test('registration fields use explicit component translations', async () => {
    const english = await render(
        Register,
        { passwordRules: '', submitUrl: '/register' },
        'en',
    );
    const german = await render(
        Register,
        { passwordRules: '', submitUrl: '/register' },
        'de',
    );

    assert.match(english, /Create account/);
    assert.match(german, /Konto erstellen/);
    assert.match(german, /Vollständiger Name/);
    assert.match(german, /E-Mail-Adresse/);
});

void test('two-factor challenge uses explicit component translations', async () => {
    const html = await render(TwoFactorChallenge, {}, 'de');

    assert.match(html, /Zwei-Faktor-Authentifizierung/);
    assert.match(html, /Weiter/);
    assert.match(html, /Mit einem Wiederherstellungscode anmelden/);
});
