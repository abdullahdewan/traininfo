<script setup lang="ts">
import { useTrainStore } from '~/stores/train';

const store = useTrainStore();
const route = useRoute();
const { t, locale } = useI18n();
const trainNumber = route.params.trainNumber as string;

const train = computed(() => store.trains.find((tr) => tr.number === trainNumber));

onMounted(async () => {
  if (!store.trains.length) {
    await store.fetchTrains();
  }
  await store.fetchSchedule(trainNumber);
});

const isEast = computed(() => train.value?.zone === 'EAST');

useHead({
  title: () => (train.value ? `${train.value.name} - ${train.value.destination}` : t('nav.title')),
  htmlAttrs: { lang: locale.value },
});

useSeoMeta({
  ogImage: '/og-image.webp',
  twitterCard: 'summary_large_image',
  twitterImage: '/og-image.webp',
  ogTitle: () =>
    train.value ? `${train.value.name} - ${train.value.destination}` : t('nav.title'),
  ogDescription: () => (train.value ? t('nav.subtitle') : ''),
  twitterTitle: () =>
    train.value ? `${train.value.name} - ${train.value.destination}` : t('nav.title'),
  twitterDescription: () => (train.value ? t('nav.subtitle') : ''),
});
</script>

<template>
  <div class="mx-auto max-w-3xl px-4 py-8 sm:py-10">
    <NuxtLink
      to="/"
      class="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8 group"
    >
      <Icon name="lucide:arrow-left" class="size-4" />
      <span class="font-medium">{{ t('train.backToList') }}</span>
    </NuxtLink>

    <div v-if="train" class="mb-8">
      <div class="flex items-center gap-2 mb-3 flex-wrap">
        <span class="text-sm font-bold tracking-tight"> #{{ train.number }} </span>
        <span
          class="text-xs font-semibold uppercase tracking-wider"
          :class="isEast ? 'text-amber-700' : 'text-sky-700'"
        >
          {{ isEast ? t('zone.east') : t('zone.west') }}
        </span>
      </div>
      <h1 class="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
        {{ store.schedule?.trainName || train.name }}
        <span class="text-muted-foreground mx-2">-</span>
        {{ train.destination }}
      </h1>
      <p class="text-sm text-muted-foreground flex items-center gap-2">
        <Icon name="lucide:clock" class="size-4" />
        {{ t('train.openingTime') }}: {{ train.openingTime.slice(0, 5) }}
      </p>
    </div>

    <div v-if="store.scheduleLoading" class="border border-border">
      <div class="p-6 border-b border-border">
        <div class="h-6 w-1/2 bg-muted mb-3"></div>
        <div class="h-4 w-1/3 bg-muted"></div>
      </div>
      <div class="p-6 space-y-4">
        <div v-for="i in 5" :key="i" class="flex gap-4">
          <div class="size-8 bg-muted shrink-0"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 w-1/3 bg-muted"></div>
            <div class="h-3 w-2/3 bg-muted"></div>
          </div>
        </div>
      </div>
    </div>

    <template v-else-if="store.schedule">
      <div class="border border-border mb-4">
        <div class="p-5 border-b border-border">
          <h2 class="text-base font-semibold tracking-tight">{{ store.schedule.trainName }}</h2>
          <div class="flex items-center gap-6 mt-2 text-xs text-muted-foreground flex-wrap">
            <span class="inline-flex items-center gap-1.5">
              <Icon name="lucide:calendar-days" class="size-3.5" />
              <template v-if="store.schedule.days.length === 7">{{ t('train.allDays') }}</template>
              <template v-else>{{ store.schedule.days.join(', ') }}</template>
            </span>
            <span class="inline-flex items-center gap-1.5">
              <Icon name="lucide:timer" class="size-3.5" />
              {{ t('train.totalDuration') }}: {{ store.schedule.totalDuration }}
            </span>
          </div>
        </div>
      </div>

      <div class="border border-border">
        <div class="p-5 border-b border-border">
          <h2 class="text-base font-semibold flex items-center gap-2">
            <Icon name="lucide:map-pin" class="size-4" />
            {{ t('train.schedule') }}
          </h2>
        </div>
        <div class="p-5">
          <RouteTimeline :routes="store.schedule.routes" />
        </div>
      </div>
    </template>

    <div v-else-if="!store.scheduleLoading && !store.schedule" class="text-center py-16">
      <Icon name="lucide:train" class="size-10 text-muted-foreground/50 mx-auto mb-4" />
      <p class="text-muted-foreground">{{ t('search.noResults') }}</p>
    </div>
  </div>
</template>
