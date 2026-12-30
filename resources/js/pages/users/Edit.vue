<script setup lang="ts">
import { Form, Head, Link, router } from '@inertiajs/vue3';
import { computed } from 'vue';
import Heading from '@/components/Heading.vue';
import StatusIndicator from '@/components/StatusIndicator.vue';
import CheckboxFields from '@/components/CheckboxFields.vue';
import InputError from '@/components/InputError.vue';
import PasswordInput from '@/components/PasswordInput.vue';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import DangerousAction from '@/components/DangerousAction.vue';
import { edit, index, update } from '@/routes/users';
import { formatDateTime } from '@/lib/datetime';
import { index as grants } from '@/routes/applications/grants';
import { destroy as revokeSessions } from '@/routes/users/sessions';
import { update as updateStatus } from '@/routes/users/status';
import type {
    ApplicationAccessSummary,
    UserSummary,
} from '@/types/administration';
import { useTranslations } from '@/composables/useTranslations';

const { t } = useTranslations();

const { user, availableRoles } = defineProps<{
    user: UserSummary;
    applicationAccess: ApplicationAccessSummary[];
    availableRoles: string[];
    canManage: boolean;
    canChangeStatus: boolean;
    canRevokeSessions: boolean;
}>();

defineOptions({
    layout: {
        breadcrumbs: [{ title: 'Users', translate: true, href: index() }],
    },
});

const roleOptions = computed(() =>
    availableRoles.map((role) => ({ value: role, label: role })),
);

function setEnabled(enabled: boolean) {
    router.put(updateStatus(user.id).url, { enabled });
}

function signOutEverywhere() {
    router.delete(revokeSessions(user.id).url);
}
</script>

<template>
    <Head :title="user.name" />

    <div class="mx-auto w-full max-w-5xl px-4 py-6">
        <div class="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div class="flex items-start gap-2">
                <span class="mt-1">
                    <StatusIndicator
                        :active="!user.disabled"
                        :active-label="
                            user.email_verified
                                ? t('Active')
                                : t('Active, unverified')
                        "
                        :inactive-label="t('Disabled')"
                    />
                </span>

                <Heading :title="user.name" :description="user.email" />
            </div>
        </div>

        <div class="grid items-start gap-6 lg:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>{{ t('Activity') }}</CardTitle>
                </CardHeader>

                <CardContent class="grid gap-3 text-sm sm:grid-cols-2">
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
                            {{ t('Created') }}
                        </div>
                        <div>
                            {{ formatDateTime(user.created_at, t('Never')) }}
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{{ t('Application access') }}</CardTitle>
                    <CardDescription>
                        {{
                            t(
                                "Granted from each application's own page, where the roles it defines are listed.",
                            )
                        }}
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <ul
                        v-if="applicationAccess.length > 0"
                        class="divide-y rounded-lg border"
                    >
                        <li
                            v-for="access in applicationAccess"
                            :key="access.application_id"
                            class="flex items-center justify-between gap-3 px-3 py-2"
                        >
                            <div class="flex items-center gap-2">
                                <Link
                                    :href="grants(access.application_id)"
                                    class="font-medium hover:underline"
                                >
                                    {{ access.application_name }}
                                </Link>
                                <Badge
                                    v-if="!access.application_enabled"
                                    variant="destructive"
                                >
                                    {{ t('Disabled') }}
                                </Badge>
                            </div>

                            <span class="text-muted-foreground text-sm">
                                {{ access.role_name ?? t('No role') }}
                            </span>
                        </li>
                    </ul>

                    <p v-else class="text-muted-foreground text-sm">
                        {{
                            t(
                                'This user has not been granted access to any application.',
                            )
                        }}
                    </p>
                </CardContent>
            </Card>

            <Form
                v-bind="update.form(user.id)"
                class="grid items-start gap-6 lg:col-span-2 lg:grid-cols-2"
                v-slot="{ errors, processing }"
            >
                <Card>
                    <CardHeader>
                        <CardTitle>{{ t('Details') }}</CardTitle>
                    </CardHeader>

                    <CardContent class="space-y-4">
                        <div class="grid gap-2">
                            <Label for="name">{{ t('Name') }}</Label>
                            <Input
                                id="name"
                                name="name"
                                :default-value="user.name"
                                :disabled="!canManage"
                                required
                            />
                            <InputError :message="errors.name" />
                        </div>

                        <div class="grid gap-2">
                            <Label for="email">{{ t('Email address') }}</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                :default-value="user.email"
                                :disabled="!canManage"
                                required
                            />
                            <InputError :message="errors.email" />
                        </div>

                        <div class="flex items-start gap-3">
                            <Checkbox
                                id="email_verified"
                                name="email_verified"
                                value="1"
                                :default-value="user.email_verified"
                                :disabled="!canManage"
                            />
                            <Label for="email_verified" class="font-normal">
                                {{ t('Email address is verified') }}
                            </Label>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>{{ t('Password') }}</CardTitle>
                        <CardDescription>
                            {{ t('Leave blank to keep the current password.') }}
                        </CardDescription>
                    </CardHeader>

                    <CardContent class="space-y-4">
                        <div class="grid gap-2">
                            <Label for="password">{{
                                t('New password')
                            }}</Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                autocomplete="new-password"
                                :disabled="!canManage"
                            />
                            <InputError :message="errors.password" />
                        </div>

                        <div class="grid gap-2">
                            <Label for="password_confirmation">
                                {{ t('Confirm new password') }}
                            </Label>
                            <PasswordInput
                                id="password_confirmation"
                                name="password_confirmation"
                                autocomplete="new-password"
                                :disabled="!canManage"
                            />
                            <InputError
                                :message="errors.password_confirmation"
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card v-if="availableRoles.length > 0" class="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>{{ t('Platform roles') }}</CardTitle>
                        <CardDescription>
                            {{
                                t(
                                    'These grant access to this administration console. They are separate from any role inside an application.',
                                )
                            }}
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <CheckboxFields
                            name="roles"
                            :options="roleOptions"
                            :selected="user.roles"
                            :errors="errors"
                            error-key="roles"
                            :disabled="!canManage"
                        />
                    </CardContent>
                </Card>

                <Button
                    v-if="canManage"
                    type="submit"
                    class="lg:col-span-2 lg:justify-self-start"
                    :disabled="processing"
                >
                    <Spinner v-if="processing" />
                    {{ t('Save changes') }}
                </Button>
            </Form>

            <Card v-if="canRevokeSessions" class="border-destructive/40">
                <CardHeader>
                    <CardTitle>{{ t('Sign out everywhere') }}</CardTitle>
                    <CardDescription>
                        {{
                            t(
                                'Ends every browser session and revokes every token applications hold for this user. They can sign in again unless the account is also disabled.',
                            )
                        }}
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <DangerousAction
                        :title="t('Sign this user out everywhere?')"
                        :description="
                            t(
                                ':user will be signed out of this server and every application that holds a token for them. Applications will have to send them back to sign in.',
                                { user: user.name },
                            )
                        "
                        :confirm-label="t('Sign out everywhere')"
                        @confirm="signOutEverywhere"
                    >
                        <Button
                            variant="destructive"
                            :aria-label="
                                t('Sign :user out everywhere', {
                                    user: user.name,
                                })
                            "
                        >
                            {{ t('Sign out everywhere') }}
                        </Button>
                    </DangerousAction>
                </CardContent>
            </Card>

            <Card v-if="canChangeStatus" class="border-destructive/40">
                <CardHeader>
                    <CardTitle>{{
                        user.disabled
                            ? t('Restore access')
                            : t('Disable access')
                    }}</CardTitle>
                    <CardDescription>
                        <template v-if="user.disabled">
                            {{
                                t(
                                    'The user will be able to sign in again immediately.',
                                )
                            }}
                        </template>
                        <template v-else>
                            {{
                                t(
                                    'The user will be signed out of this server and refused at every sign-in. Their account and history are kept. Tokens applications already hold keep working until they expire — revoke those above.',
                                )
                            }}
                        </template>
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <Button
                        v-if="user.disabled"
                        variant="outline"
                        @click="setEnabled(true)"
                    >
                        {{ t('Enable user') }}
                    </Button>

                    <DangerousAction
                        v-else
                        :title="t('Disable this user?')"
                        :description="
                            t(
                                ':user will be refused at sign-in until re-enabled. Tokens applications already hold are not revoked.',
                                { user: user.name },
                            )
                        "
                        :confirm-label="t('Disable user')"
                        @confirm="setEnabled(false)"
                    >
                        <Button variant="destructive">{{
                            t('Disable user')
                        }}</Button>
                    </DangerousAction>
                </CardContent>
            </Card>
        </div>
    </div>
</template>
