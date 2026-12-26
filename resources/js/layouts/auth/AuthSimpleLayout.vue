<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import AppCredit from '@/components/AppCredit.vue';
import BrandMark from '@/components/BrandMark.vue';
import LanguageToggle from '@/components/LanguageToggle.vue';
import { home } from '@/routes';

const { preserveContent = false } = defineProps<{
    title?: string;
    description?: string;
    preserveContent?: boolean;
}>();
</script>

<template>
    <div
        class="bg-background flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10"
    >
        <div class="fixed top-4 right-4">
            <LanguageToggle />
        </div>
        <div class="w-full max-w-sm">
            <div class="flex flex-col gap-8">
                <div class="flex flex-col items-center gap-4">
                    <Link
                        :href="home()"
                        class="flex flex-col items-center gap-2 font-medium"
                    >
                        <BrandMark size="lg" class="mb-1" />
                        <span
                            class="sr-only"
                            :translate="preserveContent ? 'no' : undefined"
                            >{{ title }}</span
                        >
                    </Link>
                    <div class="space-y-2 text-center">
                        <h1
                            class="text-xl font-medium"
                            :translate="preserveContent ? 'no' : undefined"
                        >
                            {{ title }}
                        </h1>
                        <p
                            class="text-muted-foreground text-center text-sm"
                            :translate="preserveContent ? 'no' : undefined"
                        >
                            {{ description }}
                        </p>
                    </div>
                </div>
                <slot />
            </div>
        </div>

        <AppCredit />
    </div>
</template>
