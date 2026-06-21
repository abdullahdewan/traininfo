<script setup lang="ts">
const { t } = useI18n();
const model = defineModel<string>({ required: true });

const items = [
  { value: 'all', label: t('filter.all') },
  { value: 'EAST', label: t('filter.east') },
  { value: 'WEST', label: t('filter.west') },
];
</script>

<template>
  <div class="inline-flex items-center h-8 p-0.5 border border-foreground bg-background font-mono">
    <button
      v-for="item in items"
      :key="item.value"
      class="px-3 h-6 text-[10px] font-bold uppercase transition-colors cursor-pointer"
      :class="
        model === item.value
          ? 'bg-foreground text-background font-black'
          : 'text-muted-foreground hover:text-foreground'
      "
      @click="model = item.value"
    >
      {{ item.label }}
    </button>
  </div>
</template>
