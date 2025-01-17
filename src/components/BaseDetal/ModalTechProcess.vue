<template>
  <YModal
    :open="state.openModal"
    @close="deleteStorage(true)"
    class="modal-tech-process"
  >
    <h3 class="modal-tech-process__title">Технологический процесс</h3>
    <div class="table-yui-kit__border">
      <table class="table-yui-kit">
        <thead>
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored">№</th>
            <th class="table-yui-kit__th colored">Наименование операции</th>
            <th class="table-yui-kit__th colored">
              Подготовительное время, н.м.
            </th>
            <th class="table-yui-kit__th colored">
              Вспомогательное время, н.м.
            </th>
            <th class="table-yui-kit__th colored">Основное время, н.м.</th>
            <th class="table-yui-kit__th colored">Требуемое оборудование</th>
            <th class="table-yui-kit__th colored">Требуемый инструмент</th>
            <th class="table-yui-kit__th colored">Оснастка</th>
            <th class="table-yui-kit__th colored">Мерительный инструмент</th>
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
            <td class="table-yui-kit__td">{{ inx + 1 }}</td>
            <td class="table-yui-kit__td">
              <select
                class="select-small operation_select"
                v-model="operation.name"
                style="font-weight: bold"
              >
                <option
                  v-for="op in state.getTypeOperations"
                  :key="op"
                  :value="op.id"
                >
                  {{ op.name }}
                </option>
              </select>
            </td>
            <td class="table-yui-kit__td">{{ operation.preTime }}</td>
            <td class="table-yui-kit__td">{{ operation.helperTime }}</td>
            <td class="table-yui-kit__td">{{ operation.mainTime }}</td>
            <td class="table-yui-kit__td">
              <select
                v-if="operation.eqList"
                class="select-small operation_select"
                v-model="operation.eqID"
                @change="
                  e =>
                    changeOperation(
                      (e.target as HTMLInputElement).value,
                      operation,
                      'eq'
                    )
                "
              >
                <option
                  v-for="eq in JSON.parse(operation.eqList)"
                  :key="eq"
                  :value="eq.id"
                >
                  {{ eq.name }}
                </option>
              </select>
              <span v-else>-</span>
            </td>
            <td class="table-yui-kit__td">
              <select
                v-if="operation.instrumentList"
                class="select-small operation_select"
                v-model="operation.instrumentID"
                @change="
                  e =>
                    changeOperation(
                      (e.target as HTMLInputElement).value,
                      operation,
                      'inst'
                    )
                "
              >
                <option
                  v-for="inst in JSON.parse(operation.instrumentList)"
                  :key="inst"
                  :value="inst.id"
                >
                  {{ inst.name }}
                </option>
              </select>
              <span v-else>-</span>
            </td>
            <td class="table-yui-kit__td">
              <select
                v-if="operation.instrumentOsnList"
                class="select-small operation_select"
                v-model="operation.instrumentOsnID"
                @change="
                  e =>
                    changeOperation(
                      (e.target as HTMLInputElement).value,
                      operation,
                      'osn'
                    )
                "
              >
                <option
                  v-for="inst in JSON.parse(operation.instrumentOsnList)"
                  :key="inst"
                  :value="inst.id"
                >
                  {{ inst.name }}
                </option>
              </select>
              <span v-else>-</span>
            </td>
            <td class="table-yui-kit__td">
              <select
                v-if="operation.instrumentMerList"
                class="select-small operation_select"
                v-model="operation.instrumentMerID"
                @change="
                  e =>
                    changeOperation(
                      (e.target as HTMLInputElement).value,
                      operation,
                      'mer'
                    )
                "
              >
                <option
                  v-for="inst in JSON.parse(operation.instrumentMerList)"
                  :key="inst"
                  :value="inst.id"
                >
                  {{ inst.name }}
                </option>
              </select>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <section class="modal-tech-process__documents">
      <div class="modal-tech-process__documents-media">
        <h4 class="modal-tech-process__heading">Фото и видео</h4>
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
        :search="state.obj.designation"
      />
      <div class="modal-tech-process__textarea">
        <h4 class="modal-tech-process__heading">Описание / примечание</h4>
        <YTextarea maxlength="250" v-model="state.description" />
        <YButton type="outline">История изменений</YButton>
      </div>
    </section>

    <div class="modal-tech-process__section-btns">
      <YButton @click="deleteStorage(true)" type="outline">Отменить</YButton>
      <YButton>
        <template #left-icon>
          <YIcon width="16" height="16" name="printer" />
        </template>
        Печать
      </YButton>
      <YButton v-if="state.hasAcess" @click="saveTechProcess">
        Сохранить
      </YButton>
    </div>
    <ModalAddOperation
      v-if="state.operationPanelShow"
      :key="state.operationKey"
      :operation="state.operationSelect"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.showFile"
      :key="state.keyWhenModalGenerateFileOpen"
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
// import ModalAddFile from '@/components/FileBase/ModalAddFile';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import TableDocument from '@/components/FileBase/TableDocument';
import MediaSlider from '@/components/FileBase/MediaSlider';
import ModalAddOperation from '@/components/BaseDetal/ModalAddOperation';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useOperationStore } from '@/stores/operation';
import { useTechProcess } from '@/stores/techprocess';
import { IModalTechProcessProps } from '@/components/BaseDetal/interfaces/interfaces';
import DragAndDrop from '@/UI/DragDropFile';

const techProcessStore = useTechProcess();
const authStore = useAuthStore();
const operationStore = useOperationStore();

const emits = defineEmits(['unmount']);

const props = withDefaults(defineProps<IModalTechProcessProps>(), {});

const state = reactive({
  docFiles: [],
  parametrs: {
    fileModal: false,
    fileKey: random(10, 999)
  },
  openModal: false,
  keyWhenModalGenerate: random(10, 999),
  isChangeFolderFile: false,
  formData: null,
  dataMedia: [],
  randomDataMedia: random(10, 999),
  operationPanelShow: false,
  operationKey: random(10, 999),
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

// const addNewOperation = () => {
//   state.operationSelect = null;
//   state.operationPanelShow = true;
//   state.operationKey = random(10, 999);
// };

const selectTr = (e, operation) => {
  state.tr = eSelectSpan(state.tr, e.parentElement);
  state.operationSelect = operation;
};

// const editOperation = () => {
//   if (!state.operationSelect) return 0;
//   state.operationPanelShow = true;
//   state.operationKey = random(10, 999);
// };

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
  if (!props.techProcessId) {
    if (!props.entityId) {
      deleteStorage(true);
      return showMessage(
        '',
        'Для того чтобы создать тех процесс, сначала создайте объект к которому он будет принадлежать',
        'w'
      );
    }
  }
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
}

.modal-tech-process {
  min-height: 100vh;
  padding: 10px;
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
}

.modal-tech-process__documents-media {
  display: grid;
  gap: 10px;
}

.modal-tech-process__documents-media__btn {
  justify-self: end;
}
</style>
