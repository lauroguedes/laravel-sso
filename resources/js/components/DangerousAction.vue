<script setup lang="ts">
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { buttonVariants } from '@/components/ui/button';
import { useTranslations } from '@/composables/useTranslations';

const { t } = useTranslations();

/**
 * Wraps a destructive control in an explicit confirmation.
 *
 * Actions that revoke access or invalidate credentials are not undoable from
 * the interface, so they always state what will happen before proceeding.
 *
 * Usually driven by its own trigger slot. A caller with no button of its own —
 * an item inside a dropdown, which unmounts the moment it is chosen — binds
 * v-model:open instead and omits the slot.
 */
const { title, description, confirmLabel, cancelLabel } = defineProps<{
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
}>();

const open = defineModel<boolean | undefined>('open');

const emit = defineEmits<{ confirm: [] }>();
</script>

<template>
    <AlertDialog v-model:open="open">
        <AlertDialogTrigger v-if="$slots.default" as-child>
            <slot />
        </AlertDialogTrigger>

        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>{{ title }}</AlertDialogTitle>
                <AlertDialogDescription>
                    {{ description }}
                </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
                <AlertDialogCancel>{{
                    cancelLabel ?? t('Cancel')
                }}</AlertDialogCancel>
                <AlertDialogAction
                    :class="buttonVariants({ variant: 'destructive' })"
                    @click="emit('confirm')"
                >
                    {{ confirmLabel ?? t('Confirm') }}
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
</template>
