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
  <div class="mx-auto max-w-6xl px-4 py-10 sm:py-16">
    <div class="text-center mb-10">
      <h1 class="text-4xl sm:text-5xl font-bold tracking-tight mb-2">{{ t('nav.title') }}</h1>
      <p class="text-muted-foreground text-base sm:text-lg">{{ t('nav.subtitle') }}</p>
    </div>

    <div class="max-w-xl mx-auto mb-10 space-y-4">
      <div class="relative flex items-center">
        <Icon
          name="lucide:search"
          class="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none"
        />
        <input
          v-model="searchQuery"
          type="text"
          :placeholder="t('search.placeholder')"
          class="w-full h-11 pl-10 pr-10 bg-transparent border-b border-border text-sm focus:outline-none focus:border-foreground transition-colors"
        />
        <button
          v-if="searchQuery"
          class="absolute right-2 top-1/2 -translate-y-1/2 h-8 px-2 text-muted-foreground hover:text-foreground cursor-pointer"
          @click="searchQuery = ''"
        >
          <Icon name="lucide:x" class="size-4" />
        </button>
        <Icon
          v-else-if="store.loading || isSearching"
          name="lucide:loader-2"
          class="absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground animate-spin pointer-events-none"
        />
      </div>

      <div class="flex items-center justify-center gap-2 flex-wrap">
        <TrainFilters v-model="zoneFilter" />
        <span v-if="!store.loading" class="text-xs text-muted-foreground ml-2 font-medium">
          {{ filteredTrains.length }} {{ t('search.results') }}
        </span>
      </div>
    </div>

    <div
      v-if="store.loading"
      class="grid gap-0 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-border"
    >
      <div v-for="i in 6" :key="i" class="border-r border-b border-border">
        <div class="p-5">
          <div class="flex gap-2 mb-3">
            <div class="h-5 w-14 bg-muted"></div>
            <div class="h-5 w-12 bg-muted"></div>
          </div>
          <div class="h-5 w-3/4 bg-muted mb-2"></div>
          <div class="h-4 w-1/2 bg-muted"></div>
        </div>
      </div>
    </div>

    <div v-else-if="store.error" class="max-w-md mx-auto text-center py-16 border border-border">
      <Icon name="lucide:alert-circle" class="size-10 mx-auto mb-4" />
      <h3 class="text-lg font-semibold mb-2">{{ t('status.error') }}</h3>
      <p class="text-sm text-muted-foreground mb-4">Unable to load train data. Please try again.</p>
      <button
        class="inline-flex items-center gap-2 h-10 px-4 bg-foreground text-background text-sm font-medium cursor-pointer"
        @click="store.refreshTrains()"
      >
        <Icon name="lucide:rotate-ccw" class="size-4" />
        {{ t('status.retry') }}
      </button>
    </div>

    <div v-else-if="!filteredTrains.length" class="text-center py-16">
      <Icon name="lucide:search-x" class="size-10 text-muted-foreground/50 mx-auto mb-4" />
      <p class="text-muted-foreground">{{ t('search.noResults') }}</p>
    </div>

    <div v-else class="grid gap-0 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-border">
      <TrainCard v-for="train in filteredTrains" :key="train.number" :train="train" />
    </div>
  </div>
</template>
