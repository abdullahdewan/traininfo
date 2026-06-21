<script setup lang="ts">
import { useTrainStore } from '~/stores/train';

const store = useTrainStore();
const { t, locale } = useI18n();

useHead({
  title: () => t('nav.title'),
  htmlAttrs: { lang: locale.value },
});

useSeoMeta({
  ogImage: '/og-image.webp',
  twitterCard: 'summary_large_image',
  twitterImage: '/og-image.webp',
  description: () => t('nav.subtitle'),
  ogTitle: () => t('nav.title'),
  ogDescription: () => t('nav.subtitle'),
  twitterTitle: () => t('nav.title'),
  twitterDescription: () => t('nav.subtitle'),
});

const searchQuery = ref('');
const zoneFilter = ref('all');
const debouncedQuery = ref('');
const isSearching = ref(false);
let debounceTimer: ReturnType<typeof setTimeout>;

watch(searchQuery, (val) => {
  clearTimeout(debounceTimer);
  isSearching.value = val.length > 0 && store.loading;
  debounceTimer = setTimeout(() => {
    debouncedQuery.value = val;
    isSearching.value = false;
  }, 200);
});

const filteredTrains = computed(() => {
  let list = store.trains;
  if (zoneFilter.value !== 'all') {
    list = list.filter((tr) => tr.zone === zoneFilter.value);
  }
  if (debouncedQuery.value) {
    const q = debouncedQuery.value.toLowerCase();
    list = list.filter(
      (tr) =>
        tr.number.includes(q) ||
        tr.name.toLowerCase().includes(q) ||
        tr.origin.toLowerCase().includes(q) ||
        tr.destination.toLowerCase().includes(q) ||
        tr.route.toLowerCase().includes(q)
    );
  }
  return list;
});

onMounted(() => {
  store.fetchTrains();
});
</script>

<template>
  <div class="mx-auto max-w-6xl px-4 py-8 sm:py-12 flex-1 flex flex-col justify-start">
    <!-- Banner Panel -->
    <div class="border-2 border-foreground p-6 sm:p-8 mb-10 bg-card text-center relative overflow-hidden select-none">
      <!-- Decorative bracket corners -->
      <div class="absolute top-1.5 left-1.5 text-[8px] font-mono text-muted-foreground/60">[SYS_INIT_OK]</div>
      <div class="absolute top-1.5 right-1.5 text-[8px] font-mono text-muted-foreground/60">[LOCAL_TZ_SYNC]</div>
      <div class="absolute bottom-1.5 left-1.5 text-[8px] font-mono text-muted-foreground/60">© {{ new Date().getFullYear() }}</div>
      <div class="absolute bottom-1.5 right-1.5 text-[8px] font-mono text-muted-foreground/60">// DEWAN_LABS</div>

      <div class="inline-flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-2">
        <Icon name="lucide:terminal" class="size-3" />
        BANGLADESH RAILWAY TELEMETRY FEED
      </div>
      <h1 class="text-3xl sm:text-5xl font-extrabold tracking-tighter uppercase mb-2">
        {{ t('nav.title') }}
      </h1>
      <p class="text-sm font-mono text-muted-foreground max-w-md mx-auto leading-relaxed">
        {{ t('nav.subtitle') }} — Live status monitoring, scheduling lookup, and timezone-aligned en-route predictions.
      </p>
    </div>

    <!-- Telemetry Shell Search -->
    <div class="max-w-2xl mx-auto w-full mb-10 space-y-4 font-mono">
      <div class="relative flex items-center border border-foreground bg-card">
        <span class="pl-3.5 pr-2 text-foreground font-bold select-none text-sm">></span>
        <input
          v-model="searchQuery"
          type="text"
          :placeholder="t('search.placeholder')"
          class="w-full h-12 bg-transparent text-sm focus:outline-none placeholder:text-muted-foreground/70"
        />
        <button
          v-if="searchQuery"
          class="h-12 px-3.5 text-muted-foreground hover:text-foreground cursor-pointer flex items-center justify-center transition-colors"
          @click="searchQuery = ''"
        >
          <Icon name="lucide:x" class="size-4" />
        </button>
        <div
          v-else-if="store.loading || isSearching"
          class="pr-3.5 flex items-center justify-center pointer-events-none"
        >
          <Icon
            name="lucide:loader-2"
            class="size-4 text-muted-foreground animate-spin"
          />
        </div>
      </div>

      <!-- Controls Panel -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4 p-3 border border-border bg-muted/20">
        <div class="flex items-center gap-2">
          <span class="text-[10px] uppercase font-bold text-muted-foreground tracking-wider select-none">Zone:</span>
          <TrainFilters v-model="zoneFilter" />
        </div>
        <div class="text-[11px] text-muted-foreground uppercase tracking-wide">
          <template v-if="!store.loading">
            [ <span class="text-foreground font-bold">{{ filteredTrains.length }}</span> {{ t('search.results') }} ]
          </template>
          <template v-else>
            [ SYNCING... ]
          </template>
        </div>
      </div>
    </div>

    <!-- Grid Layout / Results -->
    <div
      v-if="store.loading"
      class="grid gap-0 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-border"
    >
      <div v-for="i in 6" :key="i" class="border-r border-b border-border">
        <div class="p-6 space-y-4">
          <div class="flex gap-2 items-center justify-between">
            <div class="h-5 w-14 bg-muted animate-pulse"></div>
            <div class="h-4 w-10 bg-muted animate-pulse"></div>
          </div>
          <div class="h-6 w-3/4 bg-muted animate-pulse"></div>
          <div class="h-4 w-1/2 bg-muted animate-pulse"></div>
          <div class="pt-3 border-t border-border/40 flex justify-between">
            <div class="h-4 w-20 bg-muted animate-pulse"></div>
            <div class="h-4 w-8 bg-muted animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="store.error" class="max-w-md mx-auto text-center py-16 border-2 border-dashed border-border p-8">
      <Icon name="lucide:alert-circle" class="size-10 mx-auto mb-4 text-destructive" />
      <h3 class="text-lg font-bold uppercase mb-2">{{ t('status.error') }}</h3>
      <p class="text-sm text-muted-foreground mb-6 font-mono">CONNECTION TO TRAIN SERVER FAILURE</p>
      <button
        class="inline-flex items-center gap-2 h-11 px-6 bg-foreground text-background text-sm font-bold cursor-pointer hover:bg-muted-foreground transition-colors"
        @click="store.refreshTrains()"
      >
        <Icon name="lucide:rotate-ccw" class="size-4" />
        {{ t('status.retry') }}
      </button>
    </div>

    <div v-else-if="!filteredTrains.length" class="text-center py-20 border border-dashed border-border bg-muted/5">
      <Icon name="lucide:search-x" class="size-10 text-muted-foreground/50 mx-auto mb-4" />
      <p class="text-muted-foreground font-mono text-sm uppercase">[ NO RECORDS FOUND FOR QUERY ]</p>
    </div>

    <div v-else class="grid gap-0 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-border bg-card">
      <TrainCard v-for="train in filteredTrains" :key="train.number" :train="train" />
    </div>
  </div>
</template>
