<script setup lang="ts">
import { usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import { useTranslations } from '@/composables/useTranslations';

const { t } = useTranslations();

/**
 * The account a sign-in flow page acts for, so nobody approves an application
 * or signs out as somebody else by mistake. Anything in the slot sits under
 * the address, such as a way to switch accounts.
 */
const page = usePage();
const user = computed(() => page.props.auth.user);
</script>

<template>
    <div class="rounded-lg border p-4 text-sm">
        <p class="text-muted-foreground">{{ t('Signed in as') }}</p>
        <p class="font-medium" translate="no">{{ user.name }}</p>
        <p class="text-muted-foreground" translate="no">{{ user.email }}</p>
        <slot />
    </div>
</template>
