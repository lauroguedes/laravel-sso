import type { WatchSource, WatchStopHandle } from 'vue';
import { watch } from 'vue';

type Locale = 'en' | 'de';

export function setTranslationLocale(nextLocale: Locale): void {
    if (typeof document !== 'undefined') {
        document.documentElement.lang = nextLocale;
    }
}

export function watchTranslationLocale(
    locale: WatchSource<Locale>,
): WatchStopHandle {
    return watch(locale, setTranslationLocale, { immediate: true });
}
