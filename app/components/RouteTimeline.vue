<script setup lang="ts">
import { useTrainTracker, parseTime, getBDDateParts } from '~/composables/useTrainTracker';
import type { TrainRoute } from '~/stores/train';

const props = defineProps<{ routes: TrainRoute[]; activeDays: string[] }>();

const { t, locale } = useI18n();
const { getStatus, formatLocalTime, localizeNumbers } = useTrainTracker();

const isMounted = ref(false);
onMounted(() => {
  isMounted.value = true;
});

const status = computed(() => getStatus(props.routes, props.activeDays));

const stationStates = computed(() => {
  const now = new Date();
  const bdDate = getBDDateParts(now);
  return props.routes.map((route) => {
    const depTime = parseTime(route.departureTime, bdDate);
    const arrTime = parseTime(route.arrivalTime, bdDate);
    if (!depTime && !arrTime) return 'upcoming';
    const time = depTime ?? arrTime!;
    if (time > now) return 'upcoming';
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
  <div class="relative font-mono">
    <!-- Telemetry Vertical Rail line -->
    <div class="absolute left-4 top-4 bottom-4 flex flex-col items-center">
      <template v-for="(_, i) in routes" :key="'line-' + i">
        <div
          v-if="i < routes.length - 1"
          class="flex-1 w-0.5 border-l-2 border-dashed transition-colors duration-500"
          :class="[hasStatus && stationStates[i] === 'passed' ? 'border-foreground' : 'border-border']"
        />
      </template>
    </div>

    <div class="space-y-4">
      <div
        v-for="(station, i) in routes"
        :key="station.city + i"
        class="relative flex gap-5"
      >
        <!-- Station marker widget -->
        <div class="flex flex-col items-center shrink-0">
          <div
            class="size-8 flex items-center justify-center text-[10px] font-bold z-10 border transition-all duration-500"
            :class="[
              stationStates[i] === 'passed' && hasStatus
                ? 'bg-foreground text-background border-foreground'
                : i === 0 || i === routes.length - 1
                  ? 'bg-foreground text-background border-foreground'
                  : 'bg-card text-foreground border-border hover:border-foreground',
              status.station === station.city && status.status === 'en_route'
                ? 'border-2 border-foreground ring-2 ring-foreground/20 ring-offset-1'
                : '',
              status.status === 'arrived' && station.city === status.station
                ? 'border-2 border-foreground ring-2 ring-foreground/20 ring-offset-1'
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
              <span>{{ localizeNumbers(String(i).padStart(2, '0'), locale) }}</span>
            </template>
          </div>

          <!-- Pulsing train icon overlay for current location -->
          <div
            v-if="status.station === station.city && status.status === 'en_route'"
            class="mt-1 flex items-center justify-center bg-foreground text-background px-1 py-0.5 text-[8px] font-black tracking-tighter"
          >
            <span class="animate-pulse">● {{ t('status.live', 'LIVE') }}</span>
          </div>
        </div>

        <!-- Telemetry information row -->
        <div 
          class="flex-1 min-w-0 p-3 border transition-all duration-200"
          :class="[
            status.station === station.city 
              ? 'border-2 border-foreground bg-muted/40' 
              : 'border-border/60 bg-card hover:border-border'
          ]"
        >
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p
                class="text-sm font-bold tracking-tight transition-colors duration-300"
                :class="[
                  status.station === station.city ? 'text-foreground font-black' : '',
                  stationStates[i] === 'passed' && hasStatus && status.station !== station.city
                    ? 'text-muted-foreground'
                    : 'text-foreground',
                ]"
              >
                {{ station.city }}
                <span v-if="status.station === station.city" class="text-[8px] font-bold bg-foreground text-background px-1.5 py-0.5 ml-1.5 select-none">
                  {{ status.status === 'arrived' ? t('status_add.terminated') : t('status_add.activeStop') }}
                </span>
              </p>
            </div>

            <!-- Route metadata -->
            <div class="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-muted-foreground">
              <span v-if="station.arrivalTime" class="inline-flex items-center gap-1">
                <Icon name="lucide:arrow-down-to-line" class="size-3" />
                {{ t('train_add.arr') }}: {{ formatLocalTime(station.arrivalTime, isMounted) }}
              </span>
              <span v-if="station.departureTime" class="inline-flex items-center gap-1">
                <Icon name="lucide:arrow-up-from-line" class="size-3" />
                {{ t('train_add.dep') }}: {{ formatLocalTime(station.departureTime, isMounted) }}
              </span>
              <span
                v-if="station.halt && station.halt !== '---'"
                class="inline-flex items-center gap-1 bg-muted px-1 text-foreground border border-border/40 uppercase"
              >
                {{ t('train.halt') }}: {{ localizeNumbers(station.halt, locale) }}{{ t('common.minute') }}
              </span>
              <span
                v-if="station.duration && station.duration !== '---'"
                class="inline-flex items-center gap-1 text-[9px]"
              >
                Δ {{ localizeNumbers(station.duration, locale) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
