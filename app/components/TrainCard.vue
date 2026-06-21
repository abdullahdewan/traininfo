<script setup lang="ts">
import type { Train } from '~/stores/train';
import { useTrainTracker } from '~/composables/useTrainTracker';

const props = defineProps<{ train: Train }>();
const { t, locale } = useI18n();
const localePath = useLocalePath();
const isEast = computed(() => props.train.zone === 'EAST');

const { formatLocalTime, localizeNumbers } = useTrainTracker();
const isMounted = ref(false);
onMounted(() => {
  isMounted.value = true;
});
</script>

<template>
  <NuxtLink
    :to="localePath(`/trains/${train.number}`)"
    class="group block border-r border-b border-border bg-background transition-all duration-200 hover:z-10 focus:outline-none"
  >
    <div class="p-6 transition-all duration-200 group-hover:bg-foreground group-hover:text-background h-full flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-3 mb-4">
          <div class="flex items-center gap-2">
            <span class="font-mono text-[10px] font-bold bg-muted text-foreground px-1.5 py-0.5 border border-border group-hover:bg-background group-hover:text-foreground group-hover:border-background transition-colors">
              #{{ localizeNumbers(train.number, locale) }}
            </span>
            <span
              class="text-[9px] font-bold uppercase tracking-widest font-mono"
              :class="[
                isEast 
                  ? 'text-amber-600 dark:text-amber-400 group-hover:text-amber-300 dark:group-hover:text-amber-700' 
                  : 'text-sky-600 dark:text-sky-400 group-hover:text-sky-300 dark:group-hover:text-sky-700'
              ]"
            >
              {{ isEast ? t('zone.east') : t('zone.west') }}
            </span>
          </div>
          <Icon
            name="lucide:arrow-right"
            class="size-4 text-muted-foreground group-hover:text-background transition-colors"
          />
        </div>

        <h3 class="text-base font-extrabold tracking-tight mb-2 group-hover:text-background transition-colors">
          {{ train.name }}
        </h3>
        
        <!-- Route Visualizer -->
        <div class="flex items-center gap-2 font-mono text-[10px] text-muted-foreground group-hover:text-background/80 mb-4 transition-colors">
          <span class="truncate max-w-[90px] font-bold">{{ train.origin }}</span>
          <span class="text-border group-hover:text-background/30 font-light">>></span>
          <span class="truncate max-w-[90px] font-bold">{{ train.destination }}</span>
        </div>
      </div>

      <div class="flex items-center justify-between pt-3 border-t border-border/40 group-hover:border-background/20 transition-colors text-xs text-muted-foreground group-hover:text-background/85">
        <div class="flex items-center gap-1.5">
          <Icon name="lucide:clock" class="size-3.5" />
          <span class="font-mono">{{ t('train.openingTime') }}: {{ formatLocalTime(train.openingTime, isMounted) }}</span>
        </div>
        <span class="text-[9px] font-mono opacity-0 group-hover:opacity-100 transition-opacity">
          [{{ t('common_add.view') }}]
        </span>
      </div>
    </div>
  </NuxtLink>
</template>

