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
let AuthLayout;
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

void test('DOM translation skips user content marked translate=no', () => {
    class TestNode {
        static TEXT_NODE = 3;

        constructor(nodeType) {
            this.nodeType = nodeType;
            this.childNodes = [];
            this.parentElement = null;
            this.textContent = '';
        }

        append(child) {
            child.parentElement = this;
            this.childNodes.push(child);
        }
    }

    class TestElement extends TestNode {
        constructor(translate) {
            super(1);
            this.attributes = new Map(
                translate === undefined ? [] : [['translate', translate]],
            );
        }

        getAttribute(name) {
            return this.attributes.get(name) ?? null;
        }

        setAttribute(name, value) {
            this.attributes.set(name, value);
        }

        closest(selector) {
            assert.equal(selector, '[translate="no"]');

            for (
                let element = this;
                element instanceof TestElement;
                element = element.parentElement
            ) {
                if (element.getAttribute('translate') === 'no') {
                    return element;
                }
            }

            return null;
        }
    }

    const names = ['Node', 'Element', 'MutationObserver', 'document'];
    const globals = new Map(
        names.map((name) => [
            name,
            Object.getOwnPropertyDescriptor(globalThis, name),
        ]),
    );
    const body = new TestElement();
    const preserved = new TestElement('no');
    const preservedText = new TestNode(3);
    preservedText.textContent = 'Rose';
    preserved.append(preservedText);
    body.append(preserved);
    const regular = new TestElement();
    const regularText = new TestNode(3);
    regularText.textContent = 'Rose';
    regular.append(regularText);
    body.append(regular);

    globalThis.Node = TestNode;
    globalThis.Element = TestElement;
    globalThis.MutationObserver = class {
        observe() {}
    };
    globalThis.document = {
        body,
        documentElement: { lang: 'de' },
    };

    try {
        i18n.initializeTranslations();
        assert.equal(preservedText.textContent, 'Rose');
        assert.equal(regularText.textContent, 'Rosa');
    } finally {
        for (const [name, descriptor] of globals) {
            if (descriptor) {
                Object.defineProperty(globalThis, name, descriptor);
            } else {
                delete globalThis[name];
            }
        }
    }
});
