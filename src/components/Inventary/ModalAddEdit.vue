<template>
  <ModalRight
    class="modal-add-edit"
    :data-testid="dataTestid"
    width="589px"
    @unmount-close="handleCancel"
  >
    <template #title>
      {{ labelAction }} {{ labelType }} непроизв. техники и инвентаря
    </template>

    <template #default>
      <div
        class="modal-add-edit__content"
        data-testid="ModalAddEditInventary-Content"
      >
        <div
          v-if="props.parametrs.parent"
          class="modal-add-edit__type"
          data-testid="ModalAddEditInventary-Content-Type"
        >
          <span
            class="modal-add-edit__span"
            data-testid="ModalAddEditInventary-Content-Type-Span"
          >
            Тип:
          </span>
          {{ props.parametrs.parent.name }}
        </div>

        <div
          class="modal-add-edit__label"
          data-testid="ModalAddEditInventary-Content-Label"
        >
          <div
            class="modal-add-edit__label-text"
            data-testid="ModalAddEditInventary-Content-LabelText"
          >
            Наименование:
          </div>

          <YInput
            placeholder="Введите наименование"
            class="minor"
            v-model="nameInventary"
          />
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        v-if="hasAcess"
        class="modal-add-edit__buttons"
        data-testid="ModalAddEditInventary-Content-Buttons"
      >
        <YButton
          autofocus
          type="outline"
          @click="handleCancel"
          data-testid="ModalAddEditInventary-Content-Buttons-Button-1"
          >Отменить</YButton
        >
        <YButton
          @click="handleSave"
          data-testid="ModalAddEditInventary-Content-Buttons-Button-2"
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
 * /basetech База непроизводственной техники и инвентаря
 * [DiscoveryConditions]:
 * Кликнул на "Создать тип" | "Создать подтип" | "Редактировать"
 */

import { computed, ref } from 'vue';
import { showMessage } from '@/utils';
import { useAuthStore } from '@/stores/auth';
import {
  IModalAddEditProps,
  IModalInventoryEmit
} from '@/components/Inventary/interfaces/interfaces';
import { InventoryTypeEnity } from '@/components/Inventary/enums/enums';
import ModalRight from '@/UI/ModalRight.vue';

const emit = defineEmits<IModalInventoryEmit>();
const authStore = useAuthStore();

const props = withDefaults(defineProps<IModalAddEditProps>(), {});

const nameInventary = ref<string>(props.parametrs?.data?.name);

const hasAcess = computed(() =>
  authStore.hasRoleAccess(
    'settings',
    'changeEverything',
    'nonProductionEquipmentAndInventory',
    true
  )
);
const labelAction = computed(() => {
  let label: 'Создание' | 'Редактирование' = 'Создание';
  if (props.parametrs?.type !== 'create') label = 'Редактирование';
  return label;
});

const labelType = computed(() => {
  let label: 'типа' | 'подтипа' = 'типа';
  if (props.parametrs.inventary === InventoryTypeEnity.PODTYPE)
    label = 'подтипа';
  return label;
});

const handleCancel = (): void => {
  emit('unmount-close');
};

const handleSave = (): void => {
  if (nameInventary.value.length < 3) {
    showMessage('', 'Слишком короткое наименование', 'w');
    return;
  }

  emit('unmount-action', {
    action: props.parametrs.type,
    name: nameInventary.value,
    type: props.parametrs.inventary
  });
  emit('unmount-close');
};
</script>

<style scoped>
.modal-add-edit__content,
.modal-add-edit__label,
.modal-add-edit__radios {
  display: flex;
  flex-direction: column;
}

.modal-add-edit__content {
  gap: 20px;
}

.modal-add-edit__label {
  gap: 10px;
}

.modal-add-edit__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.modal-add-edit__type {
  font-size: 18px;
}

.modal-add-edit__span {
  color: var(--blue1);
}

.modal-add-edit__row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.modal-add-edit__label-radio {
  display: flex;
  gap: 10px;
  align-items: center;

  font-size: 16px;
}
</style>
