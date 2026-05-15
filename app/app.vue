<script setup lang="ts">
const { t } = useI18n();
const { locale, setLocale } = useI18n();
const { colorMode, toggle, applyTheme } = useTheme();

if (import.meta.server) {
  applyTheme();
}

watch(colorMode, () => applyTheme());

if (import.meta.client) {
  onMounted(() => applyTheme());
}

watch(locale, (val) => {
  if (import.meta.client) {
    document.documentElement.setAttribute('data-locale', val);
  }
});

onMounted(() => {
  if (import.meta.client) {
    document.documentElement.setAttribute('data-locale', locale.value);
  }
});

const switchLocale = computed(() => (locale.value === 'bn' ? 'en' : 'bn'));
const switchLabel = computed(() => (locale.value === 'bn' ? 'EN' : 'বাংলা'));
</script>

<template>
  <div class="min-h-screen bg-background">
    <header class="sticky top-0 z-50 border-b border-border bg-background">
      <div class="mx-auto max-w-7xl flex items-center justify-between px-4 h-14">
        <NuxtLink to="/" class="flex items-center gap-3">
          <div class="size-9 flex items-center justify-center bg-foreground text-background">
            <Icon name="lucide:train-front" class="size-4" />
          </div>
          <div class="leading-tight">
            <p class="text-sm font-semibold">{{ t('nav.title') }}</p>
            <p class="text-[10px] text-muted-foreground tracking-wider uppercase">
              {{ t('nav.subtitle') }}
            </p>
          </div>
        </NuxtLink>

        <div class="flex items-center gap-1">
          <button
            class="inline-flex items-center justify-center w-9 h-9 text-muted-foreground hover:text-foreground cursor-pointer"
            @click="toggle"
          >
            <Icon v-if="colorMode === 'dark'" name="lucide:moon" class="size-[18px]" />
            <Icon v-else-if="colorMode === 'light'" name="lucide:sun" class="size-[18px]" />
            <Icon v-else name="lucide:monitor" class="size-[18px]" />
          </button>
          <button
            class="inline-flex items-center justify-center h-9 px-3 text-muted-foreground hover:text-foreground text-xs font-semibold cursor-pointer"
            @click="setLocale(switchLocale)"
          >
            {{ switchLabel }}
          </button>
        </div>
      </div>
    </header>
    <main>
      <NuxtPage />
    </main>
    <AppFooter />
    <BackToTop />
    <NuxtRouteAnnouncer />
  </div>
</template>
