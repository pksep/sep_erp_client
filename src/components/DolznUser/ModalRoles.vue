<template>
  <ModalRight class="modal-roles" width="587px" @unmount-close="handleCancel">
    <template #title>{{ titleLabel }} должности</template>

    <template #default>
      <div class="modal-roles__label-wrapper">
        <div class="modal-roles__label">Наименование:</div>

        <YInput
          v-model="form.name"
          placeholder="Например: Слесарь"
          class="modal-roles__input minor"
        />
      </div>

      <div class="modal-roles__label-wrapper">
        <div class="modal-roles__sub-title">Описание роли</div>

        <YTextarea
          v-model="form.description"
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
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import { computed, onMounted, ref } from 'vue';

const props = defineProps<IModalAddRolesProps>();
const emit = defineEmits<IModalAddRolesEmit>();

const form = ref<{ name: string; description: string }>({
  description: '',
  name: ''
});

const titleLabel = computed(() =>
  props.parametrs.type === 'create' ? 'Добавление' : 'Редактирование'
);

const handleCancel = (): void => {
  emit('unmount-cancel');
};

const handleAction = (): void => {
  if (form.value.name.length < 2) {
    showMessage('', 'Слишком короткое наименование', 'w');
    return;
  }

  emit('unmount-action', form.value);
  emit('unmount-cancel');
};

onMounted(() => {
  if (props.parametrs.role && props.parametrs.type === 'edit') {
    const role = props.parametrs.role;
    form.value = {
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
