<script setup lang="ts">
const isVisible = ref(false);

const handleScroll = () => {
  isVisible.value = window.scrollY > 300;
};

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<template>
  <Transition name="fade">
    <button
      v-if="isVisible"
      class="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 size-11 flex items-center justify-center bg-foreground text-background z-50 cursor-pointer hover:opacity-90 transition-opacity"
      aria-label="Back to top"
      @click="scrollToTop"
    >
      <Icon name="lucide:arrow-up" class="size-5" />
    </button>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
