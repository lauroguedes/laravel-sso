<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import AppCredit from '@/components/AppCredit.vue';
import BrandMark from '@/components/BrandMark.vue';
import LanguageToggle from '@/components/LanguageToggle.vue';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { home } from '@/routes';

const { preserveContent = false } = defineProps<{
    title?: string;
    description?: string;
    preserveContent?: boolean;
}>();
</script>

<template>
    <div
        class="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10"
    >
        <div class="fixed top-4 right-4">
            <LanguageToggle />
        </div>
        <div class="flex w-full max-w-md flex-col gap-6">
            <Link
                :href="home()"
                class="flex items-center gap-2 self-center font-medium"
            >
                <BrandMark size="lg" />
            </Link>

            <div class="flex flex-col gap-6">
                <Card class="rounded-xl">
                    <CardHeader class="px-10 pt-8 pb-0 text-center">
                        <CardTitle
                            class="text-xl"
                            :translate="preserveContent ? 'no' : undefined"
                            >{{ title }}</CardTitle
                        >
                        <CardDescription
                            :translate="preserveContent ? 'no' : undefined"
                        >
                            {{ description }}
                        </CardDescription>
                    </CardHeader>
                    <CardContent class="px-10 py-8">
                        <slot />
                    </CardContent>
                </Card>
            </div>
        </div>

        <AppCredit />
    </div>
</template>
