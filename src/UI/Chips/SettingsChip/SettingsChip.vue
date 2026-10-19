<template>
  <YTooltip
    class="settings-chip"
    hint="Конфигурация таблицы"
    position="top-center"
  >
    <Chip
      v-model="model"
      class="settings-chip__chip"
      name="settings"
      :data-testid
      :value="true"
    >
      <YIcon height="24" name="settings" width="24" />
    </Chip>
  </YTooltip>
</template>

<script setup lang="ts">
import Chip from '@/UI/Chips/Chip.vue';
import { IDataTestidProp } from '@/utils/types/types';

defineOptions({
  name: 'SettingsChip'
});

withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'SettingsChip'
});

const model = defineModel();
</script>

<style scoped>
.settings-chip__chip {
  box-sizing: border-box;
  height: 44px;
  padding: 9px;
  color: var(--text-secondary);
}
</style>
