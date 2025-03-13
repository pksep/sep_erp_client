<template>
  <div class="main_block_content" data-testid="EditCbed-MainBlockContent">
    <div class="left_content" data-testid="EditCbed-LeftContent">
      <h3 data-testid="EditCbed-Title">Редактировать сборочную единицу</h3>
      <div class="block title_block" data-testid="EditCbed-TitleBlock">
        <p data-testid="EditCbed-TitleBlock-Paragraph">
          <span data-testid="EditCbed-Designation">Обозначение: </span
          ><input
            type="text"
            v-model.trim="state.obj.designation"
            @blur="checkDesignationUniq"
            data-testid="EditCbed-Designation-Input"
          />
          <span data-testid="EditCbed-Designation-Name">Наименование: </span
          ><input
            type="text"
            v-model.trim="state.obj.name"
            data-testid="EditCbed-DesignationName-Input"
          />
          <span>Ответственный: </span>
          <select
            class="select-small sle"
            v-model="state.obj.responsible"
            data-testid="EditCbed-responsible-select"
          >
            <option
              v-for="user in state.getUsers"
              :key="user"
              :value="user.id"
              :data-testid="`EditCbed-Responsible-Option${user.id}`"
            >
              {{ user.login }}
            </option>
          </select>
          <label
            class="label"
            for="attention"
            data-testid="EditCbed-Attention-Label"
            >Выделить</label
          >
          <input
            type="checkbox"
            id="attention"
            v-model="state.attention"
            data-testid="EditCbed-Attention-Checkbox"
          />
        </p>
      </div>
      <div class="content_left_block" data-testid="EditCbed-ContentLeftBlock">
        <div
          class="content_left_block_left"
          data-testid="EditCbed-Content-LeftBlock-Wrapper"
        >
          <div data-testid="EditCbed-Assembly-Block">
            <h3 data-testid="EditCbed-Assembly-Title">Комплектация</h3>
            <TableSpetification
              :listCbed="state.listCbed"
              :listDetal="state.listDetal"
              :listPokDet="state.listPokDet"
              :materialList="state.materialList"
              :izd="state.getOneSelectCbEd"
              :type_izd="IzdType.cbed"
              data-testid="EditCbed-Assembly-Table"
            />
            <!-- Покупные Детали -->
            <ModalBaseMaterial
              :key="state.modalMaterialKey"
              v-if="state.modalMaterialIsShow"
              @unmount_material="unmountMaterial"
              :instanMaterial="state.instanMaterial"
              :getOneMaterial="false"
              :allMaterial="state.listMaterials"
              :data-testid="`EditCbed-ModalBaseMaterial${state.modalMaterialKey}`"
            />
            <ModalBaseDetal
              v-if="state.showBFM"
              :key="state.generateKeyBFM"
              @responsDetal="responsDetal"
              :getListDetal="true"
              :listDetal="state.listDetal"
              :data-testid="`EditCbed-ModalBaseDetal${state.generateKeyBFM}`"
            />
            <div class="btn-control" data-testid="EditCbed-Button-Control">
              <select
                class="btn-add select-small"
                v-model="state.select_model"
                @change="changeSelected"
                data-testid="EditCbed-Select-Model"
              >
                <option value="1" data-testid="EditCbed-SelectModelOption1">
                  Добавить
                </option>
                <option value="2" data-testid="EditCbed-SelectModelOption2">
                  Сборочную единицу (тип СБ)
                </option>
                <option value="3" data-testid="EditCbed-SelectModelOption3">
                  Деталь (тип Д)
                </option>
                <option value="4" data-testid="EditCbed-SelectModelOption4">
                  Стандартную или покупную деталь (тип ПД)
                </option>
                <option value="5" data-testid="EditCbed-SelectModelOption5">
                  Расходный материал (тип РМ)
                </option>
              </select>
            </div>
          </div>
        </div>
        <div
          class="content_left_block_right"
          data-testid="EditCbed-ContentLeftBlock-Right"
        >
          <div data-testid="EditCbed-Description-Block">
            <h3 data-testid="EditCbed-Description-Title">
              Описание / Примечание
            </h3>
            <textarea
              maxlength="250"
              class="textarea"
              v-model.trim="state.obj.description"
              cols="30"
              rows="10"
              data-testid="EditCbed-Description-Textarea"
            ></textarea>
          </div>
          <div data-testid="EditCbed-Documents-Block">
            <TableDocument
              v-if="state.documentsData.length"
              :title="''"
              :key="state.table_document_key"
              :documents="state.documentsData"
              data-testid="EditCbed-Documents-Table"
            />
          </div>
          <div data-testid="EditCbed-Documents-Wrapper">
            <h3 data-testid="EditCbed-Documents-Title">Документы</h3>
            <div style="height: 50px" data-testid="EditCbed-FileLoader-Block">
              <FileLoader
                :typeGetFile="'getfile'"
                @unmount="unmountFile"
                data-testid="EditCbed-FileLoader"
              />
            </div>
            <div
              class="btn-control"
              style="margin-top: 20px"
              v-if="state.hasAcess"
              data-testid="EditCbed-AddFile-ModalBtnControl"
            >
              <button
                class="btn-small"
                @click="addFileModal"
                data-testid="EditCbed-AddFileModal-Button"
              >
                Добавить из базы
              </button>
            </div>
          </div>
          <h3
            class="link_h3"
            @click="showTechProcess"
            v-if="!state.isEditAndCopt"
            style="margin-top: 50px"
            data-testid="EditCbed-TechProcess-Title"
          >
            Технологический процес
            <span
              style="font-size: 12px"
              data-testid="EditCbed-TechProcess-OperationsCount"
            >
              ({{
                state.techProcesses && state.techProcesses?.operations
                  ? state.techProcesses.operations.length
                  : '0'
              }}
              операции)</span
            >
          </h3>
          <ModalTechProcess
            v-if="state.techProcessIsShow"
            :key="state.techProcessKey"
            :entity-type="IzdType.cbed"
            :entity-id="state.id"
            @unmount="unmountTechProcess"
            :techProcessID="state.techProcesses?.id"
            :data-testid="`EditCbed-ModalTechProcess${state.techProcesses?.id}`"
          />
          <h3 class="link_h3" data-testid="EditCbed-Cost-Title">
            Себестоимость
          </h3>
          <h3
            class="link_h3"
            @click="historyAction()"
            data-testid="EditCbed-History-Title"
          >
            История изменений
          </h3>
        </div>
      </div>
      <div
        class="container__out-btn-control"
        v-if="state.hasAcess"
        data-testid="EditCbed-OutBtn-Control"
      >
        <div
          class="btn-control out-btn-control control-save"
          data-testid="EditCbed-SaveBtn-Control"
        >
          <button
            class="btn-status"
            @click="exit"
            data-testid="EditCbed-Exit-Button"
          >
            В базу
          </button>
          <button
            class="btn-status btn-black"
            style="height: 0px"
            :disabled="state.loader"
            @click="presaveCbed"
            data-testid="EditCbed-Save-Button"
          >
            {{ route.params.copy == 'false' ? 'Сохранить ' : 'Добавить' }}
          </button>
        </div>
      </div>
    </div>

    <div class="right_content" data-testid="EditCbed-Right-Content">
      <div v-if="state.dataMedia" data-testid="EditCbed-Media-Block">
        <h3 data-testid="EditCbed-Media-Title">Медиа файлы</h3>
        <MediaSlider
          v-if="state.dataMedia.length"
          :data="state.dataMedia"
          :static="true"
          :key="state.dataMedia.length"
          :width="'width: 30%;'"
          :width_main="'width: 97%;'"
          data-testid="EditCbed-mediaSlider"
        />
      </div>
      <div data-testid="EditCbed-Parameters-Block">
        <h3 data-testid="EditCbed-Parameters-Title">Параметры</h3>
        <table class="tables_bf" data-testid="EditCbed-Parameters-Table">
          <thead>
            <tr data-testid="EditCbed-ParametersTableHeader">
              <th data-testid="EditCbed-ParametersTableHeader-Name">
                Наименование
              </th>
              <th data-testid="EditCbed-ParametersTableHeader-Ez">ЕИ</th>
              <th data-testid="EditCbed-ParametersTableHeader-Znach">
                Значение
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              class="tr_haracteristic td-row"
              v-for="(par, inx) in state.obj.parametrs"
              :key="inx"
              @click="state.selectParametrs = { par, inx }"
              :data-testid="`EditCbed-ParametersTableRow${inx}`"
            >
              <td data-testid="EditCbed-ParametersTbody-Name">
                <input
                  type="text"
                  class="inputs-small"
                  v-model="state.obj.parametrs[inx]['name']"
                  data-testid="EditCbed-ParametersTbody-NameInput"
                />
              </td>
              <td data-testid="EditCbed-ParametersTbody-Ez">
                <input
                  type="text"
                  style="width: 50px; text-align: center"
                  class="inputs-small small"
                  v-model="state.obj.parametrs[inx]['ez']"
                  data-testid="EditCbed-ParametersTbody-EzInput"
                />
              </td>
              <td data-testid="EditCbed-ParametersTbody-Znach">
                <input
                  type="text"
                  style="width: 50px; text-align: center"
                  class="inputs-small"
                  v-model="state.obj.parametrs[inx]['znach']"
                  data-testid="EditCbed-ParametersTbody-ZnachInput"
                />
              </td>
            </tr>
          </tbody>
        </table>
        <div
          class="btn-control"
          v-if="state.hasAcess"
          data-testid="EditCbed-ParametersBtn-Control"
        >
          <button
            class="btn-add btn-small"
            @click="addParametrs"
            data-testid="EditCbed-ParametersAdd-Btn"
          >
            Добавить
          </button>
          <button
            class="btn-small"
            @click="removeParametrs"
            data-testid="EditCbed-ParametersRemove-Btn"
          >
            Удалить
          </button>
        </div>
      </div>
      <div data-testid="EditCbed-Characteristics-Block">
        <h3 data-testid="EditCbed-Characteristics-Title">Характеристики</h3>
        <table class="tables_bf" data-testid="EditCbed-Characteristics-Table">
          <thead>
            <tr data-testid="EditCbed-Characteristics-TableHeader">
              <th data-testid="EditCbed-CharacteristicsTableHeader-Name">
                Наименование
              </th>
              <th data-testid="EditCbed-CharacteristicsTableHeader-Ez">ЕИ</th>
              <th data-testid="EditCbed-CharacteristicsTableHeader-Znach">
                Значение
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              class="tr_haracteristic td-row"
              v-for="(har, inx) in state.obj.characteristic"
              :key="inx"
              @click="state.selectHaracteristic = { har, inx }"
              :data-testid="`EditCbed-Characteristics-TableRow${inx}`"
            >
              <td data-testid="EditCbed-CharacteristicsTableRow-Name">
                <input
                  type="text"
                  class="inputs-small"
                  v-model="state.obj.characteristic[inx]['name']"
                  data-testid="EditCbed-CharacteristicsTableRow-NameInput"
                />
              </td>
              <td data-testid="EditCbed-CharacteristicsTableRow-Ez">
                <input
                  type="text"
                  style="width: 50px; text-align: center"
                  class="inputs-small small"
                  v-model="state.obj.characteristic[inx]['ez']"
                  data-testid="EditCbed-CharacteristicsTableRow-EzInput"
                />
              </td>
              <td data-testid="EditCbed-CharacteristicsTableRow-Znach">
                <input
                  type="text"
                  style="width: 50px; text-align: center"
                  class="inputs-small"
                  v-model="state.obj.characteristic[inx]['znach']"
                  data-testid="EditCbed-CharacteristicsTableRow-ZnachInput"
                />
              </td>
            </tr>
          </tbody>
        </table>
        <div
          class="btn-control"
          v-if="state.hasAcess"
          data-testid="EditCbed-Characteristics-BtnControl"
        >
          <button
            class="btn-add btn-small"
            @click="addHaracteristic"
            data-testid="EditCbed-Characteristics-AddBtn"
          >
            Добавить
          </button>
          <button
            class="btn-small"
            @click="removeHaracteristic"
            data-testid="EditCbed-Characteristics-RemoveBtn"
          >
            Удалить
          </button>
        </div>
      </div>
      <h3
        class="link_h3"
        @click="showModalNode"
        data-testid="EditCbed-Accessory-Title"
      >
        Принадлежность
      </h3>
      <NodeParent
        v-if="state.selectedCbedNode && state.show_node_modal"
        :izd="state.selectedCbedNode"
        :key="state.key_node_modal"
        :no_show_det="'true'"
        :css="'full'"
        :title="' '"
        :data-testid="`EditCbed-NodeParent${state.key_node_modal}`"
      />
    </div>
    <ModalBaseCbed
      v-if="state.showCbed"
      :key="state.generateKeyCbed"
      @responsCbed="responsCbed"
      :getListCbed="true"
      :relativeCbedId="route.params?.id"
      :listCbed="state.listCbed"
      :data-testid="`EditCbed-ModalBaseCbed${state.generateKeyCbed}`"
    />
    <ModalHistoryAction
      v-if="state.action_modal_key"
      :key="state.action_modal_key"
      :type="'cbed'"
      :object_id="state.getOneSelectCbEd.id"
      :name="`Обозначение: ${state.obj.designation}\n Наименование: ${state.obj.name}`"
      :data-testid="`EditCbed-ModalHistoryAction${state.getOneSelectCbEd.id}`"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.documentsData"
      @unmount="unmountFilemodal"
      :search="state.obj.designation"
      :data-testid="`EditCbed-ModalBaseFiles${state.fileModalKey}`"
    />
    <ModalPromptMini
      v-if="state.keyPromptMini"
      :key="state.keyPromptMini"
      :text="'При обновлении спецификации, наборы на сборку станут неактуальными. Желаете продолжить?'"
      @unmount="unmountPrompt"
    />

    <Loader v-if="state.loader" data-testid="EditCbed-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import TableSpetification from '@/components/CbEd/TableSptification';
import ModalHistoryAction from '@/components/ModalHistoryAction';
import NodeParent from '@/components/Materials/TableNode';
import ModalBaseCbed from '@/components/CbEd/ModalBaseCbed';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import ModalBaseDetal from '@/components/BaseDetal/ModalBaseDetal';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { onMounted, reactive, watch, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';
import { useCbedStore } from '@/stores/cbed';
import { useUsersStore } from '@/stores/users';
import { ModuleInclude } from '@sep-erp-server/zod-shared';
import { sha256 } from 'js-sha256';

import { IzdType } from '@sep-erp-server/zod-shared';
import { isThisExclusionDesignation } from '@sep-erp-server/zod-shared';
import ModalPromptMini from '@/UI/ModalPromptMini.vue';
import { useAssembleStore } from '@/stores/assemble';

const usersStore = useUsersStore();
const cbedStore = useCbedStore();
const authStore = useAuthStore();
const assembleStore = useAssembleStore();
const navigationStore = useNavigationStore();
const router = useRouter();
const route = useRoute();

const state = reactive({
  obj: {
    designation: '',
    name: '',
    responsible: '',
    description: '',
    parametrs: [{ name: 'Норма времени на сборку', ez: 'ч', znach: 0 }],
    characteristic: [{ name: 'Масса', ez: 'кг', znach: 0 }]
  },
  keyPromptMini: null,
  selectedCbedNode: null,
  attention: false,
  docFiles: [],
  formData: null,
  modalMaterialKey: random(10, 999),
  modalMaterialIsShow: false,
  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],

  listMaterials: [],

  selectHaracteristic: null,
  selectParametrs: null,

  techProcessIsShow: false,
  techProcessKey: random(10, 999),
  variableDensity: 0,
  techProcesses: null,

  isSpecificationChanged: false,
  listDetalInitial: [],
  listCbedInitial: [],
  listPokDetInitial: [],
  listMaterialInitial: [],

  select_model: 1,

  showBFM: false,
  generateKeyBFM: random(1, 999),
  show_node_modal: false,
  key_node_modal: random(1, 999),
  instanMaterial: 1,
  id: null,
  documentsData: [],
  table_document_key: random(10, 999),

  showCbed: false,
  generateKeyCbed: random(1, 999),
  hashObjet: {},
  showModalFile: false,
  fileModalKey: random(1, 999),
  loader: false,
  idWithThisDesignation: Number(route.params.id),
  action_modal_key: null,
  dataMedia: [],
  getUsers: computed(() => usersStore.getUsers),
  getOneSelectCbEd: computed(() => cbedStore.getOneSelectCbEd),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseCbed', 'changeEverything')
  ),
  isEditAndCopt: computed(() => route.params.copy === 'true')
});

watch(
  () => state.documentsData.length,
  function () {
    state.table_document_key = random(1, 999);
  }
);

const unmountPrompt = async (data: boolean): Promise<void> => {
  if (data) {
    await saveCbed();
  }
  state.keyPromptMini = null;
};

const unmountFilemodal = res => {
  if (res) state.documentsData = res;
  state.documentsData.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );
};

const unmountTechProcess = tp => {
  if (!tp?.id) return false;

  state.techProcesses = tp;
  localStorage.setItem('tpID', tp.id);
  if (tp.opers.length) {
    state.obj.parametrs[0].znach = 0;
    tp.opers.forEach(op => {
      state.obj.parametrs[0].znach =
        Number(state.obj.parametrs[0].znach) +
        (Number(op.preTime) + Number(op.helperTime) + Number(op.mainTime));
    });
    state.obj.parametrs[0].znach = parseFloat(
      (state.obj.parametrs[0].znach / 60).toFixed(2)
    );
  }
};

const unmountFile = e => {
  if (!e) return 0;
  state.formData = e.formData;

  for (const file of state.formData.getAll('document')) {
    state.documentsData.push(file);
    const sliderData = {
      path: file.url,
      type: file.typefile,
      name: file.name
    };
    state.dataMedia.push(sliderData);
  }
};

const unmountMaterial = mat => {
  let listToCheck = [];
  if (state.instanMaterial == 2) {
    listToCheck = state.listPokDetInitial;
    state.listPokDet = mat.materialList;
  }
  if (state.instanMaterial == 3) {
    listToCheck = state.listMaterialInitial;
    state.materialList = mat.materialList;
  }

  if (!state.isSpecificationChanged) {
    state.isSpecificationChanged = !isListsEquial(
      listToCheck,
      mat.materialList
    );
  }
};

const isListsEquial = (firstArray: any[], secondArray: any[]): boolean => {
  if (firstArray.length !== secondArray.length) return false;
  for (const currentItem of firstArray) {
    const findItemIndex = secondArray.find(elem => elem.id === currentItem.id);
    if (!findItemIndex) return false;
  }
  return true;
};

const responsDetal = detal => {
  if (!state.isSpecificationChanged) {
    state.isSpecificationChanged = !isListsEquial(
      state.listDetalInitial,
      detal
    );
  }
  state.listDetal = detal;
};

const responsCbed = res => {
  if (!state.isSpecificationChanged) {
    state.isSpecificationChanged = !isListsEquial(state.listCbedInitial, res);
  }
  state.listCbed = res;
};

const historyAction = () => {
  state.action_modal_key = random(1, 888);
};
const checkDesignationUniq = async () => {
  if (isThisExclusionDesignation(state.obj.designation)) {
    state.idWithThisDesignation = 0;
    return;
  }
  const hash = sha256(state.obj.designation);
  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    state.idWithThisDesignation = state.hashObjet[hash];
  } else {
    state.loader = true;
    const result = await cbedStore.checkDesignationUniq(state.obj.designation);
    state.idWithThisDesignation = result;
    state.hashObjet[hash] = result;
    state.loader = false;
  }
  if (
    (state.idWithThisDesignation !== Number(route.params.id) ||
      state.isEditAndCopt) &&
    state.idWithThisDesignation
  ) {
    return showMessage('', 'Объект с таким обозначением уже существует', 'w');
  }
};

const presaveCbed = async () => {
  try {
    await checkDesignationUniq();
    if (state.obj.name.length < 3) {
      return showMessage(
        '',
        'Наименование должно быть длинее или равно 3-м символам',
        'w'
      );
    }
    if (
      (state.idWithThisDesignation !== Number(route.params.id) ||
        state.isEditAndCopt) &&
      state.idWithThisDesignation
    ) {
      return showMessage('', 'Объект с таким обозначением уже существует', 'w');
    }

    if (route.params.copy == 'true' || !state.isSpecificationChanged) {
      await saveCbed();
    } else {
      state.loader = true;
      const count = await assembleStore.fetchСountActiveKitsById(
        state.id,
        IzdType.cbed
      );
      state.loader = false;
      if (Number(count)) state.keyPromptMini = random(1, 999);
      else await saveCbed();
    }
  } finally {
    state.loader = false;
  }
};

const saveCbed = async () => {
  await checkDesignationUniq();
  if (state.obj.name.length < 3)
    return showMessage(
      '',
      'Наименование должно быть длинее или равно 3-м символам',
      'w'
    );
  if (
    (state.idWithThisDesignation !== Number(route.params.id) ||
      state.isEditAndCopt) &&
    state.idWithThisDesignation
  ) {
    return showMessage('', 'Объект с таким обозначением уже существует', 'w');
  }
  if (!state.formData) state.formData = new FormData();
  state.loader = true;
  state.formData.append(
    'techProcessID',
    state.isEditAndCopt ? null : state.techProcesses?.id || null
  );
  state.formData.append('name', state.obj.name);
  state.formData.append('designation', state.obj.designation);
  state.formData.append('responsible', state.obj.responsible);
  state.formData.append('description', state.obj.description);
  state.formData.append('parametrs', JSON.stringify(state.obj.parametrs));
  state.formData.append(
    'characteristic',
    JSON.stringify(state.obj.characteristic)
  );
  state.formData.append('attention', state.attention);

  if (state.listDetal.length)
    state.formData.append('listDetal', JSON.stringify(state.listDetal));
  if (state.listCbed.length)
    state.formData.append('listCbed', JSON.stringify(state.listCbed));

  if (state.listPokDet.length) {
    state.formData.append('listPokDet', JSON.stringify(state.listPokDet));
  }

  if (state.materialList.length) {
    state.formData.append('materialList', JSON.stringify(state.materialList));
  }

  const files = state.documentsData.map(file => file.id).filter(Boolean);
  state.formData.append('file_base', JSON.stringify(files));
  try {
    if (route.params.copy === 'false') {
      state.formData.append('id', state.id);
      await cbedStore.updateCbed(state.formData);
      reloadPage(state.id);
    } else {
      const cbed = await cbedStore.createNewCbEd(state.formData);

      cbed && reloadPage(cbed.id);
    }
  } finally {
    state.formData = new FormData();
    state.loader = false;
  }
};

const reloadPage = async (cbedId?: number): Promise<void> => {
  state.formData = new FormData();
  state.loader = false;

  await router.push({
    path: `/cbed/edit/false/${cbedId}`
  });
  location.reload();
};

const changeSelected = () => {
  switch (Number(state.select_model)) {
    case 2:
      state.showCbed = true;
      state.generateKeyCbed = random(1, 999);
      break;
    case 3:
      state.showBFM = true;
      state.generateKeyBFM = random(1, 999);
      break;
    case 4:
      state.instanMaterial = 2;
      state.listMaterials = state.listPokDet;
      state.modalMaterialKey = random(10, 999);
      state.modalMaterialIsShow = true;
      break;
    case 5:
      state.instanMaterial = 3;
      state.listMaterials = state.materialList;
      state.modalMaterialKey = random(10, 999);
      state.modalMaterialIsShow = true;
      break;
  }
  state.select_model = 1;
};

const addHaracteristic = () => {
  state.obj.characteristic.push({ name: '', ez: '', znach: 0 });
};

const addParametrs = () => {
  state.obj.parametrs.push({ name: '', ez: '', znach: 0 });
};

const removeHaracteristic = () => {
  if (
    state.selectHaracteristic?.inx !== 0 &&
    state.selectHaracteristic?.inx !== 1
  ) {
    state.obj.characteristic.splice(state.selectHaracteristic.inx, 1);
    state.selectHaracteristic = null;
  }
};

const removeParametrs = () => {
  if (state.selectParametrs !== null) {
    state.obj.parametrs.splice(state.selectParametrs.inx, 1);
    state.selectParametrs = null;
  }
};

const showTechProcess = () => {
  state.techProcessIsShow = true;
  state.techProcessKey = random(1, 999);
};

const exit = () => {
  router.push('/basedetals');
  navigationStore.delitPathNavigate(route.path);
};

const updateForEdit = async () => {
  state.attention = state.getOneSelectCbEd.attention;
  state.obj.name = state.getOneSelectCbEd.name;
  state.obj.designation = state.getOneSelectCbEd.designation;
  state.obj.responsible = state.getOneSelectCbEd.responsibleId;
  state.obj.description = state.getOneSelectCbEd.description;
  state.obj.parametrs = state.getOneSelectCbEd.parametrs;
  state.obj.characteristic = state.getOneSelectCbEd.characteristic;
  state.materialList = state.getOneSelectCbEd.materialList;
  state.listPokDet = state.getOneSelectCbEd.listPokDet;
  state.listDetal = state.getOneSelectCbEd.listDetal;
  state.listCbed = state.getOneSelectCbEd.listCbed;
  state.listDetalInitial = [].concat(state.getOneSelectCbEd.listDetal);
  state.listCbedInitial = [].concat(state.getOneSelectCbEd.listCbed);
  state.listMaterialInitial = [].concat(state.getOneSelectCbEd.materialList);
  state.listPokDetInitial = [].concat(state.getOneSelectCbEd.listPokDet);

  if (route.params.copy == 'false') {
    state.documentsData = state.getOneSelectCbEd.documents;

    state.documentsData.forEach(file =>
      state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
    );
    if (route.params.copy == 'false') state.id = state.getOneSelectCbEd.id;

    const { techProcesses } = await cbedStore.getOneCbedTechProcess(
      state.getOneSelectCbEd.id
    );
    if (techProcesses) state.techProcesses = techProcesses;
  }
};

const addFileModal = () => {
  state.fileModalKey = random(1, 999);
  state.showModalFile = true;
};

const showModalNode = () => {
  if (!state.getOneSelectCbEd) return false;

  state.selectedCbedNode = Object.assign({}, state.getOneSelectCbEd);
  state.show_node_modal = !state.show_node_modal;
  state.key_node_modal = random(1, 999);
};

onMounted(async () => {
  if (!route.params?.id) return router.back();

  if (route.params.copy == 'false') state.id = Number(route.params.id);

  const res = await cbedStore.getOneCbEdById({
    id: Number(route.params.id),
    modelsInclude: [
      ModuleInclude.detal,
      ModuleInclude.product,
      ModuleInclude.document
    ]
  });
  cbedStore.setOneCbed(res);

  state.loader = true;
  await usersStore.getAllUsers({
    light: true,
    checkedCaсhе: false,
    includeRole: false
  });
  let izd_products = await cbedStore.fetchIncludesCbed({
    includes: ['products'],
    id: state.getOneSelectCbEd.id
  });
  !izd_products ? (izd_products = []) : (izd_products = izd_products.products);
  state.getOneSelectCbEd.products = izd_products;

  await updateForEdit();
  state.loader = false;
});
</script>

<style scoped>
.sle {
  background-color: white;
}
.absolute_znach {
  position: absolute;
  margin-left: 90px;
  margin-top: -21px;
  user-select: none;
}
.control-save {
  width: 60%;
  position: fixed;
  bottom: 10px;
  background-color: white;
}
.small {
  width: 120px;
}
.tr_haracteristic td {
  height: 10px;
}
.td_center {
  text-align: center;
}
.title_block {
  width: 98%;
  display: flex;
  justify-content: space-between;
}
.title_block p * {
  margin-left: 5px;
}
.title_block input[type='text'] {
  width: 190px;
}
.title_block {
  height: 47px;
  display: flex;
  align-items: center;
}
.content_left_block {
  width: 100%;
  display: flex;
}
.content_left_block > div {
  margin: 10px;
}
.tables_bf th {
  width: 100%;
}
.content_left_block_left {
  width: 50%;
}
.content_left_block_right {
  width: 50%;
}
.left_content {
  width: 1050px;
}
.main_block_content {
  display: flex;
}
textarea {
  width: 100%;
}
.right_content {
  padding: 10px;
  margin-top: 20px;
}
.td_link {
  cursor: pointer;
  user-select: none;
  text-decoration: underline;
  color: rgb(17, 90, 124);
  font-size: 14px;
  text-align: center;
  font-weight: bold;
}
.td_link:hover {
  color: rgb(36, 140, 189);
}
.select-small {
  width: 110px;
}
.btn-control {
  margin-top: 50px;
}
</style>
