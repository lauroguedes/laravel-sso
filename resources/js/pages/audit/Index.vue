<script setup lang="ts">
import { Head } from '@inertiajs/vue3';
import { computed } from 'vue';
import AuditTable from '@/components/audit/AuditTable.vue';
import FilterMenu from '@/components/FilterMenu.vue';
import type { FilterGroup } from '@/components/FilterMenu.vue';
import Heading from '@/components/Heading.vue';
import Pagination from '@/components/Pagination.vue';
import SearchInput from '@/components/SearchInput.vue';
import { useListingFilters } from '@/composables/useListingFilters';
import { index } from '@/routes/audit';
import type { AuditEntry, Paginator } from '@/types/administration';
import { useTranslations } from '@/composables/useTranslations';

const { t } = useTranslations();

defineOptions({
    layout: {
        breadcrumbs: [{ title: 'Audit', translate: true, href: index() }],
    },
});

const { filters, streams } = defineProps<{
    filters: { search: string | null; stream: string | null };
    streams: { value: string; label: string }[];
    entries: Paginator<AuditEntry>;
}>();

const { search, sort, applySort, setFilter, goToPage } = useListingFilters(
    index().url,
    filters,
);

const filterGroups = computed<FilterGroup[]>(() => [
    {
        key: 'stream',
        label: t('Stream'),
        options: streams.map(({ value, label }) => ({
            value,
            label: t(label),
        })),
    },
]);
</script>

<template>
    <Head :title="t('Audit')" />

    <div class="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
        <Heading
            :title="t('Audit')"
            :description="t('What has been done on this server, and by whom')"
        />

        <AuditTable
            :entries="entries.data"
            :sort="sort"
            show-application
            @update:sort="applySort"
        >
            <template #toolbar>
                <SearchInput
                    v-model="search"
                    :placeholder="t('Search by event, description or address')"
                    :label="t('Search the audit trail')"
                />
            </template>

            <template #filters>
                <FilterMenu
                    :groups="filterGroups"
                    :active="filters"
                    @change="setFilter"
                />
            </template>

            <template #footer>
                <Pagination
                    :paginator="entries"
                    @update:page="goToPage"
                    @update:per-page="(size) => setFilter('per_page', size)"
                />
            </template>
        </AuditTable>
    </div>
</template>
