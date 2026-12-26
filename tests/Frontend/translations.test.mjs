import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { createInertiaApp } from '@inertiajs/vue3';
import vue from '@vitejs/plugin-vue';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { createServer } from 'vite';

const translations = JSON.parse(await readFile('lang/de.json', 'utf8'));
let server;
let Pagination;
let RedirectUriFields;
let PasskeyItem;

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
            },
            url: '/',
            version: null,
        },
        resolve: () => component,
        setup: ({ App, props, plugin }) =>
            createSSRApp({ render: () => h(App, props) }).use(plugin),
        render: renderToString,
    });

    return result.body;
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
    assert.match(
        await render(Pagination, props, 'de'),
        /16–25 von 25 angezeigt/,
    );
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
