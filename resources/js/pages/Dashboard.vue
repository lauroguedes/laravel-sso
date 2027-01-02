<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import RecentActivityCard from '@/components/audit/RecentActivityCard.vue';
import Heading from '@/components/Heading.vue';
import { Card, CardContent } from '@/components/ui/card';
import { formatDateTime } from '@/lib/datetime';
import { dashboard } from '@/routes';
import { index as applications } from '@/routes/applications';
import { index as audit } from '@/routes/audit';
import { index as sessions } from '@/routes/sessions';
import { index as users } from '@/routes/users';
import type { AuditEntry, DashboardCounts } from '@/types/administration';
import { useTranslations } from '@/composables/useTranslations';

const { t } = useTranslations();

defineOptions({
    layout: {
        breadcrumbs: [
            { title: 'Dashboard', href: dashboard(), translate: true },
        ],
    },
});

const { counts } = defineProps<{
    counts: DashboardCounts;
    recent: { security: AuditEntry[]; administration: AuditEntry[] } | null;
}>();

const tiles = [
    { label: 'Applications', value: counts.applications, href: applications() },
    { label: 'Users', value: counts.users, href: users() },
    { label: 'Disabled users', value: counts.disabled_users, href: users() },
    { label: 'Browser sessions', value: counts.sessions, href: sessions() },
    { label: 'Issued tokens', value: counts.tokens, href: sessions() },
];
</script>

<template>
    <Head :title="t('Dashboard')" />

    <div class="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
        <Heading
            :title="t('Dashboard')"
            :description="t('The current state of this Identity Provider')"
        />

        <div class="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Link
                v-for="tile in tiles"
                :key="tile.label"
                :href="tile.href"
                class="hover:bg-muted/50 rounded-xl border p-4 transition-colors"
            >
                <div class="text-muted-foreground text-sm">
                    {{ t(tile.label) }}
                </div>
                <div class="mt-1 text-2xl font-semibold tabular-nums">
                    {{ tile.value }}
                </div>
            </Link>
        </div>

        <div v-if="recent" class="grid gap-4 lg:grid-cols-2">
            <RecentActivityCard
                :title="t('Recent security activity')"
                :entries="recent.security"
                :causer-fallback="t('Not signed in')"
                show-address
            />

            <RecentActivityCard
                :title="t('Recent administration')"
                :entries="recent.administration"
                :causer-fallback="t('System')"
            />
        </div>

        <Card v-else>
            <CardContent class="text-muted-foreground py-6 text-sm">
                {{
                    t(
                        'Recent activity is shown to administrators who can read the audit trail.',
                    )
                }}
                <Link :href="audit()" class="underline">{{
                    t('View audit')
                }}</Link>
            </CardContent>
        </Card>
    </div>
</template>
