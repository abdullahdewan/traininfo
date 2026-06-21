<script setup lang="ts">
import { localizeNumbers } from '~/composables/useTrainTracker';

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
    updateClock();
  }
});

onMounted(() => {
  if (import.meta.client) {
    document.documentElement.setAttribute('data-locale', locale.value);
  }
});

const switchLocale = computed(() => (locale.value === 'bn' ? 'en' : 'bn'));
const switchLabel = computed(() => (locale.value === 'bn' ? 'EN' : 'বাংলা'));

// Client-side time display for terminal authenticity
const timeString = ref('00:00:00 Local');
let timer: ReturnType<typeof setInterval>;

const updateClock = () => {
  const d = new Date();
  const hrs = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  const secs = String(d.getSeconds()).padStart(2, '0');
  
  let tz = '';
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(d);
    const tzPart = parts.find(p => p.type === 'timeZoneName');
    tz = tzPart ? tzPart.value : '';
  } catch (e) {
    const offset = -d.getTimezoneOffset();
    const sign = offset >= 0 ? '+' : '-';
    const offsetHrs = String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0');
    tz = `GMT${sign}${offsetHrs}`;
  }
  
  const rawTime = `${hrs}:${mins}:${secs} ${tz}`;
  timeString.value = localizeNumbers(rawTime, locale.value);
};

onMounted(() => {
  updateClock();
  timer = setInterval(updateClock, 1000);
});

onUnmounted(() => {
  clearInterval(timer);
});
</script>

<template>
  <div class="min-h-screen bg-background flex flex-col selection:bg-foreground selection:text-background">
    <!-- Terminal Header Banner -->
    <header class="sticky top-0 z-50 border-b-2 border-foreground bg-background">
      <div class="mx-auto max-w-7xl flex items-center justify-between px-4 h-16">
        <NuxtLink to="/" class="flex items-center gap-3 group">
          <div class="size-10 flex items-center justify-center bg-foreground text-background transition-colors group-hover:bg-muted-foreground">
            <Icon name="lucide:train-front" class="size-5" />
          </div>
          <div class="leading-none">
            <div class="flex items-center gap-1.5">
              <span class="text-sm font-bold tracking-tight uppercase">{{ t('nav.title') }}</span>
              <span class="inline-block w-1.5 h-3 bg-foreground animate-[pulse_1s_infinite]"></span>
            </div>
            <p class="text-[9px] text-muted-foreground tracking-wider uppercase mt-1">
              {{ t('nav.subtitle') }} // VER_4.3.0
            </p>
          </div>
        </NuxtLink>

        <!-- Live telemetry readout & controls -->
        <div class="flex items-center gap-3">
          <div class="hidden md:flex items-center gap-2 border-l border-border pl-4 text-[10px] font-mono text-muted-foreground">
            <span>SYS_STATUS: <span class="text-foreground font-bold">ONLINE</span></span>
            <span class="text-border">|</span>
            <span class="text-foreground tabular-nums">{{ timeString }}</span>
          </div>

          <div class="flex items-center border border-border">
            <button
              class="w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors border-r border-border cursor-pointer"
              aria-label="Toggle Theme"
              @click="toggle"
            >
              <Icon v-if="colorMode === 'dark'" name="lucide:moon" class="size-4" />
              <Icon v-else-if="colorMode === 'light'" name="lucide:sun" class="size-4" />
              <Icon v-else name="lucide:monitor" class="size-4" />
            </button>
            
            <button
              class="h-9 px-3 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted text-xs font-bold transition-colors cursor-pointer"
              @click="setLocale(switchLocale)"
            >
              [{{ switchLabel }}]
            </button>
          </div>
        </div>
      </div>
    </header>
    
    <main class="flex-1">
      <NuxtPage />
    </main>
    
    <AppFooter />
    <BackToTop />
    <NuxtRouteAnnouncer />
  </div>
</template>

