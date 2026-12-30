type Locale = 'en' | 'de';

export function setTranslationLocale(nextLocale: Locale): void {
    if (typeof document !== 'undefined') {
        document.documentElement.lang = nextLocale;
    }
}
