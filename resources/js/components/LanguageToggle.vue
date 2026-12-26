<script setup lang="ts">
import { router, usePage } from '@inertiajs/vue3';
import { Languages } from '@lucide/vue';
import { computed, watch } from 'vue';
import IconButton from '@/components/IconButton.vue';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { setTranslationLocale } from '@/lib/i18n';

const page = usePage();
const locale = computed(() => page.props.locale);

watch(locale, setTranslationLocale, { immediate: true });

function switchLocale(nextLocale: 'en' | 'de') {
    if (nextLocale === locale.value) {
        return;
    }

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
                <IconButton
                    :label="locale === 'de' ? 'Sprache' : 'Language'"
                    :icon="Languages"
                />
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
