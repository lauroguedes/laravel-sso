import deTranslations from '../../../lang/de.json';

type Locale = 'en' | 'de';
type TranslationState = { source: string; rendered: string };

const translations: Record<string, string> = deTranslations;

const textStates = new WeakMap<Node, TranslationState>();
const attributeStates = new WeakMap<Element, Map<string, TranslationState>>();
const attributes = ['placeholder', 'title', 'aria-label', 'alt'];
let locale: Locale = 'en';

function translateValue(
    value: string,
    previous?: TranslationState,
): TranslationState {
    const source =
        previous && value === previous.rendered ? previous.source : value;
    const text = source.trim();
    const translated = locale === 'de' ? translations[text] : undefined;

    if (!translated || translated === text) {
        return { source, rendered: source };
    }

    const leading = source.match(/^\s*/)?.[0] ?? '';
    const trailing = source.match(/\s*$/)?.[0] ?? '';

    return { source, rendered: `${leading}${translated}${trailing}` };
}

function translateText(node: Node): void {
    if (
        node.nodeType !== Node.TEXT_NODE ||
        !node.textContent ||
        isTranslationExcluded(node)
    ) {
        return;
    }

    const state = translateValue(node.textContent, textStates.get(node));
    textStates.set(node, state);

    if (node.textContent !== state.rendered) {
        node.textContent = state.rendered;
    }
}

function translateAttributes(element: Element): void {
    if (isTranslationExcluded(element)) {
        return;
    }

    let states = attributeStates.get(element);
    if (!states) {
        states = new Map();
        attributeStates.set(element, states);
    }

    for (const attribute of attributes) {
        const value = element.getAttribute(attribute);
        if (value === null) {
            states.delete(attribute);
            continue;
        }

        const state = translateValue(value, states.get(attribute));
        states.set(attribute, state);

        if (value !== state.rendered) {
            element.setAttribute(attribute, state.rendered);
        }
    }
}

function isTranslationExcluded(node: Node): boolean {
    const element = node instanceof Element ? node : node.parentElement;

    return element !== null && element.closest('[translate="no"]') !== null;
}

function translate(root: Node): void {
    if (root.nodeType === Node.TEXT_NODE) {
        translateText(root);
        return;
    }

    if (root instanceof Element) {
        if (isTranslationExcluded(root)) {
            return;
        }

        translateAttributes(root);
    }

    for (const node of root.childNodes) {
        translate(node);
    }
}

export function setTranslationLocale(nextLocale: Locale): void {
    locale = nextLocale;

    if (typeof document !== 'undefined') {
        document.documentElement.lang = nextLocale;
        translate(document.body);
    }
}

export function initializeTranslations(): void {
    if (typeof document === 'undefined') {
        return;
    }

    setTranslationLocale(
        document.documentElement.lang.startsWith('de') ? 'de' : 'en',
    );

    new MutationObserver((mutations) => {
        for (const mutation of mutations) {
            for (const node of mutation.addedNodes) {
                translate(node);
            }
            if (mutation.type === 'characterData') {
                translateText(mutation.target);
            }
            if (
                mutation.type === 'attributes' &&
                mutation.target instanceof Element
            ) {
                translateAttributes(mutation.target);
            }
        }
    }).observe(document.body, {
        childList: true,
        characterData: true,
        attributes: true,
        subtree: true,
        attributeFilter: attributes,
    });
}
