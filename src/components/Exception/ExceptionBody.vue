<template>
  <div class="exception-body" :data-testid>
    <div class="exception-body__title" :data-testid="`${dataTestid}-Title`">
      {{ titleLabel }}
    </div>

    <ExceptionTable
      class="exception-body__table"
      :data-testid="`${dataTestid}-Table`"
      :items="stateTable.items"
      :type
      @unmount-scroll="callPagination"
    />

    <div class="exception-body__buttons" :data-testid="`${dataTestid}-Buttons`">
      <YButton
        class="exception-body__button"
        size="small"
        :data-testid="`${dataTestid}-Buttons-Create`"
        @click="handleClickCreateExecution"
      >
        Создать
      </YButton>

      <YButton
        class="exception-body__button"
        size="small"
        :data-testid="`${dataTestid}-Buttons-Edit`"
        :disabled="disabledAction"
      >
        Редактировать
      </YButton>

      <YButton
        class="exception-body__button"
        size="small"
        :data-testid="`${dataTestid}-Buttons-Delete`"
        :disabled="disabledAction"
      >
        Удалить
      </YButton>
    </div>

    <ModalException
      :mode="state.modeExceptionModal"
      :open="state.isShowExceptionModal"
      @unmount-close="unmountCloseModal"
    />
  </div>
</template>

<script setup lang="ts">
import ExceptionTable from '@/components/Exception/ExceptionTable.vue';
import useExceptionTable from '@/components/Exception/extension/use-exception-table';
import { IExceptionBodyProps } from '@/components/Exception/interface';
import ModalException from '@/components/Exception/ModalException.vue';
import { showMessage } from '@/utils';
import { ModeInteractionEnum } from '@/utils/enums';
import { isClientError } from '@pksep/reqi';
import { IzdType } from '@pksep/zod-shared';
import { computed, onMounted, onUnmounted, reactive } from 'vue';

defineOptions({
  name: 'ExceptionBody'
});

const props = withDefaults(defineProps<IExceptionBodyProps>(), {
  dataTestid: 'ExceptionBody'
});

const {
  fetchExceptions,
  state: stateTable,
  callPagination,
  clearData
} = useExceptionTable(props.type);

const state = reactive<{
  selectedId: number | number;
  isShowExceptionModal: boolean;
  modeExceptionModal: ModeInteractionEnum;
}>({
  selectedId: null,
  isShowExceptionModal: false,
  modeExceptionModal: ModeInteractionEnum.create
});

const disabledAction = computed(() => {
  return !state.selectedId;
});

const titleLabel = computed(() => {
  switch (props.type) {
    case IzdType.cbed:
      return 'Сборки';

    case IzdType.detal:
      return 'Детали';

    case IzdType.product:
      return 'Изделия';

    default:
      return 'Материалы';
  }
});

const unmountCloseModal = (): void => {
  state.isShowExceptionModal = false;
};

const handleClickCreateExecution = (): void => {
  state.modeExceptionModal = ModeInteractionEnum.create;
  state.isShowExceptionModal = true;
};

onMounted(() => {
  try {
    stateTable.isLoading = true;
    fetchExceptions();
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    stateTable.isLoading = false;
  }
});

onUnmounted(() => {
  clearData();
});
</script>

<style scoped>
.exception-body {
  display: flex;
  flex-direction: column;
  gap: 15px;

  padding: 15px;

  background-color: var(--white);

  border-radius: 5px;
}
.exception-body__title {
  color: var(--text-color);
  font-size: 18px;
}

.exception-body__table {
}

.exception-body__buttons {
  align-self: flex-end;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.exception-body__button {
}
</style>
