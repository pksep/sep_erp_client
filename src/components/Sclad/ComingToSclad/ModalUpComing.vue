<template>
  <WaybillTemplateModal
    v-bind="props"
    width="1255px"
    class="modal-up-coming"
    id="modal-up-coming"
    is-edit
    :description="state.description"
    :documents="state.documents"
    @unmount-close="unmountClose"
    @unmount-description="unmountDescription"
    @unmount-documents="unmountDocuments"
  >
    <template #title> Накладная {{ state.waybill?.name }}</template>

    <template #default>
      <div id="modal-up-coming__content" class="modal-up-coming__content">
        <div class="modal-up-coming__main">
          <p class="modal-up-coming__provider-label">
            <span class="modal-up-coming__provider-title"> Поставщик: </span>

            <span class="modal-up-coming__provider">
              {{ state.waybill.type_сoming }}
            </span>
          </p>

          <div class="modal-up-coming__block">
            <div class="modal-up-coming__block">
              <div class="modal-up-coming__block-title">Выбранные позиции</div>

              <UpComingTable
                :items="props.order.product"
                class="modal-up-coming__table"
              />
            </div>
          </div>
        </div>
      </div>
    </template>

    <template #bottom>
      <div class="modal-up-coming__buttons">
        <div class="modal-up-coming__buttons-block"></div>

        <div class="modal-up-coming__buttons-block">
          <YButton
            class="modal-up-coming__button"
            type="outline"
            @click="unmountClose"
          >
            Отменить
          </YButton>

          <YButton class="modal-up-coming__button" @click="handleSave">
            Сохранить
          </YButton>
        </div>

        <div class="modal-up-coming__buttons-block">
          <YButton
            class="modal-up-coming__button modal-up-coming__button_printer"
            type="outline"
            @click="handlePrint"
          >
            <template #left-icon>
              <YIcon
                class="modal-up-coming__icon"
                name="printer"
                width="16"
                height="16"
              />
            </template>

            <template #default> Печать </template>
          </YButton>
        </div>
      </div>
    </template>
  </WaybillTemplateModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Приход на склад от поставщика и производства
 * [DiscoveryConditions]:
 *  Двойной клик на строку накладной
 */

import { reactive, toRaw, watch } from 'vue';
import {
  IModalUpComingEmit,
  IModalUpComingProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { useWaybillsStore } from '@/stores/waybills';
import UpComingTable from '@/components/Sclad/ComingToSclad/UpComingTable.vue';
import printJS from 'print-js';
import { ModelDocuments, ModelWaybill } from '@sep-erp-server/zod-shared';
import { isEqual } from 'lodash';
import { showMessage } from '@/utils';
import WaybillTemplateModal from '@/components/Sclad/ComingToSclad/WaybillTemplateModal.vue';

const waybillsStore = useWaybillsStore();

const props = withDefaults(defineProps<IModalUpComingProps>(), {});
const emit = defineEmits<IModalUpComingEmit>();

const state = reactive<{
  docFiles: number[];
  oldDocuments: ModelDocuments[];
  documents: ModelDocuments[];
  waybill: ModelWaybill | null;
  description: string;
  loader: boolean;
}>({
  docFiles: [],
  oldDocuments: [],
  documents: [],

  waybill: null,

  description: '',

  loader: false
});

const unmountClose = (): void => {
  emit('unmount-close');
};

const unmountDescription = (value: string): void => {
  state.description = value;
};

const unmountDocuments = (documents: ModelDocuments[]): void => {
  state.documents = documents;
};

const handlePrint = (): void => {
  printJS({
    printable: 'modal-up-coming__content',
    type: 'html',
    targetStyles: ['*']
  });
};

/**
 * Обрабатывает событие сохранения
 */
const handleSave = async (): Promise<void> => {
  state.loader = true;
  const resDocuments = await saveDocuments();
  const resWaybill = await updateWaybill();
  state.loader = false;

  showResMessage(resDocuments, resWaybill);

  emit('unmount-close');
};

const showResMessage = (documents: null | void, waybill: null | void): void => {
  let error = '';
  if (documents === null && waybill === null) {
    showMessage('', 'Ошибка сохранения данных', 'e');
    return;
  }

  if (documents === null) {
    error = 'Ошибка сохранения документов';
  }

  if (waybill === null) {
    error = 'Ошибка сохраения накладной';
  }

  if (error) {
    showMessage('', error, 'w');
    return;
  }

  showMessage('', 'Накладная обновлена', 's');
};

/**
 * Сохраняет выбранные документы для данной накладной
 */
const saveDocuments = async (): Promise<void | null> => {
  // Если не было изменений в файлах, то не отправляем запрос

  if (isEqual(state.oldDocuments, state.documents)) return;

  const documentsId = state.documents.map(document => document.id);

  const res = await waybillsStore.fetchAttachFileToWaybill({
    waybillId: state.waybill.id,
    documentsId
  });

  if (res !== null) {
    state.waybill.documents = state.documents;
    waybillsStore.updateWaybill(state.waybill);
  }

  return res;
};

/**
 * Обновляет накладную
 * в частности описание
 */
const updateWaybill = async (): Promise<void | null> => {
  const res = await waybillsStore.fetchUpdateWaybill({
    waybillId: state.waybill.id,
    description: state.description
  });

  if (res === null) return null;
};

/**
 * Старая функция
 */
const editVariable = (): void => {
  state.description = state.waybill.description;
};

/**
 * Инициализирует накладную из props
 */
const initOrder = async (): Promise<void> => {
  if (props.order) state.waybill = props.order;
  else if (props.waybill_id) {
    const waybill = await waybillsStore.fetchWaybillById(props.waybill_id);
    state.loader = false;

    state.waybill = waybill;
  }

  if (state.waybill) {
    // клонируем документы, чтобы не было ошибок из-за связей
    const clonedDocuments = structuredClone(toRaw(state.waybill.documents));
    state.documents = clonedDocuments;
    state.oldDocuments = clonedDocuments;
  }

  editVariable();
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      state.loader = true;
      if (!props.order && !props.waybill_id) {
        state.loader = false;
      }

      await initOrder();

      state.loader = false;
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.table-scroll {
  height: 450px;
  overflow: auto;
}
input[type='number'] {
  width: 50px;
}
.textarea {
  margin: 10px;
  width: 48%;
  height: 120px;
}
.header_block * {
  margin-left: 5px;
}
label {
  margin: 0px;
  padding: 0px;
  user-select: none;
}
.header_block input[type='checkbox'] {
  width: max-content;
}
.btn-file {
  color: black;
  background: #d3d3d3;
  padding: 6px;
  font-weight: normal;
  font-size: 16px;
  cursor: pointer;
}
.header_block > div > p > input {
  width: 80%;
}
.header_block > div > p {
  width: 74%;
}
.header_block > div {
  display: flex;
  width: 74%;
  align-items: center;
  margin: 0px;
}
.block {
  margin-bottom: 10px;
}
table {
  width: 100%;
}
.two_header * {
  margin: 4px;
}
.two_header input {
  width: 23%;
}
.two_header p {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 50vw;
}
.left-block-modal {
  width: 50vw;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 50vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 50vw;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 50vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 50vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}

/* /////////////// */

.modal-up-coming {
}
.modal-up-coming__content,
.modal-up-coming__block,
.modal-up-coming__main {
  display: flex;
  flex-direction: column;
}

.modal-up-coming__main {
  gap: 15px;
}

.modal-up-coming__content {
  gap: 20px;
}

.modal-up-coming__provider-label {
  margin: 0;
  display: flex;
  gap: 10px;

  color: var(--blue1);
  font-size: 18px;
}

.modal-up-coming__provider-title {
}

.modal-up-coming__provider {
  color: var(--black2);
}

.modal-up-coming__block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.modal-up-coming__content-wrapper {
  padding: 15px;
  border-radius: 5px;
  background-color: var(--blue15);
  --background-attachment: var(--blue15);
}

:deep(.modal-up-coming__content-wrapper label.dnd-yui-kit__label) {
  --background: var(--white);
}

.modal-up-coming__block-title {
  font-size: 18px;
  color: var(--black);
}

.modal-up-coming__table {
  max-height: 30vh;
}
.modal-up-coming__buttons,
.modal-up-coming__buttons-block {
  display: flex;
  justify-content: center;
  gap: 15px;
}

.modal-up-coming__buttons-block {
  flex: 1 1 0;
}

.modal-up-coming__buttons-block:last-child {
  justify-content: flex-end;
}

button.modal-up-coming__button {
  gap: 10px;
  padding: 15.5px 13px;
}

.modal-up-coming__row {
  display: flex;
  gap: 15px;
}

.modal-up-coming__row > * {
  width: 510px;
}
</style>
