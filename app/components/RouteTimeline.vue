<script setup lang="ts">
import type { TrainRoute } from '~/stores/train';

defineProps<{ routes: TrainRoute[] }>();
const { t } = useI18n();
</script>

<template>
  <div class="relative">
    <div class="absolute left-3.5 top-2 bottom-2 w-px bg-border" />

    <div class="space-y-0">
      <div
        v-for="(station, i) in routes"
        :key="station.city + i"
        class="relative flex gap-4 pb-5 last:pb-0"
      >
        <div class="flex flex-col items-center shrink-0">
          <div
            class="size-7 flex items-center justify-center text-xs font-bold z-10"
            :class="
              i === 0
                ? 'bg-foreground text-background'
                : i === routes.length - 1
                  ? 'bg-foreground text-background'
                  : 'bg-muted text-foreground'
            "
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
        </div>

        <div class="flex-1 min-w-0 pt-0.5">
          <p class="text-sm font-semibold">{{ station.city }}</p>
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
