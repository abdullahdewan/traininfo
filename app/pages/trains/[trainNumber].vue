<script setup lang="ts">
import { useTrainTracker } from '~/composables/useTrainTracker';
import { useTrainStore } from '~/stores/train';

const store = useTrainStore();
const route = useRoute();
const { t } = useI18n();
const locale = useI18n().locale;
const trainNumber = route.params.trainNumber as string;

const train = computed(() => store.trains.find((tr) => tr.number === trainNumber));
const { getStatus, formatLocalTime, localizeNumbers } = useTrainTracker();

const isMounted = ref(false);
onMounted(async () => {
  isMounted.value = true;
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

const formattedEta = computed(() => {
  if (!status.value || !status.value.eta) return '';
  const date = status.value.eta instanceof Date ? status.value.eta : new Date(status.value.eta);
  if (isNaN(date.getTime())) return String(status.value.eta);
  
  if (!isMounted.value) {
    const bstStr = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Dhaka'
    }) + ' BST';
    return locale.value === 'bn' ? localizeNumbers(bstStr, 'bn') : bstStr;
  }
  
  const formatted = date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  
  let tz = '';
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(date);
    const tzPart = parts.find(p => p.type === 'timeZoneName');
    tz = tzPart ? tzPart.value : '';
  } catch (e) {
    const offset = -date.getTimezoneOffset();
    const sign = offset >= 0 ? '+' : '-';
    const offsetHrs = String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0');
    tz = `GMT${sign}${offsetHrs}`;
  }
  
  let result = `${formatted} ${tz}`;
  if (locale.value === 'bn') {
    result = result.replace(/AM/i, 'এএম').replace(/PM/i, 'পিএম');
    return localizeNumbers(result, 'bn');
  }
  return result;
});

const statusLabel = computed(() => {
  const s = status.value;
  if (!s) return '';
  switch (s.status) {
    case 'off_today':
      return t('status.offToday');
    case 'not_started':
      return `${t('status.notStarted')} ${formattedEta.value}`;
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
      return 'bg-muted/30 text-muted-foreground border border-border';
    case 'not_started':
      return 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/30';
    case 'en_route':
      return 'bg-foreground text-background border border-foreground';
    case 'arrived':
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30';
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
  <div class="mx-auto max-w-3xl px-4 py-8 sm:py-10 flex-1 flex flex-col justify-start font-mono">
    <!-- Back to List button -->
    <NuxtLink
      to="/"
      class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors mb-6 group cursor-pointer"
    >
      <span>[← {{ t('train.backToList') }}]</span>
    </NuxtLink>

    <!-- Train Detail Header Card -->
    <div v-if="train" class="border-2 border-foreground p-6 mb-6 bg-card relative overflow-hidden">
      <!-- Decorative bracket corners -->
      <div class="absolute top-1 right-1.5 text-[8px] text-muted-foreground/60">[{{ t('status_add.databaseRecord') }}]</div>
      <div class="absolute bottom-1 right-1.5 text-[8px] text-muted-foreground/60">// {{ t('status_add.code') }}_{{ localizeNumbers(train.number, locale) }}</div>

      <div class="flex items-center gap-3 mb-3 flex-wrap">
        <span class="text-xs font-bold bg-foreground text-background px-1.5 py-0.5 border border-foreground select-none">
          #{{ localizeNumbers(train.number, locale) }}
        </span>
        <span
          class="text-xs font-bold uppercase tracking-wider"
          :class="isEast ? 'text-amber-600 dark:text-amber-400' : 'text-sky-600 dark:text-sky-400'"
        >
          {{ isEast ? t('zone.east') : t('zone.west') }} {{ t('train.zone').toUpperCase() }}
        </span>
      </div>
      
      <h1 class="text-2xl sm:text-4xl font-extrabold tracking-tight uppercase mb-3 text-foreground">
        {{ store.schedule?.trainName || train.name }}
      </h1>
      
      <div class="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground border-t border-border/60 pt-3">
        <span class="inline-flex items-center gap-1.5">
          <Icon name="lucide:arrow-right-left" class="size-4 text-foreground" />
          {{ train.origin }} &rarr; {{ train.destination }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <Icon name="lucide:clock" class="size-4 text-foreground" />
          {{ t('train.openingTime') }}: {{ formatLocalTime(train.openingTime, isMounted) }}
        </span>
      </div>
    </div>

    <!-- Live Telemetry Status Box -->
    <div
      v-if="status"
      class="border-2 border-foreground mb-6 p-5 flex flex-col gap-4 transition-all duration-300"
      :class="statusClass"
    >
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-current/25 pb-3">
        <div class="flex items-center gap-2.5 shrink-0">
          <span class="relative flex size-2.5">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" :class="status.status === 'off_today' ? 'bg-muted-foreground' : 'bg-green-400'" />
            <span class="relative inline-flex rounded-full size-2.5" :class="status.status === 'off_today' ? 'bg-muted-foreground' : 'bg-green-500'" />
          </span>
          <span class="text-sm font-black uppercase tracking-wider">{{ statusLabel }}</span>
        </div>

        <!-- Meta status labels -->
        <div class="flex items-center gap-4 flex-wrap text-xs font-bold">
          <template v-if="status.status === 'off_today'">
            <span>[ {{ t('status_add.systemOffDuty').toUpperCase() }} ]</span>
          </template>

          <template v-else-if="status.status === 'not_started'">
            <div class="flex items-center gap-1.5">
              <Icon name="lucide:timer" class="size-3.5" />
              <span>{{ t('status.eta') }}: {{ formattedEta }}</span>
            </div>
          </template>

          <template v-else-if="status.status === 'en_route'">
            <div class="flex items-center gap-1.5">
              <Icon name="lucide:map-pin" class="size-3.5" />
              <span>{{ t('status_add.at') }}: {{ status.station }}</span>
            </div>
            <div v-if="status.nextStation" class="flex items-center gap-1.5">
              <Icon name="lucide:arrow-right" class="size-3.5" />
              <span>{{ t('status_add.next') }}: {{ status.nextStation }} <template v-if="status.timeUntilNext">({{ status.timeUntilNext }})</template></span>
            </div>
          </template>

          <template v-else-if="status.status === 'arrived'">
            <div class="flex items-center gap-1.5">
              <Icon name="lucide:check" class="size-3.5" />
              <span>{{ t('status_add.terminatedAt', { station: status.station }).toUpperCase() }}</span>
            </div>
          </template>
        </div>
      </div>

      <!-- Segmented Block Progress Bar -->
      <div v-if="status.status === 'en_route' && status.progress > 0" class="flex flex-col gap-2 w-full mt-1">
        <div class="flex items-center justify-between text-[10px] font-black tracking-wider uppercase">
          <span>{{ t('status_add.telemetryProgress') }}</span>
          <span>{{ localizeNumbers(status.progress, locale) }}%</span>
        </div>
        <div class="flex gap-[3px] w-full select-none" aria-hidden="true">
          <div v-for="i in 20" :key="i"
               class="flex-1 h-3 border border-current transition-colors duration-300"
               :class="[
                 i <= Math.round((status.progress / 100) * 20)
                   ? 'bg-current border-current'
                   : 'bg-transparent opacity-20'
               ]"
          />
        </div>
      </div>
    </div>

    <!-- Details / Schedule Sections -->
    <div v-if="store.scheduleLoading" class="border border-border p-6 space-y-6 bg-card">
      <div class="space-y-3">
        <div class="h-6 w-1/3 bg-muted animate-pulse"></div>
        <div class="h-4 w-2/3 bg-muted animate-pulse"></div>
      </div>
      <div class="space-y-4 pt-4 border-t border-border">
        <div v-for="i in 4" :key="i" class="flex gap-4">
          <div class="size-8 bg-muted animate-pulse shrink-0"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 w-1/4 bg-muted animate-pulse"></div>
            <div class="h-3 w-1/2 bg-muted animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>

    <template v-else-if="store.schedule">
      <!-- Metadata Matrix table -->
      <div class="border border-border bg-card divide-y sm:divide-y-0 sm:divide-x divide-border grid grid-cols-1 sm:grid-cols-2 mb-6">
        <div class="p-4 flex flex-col gap-1.5">
          <span class="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">[ {{ t('train_add.daysOfOperation') }} ]</span>
          <span class="text-xs font-bold text-foreground">
            <template v-if="store.schedule.days.length === 7">{{ t('train.allDays') }}</template>
            <template v-else>{{ store.schedule.days.map(d => t('days.' + d)).join(', ') }}</template>
          </span>
        </div>
        <div class="p-4 flex flex-col gap-1.5">
          <span class="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">[ {{ t('train_add.totalTransitDuration') }} ]</span>
          <span class="text-xs font-bold text-foreground">
            {{ localizeNumbers(store.schedule.totalDuration, locale) }}
          </span>
        </div>
      </div>

      <!-- Station Guide section -->
      <div class="border border-border bg-card">
        <div class="p-4 border-b border-border flex items-center justify-between">
          <h2 class="text-xs font-extrabold uppercase tracking-widest flex items-center gap-2">
            <Icon name="lucide:map" class="size-4" />
            {{ t('train.schedule') }}
          </h2>
          <span class="text-[9px] text-muted-foreground uppercase tracking-wider">
            [ {{ t('train_add.stopsTotal', { count: localizeNumbers(store.schedule.routes.length, locale) }) }} ]
          </span>
        </div>
        <div class="p-6">
          <RouteTimeline :routes="store.schedule.routes" :active-days="activeDays" />
        </div>
      </div>
    </template>

    <div v-else-if="!store.scheduleLoading && !store.schedule" class="text-center py-16 border border-dashed border-border p-8 bg-muted/5">
      <Icon name="lucide:alert-triangle" class="size-10 text-muted-foreground/50 mx-auto mb-4" />
      <p class="text-muted-foreground text-sm uppercase">[ {{ t('status_add.noSchedule') }} ]</p>
    </div>
  </div>
</template>
