<template>
  <ModalRight
    class="modal-add-edit"
    :data-testid="dataTestid"
    width="589px"
    @unmount-close="unmountsCancel"
  >
    <template #title>
      {{ state.labelAction }} {{ state.labelType }} непроизв. техники и
      инвентаря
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
            @change="checkNameExistingHandle"
            v-model="state.nameInventary"
          />
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        v-if="state.hasAcess"
        class="modal-add-edit__buttons"
        data-testid="ModalAddEditInventary-Content-Buttons"
      >
        <YButton
          autofocus
          type="outline"
          @click="unmountsCancel"
          data-testid="ModalAddEditInventary-Content-Buttons-Button-1"
          >Отменить</YButton
        >
        <YButton
          @click="unmountsSave"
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

import { computed, ComputedRef, reactive } from 'vue';
import { showMessage } from '@/utils';
import { useAuthStore } from '@/stores/auth';
import {
  IModalAddEditProps,
  IModalInventoryEmit
} from '@/components/Inventary/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { TypeSubTypeEntities } from '@sep-erp-server/zod-shared';
import { useInventaryStore } from '@/stores/inventary';
import { sha256 } from 'js-sha256';

const authStore = useAuthStore();
const inventaryStore = useInventaryStore();

const emit = defineEmits<IModalInventoryEmit>();
const props = withDefaults(defineProps<IModalAddEditProps>(), {});

const state = reactive<{
  hasAcess: ComputedRef<boolean>;
  nameInventary: string;
  hashObjet: any;
  labelAction: ComputedRef<string>;
  labelType: ComputedRef<string>;
}>({
  hashObjet: {},
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'nonProductionEquipmentAndInventory',
      true
    )
  ),
  labelAction: computed(() => {
    let label: 'Создание' | 'Редактирование' = 'Создание';
    if (props.parametrs?.type !== 'create') label = 'Редактирование';
    return label;
  }),
  labelType: computed(() => {
    let label: 'типа' | 'подтипа' = 'типа';
    if (props.parametrs.inventary === TypeSubTypeEntities.subtype)
      label = 'подтипа';
    return label;
  }),
  nameInventary: props.parametrs?.data?.name || ''
});

const unmountsCancel = (): void => {
  emit('unmount-close');
};

const checkNameExistingHandle = async (): Promise<boolean> => {
  const hash = sha256(state.nameInventary);
  let inventaryThisSameNameId;
  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    inventaryThisSameNameId = state.hashObjet[hash];
  } else {
    inventaryThisSameNameId = await inventaryStore.checkNameExisting({
      name: state.nameInventary,
      type: props.parametrs.inventary
    });
    state.hashObjet[hash] = inventaryThisSameNameId;
  }

  if (
    (props.parametrs?.data?.id !== inventaryThisSameNameId ||
      !props.parametrs?.data?.id) &&
    inventaryThisSameNameId
  ) {
    showMessage('', 'Сущность с данным наименованием уже существует', 'w');
    return false;
  }
  return true;
};

const unmountsSave = async (): Promise<void> => {
  if (state.nameInventary.length < 3) {
    showMessage('', 'Слишком короткое наименование', 'w');
    return;
  }
  const result = await checkNameExistingHandle();

  if (result) {
    emit('unmount-action', {
      action: props.parametrs.type,
      name: state.nameInventary,
      type: props.parametrs.inventary
    });
    emit('unmount-close');
  }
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
  color: #181818;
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
  color: #282828;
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
