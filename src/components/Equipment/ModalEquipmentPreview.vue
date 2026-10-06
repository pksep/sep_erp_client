<template>
  <ModalRight
    data-testid="Equipment-PreviewModal"
    position="right"
    display-close-btn
    is-reset-focus
    :open="open"
    @unmount-close="emit('close')"
  >
    <template #title>Выбор превью оборудования</template>
    <div aria-label="Превью оборудования" class="equipment-previews">
      <button
        v-for="preview in EQUIPMENT_PREVIEWS"
        :key="preview.kind"
        type="button"
        :aria-pressed="selected === preview.kind"
        :class="{ selected: selected === preview.kind }"
        @click="selected = preview.kind"
      >
        <svg aria-hidden="true" viewBox="-65 -75 130 130">
          <EquipmentMachine :kind="preview.kind" />
        </svg>
        <span>{{ preview.label }}</span>
      </button>
    </div>
    <template #bottom>
      <div class="preview-actions">
        <YButton type="outline" @click="emit('close')">Отменить</YButton>
        <YButton @click="confirmSelection">Выбрать</YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import ModalRight from '@/UI/ModalRight.vue';
import EquipmentMachine from './EquipmentMachine.vue';
import { EQUIPMENT_PREVIEWS } from './equipment-preview';
import type {
  ModalEquipmentPreviewProps,
  ModalEquipmentPreviewEmits
} from './interfaces/equipment-preview';

const props = defineProps<ModalEquipmentPreviewProps>();
const emit = defineEmits<ModalEquipmentPreviewEmits>();
const selected = ref(props.value);

watch(
  () => props.open,
  open => {
    if (open) selected.value = props.value;
  }
);

/** Меняет только черновик карточки; запись выполняет её обычная кнопка сохранения. */
const confirmSelection = (event: MouseEvent | KeyboardEvent): void => {
  if (event.type === 'keyup' || !props.open) return;

  emit('select', selected.value);
  emit('close');
};
</script>

<style scoped>
.equipment-previews {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.equipment-previews button {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--border-table);
  border-radius: 8px;
  background: var(--surface-overlay);
  color: var(--text-primary);
  cursor: pointer;
  text-align: left;
}
.equipment-previews button.selected,
.equipment-previews button:hover {
  border-color: var(--text-link);
  background: var(--surface-brand);
}
.equipment-previews svg {
  width: 60px;
  height: 60px;
  flex-shrink: 0;
}
.preview-actions {
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>
