<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="modal-tech-process"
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
          >
            <template #item="{ element: operation, index: inx }">
              <tr
                @click="() => handleSelect(operation)"
                :class="[
                  'table-yui-kit__tr',
                  { active: state.operationSelect?.id === operation.id }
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
                  {{ getName(state.getTypeOperations, operation.name) }}
                </td>
                <td class="table-yui-kit__td">
                  {{ operation.preTime }}
                </td>
                <td class="table-yui-kit__td">
                  {{ operation.helperTime }}
                </td>
                <td class="table-yui-kit__td">
                  {{ operation.mainTime }}
                </td>
                <td class="table-yui-kit__td">
                  {{ getName(JSON.parse(operation.eqList), operation.eqID) }}
                </td>
                <td class="table-yui-kit__td">
                  {{
                    getName(
                      JSON.parse(operation.instrumentList),
                      operation.instrumentID
                    )
                  }}
                </td>
                <td class="table-yui-kit__td">
                  {{
                    getName(
                      JSON.parse(operation.instrumentOsnList),
                      operation.instrumentOsnID
                    )
                  }}
                </td>
                <td class="table-yui-kit__td">
                  {{
                    getName(
                      JSON.parse(operation.instrumentMerList),
                      operation.instrumentMerID
                    )
                  }}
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
          :disabled="!state.operationSelect?.id"
          size="small"
        >
          <template #left-icon>
            <YIcon width="16" height="16" name="editing" />
          </template>
          Редактировать
        </YButton>
        <YButton
          :disabled="!state.operationSelect?.id"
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
      <div class="modal-tech-process__documents-media">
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
      <YButton @click="printPage">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="printer" />
        </template>
        Печать
      </YButton>
      <YButton v-if="state.hasAcess" @click="saveTechProcess">
        Сохранить
      </YButton>
    </div>
    <ModalAddOperation
      v-if="state.parametrs.operationShow"
      :key="state.parametrs.operationKey"
      :operation="state.operationSelect"
    />
    <ModalHistoryAction
      v-if="state.parametrs.historyShow"
      :open="state.parametrs.historyShow"
      :object-id="props.techProcessId"
      @close="state.parametrs.historyShow = false"
      :type="ActionEntityTypes.tech_process"
      :name="[]"
    />

    <BanDialog
      :dialogOpen="state.banDialogOpen"
      :name="state.operationSelect?.full_name"
      @ban="banned"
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
import { random, isEmpty } from 'lodash';
import { ActionEntityTypes, ModelOperation } from '@sep-erp-server/zod-shared';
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

const techProcessStore = useTechProcess();
const authStore = useAuthStore();
const operationStore = useOperationStore();

const emits = defineEmits(['unmount', 'close']);

const props = withDefaults(defineProps<IModalTechProcessProps>(), {});

const state = reactive({
  docFiles: [],
  parametrs: {
    operationShow: false,
    operationKey: random(10, 999),
    historyShow: false
  },
  banDialogOpen: false,
  openModal: false,
  formData: null,
  operationSelect: null,
  description: '',
  documents: props.documents,

  allOperationNewList: computed(() => operationStore.allOperationNewList),
  getTypeOperations: computed(() => operationStore.getTypeOperations),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  )
});

const handleSelect = (operation: ModelOperation) => {
  state.operationSelect =
    operation.id === state.operationSelect?.id ? null : operation;
};

const getName = (arr: any, id: number): string => {
  return arr?.find(item => item.id === id)?.name || '-';
};

const openCreateInformation = (): void => {
  state.operationSelect = null;
  state.parametrs.operationShow = true;
  state.parametrs.operationKey = random(10, 999);
};

const openUpdateInformation = (): void => {
  state.parametrs.operationShow = true;
  state.parametrs.operationKey = random(10, 999);
};

const openHistory = (): void => {
  state.parametrs.historyShow = true;
};

onUnmounted(() => {
  closeModal();
});

const closeModal = () => {
  state.openModal = false;

  setTimeout(() => {
    emits('close');
  }, 100);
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

  if (res) {
    emits('unmount', {
      id: res.id,
      opers: state.allOperationNewList,
      operations: state.allOperationNewList
    });

    showMessage('', 'Удалось обновить Технологический процесс', 's');

    closeModal();
  } else showMessage('', 'Не удалось обновить Технологический процесс', 'e');

  closeModal();
};

const banned = async (): Promise<void> => {
  if (!state.operationSelect) return;
  await operationStore.banOperation(state.operationSelect.id);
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
  if (props.techProcessId) await updateVarilables();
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
  padding: 10px;
  display: grid;
  width: 80%;
  overflow-x: hidden;
  & :deep(.modal-yui-kit__modal-content) {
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
  margin: 0;
  margin-bottom: 15px;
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
}

:deep(textarea) {
  border: 0;
  border-radius: 0;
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
</style>
