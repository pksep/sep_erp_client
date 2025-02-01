<template>
  <YModal :open="state.openModal" class="modal-tech-process">
    <h3 class="modal-tech-process__title">Технологический процесс</h3>
    <section class="modal-tech-process__table">
      <div class="table-yui-kit__border">
        <table class="table-yui-kit">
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
          <tbody>
            <tr
              v-for="(operation, inx) in state.allOperationNewList"
              :key="operation"
              class="table-yui-kit__tr"
              draggable="true"
              @dragstart="e => dragstartOperation(e)"
              @dragleave="e => dragleaveOperation(e, inx)"
              @click="e => selectTr(e.target, operation)"
            >
              <td class="table-yui-kit__td table-yui-kit__td-center">
                <YIcon name="move" color="var(--grey4)" />
              </td>
              <td class="table-yui-kit__td table-yui-kit__td-center">
                {{ inx + 1 }}
              </td>
              <td class="table-yui-kit__td">
                {{ getName(state.getTypeOperations, operation.name) }}
              </td>
              <td class="table-yui-kit__td">{{ operation.preTime }}</td>
              <td class="table-yui-kit__td">{{ operation.helperTime }}</td>
              <td class="table-yui-kit__td">{{ operation.mainTime }}</td>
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
          </tbody>
        </table>
      </div>
      <div class="modal-tech-process__table-btns">
        <YButton @click="openCreateInformation" size="small">
          <template #left-icon>
            <YIcon width="16" height="16" name="plus" />
          </template>
          Добавить операцию
        </YButton>
        <YButton disabled size="small">
          <template #left-icon>
            <YIcon width="16" height="16" name="editing" />
          </template>
          Редактировать
        </YButton>
        <YButton disabled size="small">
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
        <MediaSlider v-if="state.dataMedia" static :data="state.dataMedia" />
        <TableDocument enable-change :documents="state.documentsData" />
        <div class="modal-tech-process__documents-dnd">
          <DragAndDrop
            title="Прикрепить документ"
            type-get-file="getfile"
            @unmount="fileUnmount"
          />
        </div>
        <YButton
          @click="addFileModal"
          class="modal-tech-process__documents-media__btn"
          size="small"
        >
          <template #left-icon>
            <YIcon width="16" height="16" name="plus" />
          </template>
          Добавить из базы
        </YButton>
      </div>
      <ModalBaseFiles
        v-if="state.parametrs.fileModal"
        :key="state.parametrs.fileKey"
        :fileArrModal="state.documentsData"
        @unmount="unmountFileModal"
      />
      <div class="modal-tech-process__textarea">
        <h4 class="modal-tech-process__heading">Описание / примечание</h4>
        <YTextarea
          class="initial"
          maxlength="250"
          v-model="state.description"
          disabled
          placeholder="Введите примечание"
        />
        <YButton @click="openHistory" type="outline" size="small"
          >История изменений</YButton
        >
      </div>
    </section>

    <div class="modal-tech-process__section-btns">
      <YButton @click="deleteStorage(true)" type="outline">Отменить</YButton>
      <YButton @click="deleteStorage(true)">
        <template #left-icon>
          <YIcon width="16" height="16" name="printer" />
        </template>
        <span> Печать </span>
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
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.showFile"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <ModalHistoryAction
      v-if="state.parametrs.historyShow"
      :key="state.parametrs.historyKey"
      :open="state.parametrs.historyShow"
    />
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /detal/add База деталей - Добавить деталь
 * [DiscoveryConditions]:
 * Кликнул на заголовок Технологический процесс
 */

import { showMessage } from '@/utils/';
import { random, isEmpty } from 'lodash';
import { eSelectSpan, photoPreloadUrl } from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useOperationStore } from '@/stores/operation';
import { useTechProcess } from '@/stores/techprocess';
import { IModalTechProcessProps } from '@/components/BaseDetal/interfaces/interfaces';
import DragAndDrop from '@/UI/DragDropFile';
import TableDocument from '@/components/FileBase/TableDocument';
import MediaSlider from '@/components/FileBase/MediaSlider';
import ModalAddOperation from '@/components/BaseDetal/ModalAddOperation';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction';

const techProcessStore = useTechProcess();
const authStore = useAuthStore();
const operationStore = useOperationStore();

const emits = defineEmits(['unmount']);

const props = withDefaults(defineProps<IModalTechProcessProps>(), {});

const state = reactive({
  docFiles: [],
  parametrs: {
    fileModal: false,
    fileKey: random(10, 999),
    operationShow: false,
    operationKey: random(10, 999),
    historyShow: false,
    historyKey: random(10, 999)
  },
  openModal: false,
  keyWhenModalGenerate: random(10, 999),
  isChangeFolderFile: false,
  formData: null,
  dataMedia: [],
  randomDataMedia: random(10, 999),
  tr: null,
  operationSelect: null,
  description: '',
  documentsData: [],

  itemFiles: null,
  showFile: false,
  keyWhenModalGenerateFileOpen: random(10, 999),
  screenY: 0,
  allOperationNewList: computed(() => operationStore.allOperationNewList),
  getTypeOperations: computed(() => operationStore.getTypeOperations),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  )
});

const selectTr = (e, operation) => {
  state.tr = eSelectSpan(state.tr, e.parentElement);
  state.operationSelect = operation;
};

const getName = (arr: Array, id: number): string => {
  let str = '-';
  if (arr) {
    arr.map(item => {
      if (item.id == id) str = item.name;
    });
  }
  return str;
};

const fileUnmount = (res): Promise<void> =>
  res?.files.map(f =>
    state.dataMedia.push({ name: f.name, path: f.url, ban: f.ban })
  );

const addFileModal = (): void => {
  state.parametrs.fileModal = true;
  state.parametrs.fileKey = random(1, 999);
};

const unmountFileModal = (res): void => {
  if (res) state.dataMedia.push({ ...res, path: PATH_TO_FILE_CDN + res.path });
};

const openCreateInformation = (): void => {
  state.parametrs.operationShow = true;
  state.parametrs.operationKey = random(10, 999);
};

const openHistory = (): void => {
  state.parametrs.historyShow = true;
  state.parametrs.historyKey = random(10, 999);
};

/*
const changeOperation = (val, operation, type) => {
  let eqID = operation.eqID;
  let instrumentID = operation.instrumentID;
  let instrumentMerID = operation.instrumentMerID;
  let instrumentOsnID = operation.instrumentOsnID;

  if (type == 'eq') eqID = val;
  if (type == 'inst') instrumentID = val;
  if (type == 'mer') instrumentMerID = val;
  if (type == 'osn') instrumentOsnID = val;

  operationStore.updateOperationTech({
    eqID,
    instrumentID,
    instrumentMerID,
    instrumentOsnID,
    id: operation.id
  });
};
*/

/*
const bannedOperation = () => {
  if (!state.operationSelect) return 0;

  operationStore.banOperation(state.operationSelect.id);
};
*/

const deleteStorage = (close = false) => {
  localStorage.removeItem('tpID');
  operationStore.removeOperationStorage();
  emits('unmount');
  if (close) return (state.openModal = false);
};

const saveTechProcess = async () => {
  if (!state.formData) state.formData = new FormData();
  if (isEmpty(state.allOperationNewList))
    return showMessage(
      '',
      'Добавьте операции чтобы сохранить Тех Процесс',
      'w'
    );

  const operListBeforeDestroy = state.allOperationNewList;

  const operationList = [];
  for (let tp = 0; tp < state.allOperationNewList.length; tp++) {
    operationList.push({ id: state.allOperationNewList[tp].id });
  }
  state.formData.append('operationList', JSON.stringify(operationList));
  state.formData.append('description', state.description);

  if (props.techProcessID) state.formData.append('id', props.techProcessID);

  if (props.entityId && props.entityType) {
    state.formData.append('izd_type', props.entityType);
    state.formData.append('izd_id', props.entityId);
  }

  const res = await techProcessStore.createTechProcess(state.formData);

  if (res) {
    emits('unmount', {
      id: res.id,
      opers: operListBeforeDestroy,
      operations: operListBeforeDestroy
    });

    showMessage('', 'Удалось обновить Технологический процесс', 's');
  } else showMessage('', 'Не удалось обновить Технологический процесс', 'e');

  deleteStorage();
  return (state.openModal = false);
};

const dragstartOperation = position => {
  if (position.screenY) state.screenY = position.screenY;
};

const dragleaveOperation = (position, inx) => {
  if (state.screenY && position.screenY) {
    if (state.screenY > position.screenY)
      operationStore.movingOperation({ inx, positionTo: 'top' });
    if (state.screenY < position.screenY)
      operationStore.movingOperation({ inx, positionTo: 'bottom' });
  }
  state.screenY = 0;
};

const updateVarilables = async () => {
  try {
    const res = await techProcessStore.fetchTechProcess(props.techProcessId);

    if (!res) return 0;
    if (res.operations) operationStore.allOperationMutations(res.operations);
    state.description = res.description;

    let document_izd = [];
    if (res.detal && res.detal.documents) document_izd = res.detal.documents;
    if (res.product && res.product.documents)
      document_izd = res.product.documents;
    if (res.cbed && res.cbed.documents) document_izd = res.cbed.documents;
    state.documentsData = res.documents;

    for (const doc of document_izd) {
      photoPreloadUrl(
        { name: doc.path },
        respons => {
          if (respons.type == 'img') state.documentsData.push(doc);
        },
        true
      );
    }

    state.documentsData.forEach(d => {
      state.dataMedia.push({ ...d, path: PATH_TO_FILE_CDN + d.path });
    });
    state.randomDataMedia = random(10, 999);
  } catch (err) {
    console.error(err);
    operationStore.removeOperationStorage();
  }
};

onMounted(async () => {
  await operationStore.getAllTypeOperations();
  // Добавляем документы
  if (props?.documents?.length) {
    for (const doc of props.documents) {
      photoPreloadUrl(
        { name: doc.path },
        respons => {
          if (respons.type == 'img') state.documentsData.push(doc);
        },
        true
      );
    }
    state.documentsData.forEach(d => {
      state.dataMedia.push({ ...d, path: PATH_TO_FILE_CDN + d.path });
    });
  }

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

th.table-yui-kit__th {
  font-size: 14px;
  padding: 15.5px 15px !important;
}

.modal-tech-process {
  min-height: 100vh;
  padding: 10px;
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
  & .button-yui-kit {
    justify-self: start;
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
  display: grid;
  justify-content: start;
  grid-template-columns: 0.3fr 0.3fr;
  column-gap: 20px;
  margin-top: 20px;
}

.modal-tech-process__section-btns {
  --shadow2: 0px 0px 22px 0px #00000012;
  display: grid;
  border: none;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: var(--shadow2);
  padding: 15px;
  margin-top: 10px;
  margin-left: 30px;
  margin-right: 30px;
  gap: 20px;
}

:deep(textarea) {
  border: 0;
  border-radius: 0;
}

.modal-tech-process__documents-dnd {
  height: 64px;
  margin-top: 5px;
}

.modal-tech-process__documents-media {
  display: grid;
  gap: 10px;
}

.modal-tech-process__documents-media__btn {
  justify-self: end;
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
</style>
