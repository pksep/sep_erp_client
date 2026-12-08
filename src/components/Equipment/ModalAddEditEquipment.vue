<template>
  <ModalRight
    class="modal-equipment"
    width="589px"
    :data-testid="dataTestid"
    :data-tour-id="open ? 'ModalAddEditEquipment-Main' : undefined"
    :on-unmount-support="startThisTour"
    :open
    @unmount-close="handleCancel"
  >
    <template #title>
      {{ state.labelAction }} {{ state.labelType }} оборудования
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
          data-tour-id="ModalAddEditEquipment-ParentType"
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
            v-model="state.nameEquipment"
            class="secondary"
            data-tour-id="ModalAddEditEquipment-Field-VvediteNaimenovanie-1"
            placeholder="Введите наименование"
            @change="checkNameExistingHandle"
          />
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        class="modal-equipment__buttons"
        data-testid="ModalAddEditEquipment-Content-Buttons"
      >
        <YButton
          data-testid="ModalAddEditEquipment-Content-Buttons-Button-1"
          data-tour-id="ModalAddEditEquipment-Button-Otmenit-1"
          type="outline"
          autofocus
          @click="handleCancel"
          >Отменить</YButton
        >
        <YButton
          v-permission-disabled="savePermission"
          data-testid="ModalAddEditEquipment-Content-Buttons-Button-2"
          data-tour-id="ModalAddEditEquipment-Button-Sohranit-2"
          @click="handleSave"
        >
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalAddEditEquipmentTour } from './modal-add-edit-equipment.tour';
/**
 * [TemplateDiscovery]:
 * /baseoborud
 * [DiscoveryConditions]:
 * Кликнул на 'Создать"
 */

import { computed, ComputedRef, reactive, watch } from 'vue';
import { checkNameExistingHandleUtilit, showMessage } from '@/utils';
import { TypeSubTypeEntities } from '@pksep/zod-shared';
import { usePermissionsStore } from '@/stores/permissions';
import {
  IModalAddEditEquipmentEmit,
  IModalAddEditEquipmentProps
} from '@/components/Equipment/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { isClientError } from '@pksep/reqi';
import useEquipment from '@/api/equipment';
import { ActionsEnum } from '@/layouts/enums/enums';
import { SETTINGS_EQUIPMENT_PERMISSIONS } from '@/utils/permissions/permission-policies';

const permissionsStore = usePermissionsStore();
const { fetchCheckEquipmentNameExisting } = useEquipment();

const emit = defineEmits<IModalAddEditEquipmentEmit>();
const props = withDefaults(defineProps<IModalAddEditEquipmentProps>(), {});

const state = reactive<{
  nameEquipment: string;
  hashObjet: any;
  labelAction: ComputedRef<string>;
  labelType: ComputedRef<string>;
}>({
  hashObjet: {},
  nameEquipment: '',
  labelAction: computed(() => {
    let label: 'Создание' | 'Редактирование' = 'Создание';
    if (props.parametrs?.type !== 'create') label = 'Редактирование';
    return label;
  }),
  labelType: computed(() => {
    let label: 'типа' | 'подтипа' = 'типа';
    if (props.parametrs.equipment === TypeSubTypeEntities.subtype)
      label = 'подтипа';
    return label;
  })
});

/** Возвращает разрешение сохранения для текущего режима модального окна. */
const savePermission = computed(() =>
  props.parametrs?.type === ActionsEnum.update
    ? SETTINGS_EQUIPMENT_PERMISSIONS.update
    : SETTINGS_EQUIPMENT_PERMISSIONS.create
);

watch(
  () => props.open,
  () => {
    if (props.open) {
      state.nameEquipment = props.parametrs?.data?.name || '';
    } else {
      state.hashObjet = {};
    }
  }
);

const handleCancel = (): void => {
  emit('unmount-close');
};

/** Проверяет уникальность введённого наименования оборудования. */
const checkNameExistingHandle = async (): Promise<boolean> => {
  // Передаём утилите прямой API-запрос и текущее состояние формы.
  const result = await checkNameExistingHandleUtilit(
    state.nameEquipment,
    state.hashObjet,
    () =>
      fetchCheckEquipmentNameExisting({
        name: state.nameEquipment,
        type: props.parametrs.equipment
      }),
    props.parametrs?.data?.id
  );

  // Возвращаем результат проверки обработчику сохранения.
  return result;
};

const handleSave = async (): Promise<void> => {
  // Программный вызов не должен отправлять данные без права текущей роли.
  if (!permissionsStore.canRequirement(savePermission.value)) return;

  if (state.nameEquipment.length < 3) {
    showMessage('', 'Слишком короткое наименование', 'w');
    return;
  }

  try {
    const result = await checkNameExistingHandle();
    if (result) {
      emit('unmount-action', {
        action: props.parametrs.type,
        name: state.nameEquipment,
        type: props.parametrs.equipment
      });

      emit('unmount-close');
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

const { startThisTour } = useTour(
  'modal-add-edit-equipment-tour',
  modalAddEditEquipmentTour
);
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
  color: var(--text-brand);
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
