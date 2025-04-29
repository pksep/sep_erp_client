<template>
  <ModalRight class="modal-roles" width="587px" @unmount-close="handleCancel">
    <template #title>{{ titleLabel }} должности</template>

    <template #default>
      <div class="modal-roles__label-wrapper">
        <div class="modal-roles__label">Наименование:</div>

        <YInput
          @change="checkNameExistingHandle"
          v-model="state.form.name"
          placeholder="Например: Слесарь"
          class="modal-roles__input minor"
        />
      </div>

      <div class="modal-roles__label-wrapper">
        <div class="modal-roles__sub-title">Описание роли</div>

        <YTextarea
          v-model="state.form.description"
          placeholder="Введите описание"
          class="modal-roles__textarea minor"
        />
      </div>
    </template>

    <template #bottom>
      <div
        class="modal-roles__buttons"
        data-testid="modalRoles-Content-Buttons"
      >
        <YButton
          autofocus
          type="outline"
          @click="handleCancel"
          data-testid="modalRoles-Content-Button-1"
        >
          Отменить
        </YButton>
        <YButton
          @click="handleAction"
          data-testid="modalRoles-Content-Button-2"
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
 * /settings/dolznuser Должности сотрудников
 * [DiscoveryConditions]:
 * Кликнул на "Добавить" или "Редактировать"
 */

import {
  IModalAddRolesEmit,
  IModalAddRolesProps
} from '@/components/DolznUser/interfaces/interfaces';
import { useRolesStore } from '@/stores/roles';
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import { sha256 } from 'js-sha256';
import { computed, onMounted, reactive } from 'vue';

const roleStore = useRolesStore();

const props = defineProps<IModalAddRolesProps>();
const emit = defineEmits<IModalAddRolesEmit>();

const titleLabel = computed(() =>
  props.parametrs.type === 'create' ? 'Добавление' : 'Редактирование'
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

const checkNameExistingHandle = async (): Promise<boolean> => {
  const hash = sha256(state.form.name);
  let roleThisSameNameId;
  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    roleThisSameNameId = state.hashObjet[hash];
  } else {
    roleThisSameNameId = await roleStore.checkNameExisting({
      name: state.form.name
    });
    state.hashObjet[hash] = roleThisSameNameId;
  }
  if (
    (props.parametrs?.id !== roleThisSameNameId || !props.parametrs?.id) &&
    roleThisSameNameId
  ) {
    showMessage('', 'Сущность с данным наименованием уже существует', 'w');
    return false;
  }
  return true;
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

onMounted(() => {
  if (props.parametrs.role && props.parametrs.type === 'edit') {
    const role = props.parametrs.role;
    state.form = {
      description: role.description,
      name: role.name
    };
  }
});
</script>

<style scoped>
.modal-roles__label-wrapper {
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: #181818;
}

.modal-roles__label {
}

.modal-roles__sub-title {
  font-size: 18px;
  color: #000000;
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
