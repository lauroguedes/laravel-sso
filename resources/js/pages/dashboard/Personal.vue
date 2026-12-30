<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import Heading from '@/components/Heading.vue';
import StatusIndicator from '@/components/StatusIndicator.vue';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { formatDateTime } from '@/lib/datetime';
import { dashboard } from '@/routes';
import { show } from '@/routes/applications';
import { useTranslations } from '@/composables/useTranslations';

const { t } = useTranslations();

/**
 * What one person can see about their own account.
 *
 * Read only, with one exception: a developer's applications are links,
 * because those are the one thing on this page they are meant to act on.
 * Everything else is a fact about the reader that an administrator maintains
 * elsewhere, so there are no controls to mistake for ones.
 */
defineOptions({
    layout: {
        breadcrumbs: [
            { title: 'Dashboard', translate: true, href: dashboard() },
        ],
    },
});

defineProps<{
    user: {
        name: string;
        email: string;
        email_verified: boolean;
        last_login_at: string | null;
        two_factor_enabled: boolean;
    };
    access: {
        application: string;
        description: string | null;
        enabled: boolean;
        role: string | null;
        permissions: string[];
    }[];
    stewardship: {
        id: string;
        name: string;
        description: string | null;
        enabled: boolean;
    }[];
    platformRoles: string[];
}>();
</script>

<template>
    <Head :title="t('Dashboard')" />

    <div class="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
        <Heading
            :title="t('Welcome, :user', { user: user.name })"
            :description="
                t(
                    'Your account, and what it can reach through this Identity Provider',
                )
            "
        />

        <!--
            Above the rest, and full width, because for a developer this is the
            page: the account details below are reference, this is the work.
        -->
        <Card v-if="stewardship.length > 0">
            <CardHeader>
                <CardTitle>{{ t('Applications you look after') }}</CardTitle>
                <CardDescription>
                    {{
                        t(
                            'You can configure these, rotate their client secrets, define the roles their tokens carry, and read their history. An administrator decides who may sign in to them.',
                        )
                    }}
                </CardDescription>
            </CardHeader>

            <CardContent>
                <ul class="divide-y rounded-lg border">
                    <li
                        v-for="application in stewardship"
                        :key="application.id"
                        class="px-3 py-3"
                    >
                        <Link
                            :href="show(application.id)"
                            class="flex items-center gap-2 font-medium hover:underline"
                        >
                            <StatusIndicator
                                :active="application.enabled"
                                :active-label="t('Enabled')"
                                :inactive-label="t('Disabled')"
                            />
                            {{ application.name }}
                        </Link>

                        <p
                            v-if="application.description"
                            class="text-muted-foreground mt-1 text-sm"
                        >
                            {{ application.description }}
                        </p>
                    </li>
                </ul>
            </CardContent>
        </Card>

        <div class="grid items-start gap-6 lg:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>{{ t('Your account') }}</CardTitle>
                    <CardDescription>
                        {{
                            t(
                                'Change your name, address or password under Settings.',
                            )
                        }}
                    </CardDescription>
                </CardHeader>

                <CardContent class="grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                        <div class="text-muted-foreground">
                            {{ t('Email address') }}
                        </div>
                        <div class="flex items-center gap-2">
                            {{ user.email }}
                            <Badge
                                v-if="!user.email_verified"
                                variant="outline"
                            >
                                {{ t('Unverified') }}
                            </Badge>
                        </div>
                    </div>

                    <div>
                        <div class="text-muted-foreground">
                            {{ t('Last sign-in') }}
                        </div>
                        <div>
                            {{ formatDateTime(user.last_login_at, t('Never')) }}
                        </div>
                    </div>

                    <div>
                        <div class="text-muted-foreground">
                            {{ t('Two-factor authentication') }}
                        </div>
                        <div>
                            {{ user.two_factor_enabled ? t('On') : t('Off') }}
                        </div>
                    </div>

                    <div v-if="platformRoles.length > 0">
                        <div class="text-muted-foreground">
                            {{ t('Platform roles') }}
                        </div>
                        <div class="flex flex-wrap gap-1">
                            <Badge
                                v-for="role in platformRoles"
                                :key="role"
                                variant="secondary"
                            >
                                {{ role }}
                            </Badge>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{{
                        t('Applications you can sign in to')
                    }}</CardTitle>
                    <CardDescription>
                        {{
                            t(
                                'Granted by an administrator. The role and permissions listed are reported to that application when you sign in; the application decides what they allow.',
                            )
                        }}
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <ul
                        v-if="access.length > 0"
                        class="divide-y rounded-lg border"
                    >
                        <li
                            v-for="entry in access"
                            :key="entry.application"
                            class="space-y-2 px-3 py-3"
                        >
                            <div class="flex items-center gap-2">
                                <StatusIndicator
                                    :active="entry.enabled"
                                    :active-label="t('Enabled')"
                                    :inactive-label="t('Disabled')"
                                />
                                <span class="font-medium">
                                    {{ entry.application }}
                                </span>
                                <Badge v-if="entry.role" variant="secondary">
                                    {{ entry.role }}
                                </Badge>
                                <span
                                    v-else
                                    class="text-muted-foreground text-sm"
                                >
                                    {{ t('No role') }}
                                </span>
                            </div>

                            <p
                                v-if="entry.description"
                                class="text-muted-foreground text-sm"
                            >
                                {{ entry.description }}
                            </p>

                            <div
                                v-if="entry.permissions.length > 0"
                                class="flex flex-wrap gap-1"
                            >
                                <Badge
                                    v-for="permission in entry.permissions"
                                    :key="permission"
                                    variant="outline"
                                    class="font-mono"
                                >
                                    {{ permission }}
                                </Badge>
                            </div>
                        </li>
                    </ul>

                    <p v-else class="text-muted-foreground text-sm">
                        {{
                            t(
                                'You have not been granted access to any application yet. Applications that do not restrict access will still let you sign in.',
                            )
                        }}
                    </p>
                </CardContent>
            </Card>
        </div>
    </div>
</template>
