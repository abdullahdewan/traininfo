<script setup lang="ts">
import { useTrainTracker } from '~/composables/useTrainTracker';
import type { TrainRoute } from '~/stores/train';

const props = defineProps<{ routes: TrainRoute[]; activeDays: string[] }>();

const { t } = useI18n();
const { getStatus } = useTrainTracker();

const status = computed(() => getStatus(props.routes, props.activeDays));

function parseTime(time: string | null): Date | null {
  if (!time || time === '---') return null;
  const match = time.match(/(\d+):(\d+)\s*(am|pm)/i);
  if (!match) return null;
  let h = parseInt(match[1]);
  const m = parseInt(match[2]);
  const ampm = match[3].toLowerCase();
  if (ampm === 'pm' && h < 12) h += 12;
  if (ampm === 'am' && h === 12) h = 0;
  return new Date(Date.UTC(2026, 4, 15, h - 6, m, 0, 0));
}

const stationStates = computed(() => {
  const now = new Date();
  return props.routes.map((route) => {
    const depTime = parseTime(route.departureTime);
    const arrTime = parseTime(route.arrivalTime);
    if (!depTime && !arrTime) return 'upcoming';
    const time = depTime ?? arrTime!;
    if (time > now) return 'upcoming';
    if (status.value?.status === 'arrived') return 'passed';
    return 'passed';
  });
});

const currentDotIndex = computed(() => {
  if (!status.value || status.value.status === 'off_today') return -1;
  return props.routes.findIndex((r) => r.city === status.value?.station);
});

const hasStatus = computed(() => {
  const s = status.value;
  return s && s.status !== 'off_today' && s.status !== 'not_started';
});
</script>

<template>
  <div class="relative">
    <div class="absolute left-3.5 top-2 bottom-2 flex flex-col">
      <template v-for="(_, i) in routes" :key="'line-' + i">
        <div
          v-if="i < routes.length - 1"
          class="flex-1 w-px transition-colors duration-500"
          :class="[hasStatus && stationStates[i] === 'passed' ? 'bg-foreground' : 'bg-border']"
        />
      </template>
    </div>

    <div class="space-y-0">
      <div
        v-for="(station, i) in routes"
        :key="station.city + i"
        class="relative flex gap-4 pb-5 last:pb-0"
      >
        <div class="flex flex-col items-center shrink-0">
          <div
            class="size-7 flex items-center justify-center text-xs font-bold z-10 transition-all duration-500"
            :class="[
              stationStates[i] === 'passed' && hasStatus
                ? 'bg-foreground text-background'
                : i === 0 || i === routes.length - 1
                  ? 'bg-foreground text-background'
                  : 'bg-muted text-foreground',
              status.station === station.city && status.status === 'en_route'
                ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background'
                : '',
              status.status === 'arrived' && station.city === status.station
                ? 'ring-2 ring-green-500 ring-offset-2 ring-offset-background'
                : '',
            ]"
          >
            <template v-if="i === 0">
              <Icon name="lucide:play" class="size-3" />
            </template>
            <template v-else-if="i === routes.length - 1">
              <Icon name="lucide:square" class="size-3" />
            </template>
            <template v-else>
              <span class="font-mono text-[10px]">{{ i }}</span>
            </template>
          </div>

          <div
            v-if="
              status.station === station.city &&
              status.status === 'en_route' &&
              i > 0 &&
              i < routes.length - 1
            "
            class="mt-1 flex items-center gap-1 text-[9px] font-bold bg-foreground text-background px-1.5 py-0.5"
          >
            <Icon name="lucide:train-front" class="size-2.5" />
          </div>
        </div>

        <div class="flex-1 min-w-0 pt-0.5">
          <p
            class="text-sm font-semibold transition-colors duration-300"
            :class="[
              status.station === station.city ? 'text-foreground' : '',
              stationStates[i] === 'passed' && hasStatus && status.station !== station.city
                ? 'text-muted-foreground'
                : '',
            ]"
          >
            {{ station.city }}
          </p>
          <div class="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-muted-foreground">
            <span v-if="station.arrivalTime" class="inline-flex items-center gap-1">
              <Icon name="lucide:arrow-down-to-line" class="size-3" />
              {{ station.arrivalTime }}
            </span>
            <span v-if="station.departureTime" class="inline-flex items-center gap-1">
              <Icon name="lucide:arrow-up-from-line" class="size-3" />
              {{ station.departureTime }}
            </span>
            <span
              v-if="station.halt && station.halt !== '---'"
              class="inline-flex items-center gap-1"
            >
              <Icon name="lucide:timer" class="size-3" />
              {{ station.halt }} {{ t('common.minute') }}
            </span>
            <span
              v-if="station.duration && station.duration !== '---'"
              class="inline-flex items-center gap-1"
            >
              {{ station.duration }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
