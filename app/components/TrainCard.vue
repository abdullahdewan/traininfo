<script setup lang="ts">
import type { Train } from '~/stores/train';

const props = defineProps<{ train: Train }>();
const { t } = useI18n();
const localePath = useLocalePath();
const isEast = computed(() => props.train.zone === 'EAST');
</script>

<template>
  <NuxtLink
    :to="localePath(`/trains/${train.number}`)"
    class="group block border-r border-b border-border"
  >
    <div class="p-5 group-hover:bg-muted/50 transition-colors">
      <div class="flex items-start justify-between gap-3 mb-3">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-xs font-bold tracking-tight"> #{{ train.number }} </span>
          <span
            class="text-[10px] font-semibold uppercase tracking-wider"
            :class="isEast ? 'text-amber-700' : 'text-sky-700'"
          >
            {{ isEast ? t('zone.east') : t('zone.west') }}
          </span>
        </div>
        <Icon
          name="lucide:arrow-right"
          class="size-4 text-muted-foreground group-hover:text-foreground transition-colors"
        />
      </div>

      <h3 class="text-sm font-semibold mb-1.5">
        {{ train.name }}
      </h3>
      <p class="text-xs text-muted-foreground">
        {{ train.origin }}
        <span class="text-muted-foreground mx-1">-</span>
        {{ train.destination }}
      </p>

      <div class="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon name="lucide:clock" class="size-3" />
        <span>{{ t('train.openingTime') }}: {{ train.openingTime.slice(0, 5) }}</span>
      </div>
    </div>
  </NuxtLink>
</template>
