<template>
  <ModalRight
    class="modal-instrument"
    :data-testid="dataTestid"
    width="589px"
    @unmount-close="handleCancel"
  >
    <template #title>
      {{ labelAction }} {{ labelType }} инструмента или оснастки
    </template>

    <template #default>
      <div
        class="modal-instrument__content"
        data-testid="ModalAddEditInstrument-Content"
      >
        <div
          v-if="props.parametrs.parent"
          class="modal-instrument__type"
          data-testid="ModalAddEditInstrument-Content-Type"
        >
          <span
            class="modal-instrument__span"
            data-testid="ModalAddEditInstrument-Content-Type-Span"
          >
            Тип:
          </span>
          {{ props.parametrs.parent.name }}
        </div>

        <div
          class="modal-instrument__label"
          data-testid="ModalAddEditInstrument-Content-Label"
        >
          <div
            class="modal-instrument__label-text"
            data-testid="ModalAddEditInstrument-Content-LabelText"
          >
            Наименование:
          </div>

          <YInput
            placeholder="Введите наименование"
            class="minor"
            v-model="nameInstrument"
          />
        </div>

        <div v-if="!props.parametrs.parent" class="modal-instrument__row">
          <div class="modal-instrument__label-radio">
            <div class="modal-instrument__name">Инструмент</div>

            <YRadio
              class="modal-instrument__radio"
              name="instance"
              v-model="instanceType"
              :value="InstansTypeInstrument.tools"
            />
          </div>

          <div class="modal-instrument__label-radio">
            <div class="modal-instrument__name">Оснастка</div>

            <YRadio
              name="instance"
              class="modal-instrument__radio"
              v-model="instanceType"
              :value="InstansTypeInstrument.accessories"
            />
          </div>

          <div class="modal-instrument__label-radio">
            <div class="modal-instrument__name">Мерительный инструмент</div>

            <YRadio
              name="instance"
              class="modal-instrument__radio"
              v-model="instanceType"
              :value="InstansTypeInstrument.measuringTools"
            />
          </div>
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        v-if="hasAcess"
        class="modal-instrument__buttons"
        data-testid="ModalAddEditInstrument-Content-Buttons"
      >
        <YButton
          autofocus
          type="outline"
          @click="handleCancel"
          data-testid="ModalAddEditInstrument-Content-Buttons-Button-1"
          >Отменить</YButton
        >
        <YButton
          @click="handleSave"
          data-testid="ModalAddEditInstrument-Content-Buttons-Button-2"
        >
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth';
import { computed, ref } from 'vue';
import {
  IModalAddEditInstrumentProps,
  IModalTypeEmit
} from '@/components/Instrument/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { InstansTypeInstrument } from '@sep-erp-server/zod-shared';
import { showMessage } from '@/utils';

defineOptions({
  name: 'ModalAddEditInstrument'
});
const authStore = useAuthStore();

const props = defineProps<IModalAddEditInstrumentProps>();
const emit = defineEmits<IModalTypeEmit>();

const nameInstrument = ref<string>(props.parametrs?.data?.name || '');
const instanceType = ref<InstansTypeInstrument>(
  props.parametrs?.data?.instance_type || InstansTypeInstrument.tools
);

const labelAction = computed(() => {
  let label: 'Создание' | 'Редактирование' = 'Создание';
  if (props.parametrs?.type !== 'create') label = 'Редактирование';
  return label;
});
const labelType = computed(() => {
  let label: 'типа' | 'подтипа' = 'типа';
  if (props.parametrs.parent) label = 'подтипа';
  return label;
});
const hasAcess = computed(() =>
  authStore.hasRoleAccess('baseTools', 'changeEverything')
);

const handleCancel = (): void => {
  emit('unmount-close');
};

const handleSave = (): void => {
  if (nameInstrument.value.length < 3) {
    showMessage('', 'Слишком короткое наименование', 'w');
    return;
  }

  emit('unmount-action', {
    action: props.parametrs.type,
    instance_type: instanceType.value,
    name: nameInstrument.value,
    type: props.parametrs.instrument
  });
  emit('unmount-close');
};
</script>

<style scoped>
.modal-instrument__content,
.modal-instrument__label,
.modal-instrument__radios {
  display: flex;
  flex-direction: column;
}

.modal-instrument__content {
  gap: 20px;
}

.modal-instrument__label {
  gap: 10px;
}

.modal-instrument__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.modal-instrument__type {
  font-size: 18px;
}

.modal-instrument__span {
  color: var(--blue1);
}

.modal-instrument__row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.modal-instrument__label-radio {
  display: flex;
  gap: 10px;
  align-items: center;

  font-size: 16px;
}
</style>
