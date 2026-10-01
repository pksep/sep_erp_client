<template>
  <ModalRight
    class="modal-roles"
    width="587px"
    :open
    @unmount-close="handleCancel"
    data-tour-id="ModalRoles-Main"
    @unmount-support="startThisTour"
  >
    <template #title>{{ titleLabel }} должности</template>

    <template #default>
      <div class="modal-roles__label-wrapper">
        <div class="modal-roles__label">Наименование:</div>

        <YInput
          v-model="state.form.name"
          class="modal-roles__input minor"
          placeholder="Например: Слесарь"
          @change="checkNameExistingHandle"
          data-tour-id="ModalRoles-Field-NaprimerSlesar-1"
        />
      </div>

      <div class="modal-roles__label-wrapper">
        <div class="modal-roles__sub-title">Описание роли</div>

        <YTextarea
          v-model="state.form.description"
          class="modal-roles__textarea minor"
          placeholder="Введите описание"
          data-tour-id="ModalRoles-Field-VvediteOpisanie-2"
        />
      </div>
    </template>

    <template #bottom>
      <div
        class="modal-roles__buttons"
        data-testid="modalRoles-Content-Buttons"
      >
        <YButton
          data-testid="modalRoles-Content-Button-1"
          type="outline"
          autofocus
          @click="handleCancel"
          data-tour-id="ModalRoles-Button-Otmenit-1"
        >
          Отменить
        </YButton>
        <YButton
          v-permission-disabled="savePermission"
          data-testid="modalRoles-Content-Button-2"
          @click="handleAction"
          data-tour-id="ModalRoles-Button-Sohranit-2"
        >
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalRolesTour } from './modal-roles.tour';
/**
 * [TemplateDiscovery]:
 * /settings/dolznuser Должности сотрудников
 * [DiscoveryConditions]:
 * Кликнул на "Добавить" или "Редактировать"
 */

import {
  IModalAddRolesEmit,
  IModalAddRolesProps
} from '@/components/DolznUser/interfaces/interfaces';
import { useRolesStore } from '@/stores/roles';
import { ActionsEnum } from '@/layouts/enums/enums';
import ModalRight from '@/UI/ModalRight.vue';
import { checkNameExistingHandleUtilit, showMessage } from '@/utils';
import { computed, reactive, watch } from 'vue';
import { SETTINGS_POSITIONS_PERMISSIONS } from '@/utils/permissions/permission-policies';

const roleStore = useRolesStore();

const props = defineProps<IModalAddRolesProps>();
const emit = defineEmits<IModalAddRolesEmit>();

const titleLabel = computed(() =>
  props.parametrs.type === ActionsEnum.create ? 'Добавление' : 'Редактирование'
);

/** Разрешение сохранения соответствует режиму открытия модального окна. */
const savePermission = computed(() =>
  props.parametrs.type === ActionsEnum.create
    ? SETTINGS_POSITIONS_PERMISSIONS.create
    : SETTINGS_POSITIONS_PERMISSIONS.update
);

const state = reactive<{
  form: {
    name: string;
    description: string;
  };
  hashObjet: any;
}>({
  hashObjet: {},
  form: {
    description: '',
    name: ''
  }
});

watch(
  () => props.open,
  () => {
    const isUpdate = props.parametrs.type === ActionsEnum.update;
    if (props.parametrs.role && isUpdate) {
      const role = props.parametrs.role;
      state.form = {
        description: role.description,
        name: role.name
      };
    }

    if (props.open) {
      state.form.name = isUpdate ? props.parametrs.role.name || '' : '';
      state.form.description = isUpdate
        ? props.parametrs.role.description || ''
        : '';
    } else {
      state.hashObjet = {};
    }
  }
);

const checkNameExistingHandle = async (): Promise<boolean> => {
  const result = await checkNameExistingHandleUtilit(
    state.form.name,
    state.hashObjet,
    () =>
      roleStore.checkNameExisting({
        name: state.form.name
      }),
    props.parametrs?.role?.id
  );

  return result;
};

const handleCancel = (): void => {
  emit('unmount-cancel');
};

const handleAction = async (): Promise<void> => {
  if (state.form.name.length < 2) {
    showMessage('', 'Слишком короткое наименование', 'w');
    return;
  }
  const result = await checkNameExistingHandle();

  if (result) {
    emit('unmount-action', state.form);
    emit('unmount-cancel');
  }
};

const { startThisTour } = useTour('modal-roles-tour', modalRolesTour);
</script>

<style scoped>
.modal-roles__label-wrapper {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.modal-roles__sub-title {
  font-size: 18px;
}
.modal-roles__textarea :deep(textarea.input-yui-kit__input) {
  height: 127px;
}

.modal-roles__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
</style>
