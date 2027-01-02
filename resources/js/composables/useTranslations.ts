import { usePage } from '@inertiajs/vue3';
import { computed } from 'vue';

export function useTranslations() {
    const page = usePage();
    const locale = computed(() => page.props.locale);

    const t = (
        message: string,
        replacements?: Record<string, string | number>,
    ) => {
        const { translations } = page.props;
        const translated = Object.hasOwn(translations, message)
            ? translations[message]
            : message;

        if (!replacements) {
            return translated;
        }

        return translated.replace(/:(\w+)/g, (placeholder, key: string) =>
            Object.hasOwn(replacements, key)
                ? String(replacements[key])
                : placeholder,
        );
    };

    return { locale, t };
}
