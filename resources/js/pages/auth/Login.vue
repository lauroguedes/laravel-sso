<script setup lang="ts">
import { Form, Head } from '@inertiajs/vue3';
import { Info } from '@lucide/vue';
import StatusMessage from '@/components/StatusMessage.vue';
import InputError from '@/components/InputError.vue';
import PasswordInput from '@/components/PasswordInput.vue';
import TextLink from '@/components/TextLink.vue';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import PasskeyVerify from '@/components/PasskeyVerify.vue';
import { useTranslations } from '@/composables/useTranslations';

const { t } = useTranslations();

defineOptions({
    layout: {
        title: 'Log in to your account',
        description: 'Enter your email and password below to log in',
    },
});

defineProps<{
    status?: string;
    canResetPassword: boolean;
    registerUrl?: string | null;
    /**
     * The demo payload from lauroguedes/laravel-demo-mode. Every installation
     * gets it; only a public demonstration has `enabled` true and credentials
     * in it. A demo has to let a stranger in, and its password is rotated on
     * every reset, so what is filled in below stops working at the next one.
     */
    demo?: {
        enabled: boolean;
        credentials?: {
            email: string;
            password: string;
            label: string | null;
        } | null;
        resets_in?: string | null;
    } | null;
}>();
</script>

<template>
    <Head :title="t('Log in')" />

    <StatusMessage :message="status" />

    <Alert v-if="demo?.enabled" variant="info">
        <Info />
        <AlertDescription>
            {{ t('Demonstration server') }}.
            {{ t('The administrator is filled in below') }}.
            {{
                demo.resets_in
                    ? t('Everything resets in :duration', {
                          duration: demo.resets_in,
                      })
                    : t('Everything resets on a schedule')
            }}.
        </AlertDescription>
    </Alert>

    <PasskeyVerify />

    <Form
        v-bind="store.form()"
        :reset-on-success="['password']"
        v-slot="{ errors, processing }"
        class="flex flex-col gap-6"
    >
        <div class="grid gap-6">
            <div class="grid gap-2">
                <Label for="email">{{ t('Email address') }}</Label>
                <Input
                    id="email"
                    type="email"
                    name="email"
                    required
                    autofocus
                    :tabindex="1"
                    autocomplete="email"
                    placeholder="email@example.com"
                    :default-value="demo?.credentials?.email"
                />
                <InputError :message="errors.email" />
            </div>

            <div class="grid gap-2">
                <div class="flex items-center justify-between">
                    <Label for="password">{{ t('Password') }}</Label>
                    <TextLink
                        v-if="canResetPassword"
                        :href="request()"
                        class="text-sm"
                        :tabindex="5"
                    >
                        {{ t('Forgot your password?') }}
                    </TextLink>
                </div>
                <PasswordInput
                    id="password"
                    name="password"
                    required
                    :tabindex="2"
                    autocomplete="current-password"
                    :placeholder="t('Password')"
                    :default-value="demo?.credentials?.password"
                />
                <InputError :message="errors.password" />
            </div>

            <div class="flex items-center justify-between">
                <Label for="remember" class="flex items-center space-x-3">
                    <Checkbox id="remember" name="remember" :tabindex="3" />
                    <span>{{ t('Remember me') }}</span>
                </Label>
            </div>

            <Button
                type="submit"
                class="mt-4 w-full"
                :tabindex="4"
                :disabled="processing"
                data-test="login-button"
            >
                <Spinner v-if="processing" />
                {{ t('Log in') }}
            </Button>
        </div>

        <div
            v-if="registerUrl"
            class="text-muted-foreground text-center text-sm"
        >
            {{ t("Don't have an account?") }}
            <TextLink :href="registerUrl" :tabindex="5">{{
                t('Sign up')
            }}</TextLink>
        </div>
    </Form>
</template>
