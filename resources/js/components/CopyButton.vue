<script setup lang="ts">
import { Check, Copy } from '@lucide/vue';
import IconButton from '@/components/IconButton.vue';
import { useCopyToClipboard } from '@/composables/useCopyToClipboard';

/**
 * Copies a value, and says what it copied on hover.
 *
 * Icon only: these sit beside credentials and URIs where the value beside them
 * is what the reader is looking at, and a repeated "Copy" word competes with
 * it. The label survives as the tooltip and the accessible name.
 */
const { value, label } = defineProps<{
    value: string;
    label?: string;
}>();

const {
    copy,
    copied,
    isSupported,
    label: tooltip,
} = useCopyToClipboard(() => label);
</script>

<template>
    <IconButton
        v-if="isSupported"
        :label="tooltip"
        :icon="copied ? Check : Copy"
        variant="outline"
        @click="copy(value)"
    />
</template>
