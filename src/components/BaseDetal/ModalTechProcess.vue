<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="deleteStorage(true)"
      data-testid="TableOperation-RightMenuModal-CloseButton"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="TableOperation-RightMenuModal-Content"
    >
      <div :style="hiddens" data-testid="TableOperation-Process-Container">
        <h3 data-testid="TableOperation-Process-Title">
          Технологический процесс
        </h3>
        <table data-testid="TableOperation-Process-Table">
          <thead>
            <tr>
              <th data-testid="TableOperation-Process-Header-Number">#</th>
              <th data-testid="TableOperation-Process-Header-OperationName">
                Наименование операции
              </th>
              <th data-testid="TableOperation-Process-Header-PreTime">
                Подготовительное время, н.м.
              </th>
              <th data-testid="TableOperation-Process-Header-HelperTime">
                Вспомогательное время, н.м.
              </th>
              <th data-testid="TableOperation-Process-Header-MainTime">
                Основное время, н.м.
              </th>
              <th data-testid="TableOperation-Process-Header-Equipment">
                Требуемое оборудование
              </th>
              <th data-testid="TableOperation-Process-Header-Instrument">
                Требуемый инструмент
              </th>
              <th data-testid="TableOperation-Process-Header-OsnInstrument">
                Оснастка
              </th>
              <th
                data-testid="TableOperation-Process-Header-MeasuringInstrument"
              >
                Мерительный инструмент
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(operation, inx) in state.allOperationNewList"
              :key="operation"
              class="td-row"
              draggable="true"
              @dragstart="
                e => {
                  if (operation.idx !== 1 || props.entityType === IzdType.detal)
                    dragstartOperation(e);
                }
              "
              @dragleave="
                e => {
                  if (operation.idx !== 1 || props.entityType === IzdType.detal)
                    dragleaveOperation(e, inx);
                }
              "
              @click="e => selectTr(e.target, operation)"
              :data-testid="`TableOperation-Process-Row${operation.id}`"
            >
              <td
                :data-testid="`TableOperation-Process-Row-Number${operation.id}`"
              >
                {{ inx + 1 }}
              </td>
              <td
                :data-testid="`TableOperation-Process-Row-OperationName${operation.id}`"
              >
                {{ operation.full_name }}
              </td>
              <!-- Наименование операции -->
              <td
                :data-testid="`TableOperation-Process-Row-PreTime${operation.id}`"
              >
                {{ operation.preTime }}
              </td>
              <td
                :data-testid="`TableOperation-Process-Row-HelperTime${operation.id}`"
              >
                {{ operation.helperTime }}
              </td>
              <td
                :data-testid="`TableOperation-Process-Row-MainTime${operation.id}`"
              >
                {{ operation.mainTime }}
              </td>
              <td
                :data-testid="`TableOperation-Process-Row-Equipment${operation.id}`"
              >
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
                  :data-testid="`TableOperation-Process-Row-EquipmentSelect${operation.id}`"
                >
                  <option
                    v-for="eq in JSON.parse(operation.eqList)"
                    :key="eq"
                    :value="eq.id"
                    :data-testid="`TableOperation-Process-Row-EquipmentOption${operation.id}`"
                  >
                    {{ eq.name }}
                  </option>
                </select>
                <span
                  v-else
                  :data-testid="`TableOperation-Process-Row-EquipmentEmpty${operation.id}`"
                  >-</span
                >
              </td>
              <td
                :data-testid="`TableOperation-Process-Row-Instrument${operation.id}`"
              >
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
                  :data-testid="`TableOperation-Process-Row-InstrumentSelect${operation.id}`"
                >
                  <option
                    v-for="inst in JSON.parse(operation.instrumentList)"
                    :key="inst"
                    :value="inst.id"
                    :data-testid="`TableOperation-Process${operation.id}-InstrumentOption${inst.id}`"
                  >
                    {{ inst.name }}
                  </option>
                </select>
                <span
                  v-else
                  :data-testid="`TableOperation-Process-Row-InstrumentEmpty${operation.id}`"
                  >-</span
                >
              </td>
              <td
                :data-testid="`TableOperation-Process-Row-OsnInstrument${operation.id}`"
              >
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
                  :data-testid="`TableOperation-Process-Row-OsnInstrumentSelect${operation.id}`"
                >
                  <option
                    v-for="inst in JSON.parse(operation.instrumentOsnList)"
                    :key="inst"
                    :value="inst.id"
                    :data-testid="`TableOperation-Process${operation.id}-OsnInstrumentOption${inst.id}`"
                  >
                    {{ inst.name }}
                  </option>
                </select>
                <span
                  v-else
                  :data-testid="`TableOperation-Process-OsnInstrumentEmpty${operation.id}`"
                  >-</span
                >
              </td>
              <td data-testid="TableOperation-Process-Row-MeasuringInstrument">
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
                  :data-testid="`TableOperation-Process-MeasuringInstrumentSelect${operation.id}`"
                >
                  <option
                    v-for="inst in JSON.parse(operation.instrumentMerList)"
                    :key="inst"
                    :value="inst.id"
                    :data-testid="`TableOperation-Process${operation.id}-MeasuringInstrumentOption${inst.id}`"
                  >
                    {{ inst.name }}
                  </option>
                </select>
                <span
                  v-else
                  :data-testid="`TableOperation-Process-Row-MeasuringInstrumentEmpty${operation.id}`"
                  >-</span
                >
              </td>
            </tr>
          </tbody>
        </table>
        <div
          class="btn-control"
          v-if="state.hasAcess"
          data-testid="TableOperation-Process-AddButtonContainer"
        >
          <button
            class="btn-small btn-add"
            @click="addNewOperation"
            data-testid="TableOperation-Process-AddButton"
          >
            Добавить операцию
          </button>
          <div
            class="btn-sub-controll"
            v-if="state.operationSelect?.id"
            data-testid="TableOperation-Process-SubControlContainer"
          >
            <button
              class="btn-small"
              @click="editOperation"
              data-testid="TableOperation-Process-EditButton"
            >
              Редактировать
            </button>
            <button
              class="btn-small"
              v-if="
                state.operationSelect?.idx !== 1 ||
                props.entityType === IzdType.detal
              "
              @click="bannedOperation"
              data-testid="TableOperation-Process-ArchiveButton"
            >
              В архив
            </button>
          </div>
        </div>
        <div class="file_container" data-testid="TableOperation-FileContainer">
          <div class="slider" data-testid="TableOperation-Slider">
            <h3 data-testid="TableOperation-Slider-Title">Фото и видео</h3>
            <MediaSlider
              v-if="state.dataMedia"
              :static="true"
              :data="state.dataMedia"
              :key="state.randomDataMedia"
              :width="'width: 47%;'"
              :width_main="'width: 97%;'"
              data-testid="TableOperation-Slider-MediaSlider"
            />
          </div>
          <div class="docs" data-testid="TableOperation-Docs">
            <h3 data-testid="TableOperation-Docs-Title">Документы</h3>
            <table data-testid="TableOperation-Docs-Table">
              <thead>
                <tr>
                  <th data-testid="TableOperation-Docs-Header">Файл</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="doc in state.formData
                    ? state.formData.getAll('document')
                    : []"
                  :key="doc"
                  class="td-row"
                  :data-testid="`TableOperation-Docs-Row${doc.id}`"
                >
                  <td
                    :data-testid="`TableOperation-Docs-Row-FileName${doc.id}`"
                  >
                    {{ doc.name }}
                  </td>
                </tr>
                <tr
                  v-for="doc in state.documentsData"
                  :key="doc"
                  class="td-row"
                  @click="setDocs(doc)"
                  :data-testid="`TableOperation-Docs-OperationRow${doc.id}`"
                >
                  <td
                    :data-testid="`TableOperation-Docs-OperationRow-FileName${doc.id}`"
                  >
                    {{ doc.name }}
                  </td>
                </tr>
              </tbody>
            </table>
            <div
              class="btn-control"
              style="width: 100%"
              v-if="state.hasAcess"
              data-testid="TableOperation-Docs-ButtonControl"
            >
              <button
                class="btn-small"
                @click="openDock"
                data-testid="TableOperation-Docs-OpenButton"
              >
                Открыть
              </button>
              <button
                class="btn-small"
                data-testid="TableOperation-Docs-DeleteButton"
              >
                Удалить
              </button>
              <button
                class="btn-small"
                data-testid="TableOperation-Docs-AddFromBaseButton"
              >
                Добавить из базы
              </button>
            </div>
            <div
              class="pointer-files-to-add"
              style="width: 100%"
              data-testid="TableOperation-Docs-PointerFilesToAdd"
            >
              <label
                for="docsFileSelected"
                data-testid="TableOperation-Docs-Label"
              >
                Перенесите сюда файлы или кликните для добавления с вашего
                компьютера.
              </label>
              <input
                id="docsFileSelected"
                @change="e => addDock(e)"
                type="file"
                style="display: none"
                required
                multiple
                data-testid="TableOperation-Docs-FileInput"
              />
            </div>
            <ModalAddFile
              :parametrs="state.docFiles"
              :typeGetFile="'getfile'"
              v-if="state.isChangeFolderFile"
              @unmount="file_unmount"
              :key="state.keyWhenModalGenerate"
              data-testid="TableOperation-Docs-ModalAddFile"
            />
          </div>
        </div>
        <div
          class="desctiption_container"
          data-testid="TableOperation-DescriptionContainer"
        >
          <div data-testid="TableOperation-Description">
            <h3 data-testid="TableOperation-Description-Title">
              Описание / примечание
            </h3>
            <textarea
              maxlength="250"
              cols="30"
              rows="10"
              v-model="state.description"
              data-testid="TableOperation-Description-Textarea"
            ></textarea>
          </div>
          <div data-testid="TableOperation-History">
            <h3 data-testid="TableOperation-History-Title">
              История изменений
            </h3>
            <table data-testid="TableOperation-History-Table">
              <thead>
                <tr>
                  <th data-testid="TableOperation-History-Header-Date">Дата</th>
                  <th data-testid="TableOperation-History-Header-User">
                    Пользователь
                  </th>
                  <th data-testid="TableOperation-History-Header-Action">
                    Действие
                  </th>
                </tr>
              </thead>
            </table>
          </div>
        </div>
        <div
          class="btn-control out-btn-control wh_60p"
          data-testid="TableOperation-OutBtnControl"
        >
          <button
            class="btn-status"
            @click="deleteStorage(true)"
            data-testid="TableOperation-OutBtnControl-CancelButton"
          >
            Отменить
          </button>
          <button
            class="btn-status"
            @click="deleteStorage(true)"
            data-testid="TableOperation-OutBtnControl-PrintButton"
          >
            Печать технологического процесса
          </button>
          <button
            v-if="state.hasAcess"
            class="btn-status btn-black"
            style="height: 0px"
            @click="saveTechProcess"
            data-testid="TableOperation-OutBtnControl-SaveButton"
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>
    <ModalAddOperation
      v-if="state.operationPanelShow"
      :key="state.operationKey"
      :operation="state.operationSelect"
      :data-testid="`TableOperation-ModalAddOperation${state.operationKey}`"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.showFile"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`TableOperation-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
  </div>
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
import {
  eSelectSpan,
  IzdType,
  photoPreloadUrl
} from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import MediaSlider from '@/components/FileBase/MediaSlider';
import ModalAddOperation from '@/components/BaseDetal/ModalAddOperation';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { useOperationStore } from '@/stores/operation';
import { useTechProcess } from '@/stores/techprocess';
import { IModalTechProcessProps } from '@/components/BaseDetal/interfaces/interfaces';

const techProcessStore = useTechProcess();
const authStore = useAuthStore();
const operationStore = useOperationStore();

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalTechProcessProps>(), {});

const state = reactive({
  docFiles: [],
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
const addDock = val => {
  if (!val?.target?.files) return null;
  [...val.target.files].forEach(f => {
    state.docFiles.push(f);
  });
  state.keyWhenModalGenerate = random(10, 999);
  state.isChangeFolderFile = true;
};

const file_unmount = e => {
  if (!e) return 0;
  state.formData = e.formData;
  const all = state.formData.getAll('document');

  if (all) {
    all.forEach(f => {
      state.dataMedia.push({ name: f.name, path: f.url, ban: f.ban });
      state.randomDataMedia = random(10, 999);
    });
  }
};

const addNewOperation = (): void => {
  state.operationSelect = null;
  state.operationPanelShow = true;
  state.operationKey = random(10, 999);
};

const selectTr = (e, operation) => {
  state.tr = eSelectSpan(state.tr, e.parentElement);
  state.operationSelect = operation;
};

const editOperation = (): void | number => {
  if (!state.operationSelect) return 0;
  state.operationPanelShow = true;
  state.operationKey = random(10, 999);
};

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

const bannedOperation = (): void => {
  if (!state.operationSelect) return;
  if (state.operationSelect.idx === 1 && props.entityType !== IzdType.detal) {
    return showMessage('', 'Вы не можете удалить данную операцию', 'w');
  }
  operationStore.banOperation(state.operationSelect.id);
};

const deleteStorage = (close = false) => {
  localStorage.removeItem('tpID');
  operationStore.removeOperationStorage();
  if (close) return destroyModalF('unmount');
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
  return destroyModalF();
};

const setDocs = dc => {
  state.itemFiles = dc;
};

const openDock = () => {
  if (isEmpty(state.itemFiles)) return 0;
  state.showFile = true;
  state.keyWhenModalGenerateFileOpen = random(10, 999);
};

const dragstartOperation = position => {
  if (position.screenY) state.screenY = position.screenY;
};

const dragleaveOperation = (position, inx) => {
  if (inx !== 1 || props.entityType === IzdType.detal)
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
    const res = await techProcessStore.fetchTechProcess(props.techProcessID);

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
  if (!props.techProcessID) {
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
  if (props.techProcessID) await updateVarilables();
});
</script>
<style scoped>
.operation_select {
  background-color: white;
  width: 100%;
  height: 90%;
  margin: 0;
  padding: 5px;
}
.file_container,
.desctiption_container {
  display: flex;
  justify-content: space-between;
}
.file_container div,
.desctiption_container div {
  margin: 5px;
  width: 50%;
}
.desctiption_container textarea {
  width: 90%;
}
table {
  width: 100%;
}
.delete_span {
  font-size: 11px;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  color: rgb(211, 102, 102);
  border: none;
  font-weight: bold;
}
.delete_span:hover {
  color: rgb(184, 52, 52);
}
.body_table_instr {
  width: 1150px;
  display: flex;
}
.table_rek {
  width: 420px;
}
.table-filter-bproveder th {
  width: 158px;
}
.left-block-bprovider {
  width: 528px;
  float: left;
}
.left-block-bprovider .btn-control {
  margin-top: 20px;
}
.right-block-bprovider {
  margin-left: 20px;
  width: 1030px;
}
.block {
  display: flex;
  flex-direction: column;
}
.flex-box-main {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
}
.first-block-description p {
  margin-left: 5px;
  float: left;
  width: 30%;
}
.first-block-description input {
  width: 150px;
}
textarea {
  height: 90px;
  width: 350px;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
.block-d-r {
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}
.block-d-r > div > div {
  margin: 5px;
  margin-top: 10px;
  margin-left: 5px;
}
.block-d-r > div {
  width: 50%;
}
.block-d-r th {
  text-align: start;
}
.btn-black {
  width: max-content;
  height: 45px;
}
.endgroup {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  align-items: flex-end;
}
.provider_table {
  width: 520px;
}

.main-fb-modal-block p {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 64%;
  justify-content: space-between;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
.fb-img-block {
  width: 36%;
  float: left;
  height: 190px;
}
.scroll-table {
  width: 98%;
  height: 78vh;
}
.out-btn-control {
  margin-top: 10px;
}
.span-type-files {
  width: 100%;
  display: flex;
  height: 100%;
  justify-content: center;
  align-items: center;
  font-size: 70px;
  color: #606060;
  background: #a4a4a4;
}
.imgShow-modal {
  height: 100%;
  width: 100%;
}
.imgShow-modal-div {
  display: flex;
  justify-content: center;
  widows: 100%;
  height: 100%;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  height: 100vh;
  width: 70%;
}
.left-block-modal {
  width: 30%;
  height: 10000px;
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
    width: 1%;
  }
  to {
    width: 70%;
  }
}
@keyframes width-right {
  from {
    width: 0%;
  }
  to {
    width: 30%;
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
    width: 30vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 70vw;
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
</style>
