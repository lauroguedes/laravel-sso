<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import { Languages } from '@lucide/vue';
import IconButton from '@/components/IconButton.vue';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { watchTranslationLocale } from '@/lib/i18n';
import { useTranslations } from '@/composables/useTranslations';

const { locale, t } = useTranslations();

watchTranslationLocale(locale);

function switchLocale(nextLocale: 'en' | 'de') {
    const url = new URL(window.location.href);
    url.searchParams.set('lang', nextLocale);

    router.visit(url.pathname + url.search + url.hash, {
        preserveScroll: true,
        preserveState: true,
        replace: true,
    });
}
</script>

<template>
    <DropdownMenu>
        <DropdownMenuTrigger as-child>
            <span>
                <IconButton :label="t('Language')" :icon="Languages" />
            </span>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
            <DropdownMenuRadioGroup :model-value="locale">
                <DropdownMenuRadioItem value="en" @select="switchLocale('en')">
                    English
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="de" @select="switchLocale('de')">
                    Deutsch
                </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
        </DropdownMenuContent>
    </DropdownMenu>
</template>
