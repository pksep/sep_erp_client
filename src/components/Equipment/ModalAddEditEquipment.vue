<template>
  <ModalRight
    class="modal-equipment"
    :data-testid="dataTestid"
    width="589px"
    @unmount-close="handleCancel"
  >
    <template #title>
      {{ labelAction }} {{ labelType }} инструмента или оснастки
    </template>

    <template #default>
      <div
        class="modal-equipment__content"
        data-testid="ModalAddEditEquipment-Content"
      >
        <div
          v-if="props.parametrs.parent"
          class="modal-equipment__type"
          data-testid="ModalAddEditEquipment-Content-Type"
        >
          <span
            class="modal-equipment__span"
            data-testid="ModalAddEditEquipment-Content-Type-Span"
          >
            Тип:
          </span>
          {{ props.parametrs.parent.name }}
        </div>

        <div
          class="modal-equipment__label"
          data-testid="ModalAddEditEquipment-Content-Label"
        >
          <div
            class="modal-equipment__label-text"
            data-testid="ModalAddEditEquipment-Content-LabelText"
          >
            Наименование:
          </div>

          <YInput
            placeholder="Введите наименование"
            class="minor"
            v-model="nameEquipment"
          />
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        v-if="hasAcess"
        class="modal-equipment__buttons"
        data-testid="ModalAddEditEquipment-Content-Buttons"
      >
        <YButton
          autofocus
          type="outline"
          @click="handleCancel"
          data-testid="ModalAddEditEquipment-Content-Buttons-Button-1"
          >Отменить</YButton
        >
        <YButton
          @click="handleSave"
          data-testid="ModalAddEditEquipment-Content-Buttons-Button-2"
        >
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /baseoborud
 * [DiscoveryConditions]:
 * Кликнул на 'Создать"
 */

import { computed } from 'vue';
import { showMessage } from '@/utils';
import { useAuthStore } from '@/stores/auth';
import {
  IModalAddEditEquipmentEmit,
  IModalAddEditEquipmentProps
} from '@/components/Equipment/interfaces/interfaces';
import { ref } from 'vue';
import ModalRight from '@/UI/ModalRight.vue';
import { EquipmentTypeEnity } from '@/components/Equipment/enum';

const authStore = useAuthStore();

const emit = defineEmits<IModalAddEditEquipmentEmit>();
const props = withDefaults(defineProps<IModalAddEditEquipmentProps>(), {});

const nameEquipment = ref<string>(props.parametrs?.data?.name || '');

const hasAcess = computed(() =>
  authStore.hasRoleAccess('baseEquipment', 'changeEverything')
);
const labelAction = computed(() => {
  let label: 'Создание' | 'Редактирование' = 'Создание';
  if (props.parametrs?.type !== 'create') label = 'Редактирование';
  return label;
});

const labelType = computed(() => {
  let label: 'типа' | 'подтипа' = 'типа';
  if (props.parametrs.equipment === EquipmentTypeEnity.PODTYPE)
    label = 'подтипа';
  return label;
});

const handleCancel = (): void => {
  emit('unmount-close');
};

const handleSave = (): void => {
  if (nameEquipment.value.length < 3) {
    showMessage('', 'Слишком короткое наименование', 'w');
    return;
  }

  emit('unmount-action', {
    action: props.parametrs.type,
    name: nameEquipment.value,
    type: props.parametrs.equipment
  });
  emit('unmount-close');
};
</script>

<style scoped>
.modal-equipment__content,
.modal-equipment__label,
.modal-equipment__radios {
  display: flex;
  flex-direction: column;
}

.modal-equipment__content {
  gap: 20px;
}

.modal-equipment__label {
  gap: 10px;
}

.modal-equipment__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.modal-equipment__type {
  font-size: 18px;
}

.modal-equipment__span {
  color: var(--blue1);
}

.modal-equipment__row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.modal-equipment__label-radio {
  display: flex;
  gap: 10px;
  align-items: center;

  font-size: 16px;
}
</style>
