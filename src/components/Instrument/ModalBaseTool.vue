<template>
  <BaseModal
    v-model="state.instrumentList"
    title="Добавление Инструмента"
    :data-testid="props.dataTestid"
    :data-tour-id="props.open ? 'ModalBaseTool-Main' : undefined"
    :get-one="props.getOne"
    :is-disabled-add="state.isDisabled"
    :list="state.instrumentList"
    :open-modal="props.open"
    @response="response"
    @unmount="closeModal"
  >
    <template #title="{ title }">
      <BaseTitle
        class="modal-base-tool__title"
        :data-testid="`${props.dataTestid}-Title`"
        @unmount-support="startThisTour"
      >
        {{ title }}
      </BaseTitle>
    </template>

    <TableInstrumentList
      ref="tableInstrument"
      no-filter
      :instance-type-index="props.typeInstrument"
      @unmount-set="unmountSetAttachment"
    />
  </BaseModal>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalBaseToolTour } from './modal-base-tool.tour';
import { watch, reactive, ref } from 'vue';
import BaseModal from '@/layouts/BaseModal.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import TableInstrumentList from './TableInstrumentList.vue';
import type {
  IModalBaseToolProps,
  ITableInstrumentListRef
} from '@/components/Instrument/interfaces/interfaces';

const emits = defineEmits(['unmount-close', 'unmount-response']);

const props = withDefaults(defineProps<IModalBaseToolProps>(), {
  typeInstrument: 0
});

const tableInstrument = ref<ITableInstrumentListRef | null>(null);

const state = reactive({
  isDisabled: true,
  instrumentList: [],
  instrumentListId: []
});

/** Добавляет выбранный по id инструмент из уже загруженной таблицы. */
const unmountSetAttachment = (id: number | null): void => {
  // Повторный клик не создаёт выбор без id.
  if (id === null) return;

  // Получаем запись из строк таблицы без отдельного запроса.
  const entity = tableInstrument.value?.getInstrumentById(id);
  if (!entity) return;

  // Сохраняем существующее добавление записи в список модального окна.
  state.isDisabled = false;
  state.instrumentList = [...state.instrumentList, entity];
};

const response = (list: unknown[]): void => {
  if (props.getOne) {
    emits('unmount-response', list[0]);
  } else {
    emits('unmount-response', list);
  }
  closeModal();
};

const closeModal = (): void => {
  state.isDisabled = true;
  emits('unmount-close');
};

watch(
  () => props.open,
  () => {
    if (props.listInstrument) {
      state.instrumentList = props.listInstrument;
      props.listInstrument.forEach(el => {
        state.instrumentListId.push(el.id);
      });
    }
  }
);

const { startThisTour } = useTour('modal-base-tool-tour', modalBaseToolTour);
</script>

<style scoped>
.modal-base-tool__title {
  --base-title-font-size: 20px;
  margin-bottom: 5px;

  & :deep(.base-title__title) {
    line-height: normal;
  }
}

:deep(.base-modal__section__tables) {
  display: grid;
}
</style>
