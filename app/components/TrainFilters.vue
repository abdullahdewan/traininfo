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
  <div class="inline-flex items-center h-9 px-1 border border-border">
    <button
      v-for="item in items"
      :key="item.value"
      class="px-4 h-7 text-xs font-medium transition-colors cursor-pointer"
      :class="
        model === item.value
          ? 'bg-foreground text-background'
          : 'text-muted-foreground hover:text-foreground'
      "
      @click="model = item.value"
    >
      {{ item.label }}
    </button>
  </div>
</template>
