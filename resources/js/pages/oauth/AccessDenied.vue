<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import AuthLayout from '@/layouts/AuthLayout.vue';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import { useTranslations } from '@/composables/useTranslations';

const { t } = useTranslations();

/**
 * Shown when a user signs in successfully but has not been granted access to
 * the application that sent them here.
 */
defineProps<{
    application: { name: string };
}>();
</script>

<template>
    <AuthLayout
        title="You do not have access"
        :description="
            t('Your account is not permitted to use :application.', {
                application: application.name,
            })
        "
    >
        <Head :title="t('Access denied')" />

        <div class="flex flex-col gap-6">
            <p class="text-muted-foreground text-sm">
                {{
                    t(
                        'Ask an administrator to grant your account access to :application, then try again.',
                        { application: application.name },
                    )
                }}
            </p>

            <Button as-child>
                <Link :href="dashboard()">{{ t('Back to dashboard') }}</Link>
            </Button>
        </div>
    </AuthLayout>
</template>
