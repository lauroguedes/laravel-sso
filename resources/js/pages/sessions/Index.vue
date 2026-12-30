<script setup lang="ts">
import { Head, router } from '@inertiajs/vue3';
import { X } from '@lucide/vue';
import { computed } from 'vue';
import DangerousAction from '@/components/DangerousAction.vue';
import DataTable from '@/components/DataTable.vue';
import FilterMenu from '@/components/FilterMenu.vue';
import type { FilterGroup } from '@/components/FilterMenu.vue';
import Heading from '@/components/Heading.vue';
import Pagination from '@/components/Pagination.vue';
import SearchInput from '@/components/SearchInput.vue';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useListingFilters } from '@/composables/useListingFilters';
import { useTranslations } from '@/composables/useTranslations';
import type { ListingFilters } from '@/composables/useListingFilters';
import { formatDateTime, formatTimestamp } from '@/lib/datetime';
import { destroy as revokeSession, index } from '@/routes/sessions';
import { destroy as revokeToken } from '@/routes/tokens';
import type {
    BrowserSession,
    DataTableColumn,
    IssuedToken,
    Paginator,
} from '@/types/administration';

defineOptions({
    layout: {
        breadcrumbs: [{ title: 'Sessions', translate: true, href: index() }],
    },
});

const { sessionFilters, tokenFilters, tokenApplications } = defineProps<{
    tracksSessions: boolean;
    browserSessions: Paginator<BrowserSession>;
    sessionFilters: ListingFilters;
    tokens: Paginator<IssuedToken>;
    tokenFilters: ListingFilters;
    tokenApplications: { value: string; label: string }[];
    canManage: boolean;
}>();
const { t } = useTranslations();

/*
 * Two listings share this page, so each keeps its parameters under its own
 * prefix and reloads only its own props.
 */
const {
    search: sessionSearch,
    sort: sessionSort,
    applySort: sortSessions,
    setFilter: filterSessions,
    goToPage: goToSessionsPage,
} = useListingFilters(
    index().url,
    sessionFilters,
    ['browserSessions', 'sessionFilters'],
    'sessions_',
);

const {
    search: tokenSearch,
    sort: tokenSort,
    applySort: sortTokens,
    setFilter: filterTokens,
    goToPage: goToTokensPage,
} = useListingFilters(
    index().url,
    tokenFilters,
    ['tokens', 'tokenFilters', 'tokenApplications'],
    'tokens_',
);

const sessionGroups = computed<FilterGroup[]>(() => [
    {
        key: 'active',
        label: t('Last active'),
        options: [
            { value: 'hour', label: t('Within the last hour') },
            { value: 'day', label: t('Within the last day') },
            { value: 'week', label: t('Within the last week') },
        ],
    },
]);

const tokenGroups = computed<FilterGroup[]>(() => [
    { key: 'application', label: t('Application'), options: tokenApplications },
]);

function endSession(session: BrowserSession) {
    router.delete(revokeSession(session.id).url, { preserveScroll: true });
}

function tokenUser(token: IssuedToken) {
    return token.user.name ?? token.user.email ?? t('Unknown');
}

function endToken(token: IssuedToken) {
    router.delete(revokeToken(token.id).url, { preserveScroll: true });
}

const sessionColumns: DataTableColumn[] = [
    { id: 'user', header: 'User', alwaysVisible: true },
    { id: 'ip_address', header: 'Address' },
    { id: 'last_activity', header: 'Last activity', sortable: true },
    { id: 'actions', header: '', align: 'right', alwaysVisible: true },
];

const tokenColumns: DataTableColumn[] = [
    { id: 'user', header: 'User', alwaysVisible: true },
    { id: 'application', header: 'Application' },
    { id: 'scopes', header: 'Scopes' },
    { id: 'expires_at', header: 'Expires', sortable: true },
    { id: 'actions', header: '', align: 'right', alwaysVisible: true },
];
</script>

<template>
    <Head :title="t('Sessions')" />

    <div class="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
        <Heading
            :title="t('Sessions')"
            :description="
                t(
                    'Who is signed in here, and which applications hold tokens on their behalf',
                )
            "
        />

        <div class="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{{ t('Browser sessions') }}</CardTitle>
                    <CardDescription>
                        {{
                            t(
                                'Sessions on this server. Ending one signs the user out of the administration interface, but does not revoke tokens applications already hold.',
                            )
                        }}
                    </CardDescription>
                </CardHeader>

                <CardContent class="space-y-4">
                    <Alert v-if="!tracksSessions">
                        <AlertDescription>
                            {{
                                t(
                                    'Sessions are not stored in the database, so they cannot be listed here. Set',
                                )
                            }}
                            <code class="font-mono"
                                >SESSION_DRIVER=database</code
                            >
                            {{ t('to inspect them.') }}
                        </AlertDescription>
                    </Alert>

                    <DataTable
                        v-else
                        :columns="sessionColumns"
                        :rows="browserSessions.data"
                        :sort="sessionSort"
                        :row-key="(session) => session.id"
                        :empty="
                            sessionFilters.search || sessionFilters.active
                                ? t('No sessions match these filters.')
                                : t('Nobody is signed in.')
                        "
                        @update:sort="sortSessions"
                    >
                        <template #toolbar>
                            <SearchInput
                                v-model="sessionSearch"
                                :placeholder="
                                    t('Search by name, email or address')
                                "
                                :label="t('Search browser sessions')"
                            />
                        </template>

                        <template #filters>
                            <FilterMenu
                                :groups="sessionGroups"
                                :active="sessionFilters"
                                @change="filterSessions"
                            />
                        </template>

                        <template #cell-user="{ row }">
                            <div class="flex items-center gap-2">
                                <span class="font-medium">
                                    {{ row.user.name }}
                                </span>
                                <Badge v-if="row.current" variant="secondary">
                                    {{ t('This session') }}
                                </Badge>
                            </div>
                            <div class="text-muted-foreground text-sm">
                                {{ row.user.email }}
                            </div>
                        </template>

                        <template #cell-ip_address="{ row }">
                            <div class="text-sm">
                                {{ row.ip_address ?? '—' }}
                            </div>
                            <div
                                class="text-muted-foreground line-clamp-1 max-w-xs text-xs"
                            >
                                {{ row.user_agent }}
                            </div>
                        </template>

                        <template #cell-last_activity="{ row }">
                            <span
                                class="text-muted-foreground text-sm whitespace-nowrap"
                            >
                                {{ formatTimestamp(row.last_activity) }}
                            </span>
                        </template>

                        <template #cell-actions="{ row }">
                            <DangerousAction
                                v-if="canManage"
                                :title="t('End this session?')"
                                :description="
                                    t(
                                        ':user will be signed out of this server. Tokens applications already hold are not affected.',
                                        { user: row.user.name },
                                    )
                                "
                                :confirm-label="t('End session')"
                                @confirm="endSession(row)"
                            >
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    :aria-label="
                                        t('End session for :user', {
                                            user: row.user.name,
                                        })
                                    "
                                >
                                    <X class="size-4" />
                                </Button>
                            </DangerousAction>
                        </template>

                        <template #footer>
                            <Pagination
                                :paginator="browserSessions"
                                @update:page="goToSessionsPage"
                                @update:per-page="
                                    (size) => filterSessions('per_page', size)
                                "
                            />
                        </template>
                    </DataTable>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{{ t('Issued tokens') }}</CardTitle>
                    <CardDescription>
                        {{
                            t(
                                "Access tokens applications hold on a user's behalf. Revoking one stops that application acting as them.",
                            )
                        }}
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <DataTable
                        :columns="tokenColumns"
                        :rows="tokens.data"
                        :sort="tokenSort"
                        :row-key="(token) => token.id"
                        :empty="
                            tokenFilters.search || tokenFilters.application
                                ? t('No tokens match these filters.')
                                : t('No application holds a token.')
                        "
                        @update:sort="sortTokens"
                    >
                        <template #toolbar>
                            <SearchInput
                                v-model="tokenSearch"
                                :placeholder="
                                    t('Search by user or application')
                                "
                                :label="t('Search issued tokens')"
                            />
                        </template>

                        <template #filters>
                            <FilterMenu
                                :groups="tokenGroups"
                                :active="tokenFilters"
                                @change="filterTokens"
                            />
                        </template>

                        <template #cell-user="{ row }">
                            <div class="font-medium">{{ row.user.name }}</div>
                            <div class="text-muted-foreground text-sm">
                                {{ row.user.email }}
                            </div>
                        </template>

                        <template #cell-application="{ row }">
                            <span class="text-sm">
                                {{ row.application ?? '—' }}
                            </span>
                        </template>

                        <template #cell-scopes="{ row }">
                            <div class="flex flex-wrap gap-1">
                                <Badge
                                    v-for="scope in row.scopes"
                                    :key="scope"
                                    variant="outline"
                                    class="font-mono"
                                >
                                    {{ scope }}
                                </Badge>
                            </div>
                        </template>

                        <template #cell-expires_at="{ row }">
                            <span
                                class="text-muted-foreground text-sm whitespace-nowrap"
                            >
                                {{ formatDateTime(row.expires_at) }}
                            </span>
                        </template>

                        <template #cell-actions="{ row }">
                            <DangerousAction
                                v-if="canManage"
                                :title="t('Revoke this token?')"
                                :description="
                                    t(
                                        ':application will stop being able to act as :user until they authorize it again.',
                                        {
                                            application: row.application ?? '—',
                                            user: tokenUser(row),
                                        },
                                    )
                                "
                                :confirm-label="t('Revoke token')"
                                @confirm="endToken(row)"
                            >
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    :aria-label="
                                        t('Revoke token for :user', {
                                            user: tokenUser(row),
                                        })
                                    "
                                >
                                    <X class="size-4" />
                                </Button>
                            </DangerousAction>
                        </template>

                        <template #footer>
                            <Pagination
                                :paginator="tokens"
                                @update:page="goToTokensPage"
                                @update:per-page="
                                    (size) => filterTokens('per_page', size)
                                "
                            />
                        </template>
                    </DataTable>
                </CardContent>
            </Card>
        </div>
    </div>
</template>
