<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="modal-tech-process right-menu-modal"
  >
    <h3 class="modal-tech-process__title">Технологический процесс</h3>
    <section class="modal-tech-process__table">
      <div class="table-yui-kit__border">
        <table class="table-yui-kit" id="operation-table">
          <thead>
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored" width="5%"></th>
              <th class="table-yui-kit__th colored" width="5%">№</th>
              <th class="table-yui-kit__th colored" width="20%">
                Наименование операции
              </th>
              <th class="table-yui-kit__th colored" width="15%">
                Подготовительное время, н.м.
              </th>
              <th class="table-yui-kit__th colored" width="15%">
                Вспомогательное время, н.м.
              </th>
              <th class="table-yui-kit__th colored" width="15%">
                Основное время, н.м.
              </th>
              <th class="table-yui-kit__th colored" width="15%">
                Требуемое оборудование
              </th>
              <th class="table-yui-kit__th colored" width="15%">
                Требуемый инструмент
              </th>
              <th class="table-yui-kit__th colored" width="10%">Оснастка</th>
              <th class="table-yui-kit__th colored" width="15%">
                Мерительный инструмент
              </th>
            </tr>
          </thead>

          <Draggable
            :list="state.allOperationNewList"
            group="operations"
            item-key="id"
            tag="tbody"
            handle=".drag-handle"
            class="table-yui-kit__body"
            :move="checkMove"
          >
            <template #item="{ element: operation, index: inx }">
              <tr
                @click="() => handleSelect(operation)"
                :class="[
                  'table-yui-kit__tr',
                  { active: state.selectedOperation?.id === operation.id }
                ]"
              >
                <td
                  class="table-yui-kit__td table-yui-kit__td-center drag-handle"
                >
                  <YIcon name="move" color="var(--grey4)" />
                </td>
                <td class="table-yui-kit__td table-yui-kit__td-center">
                  {{ inx + 1 }}
                </td>
                <td class="table-yui-kit__td">
                  {{ operation.full_name }}
                </td>
                <td class="table-yui-kit__td table-yui-kit__td-center">
                  {{ operation.preTime }}
                </td>
                <td class="table-yui-kit__td table-yui-kit__td-center">
                  {{ operation.helperTime }}
                </td>
                <td class="table-yui-kit__td table-yui-kit__td-center">
                  {{ operation.mainTime }}
                </td>
                <td class="table-yui-kit__td align-start">
                  <div v-if="operation.eqList" class="attachment_links">
                    <p
                      class="attachment_link"
                      v-for="attachment in JSON.parse(operation.eqList)"
                      :key="attachment.id"
                      @click.stop="
                        openItemModal(
                          attachment.id,
                          ActionEntityTypes.equipment
                        )
                      "
                    >
                      {{ attachment.name }}
                    </p>
                  </div>
                </td>
                <td class="table-yui-kit__td align-start">
                  <div v-if="operation.instrumentList" class="attachment_links">
                    <p
                      class="attachment_link"
                      v-for="attachment in JSON.parse(operation.instrumentList)"
                      :key="attachment.id"
                      @click.stop="
                        openItemModal(
                          attachment.id,
                          ActionEntityTypes.instrument
                        )
                      "
                    >
                      {{ attachment.name }}
                    </p>
                  </div>
                </td>
                <td class="table-yui-kit__td align-start">
                  <div
                    v-if="operation.instrumentOsnList"
                    class="attachment_links"
                  >
                    <p
                      class="attachment_link"
                      v-for="attachment in JSON.parse(
                        operation.instrumentOsnList
                      )"
                      :key="attachment.id"
                      @click.stop="
                        openItemModal(
                          attachment.id,
                          ActionEntityTypes.instrument
                        )
                      "
                    >
                      {{ attachment.name }}
                    </p>
                  </div>
                </td>
                <td class="table-yui-kit__td align-start">
                  <div
                    v-if="operation.instrumentMerList"
                    class="attachment_links"
                  >
                    <p
                      v-for="attachment in JSON.parse(
                        operation.instrumentMerList
                      )"
                      :key="attachment.id"
                      @click.stop="
                        openItemModal(
                          attachment.id,
                          ActionEntityTypes.instrument
                        )
                      "
                    >
                      {{ attachment.name }}
                    </p>
                  </div>
                </td>
              </tr>
            </template>
          </Draggable>
        </table>
      </div>
      <div class="modal-tech-process__table-btns">
        <YButton @click="openCreateInformation" size="small">
          <template #left-icon>
            <YIcon width="16" height="16" name="plus" />
          </template>
          Добавить операцию
        </YButton>
        <YButton
          @click="openUpdateInformation"
          :disabled="!state.selectedOperation?.id"
          size="small"
        >
          <template #left-icon>
            <YIcon width="16" height="16" name="editing" />
          </template>
          Редактировать
        </YButton>
        <YButton
          :disabled="
            !state.selectedOperation?.id ||
            (state.selectedOperation?.idx === 1 &&
              props.entityType !== IzdType.detal)
          "
          size="small"
          @click="state.banDialogOpen = true"
        >
          <template #left-icon>
            <YIcon width="16" height="16" name="archive" />
          </template>
          Архив
        </YButton>
      </div>
    </section>

    <section class="modal-tech-process__documents">
      <div
        class="modal-tech-process__documents-media"
        v-if="state.documents?.length"
      >
        <h4 class="modal-tech-process__heading">Медиа файлы</h4>
        <AttachFileComponent v-model="state.documents" />
      </div>
      <div class="modal-tech-process__textarea">
        <h4 class="modal-tech-process__heading">Описание / примечание</h4>
        <YTextarea
          class="initial"
          maxlength="250"
          v-model="state.description"
          placeholder="Введите примечание"
        />
        <YButton @click="openHistory" type="outline" size="small"
          >История изменений</YButton
        >
      </div>
    </section>

    <div class="modal-tech-process__section-btns">
      <YButton @click="closeModal" type="outline">Отменить</YButton>
      <YButton type="outline" class="print-button" @click="printPage">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="printer" />
        </template>
        Печать
      </YButton>
      <YButton v-if="state.hasAcess" @click="saveTechProcess">
        Сохранить
      </YButton>
    </div>

    <ModalInstrumentInformation
      v-if="
        !!state.showItemId &&
        state.showItemType === ActionEntityTypes.instrument
      "
      :id="state.showItemId"
      @unmount="closeItemModal"
    />

    <ModalInformation
      v-if="
        !!state.showItemId && state.showItemType === ActionEntityTypes.equipment
      "
      :id="state.showItemId"
      @unmount="closeItemModal"
    />

    <ModalAddOperation
      v-if="state.operationShow"
      :operation="state.selectedOperation"
      :entity-type="props.entityType"
      @close="state.operationShow = false"
    />
    <ModalHistoryAction
      v-if="state.historyShow"
      :open="state.historyShow"
      :object-id="props.techProcessId"
      @close="state.historyShow = false"
      :type="ActionEntityTypes.tech_process"
      :name="[]"
    />

    <BanDialog
      :dialogOpen="state.banDialogOpen"
      :name="state.selectedOperation?.full_name"
      @ban="banned"
      @cancel="state.banDialogOpen = false"
    />
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /detal/add База деталей - Добавить деталь
 * [DiscoveryConditions]:
 * Кликнул на кнопок Технологический процесс
 */

import { showMessage } from '@/utils/';
import { isEmpty } from 'lodash';
import {
  ActionEntityTypes,
  IzdType,
  ModelOperation
} from '@sep-erp-server/zod-shared';
import Draggable from 'vuedraggable';
import { computed, onMounted, reactive, onUnmounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useOperationStore } from '@/stores/operation';
import { useTechProcess } from '@/stores/techprocess';
import { IModalTechProcessProps } from '@/components/BaseDetal/interfaces/interfaces';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import ModalAddOperation from '@/components/BaseDetal/ModalAddOperation.vue';
import BanDialog from '@/UI/BanDialog.vue';
import print from 'print-js';
import ModalInstrumentInformation from '@/components/Instrument/ModalInstrumentInformation.vue';
import ModalInformation from '@/components/Equipment/ModalInformation';

type typeOfItem = ActionEntityTypes | null;

const techProcessStore = useTechProcess();
const authStore = useAuthStore();
const operationStore = useOperationStore();

const emits = defineEmits(['unmount', 'close']);

const props = withDefaults(defineProps<IModalTechProcessProps>(), {});

const state = reactive({
  docFiles: [],
  operationShow: false,
  historyShow: false,
  banDialogOpen: false,
  openModal: false,
  showItemId: null,
  showItemType: null as typeOfItem,
  formData: null,
  selectedOperation: null,
  description: '',
  documents: props.documents,

  allOperationNewList: computed(() => operationStore.allOperationNewList),
  getTypeOperations: computed(() => operationStore.getTypeOperations),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  )
});

const openItemModal = (id: number, type: ActionEntityTypes) => {
  state.showItemId = id;
  state.showItemType = type;
};

const closeItemModal = () => {
  state.showItemId = null;
  state.showItemType = null;
};

const handleSelect = (operation: ModelOperation) => {
  state.selectedOperation =
    operation.id === state.selectedOperation?.id ? null : operation;
};

const openCreateInformation = (): void => {
  state.selectedOperation = null;
  state.operationShow = true;
};

const openUpdateInformation = (): void => {
  state.operationShow = true;
};

const openHistory = (): void => {
  state.historyShow = true;
};

onUnmounted(() => {
  closeModal();
});

const closeModal = () => {
  state.openModal = false;

  emits('unmount', {
    id: props.techProcessId,
    opers: state.allOperationNewList,
    operations: state.allOperationNewList
  });
};

const saveTechProcess = async () => {
  if (!state.formData) state.formData = new FormData();
  if (isEmpty(state.allOperationNewList))
    return showMessage(
      '',
      'Добавьте операции чтобы сохранить Тех Процесс',
      'w'
    );

  state.formData.append(
    'operationList',
    JSON.stringify(state.allOperationNewList)
  );

  state.formData.append('description', state.description);

  if (props.techProcessId) state.formData.append('id', props.techProcessId);

  if (props.entityId && props.entityType) {
    state.formData.append('izd_type', props.entityType);
    state.formData.append('izd_id', props.entityId);
  }

  const res = await techProcessStore.createTechProcess(state.formData);
  state.formData = null;
  if (res) {
    emits('unmount', {
      id: res.id,
      opers: state.allOperationNewList,
      operations: state.allOperationNewList
    });

    showMessage('', 'Удалось обновить Технологический процесс', 's');
  } else {
    showMessage('', 'Не удалось обновить Технологический процесс', 'e');
  }

  closeModal();
};

const banned = async (): Promise<void> => {
  if (!state.selectedOperation) return;
  await operationStore.banOperation(state.selectedOperation.id);
  state.selectedOperation = null;
  state.banDialogOpen = false;
};

const printPage = () => {
  print({
    printable: 'operation-table',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Технологический процесс',
    font_size: '10pt'
  });
};

const checkMove = ({ draggedContext, relatedContext }) => {
  if (props.entityType === IzdType.detal) return true;
  const draggedIndex = draggedContext.index;
  const targetIndex = relatedContext.index;

  return draggedIndex !== 0 && targetIndex !== 0;
};

const updateVarilables = async () => {
  try {
    const res = await techProcessStore.fetchTechProcess(props.techProcessId);

    if (!res) return 0;
    if (res.operations) operationStore.allOperationMutations(res.operations);

    state.description = res.description;
  } catch (err) {
    console.error(err);
    operationStore.removeOperationStorage();
  }
};

onMounted(async () => {
  await operationStore.getAllTypeOperations();

  // если технологический процесс уже создан - получаем его
  if (props.techProcessId) {
    await updateVarilables();
  } else {
    operationStore.allOperationMutations([]);
    state.description = '';
  }
  state.openModal = true;
});
</script>
<style scoped>
table.table-yui-kit {
  width: 100%;
  border: 0;
  table-layout: fixed;
}
td.table-yui-kit__td:not(.table-yui-kit__td-center) {
  text-align: left;
}

tr.table-yui-kit__tr {
  display: table-row !important;
}

th.table-yui-kit__th {
  font-size: 14px;
  padding: 15.5px 15px !important;
}

.modal-tech-process {
  min-height: 100vh;
  display: grid;
  width: 80%;
  overflow-x: hidden;
  & > :deep(.modal-yui-kit__modal-content) {
    padding: 30px;
  }
}

.modal-tech-process__textarea {
  display: grid;
  align-content: start;
  gap: 10px;
  width: 480px;
  & .button-yui-kit {
    justify-self: start;
  }

  & fieldset.input-yui-kit {
    --background: var(--blue15);
  }
}

.modal-tech-process__heading {
  font-size: 18px;
  margin: 0;
  font-weight: normal;
}

.modal-tech-process__title {
  font-size: 20px;
  font-weight: bold;
  margin: 0 0 15px;
}

.modal-tech-process__documents {
  display: flex;
  justify-content: start;
  column-gap: 20px;
  margin-top: 20px;
}

.modal-tech-process__section-btns {
  --shadow2: 0px 0px 22px 0px #00000012;
  display: grid;
  border: none;
  place-content: center;
  grid-auto-flow: column;
  position: sticky;
  bottom: 30px;
  left: 30px;
  right: 30px;
  background: var(--white);
  box-shadow: var(--shadow2);
  padding: 15px;
  margin-top: 10px;
  top: calc(100vh - 112px);
  gap: 20px;

  & .print-button {
    position: absolute;
    right: 15px;
    top: 15px;
  }
}

:deep(textarea) {
  border: 0;
  border-radius: 0;
  height: 118px !important;
}

.modal-tech-process__documents-media {
  width: 480px;
}

.modal-tech-process__table {
  display: grid;
  gap: 10px;
  justify-items: end;
}

.modal-tech-process__table-btns {
  display: inline-grid;
  grid-auto-flow: column;
  font-size: 14px;
  gap: 10px;
}

.drag-handle {
  cursor: move;
  touch-action: none;
  user-select: none;
}

.attachment_links {
  padding: 0;

  & > p {
    margin: 0;
    cursor: pointer;
    color: var(--blue1);
    text-decoration: underline;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}

.align-start {
  align-content: start;
}
</style>
