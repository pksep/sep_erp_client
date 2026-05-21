<template>
  <ModalRight
    class="exception-modal"
    width="587px"
    :open="open"
    @unmount-close="unmountClose"
  >
    <template #title> {{ titleLabel }} </template>

    <template #default>
      <div class="exception-modal__content">
        <div class="exception-modal__row">
          <div class="exception-modal__label">Поле:</div>

          <YDropdown class="exception-modal__dropdown" :options />
        </div>

        <div class="exception-modal__row">
          <div class="exception-modal__label">Исключение:</div>

          <YInput
            v-model="state.value"
            class="exception-modal__input"
            placeholder="Введите исключение"
          />
        </div>
      </div>
    </template>

    <template #bottom>
      <div class="exception-modal__buttons">
        <YButton class="exception-modal__button"> Отменить </YButton>

        <YButton class="exception-modal__button"> Сохранить </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import {
  IExceptionModalEmit,
  IExceptionModalProps
} from '@/components/Exception/interface';
import { IOption } from '@/components/interface';
import ModalRight from '@/UI/ModalRight.vue';
import { ModeInteractionEnum } from '@/utils/enums';
import { EnumExclusionType } from '@pksep/zod-shared';
import { computed, reactive } from 'vue';

defineOptions({
  name: 'ModalException'
});

const emit = defineEmits<IExceptionModalEmit>();

const props = withDefaults(defineProps<IExceptionModalProps>(), {
  dataTestid: 'ExceptionModal',
  open: false
});

const state = reactive<{
  value: string;
  exceptionType: EnumExclusionType;
}>({
  exceptionType: EnumExclusionType.disignation,
  value: ''
});

const titleLabel = computed(() => {
  if (props.mode === ModeInteractionEnum.create) return 'Создание исключения';

  return 'Редактирование исключения';
});

const options = computed<IOption<EnumExclusionType>[]>(() => [
  {
    key: EnumExclusionType.disignation,
    value: 'Обозначение',
    disabled: false
  },
  {
    key: EnumExclusionType.article,
    value: 'Артикул',
    disabled: false
  }
]);

const unmountClose = (): void => {
  emit('unmount-close');
};
</script>

<style scoped>
.exception-modal {
}
.exception-modal__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.exception-modal__row {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.exception-modal__label {
}

.exception-modal__ {
}

.exception-modal__input {
}

.exception-modal__buttons {
}

.exception-modal__button {
}
</style>
