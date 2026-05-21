<template>
  <ModalRight class="exception-modal">
    <template #title> {{ titleLabel }} </template>

    <template #default>
      <div class="exception-modal__content">
        <div class="exception-modal__row">
          <div class="exception-modal__label">Поле:</div>

          <div class="exception-modal__"></div>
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
import { IExceptionModalProps } from '@/components/Exception/interface';
import ModalRight from '@/UI/ModalRight.vue';
import { ModeInteractionEnum } from '@/utils/enums';
import { EnumExclusionType } from '@pksep/zod-shared';
import { computed, reactive } from 'vue';

defineOptions({
  name: 'ExceptionModal'
});

const props = withDefaults(defineProps<IExceptionModalProps>(), {
  dataTestid: 'ExceptionModal'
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
</script>

<style scoped></style>
