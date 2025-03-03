<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalAddOperation-DestroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalAddOperation-DestroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalAddOperation-Hiddens">
        <h3 data-testid="ModalAddOperation-AddOperationTitle">
          Добавление операции технологического процесса
        </h3>
        <div class="block" data-testid="ModalAddOperation-Block">
          <div class="title_p" data-testid="ModalAddOperation-TitleSection">
            <span data-testid="ModalAddOperation-OperationLabel"
              >Выберите операцию из списка:
            </span>
            <select
              class="select-small"
              :disabled="props.operation?.idx === 1"
              v-model="state.name"
              data-testid="ModalAddOperation-OperationSelect"
            >
              <option
                v-for="operation in state.getTypeOperations"
                :key="operation"
                :value="operation.id"
                :data-testid="`ModalAddOperation-OperationOption${operation.id}`"
              >
                {{ operation.name }}
              </option>
            </select>
            <div data-testid="ModalAddOperation-PreparationTimeLabel">
              Подготовительно время, н.м.:
            </div>
            <input
              type="number"
              v-model="state.preTime"
              data-testid="ModalAddOperation-PreparationTimeInput"
            />
            <div data-testid="ModalAddOperation-HelperTimeLabel">
              Вспомогательное время, н.м.:
            </div>
            <input
              type="number"
              v-model="state.helperTime"
              data-testid="ModalAddOperation-HelperTimeInput"
            />
            <div data-testid="ModalAddOperation-MainTimeLabel">
              Основное время, н.м.:
            </div>
            <input
              type="number"
              v-model="state.mainTime"
              data-testid="ModalAddOperation-MainTimeInput"
            />
            <div data-testid="ModalAddOperation-TotalTimeLabel">
              Общее число время, м.:
            </div>
            <span
              class="gen_time"
              data-testid="ModalAddOperation-TotalTimeValue"
              >{{
                Number(state.preTime) +
                Number(state.helperTime) +
                Number(state.mainTime)
              }}</span
            >
            <div></div>
          </div>
        </div>

        <div class="content_block" data-testid="ModalAddOperation-ContentBlock">
          <div class="left_block" data-testid="ModalAddOperation-LeftBlock">
            <div data-testid="ModalAddOperation-EquipmentSection">
              <h3 data-testid="ModalAddOperation-EquipmentTitle">
                Выбор оборудования
              </h3>
              <div
                style="height: 200px"
                class="scroll-table"
                data-testid="ModalAddOperation-EquipmentScrollTable"
              >
                <table data-testid="ModalAddOperation-EquipmentTable">
                  <thead data-testid="ModalAddOperation-EquipmentTableHead">
                    <tr data-testid="ModalAddOperation-EquipmentTableHeadRow">
                      <th data-testid="ModalAddOperation-EquipmentTableHead">
                        Выбранное оборудование
                      </th>
                    </tr>
                  </thead>
                  <tbody data-testid="ModalAddOperation-EquipmentTableBody">
                    <tr
                      v-for="(eq, inx) in state.eqList"
                      :key="eq"
                      :data-testid="`ModalAddOperation-EquipmentTableRow${eq.id}`"
                    >
                      <td
                        :data-testid="`ModalAddOperation-EquipmentTableCell${eq.id}`"
                      >
                        {{ inx + 1 }}. {{ eq.name }}
                      </td>
                    </tr>
                    <tr
                      data-testid="ModalAddOperation-EquipmentTableEllipsisRow"
                    >
                      <td
                        data-testid="ModalAddOperation-EquipmentTableEllipsisCell"
                      >
                        ...
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div
                class="btn-control"
                v-if="state.hasAcess"
                data-testid="ModalAddOperation-EquipmentBtnControl"
              >
                <button
                  class="btn-small"
                  @click="state.eqList = []"
                  data-testid="ModalAddOperation-EquipmentResetBtn"
                >
                  Сбросить
                </button>
                <button
                  class="btn-add btn-small"
                  @click="addEquipment"
                  data-testid="ModalAddOperation-EquipmentAddBtn"
                >
                  Добавить
                </button>
              </div>
            </div>
            <div data-testid="ModalAddOperation-InstrumentOsnSection">
              <h3 data-testid="ModalAddOperation-InstrumentOsnTitle">
                Выбор оснастки
              </h3>
              <div
                style="height: 200px"
                class="scroll-table"
                data-testid="ModalAddOperation-InstrumentOsnScrollTable"
              >
                <table data-testid="ModalAddOperation-InstrumentOsnTable">
                  <thead data-testid="ModalAddOperation-InstrumentOsnTableHead">
                    <tr
                      data-testid="ModalAddOperation-InstrumentOsnTableHeadRow"
                    >
                      <th
                        data-testid="ModalAddOperation-InstrumentOsnTableHead"
                      >
                        Выбранная оснастка
                      </th>
                    </tr>
                  </thead>
                  <tbody data-testid="ModalAddOperation-InstrumentOsnTableBody">
                    <tr
                      v-for="(ins, inx) in state.instrumentOsnList"
                      :key="ins.id"
                      :data-testid="`ModalAddOperation-InstrumentOsnTableRow${ins.id}`"
                    >
                      <td
                        :data-testid="`ModalAddOperation-InstrumentOsnTableCell${ins.id}`"
                      >
                        {{ inx + 1 }}. {{ ins.name }}
                      </td>
                    </tr>
                    <tr
                      data-testid="ModalAddOperation-InstrumentOsnTableEllipsisRow"
                    >
                      <td
                        data-testid="ModalAddOperation-InstrumentOsnTableEllipsisCell"
                      >
                        ...
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div
                class="btn-control"
                v-if="state.hasAcess"
                data-testid="ModalAddOperation-InstrumentOsnBtnControl"
              >
                <button
                  class="btn-small"
                  @click="state.instrumentOsnList = []"
                  data-testid="ModalAddOperation-InstrumentOsnResetBtn"
                >
                  Сбросить
                </button>
                <button
                  class="btn-add btn-small"
                  @click="addInstrument('osn')"
                  data-testid="ModalAddOperation-InstrumentOsnAddBtn"
                >
                  Добавить
                </button>
              </div>
              <div
                class="right_block"
                data-testid="TableOperation-RightBlock-Container"
              >
                <div>
                  <h3 data-testid="TableOperation-InstrumentSelection-Title">
                    Выбор инструмента
                  </h3>
                  <div
                    style="height: 200px"
                    class="scroll-table"
                    data-testid="TableOperation-InstrumentSelection-ScrollTable"
                  >
                    <table>
                      <thead>
                        <tr>
                          <th
                            data-testid="TableOperation-InstrumentSelection-Header"
                          >
                            Выбранный инструмент
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="(ins, inx) in state.instrumentList"
                          :key="ins.id"
                          :data-testid="`TableOperation-InstrumentSelection-Item${ins.id}`"
                        >
                          <td
                            :data-testid="`TableOperation-InstrumentSelection-ItemName${ins.id}`"
                          >
                            {{ inx + 1 }}. {{ ins.name }}
                          </td>
                        </tr>
                        <tr>
                          <td
                            data-testid="TableOperation-InstrumentSelection-More"
                          >
                            ...
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div
                    class="btn-control"
                    v-if="state.hasAcess"
                    data-testid="TableOperation-InstrumentSelection-ButtonControl"
                  >
                    <button
                      clas="btn-small"
                      @click="state.instrumentList = []"
                      data-testid="TableOperation-InstrumentSelection-ClearButton"
                    >
                      Сбросить
                    </button>
                    <button
                      class="btn-add btn-small"
                      @click="addInstrument('ins')"
                      data-testid="TableOperation-InstrumentSelection-AddButton"
                    >
                      Добавить
                    </button>
                  </div>
                </div>
                <div>
                  <h3
                    data-testid="TableOperation-MeasuringInstrumentSelection-Title"
                  >
                    Выбор мерительного интрумента
                  </h3>
                  <div
                    style="height: 200px"
                    class="scroll-table"
                    data-testid="TableOperation-MeasuringInstrumentSelection-ScrollTable"
                  >
                    <table>
                      <thead>
                        <tr>
                          <th
                            data-testid="TableOperation-MeasuringInstrumentSelection-Header"
                          >
                            Выбранный мерительный инструмент
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="(ins, inx) in state.instrumentMerList"
                          :key="ins.id"
                          :data-testid="`TableOperation-MeasuringInstrumentSelection-Item${ins.id}`"
                        >
                          <td
                            :data-testid="`TableOperation-MeasuringInstrumentSelection-ItemName${ins.id}`"
                          >
                            {{ inx + 1 }}. {{ ins.name }}
                          </td>
                        </tr>
                        <tr>
                          <td
                            data-testid="TableOperation-MeasuringInstrumentSelection-More"
                          >
                            ...
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div
                    class="btn-control"
                    v-if="state.hasAcess"
                    data-testid="TableOperation-MeasuringInstrumentSelection-ButtonControl"
                  >
                    <button
                      clas="btn-small"
                      @click="state.instrumentMerList = []"
                      data-testid="TableOperation-MeasuringInstrumentSelection-ClearButton"
                    >
                      Сбросить
                    </button>
                    <button
                      class="btn-add btn-small"
                      @click="addInstrument('mer')"
                      data-testid="TableOperation-MeasuringInstrumentSelection-AddButton"
                    >
                      Добавить
                    </button>
                  </div>
                </div>
              </div>

              <div class="hooter" data-testid="TableOperation-Hooter-Container">
                <div>
                  <h3 data-testid="TableOperation-Media-Title">Фото и видео</h3>
                  <MediaSlider
                    v-if="state.dataMedia"
                    :static="true"
                    :data="state.dataMedia"
                    :key="state.randomDataMedia"
                    :width="'width: 31%;'"
                    :width_main="'width: 100%;'"
                    data-testid="TableOperation-Media-MediaSlider"
                  />
                </div>
                <div>
                  <h3 data-testid="TableOperation-Documents-Title">
                    Документы
                  </h3>
                  <table data-testid="TableOperation-Documents-Table">
                    <thead>
                      <tr>
                        <th data-testid="TableOperation-Documents-Header">
                          Файл
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="doc in state.formData
                          ? state.formData.getAll('document')
                          : []"
                        :key="doc.id"
                        class="td-row"
                        :data-testid="`TableOperation-Documents-Item${doc.id}`"
                      >
                        <td
                          :data-testid="`TableOperation-Documents-ItemName${doc.id}`"
                        >
                          {{ doc.name }}
                        </td>
                      </tr>
                      <tr
                        v-for="doc in state.documentsOperationList"
                        :key="doc"
                        class="td-row"
                        @click="setDocs(doc)"
                        :data-testid="`TableOperation-Documents-OperationItem${doc.id}`"
                      >
                        <td
                          :data-testid="`TableOperation-Documents-OperationItemName${doc.id}`"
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
                    data-testid="TableOperation-Documents-ButtonControl"
                  >
                    <button
                      class="btn-small"
                      @click="openDock"
                      data-testid="TableOperation-Documents-OpenButton"
                    >
                      Открыть
                    </button>
                    <button
                      class="btn-small"
                      data-testid="TableOperation-Documents-DeleteButton"
                    >
                      Удалить
                    </button>
                    <button
                      class="btn-small"
                      data-testid="TableOperation-Documents-AddFromBaseButton"
                    >
                      Добавить из базы
                    </button>
                  </div>
                  <div
                    class="pointer-files-to-add"
                    style="width: 100%"
                    data-testid="TableOperation-Documents-PointerFilesToAdd"
                  >
                    <label
                      for="docsFileSelectedOperation"
                      data-testid="TableOperation-Documents-Label"
                    >
                      Перенесите сюда файлы или кликните для добавления с вашего
                      компьютера.
                    </label>
                    <input
                      id="docsFileSelectedOperation"
                      @change="e => addDock(e)"
                      type="file"
                      style="display: none"
                      required
                      multiple
                      data-testid="TableOperation-Documents-FileInput"
                    />
                  </div>
                  <ModalAddFile
                    :parametrs="state.docFiles"
                    :typeGetFile="'getfile'"
                    v-if="state.isChangeFolderFile"
                    @unmount="file_unmount"
                    :key="state.keyWhenModalGenerate"
                    data-testid="TableOperation-Documents-ModalAddFile"
                  />
                </div>
                <div>
                  <h3 data-testid="TableOperation-Note-Title">Примечание</h3>
                  <textarea
                    maxlength="250"
                    cols="30"
                    rows="10"
                    v-model="state.description"
                    data-testid="TableOperation-Note-Textarea"
                  ></textarea>
                </div>
              </div>

              <div
                class="container__out-btn-control"
                data-testid="TableOperation-OutBtnControl-Container"
              >
                <div
                  class="btn-control out-btn-control wh_60p"
                  data-testid="TableOperation-OutBtnControl-ButtonControl"
                >
                  <button
                    class="btn-status"
                    @click="
                      () => {
                        destroyModalF();
                      }
                    "
                    data-testid="TableOperation-OutBtnControl-CancelButton"
                  >
                    Отменить
                  </button>
                  <button
                    class="btn-status"
                    @click="
                      () => {
                        destroyModalF();
                      }
                    "
                    data-testid="TableOperation-OutBtnControl-PrintButton"
                  >
                    Печать технологического процесса
                  </button>
                  <button
                    v-if="state.hasAcess"
                    class="btn-status btn-black"
                    style="height: 0px"
                    @click="saveOperation"
                    data-testid="TableOperation-OutBtnControl-SaveButton"
                  >
                    Сохранить
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <BaseTools
      :key="state.instrumentKey"
      v-if="state.instrumentIsShow"
      @unmount_instrument="unmount_instrument"
      :listInstrument="state.instrumentList"
      :typeInstrument="1"
      :data-testid="`TableOperation-BaseTools-Instrument${state.instrumentKey}`"
    />

    <BaseTools
      :key="state.metInstrumentKey"
      v-if="state.instrumentMerIsShow"
      @unmount_instrument="unmount_instrument_mer"
      :listInstrument="state.instrumentMerList"
      :typeInstrument="3"
      :data-testid="`TableOperation-BaseTools-MeasuringInstrument${state.metInstrumentKey}`"
    />

    <BaseTools
      :key="state.osnInstrumentKey"
      v-if="state.instrumentOsnIsShow"
      @unmount_instrument="unmount_instrument_osn"
      :listInstrument="state.instrumentOsnList"
      :typeInstrument="2"
      :data-testid="`TableOperation-BaseTools-OsnInstrument${state.osnInstrumentKey}`"
    />

    <ModalBaseEquipment
      :key="state.eqKey"
      v-if="state.eqIsShow"
      @unmount_eq="unmount_eq"
      :listEquipment="state.eqList"
      :data-testid="`TableOperation-ModalBaseEquipment-Equipment${state.eqKey}`"
    />

    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.showFile"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`TableOperation-ModalOpenFile-OpenFile${state.eqKey}`"
    />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /detal/add База деталей - Добавить деталь
 * [DiscoveryConditions]:
 * Кликнул на заголовок Технологический процесс -> Добавить операцию
 */

import { random, isEmpty } from 'lodash';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import MediaSlider from '@/components/FileBase/MediaSlider';
import BaseTools from '@/components/Instrument/ModalBaseTool';
import ModalBaseEquipment from '@/components/Equipment/ModalBaseEquipment';
import { useModal } from '@/extensions/use-modal';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useOperationStore } from '@/stores/operation';
import { IModalAddOperationProps } from '@/components/BaseDetal/interfaces/interfaces';

const authStore = useAuthStore();
const operationStore = useOperationStore();
const emit = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalAddOperationProps>(), {});

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  docFiles: [],
  keyWhenModalGenerate: random(10, 999),
  isChangeFolderFile: false,
  formData: null,
  dataMedia: [],
  randomDataMedia: random(10, 999),
  instrumentKey: random(10, 999),
  metInstrumentKey: random(10, 999),
  osnInstrumentKey: random(10, 999),
  instrumentIsShow: false,
  instrumentMerIsShow: false,
  instrumentOsnIsShow: false,
  instrumentList: [],
  instrumentMerList: [],
  instrumentOsnList: [],
  eqIsShow: false,
  eqList: [],
  eqKey: random(1, 999),
  documentsOperationList: [],
  itemFiles: null,
  showFile: false,
  keyWhenModalGenerateFileOpen: random(10, 999),

  preTime: 0,
  helperTime: 0,
  mainTime: 0,
  generalCountTime: 0,

  name: 1,
  description: '',
  id: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  ),
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

const file_unmount = e => {
  if (!e) return 0;
  state.formData = e.formData;
  const all = state.formData.getAll('document');
  if (all)
    all?.forEach(f => {
      state.dataMedia.push({ ...f, path: f.url });
      state.randomDataMedia = random(10, 999);
    });
};

const unmount_instrument = inst => {
  state.instrumentList = [];
  inst.instrumentList.forEach(e =>
    state.instrumentList.push({ id: e.id, name: e.name })
  );

  state.instrumentIsShow = false;
};

const unmount_instrument_mer = inst => {
  state.instrumentMerList = [];
  inst.instrumentList.forEach(e =>
    state.instrumentMerList.push({ id: e.id, name: e.name })
  );
  state.instrumentMerIsShow = false;
};
const unmount_instrument_osn = inst => {
  state.instrumentOsnList = [];
  inst.instrumentList.forEach(e =>
    state.instrumentOsnList.push({ id: e.id, name: e.name })
  );
  state.instrumentOsnIsShow = false;
};
const unmount_eq = eq => {
  state.eqList = [];
  eq.equipmentList.forEach(e => state.eqList.push({ id: e.id, name: e.name }));
  state.eqIsShow = false;
};

const saveOperation = () => {
  if (!state.formData) state.formData = new FormData();

  state.formData.append('name', state.name);
  state.formData.append('preTime', state.preTime);
  state.formData.append('helperTime', state.helperTime);
  state.formData.append('mainTime', state.mainTime);
  state.formData.append(
    'generalCountTime',
    Number(state.preTime) + Number(state.helperTime) + Number(state.mainTime)
  );
  state.formData.append('description', state.description);
  state.formData.append(
    'instrumentList',
    state.instrumentList.length ? JSON.stringify(state.instrumentList) : null
  );
  state.formData.append(
    'instrumentMerList',
    state.instrumentMerList.length
      ? JSON.stringify(state.instrumentMerList)
      : null
  );
  state.formData.append(
    'instrumentOsnList',
    state.instrumentOsnList.length
      ? JSON.stringify(state.instrumentOsnList)
      : null
  );
  state.formData.append(
    'eqList',
    state.eqList.length ? JSON.stringify(state.eqList) : null
  );
  if (props.operation?.id && state.id) {
    state.formData.append('id', state.id);
    operationStore.updateOperation(state.formData);
    destroyModalF();
    emit('unmount');
  } else {
    operationStore.createOperation(state.formData);
    destroyModalF();
    emit('unmount');
  }
};

const addDock = val => {
  if (!val?.target?.files) return null;
  [...val.target.files].forEach(f => {
    state.docFiles.push(f);
  });
  state.keyWhenModalGenerate = random(10, 999);
  state.isChangeFolderFile = true;
};

const addInstrument = (t = 'ins') => {
  if (t == 'mer') {
    state.metInstrumentKey = random(1, 999);
    state.instrumentMerIsShow = true;
  }

  if (t == 'ins') {
    state.instrumentKey = random(10, 999);
    state.instrumentIsShow = true;
  }

  if (t == 'osn') {
    state.osnInstrumentKey = random(10, 999);
    state.instrumentOsnIsShow = true;
  }
};

const addEquipment = () => {
  state.eqIsShow = true;
  state.eqKey = random(10, 999);
};

const setDocs = dc => {
  state.itemFiles = dc;
};

const openDock = () => {
  if (isEmpty(state.itemFiles)) return 0;
  state.showFile = true;
  state.keyWhenModalGenerateFileOpen = random(10, 999);
};

onMounted(async () => {
  operationStore.getAllTypeOperations();

  if (props.operation?.id) {
    const op = await operationStore.fetchOneOperationById(props.operation.id);
    state.id = op.id;
    state.name = op.name;
    state.preTime = op.preTime;
    state.helperTime = op.helperTime;
    state.mainTime = op.mainTime;
    state.generalCountTime =
      Number(state.preTime) + Number(state.helperTime) + Number(state.mainTime);
    state.description = op.description;

    if (op.instrumentList) state.instrumentList = JSON.parse(op.instrumentList);
    if (op.instrumentMerList)
      state.instrumentMerList = JSON.parse(op.instrumentMerList);

    if (op.instrumentOsnList)
      state.instrumentOsnList = JSON.parse(op.instrumentOsnList);
    if (op.eqList) state.eqList = JSON.parse(op.eqList);

    // получать полностью всю операцию для отрисовки документов
    state.documentsOperationList = op.documents;

    if (op.documents)
      op.documents.forEach(d =>
        state.dataMedia.push({ ...d, path: PATH_TO_FILE_CDN + d.path })
      );

    state.randomDataMedia = random(10, 999);
  }
});
</script>

<style scoped>
.gen_time {
  font-weight: bold;
  color: #1e1e1f;
}
.hooter {
  display: flex;
}
.hooter > div {
  width: 32%;
  margin: 5px;
}
.left_block,
.right_block {
  width: 48%;
  margin: 5px;
}
.content_block {
  display: flex;
  width: 100%;
}
.title_p input {
  width: 60px;
  height: fit-content;
}
.title_p div {
  width: 146px;
  height: fit-content;
  margin-left: 6px;
}
.title_p span {
  width: 250px;
}
.title_p {
  margin: 0;
  display: flex;
  align-items: center;
}
select {
  background: none;
  font-weight: bold;
  font-size: 16px;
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
