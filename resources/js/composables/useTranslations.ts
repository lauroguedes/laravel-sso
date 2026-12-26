import { usePage } from '@inertiajs/vue3';
import { computed } from 'vue';

export function useTranslations() {
    const page = usePage();
    const locale = computed(() => page.props.locale);

    const t = (
        message: string,
        replacements: Record<string, string | number> = {},
    ) => {
        let translated = page.props.translations[message] ?? message;

        for (const [key, value] of Object.entries(replacements)) {
            translated = translated.replaceAll(`:${key}`, String(value));
        }

        return translated;
    };

    return { locale, t };
}
