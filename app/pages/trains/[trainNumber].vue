<script setup lang="ts">
import { useTrainTracker } from '~/composables/useTrainTracker';
import { useTrainStore } from '~/stores/train';

const store = useTrainStore();
const route = useRoute();
const { t } = useI18n();
const locale = useI18n().locale;
const trainNumber = route.params.trainNumber as string;

const train = computed(() => store.trains.find((tr) => tr.number === trainNumber));
const { getStatus } = useTrainTracker();

onMounted(async () => {
  if (!store.trains.length) {
    await store.fetchTrains();
  }
  await store.fetchSchedule(trainNumber);
});

const isEast = computed(() => train.value?.zone === 'EAST');

const activeDays = computed(() => store.schedule?.days ?? []);

const status = computed(() => {
  if (!store.schedule) return null;
  return getStatus(store.schedule.routes, activeDays.value);
});

const statusLabel = computed(() => {
  const s = status.value;
  if (!s) return '';
  switch (s.status) {
    case 'off_today':
      return t('status.offToday');
    case 'not_started':
      return `${t('status.notStarted')} ${s.eta}`;
    case 'en_route':
      return t('status.enRoute');
    case 'arrived':
      return t('status.arrived');
  }
});

const statusClass = computed(() => {
  const s = status.value;
  if (!s) return '';
  switch (s.status) {
    case 'off_today':
      return 'bg-muted text-muted-foreground';
    case 'not_started':
      return 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950 dark:border-blue-900 dark:text-blue-300';
    case 'en_route':
      return 'bg-foreground text-background';
    case 'arrived':
      return 'bg-green-600 text-white';
  }
});

const statusIcon = computed(() => {
  const s = status.value;
  if (!s) return 'lucide:train';
  switch (s.status) {
    case 'off_today':
      return 'lucide:calendar-x';
    case 'not_started':
      return 'lucide:clock';
    case 'en_route':
      return 'lucide:train-front';
    case 'arrived':
      return 'lucide:check-circle';
  }
});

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

    <div
      v-if="status"
      class="border border-border mb-6 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-all duration-500"
      :class="statusClass"
    >
      <div class="flex items-center gap-2.5 shrink-0">
        <Icon :name="statusIcon" class="size-5" />
        <span class="text-sm font-bold">{{ statusLabel }}</span>
      </div>

      <div class="flex items-center gap-4 flex-wrap">
        <template v-if="status.status === 'off_today'">
          <span class="text-xs opacity-75">{{ t('status.offToday') }}</span>
        </template>

        <template v-else-if="status.status === 'not_started'">
          <div class="flex items-center gap-2">
            <Icon name="lucide:map-pin" class="size-3.5 opacity-60" />
            <span class="text-xs">{{ t('status.nextStation') }}: {{ status.nextStation }}</span>
          </div>
          <div class="flex items-center gap-2">
            <Icon name="lucide:timer" class="size-3.5 opacity-60" />
            <span class="text-xs">{{ t('status.eta') }}: {{ status.eta }}</span>
          </div>
        </template>

        <template v-else-if="status.status === 'en_route'">
          <div class="flex items-center gap-2">
            <Icon name="lucide:map-pin" class="size-3.5 opacity-60" />
            <span class="text-xs">
              <span class="opacity-60">{{ t('status.currentStation') }}:</span>
              {{ status.station }}
            </span>
          </div>
          <div v-if="status.nextStation" class="flex items-center gap-2">
            <Icon name="lucide:arrow-right" class="size-3.5 opacity-60" />
            <span class="text-xs">
              <span class="opacity-60">{{ t('status.nextStation') }}:</span>
              {{ status.nextStation }}
              <span v-if="status.timeUntilNext" class="opacity-75">{{ status.timeUntilNext }}</span>
            </span>
          </div>

          <div v-if="status.progress > 0" class="flex items-center gap-2 w-full sm:w-auto">
            <div class="flex-1 sm:w-32 h-1 bg-black/20 overflow-hidden">
              <div
                class="h-full bg-current transition-all duration-1000 ease-linear"
                :style="{ width: `${status.progress}%` }"
              />
            </div>
            <span class="text-xs font-mono opacity-75">{{ status.progress }}%</span>
          </div>
        </template>

        <template v-else-if="status.status === 'arrived'">
          <div class="flex items-center gap-2">
            <Icon name="lucide:map-pin" class="size-3.5 opacity-60" />
            <span class="text-xs">{{ status.station }}</span>
          </div>
        </template>
      </div>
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
          <RouteTimeline :routes="store.schedule.routes" :active-days="activeDays" />
        </div>
      </div>
    </template>

    <div v-else-if="!store.scheduleLoading && !store.schedule" class="text-center py-16">
      <Icon name="lucide:train" class="size-10 text-muted-foreground/50 mx-auto mb-4" />
      <p class="text-muted-foreground">{{ t('search.noResults') }}</p>
    </div>
  </div>
</template>
