<template>
  <div class="main_block_content" data-testid="EditProduct-BlockContent">
    <h3 data-testid="EditProduct-Title-RouteName">{{ $route.name }}</h3>
    <div class="block title_block" data-testid="EditProduct-Title-BlockContent">
      <p data-testid="EditProduct-Paragraph-Designation">
        <span data-testid="EditProduct-Title-Designation">Обозначение: </span
        ><input
          type="text"
          @blur="checkDesignationUniq"
          v-model.trim="state.obj.designation"
          data-testid="EditProduct-Input-Designation"
        />
      </p>
      <p data-testid="EditProduct-Paragraph-Articl">
        <span data-testid="EditProduct-Text-Articl">Артикул: </span
        ><input
          type="text"
          v-model.trim="state.obj.articl"
          data-testid="EditProduct-Input-Articl"
        />
      </p>
      <p data-testid="EditProduct-Paragraph-Name">
        <span data-testid="EditProduct-Text-Name">Наименование: </span
        ><input
          type="text"
          v-model.trim="state.obj.name"
          data-testid="EditProduct-Input-Name"
        />
      </p>
      <span data-testid="EditProduct-Responsible-Name">Ответственный: </span>
      <select
        class="select-small sle"
        v-model="state.obj.responsible"
        data-testid="EditProduct-Select-Responsible"
      >
        <option
          v-for="user in state.getUsers"
          :key="user"
          :value="user.id"
          :data-testid="`EditProduct-Option-User${user.id}`"
        >
          {{ user.login }}
        </option>
      </select>
      <p data-testid="EditProduct-Paragraph-Attention">
        <label
          class="label"
          for="attention"
          data-testid="EditProduct-Label-Attention"
          >Выделить</label
        >
        <input
          type="checkbox"
          id="attention"
          v-model="state.attention"
          data-testid="EditProduct-Checkbox-Attention"
        />
      </p>
      <p data-testid="EditProduct-Paragraph-CustomProduct">
        <label
          class="label"
          for="is_custom"
          data-testid="EditProduct-Label-CustomProduct"
          >Кастомное изделие</label
        >
        <input
          type="checkbox"
          id="is_custom"
          v-model="state.customProduct"
          data-testid="EditProduct-Checkbox-CustomProduct"
        />
      </p>
    </div>
    <div class="content_block" data-testid="EditProduct-ContentBlock">
      <div
        class="left_content"
        data-testid="EditProduct-ContentBlock-LeftContent"
      >
        <div
          class="content_left_block"
          data-testid="EditProduct-Content-LeftContentBlock"
        >
          <div
            class="content_left_block_left"
            data-testid="EditProduct-ContetnLeft-BlockLeft"
          >
            <div data-testid="EditProduct-Complectation">
              <h3 data-testid="EditProduct-Title-Complectation">
                Комплектация
              </h3>
              <TableSpetification
                :listCbed="state.listCbed"
                :listDetal="state.listDetal"
                :listPokDet="state.listPokDet"
                :materialList="state.materialList"
                :izd="state.getOneSelectProduct"
                :type_izd="'izd'"
              />
              <ModalBaseMaterial
                :key="state.modalMaterialKey"
                v-if="state.modalMaterialIsShow"
                @unmount_material="unmountMaterial"
                :instanMaterial="state.instanMaterial"
                :getOneMaterial="false"
                :allMaterial="state.listMaterials"
                :data-testid="`EditProduct-ModalBaseMaterial${state.modalMaterialKey}`"
              />
              <ModalBaseDetal
                v-if="state.showBFM"
                :key="state.generateKeyBFM"
                @responsDetal="responsDetal"
                :getListDetal="true"
                :listDetal="state.listDetal"
                :data-testid="`EditProduct-ModalBaseDetal${state.generateKeyBFM}`"
              />
              <div
                class="btn-control"
                data-testid="EditProduct-ModalBaseDetal-ButtonControl"
              >
                <select
                  class="btn-add select-small"
                  v-model="state.select_model"
                  @change="changeSelected"
                  data-testid="EditProduct-Select-SelectModel"
                >
                  <option value="1" data-testid="EditProduct-Option-Add">
                    Добавить
                  </option>
                  <option
                    value="2"
                    data-testid="EditProduct-Option-AssemblyUnit"
                  >
                    Сборочную единицу (тип СБ)
                  </option>
                  <option value="3" data-testid="EditProduct-Option-Detail">
                    Деталь (тип Д)
                  </option>
                  <option
                    value="4"
                    data-testid="EditProduct-Option-StandardPurchasedDetail"
                  >
                    Стандартную или покупную деталь (тип ПД)
                  </option>
                  <option
                    value="5"
                    data-testid="EditProduct-Option-ConsumableMaterial"
                  >
                    Расходный материал (тип РМ)
                  </option>
                </select>
              </div>
              <div data-testid="EditProduct-Parameters">
                <h3 data-testid="EditProduct-Title-Parameters">Параметры</h3>
                <table
                  class="tables_bf"
                  data-testid="EditProduct-ParametersTables"
                >
                  <thead data-testid="EditProduct-ParametersTables-Thead">
                    <tr data-testid="EditProduct-ParametersTables-TableRow">
                      <th data-testid="EditProduct-TableHeader-Name">
                        Наименование
                      </th>
                      <th data-testid="EditProduct-TableHeader-Unit">ЕИ</th>
                      <th data-testid="EditProduct-TableHeader-Value">
                        Значение
                      </th>
                    </tr>
                  </thead>
                  <tbody data-testid="EditProduct-ParametersTables-Tbody">
                    <tr
                      class="tr_haracteristic td-row"
                      v-for="(par, inx) in state.obj.parametrs"
                      :key="inx"
                      @click="state.selectParametrs = { par, inx }"
                      :data-testid="`EditProduct-TableRow-Parameter${inx}`"
                    >
                      <td>
                        <input
                          type="text"
                          class="inputs-small"
                          v-model="state.obj.parametrs[inx]['name']"
                          data-testid="EditProduct-TableCell-Name"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          style="width: 50px; text-align: center"
                          class="inputs-small small"
                          v-model="state.obj.parametrs[inx]['ez']"
                          data-testid="EditProduct-TableCell-Unit"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          style="width: 50px; text-align: center"
                          class="inputs-small"
                          v-model="state.obj.parametrs[inx]['znach']"
                          data-testid="EditProduct-TableCell-Value"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div
                  class="btn-control"
                  v-if="state.hasAcess"
                  data-testid="EditProduct-Div-ButtonControl"
                >
                  <button
                    class="btn-add btn-small"
                    @click="addParametrs"
                    data-testid="EditProduct-Button-AddParameter"
                  >
                    Добавить
                  </button>
                  <button
                    class="btn-small"
                    @click="removeParametrs"
                    data-testid="EditProduct-Button-RemoveParameter"
                  >
                    Удалить
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div
            class="content_left_block_right"
            data-testid="EditProduct-Button-LeftBlock"
          >
            <div data-testid="EditProduct-Description-Block">
              <h3 data-testid="EditProduct-Description-Title">
                Описание / Примечание
              </h3>
              <textarea
                maxlength="250"
                class="textarea"
                v-model.trim="state.obj.description"
                cols="30"
                rows="10"
                data-testid="EditProduct-Description-Textarea"
              ></textarea>
            </div>
            <div data-testid="EditProduct-TableDocuments">
              <TableDocument
                v-if="state.documentsData.length"
                :title="''"
                :documents="state.documentsData"
                :key="state.table_document_key"
              />
            </div>
            <div data-testid="EditProduct-Documents">
              <h3 data-testid="EditProduct-Documents-Title">Документы</h3>
              <div
                style="height: 50px"
                data-testid="EditProduct-Documents-FileLoader"
              >
                <FileLoader
                  :typeGetFile="'getfile'"
                  @unmount="unmountFile"
                  data-testid="EditProduct-FileLoader"
                />
              </div>
              <div
                class="btn-control"
                style="margin-top: 20px"
                data-testid="EditProduct-Button-Control"
              >
                <button
                  class="btn-small"
                  @click="addFileModal"
                  data-testid="EditProduct-Button-AddFile"
                >
                  Добавить из базы
                </button>
              </div>
            </div>
            <h3
              class="link_h3"
              @click="showTechProcess"
              v-if="state.techProcesses"
              data-testid="EditProduct-Title-TechProcess"
            >
              Технологический процес
              <span
                style="font-size: 12px"
                data-testid="EditProduct-Text-TechProcess"
              >
                ({{
                  state.techProcesses && state.techProcesses.operations
                    ? state.techProcesses.operations.length
                    : '0'
                }}
                операции)</span
              >
            </h3>
            <h3
              v-else-if="!state.isEditAndCopt"
              class="link_h3"
              @click="createTechProcess"
              data-testid="EditProduct-Title-TechProcessElse"
            >
              Добавить технологический процесс
            </h3>
            <h3 class="link_h3" data-testid="EditProduct-CostPrice-Title">
              Себестоимость
            </h3>
            <h3
              class="link_h3"
              @click="historyAction"
              data-testid="EditProduct-HistoryChange-Title"
            >
              История изменений
            </h3>
          </div>
        </div>
        <div
          class="container__out-btn-control"
          v-if="state.hasAcess"
          data-testid="EditProduct-ButtonControl"
        >
          <div
            class="btn-control out-btn-control control-save"
            data-testid="EditProduct-ButtonControl-Save"
          >
            <button
              class="btn-status"
              @click="exit"
              data-testid="EditProduct-ButtonControl-Status"
            >
              В базу
            </button>
            <button
              class="btn-status btn-black"
              style="height: 0px"
              :disabled="state.loader"
              @click="preSaveProduct"
              data-testid="EditProduct-ButtonControl-Save"
            >
              Сохранить
            </button>
          </div>
        </div>
      </div>

      <div
        class="right_content"
        data-testid="EditProduct-ButtonControl-RightContent"
      >
        <div
          v-if="state.dataMedia"
          data-testid="EditProduct-ButtonControl-DataMedia"
        >
          <h3 data-testid="EditProduct-DataMedia-Title">Медиа файлы</h3>
          <MediaSlider
            v-if="state.dataMedia"
            :static="true"
            :data="state.dataMedia"
            :key="state.dataMedia.length"
            :width="'width: 30%;'"
            :width_main="'width: 97%;'"
            data-testid="EditProduct-DataMedia-MediaSlider"
          />
        </div>
        <div data-testid="EditProduct-CharacteresticTable-Wrapper">
          <h3 data-testid="EditProduct-CharacteresticTable-Title">
            Характеристики
          </h3>
          <table
            class="tables_bf"
            data-testid="EditProduct-Characterestic-Table"
          >
            <thead data-testid="EditProduct-CharacteresticTable-Thead">
              <tr data-testid="EditProduct-CharacteresticThead-TableRow">
                <th data-testid="EditProduct-CharacteresticThead-Name">
                  Наименование
                </th>
                <th data-testid="EditProduct-CharacteresticThead-Ez">ЕИ</th>
                <th data-testid="EditProduct-CharacteresticThead-Znach">
                  Значение
                </th>
              </tr>
            </thead>
            <tbody data-testid="EditProduct-Characterestic-Tbody">
              <tr
                class="tr_haracteristic td-row"
                v-for="(har, inx) in state.obj.characteristic"
                :key="inx"
                @click="state.selectCharacteristic = { har, inx }"
                :data-testid="`EditProduct-Characterestic-TableRow${har.name}`"
              >
                <td data-testid="EditProduct-CharacteresticTbody-Name">
                  <input
                    type="text"
                    class="inputs-small"
                    v-model="state.obj.characteristic[inx]['name']"
                    data-testid="EditProduct-CharacteresticTbody-NameInput"
                  />
                </td>
                <td data-testid="EditProduct-CharacteresticTbody-Ez">
                  <input
                    type="text"
                    style="width: 50px; text-align: center"
                    class="inputs-small small"
                    v-model="state.obj.characteristic[inx]['ez']"
                    data-testid="EditProduct-CharacteresticTbody-EzInput"
                  />
                </td>
                <td data-testid="EditProduct-CharacteresticTbody-Znach">
                  <input
                    type="text"
                    style="width: 50px; text-align: center"
                    class="inputs-small"
                    data-testid="EditProduct-CharacteresticTbody-ZnachInput"
                    v-model="state.obj.characteristic[inx]['znach']"
                  />
                </td>
              </tr>
            </tbody>
          </table>

          <div
            class="btn-control"
            v-if="state.hasAcess"
            data-testid="EditProduct-ButtonControl"
          >
            <button
              class="btn-add btn-small"
              @click="addCharacteristic"
              data-testid="EditProduct-ButtonControl-Added"
            >
              Добавить
            </button>
            <button
              class="btn-small"
              @click="removeCharacteristic"
              data-testid="EditProduct-ButtonControl-Remove"
            >
              Удалить
            </button>
          </div>
        </div>
        <h3
          class="link_h3"
          @click="showModalNode"
          data-testid="EditProduct-Accessory-Title"
        >
          Принадлежность
        </h3>
        <NodeParent
          v-if="state.getOneSelectProduct && state.show_node_modal"
          :izd="state.getOneSelectProduct"
          :key="state.key_node_modal"
          :no_show_det="'true'"
          :no_show_cb="'true'"
          :css="'full'"
          :title="' '"
          data-testid="EditProduct-Accessory"
        />
      </div>
    </div>
    <ModalBaseCbed
      v-if="state.showCbed"
      :key="state.generateKeyCbed"
      @responsCbed="responsCbed"
      :getListCbed="true"
      :listCbed="state.listCbed"
      :data-testid="`EditProduct-ModalBaseCbed${state.generateKeyCbed}`"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.documentsData"
      @unmount="unmountFilemodal"
      :search="state.obj.articl"
      :data-testid="`EditProduct-ModalBaseFiles${state.fileModalKey}`"
    />
    <ModalTechProcess
      v-if="state.techProcessKey"
      :key="state.techProcessKey"
      :entity-type="IzdType.product"
      :entity-id="state.getOneSelectProduct.id"
      :documents="state.documentsData"
      @unmount="unmountTechProcess"
      :techProcessID="state.techProcesses?.id"
      :data-testid="`EditProduct-ModalTechProcess${state.techProcesses?.id}`"
    />
    <ModalHistoryAction
      v-if="state.action_modal_key"
      :key="state.action_modal_key"
      :name="`Артикул: ${state.obj.articl},\n Наименование: ${state.obj.name}`"
      :type="IzdType.product"
      :object_id="state.getOneSelectProduct.id"
      :data-testid="`EditProduct-ModalHistoryAction${state.getOneSelectProduct.id}`"
    />

    <ModalPromptMini
      v-if="state.keyPromptMini"
      :key="state.keyPromptMini"
      :text="'При обновлении спецификации, наборы на сборку станут неактуальными. Желаете продолжить?'"
      @unmount="unmountPrompt"
    />

    <Loader v-if="state.loader" data-testid="EditProduct-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalHistoryAction from '@/components/ModalHistoryAction';
import NodeParent from '@/components/Materials/TableNode';
import MediaSlider from '@/components/FileBase/MediaSlider';
import ModalBaseCbed from '@/components/CbEd/ModalBaseCbed';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import ModalBaseDetal from '@/components/BaseDetal/ModalBaseDetal';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import TableSpetification from '@/components/CbEd/TableSptification';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import { computed, onMounted, reactive, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';
import { useProductStore } from '@/stores/product';
import { useUsersStore } from '@/stores/users';
import { IzdType, ModuleInclude } from '@sep-erp-server/zod-shared';
import { sha256 } from 'js-sha256';
import { isThisExclusionDesignation } from '@sep-erp-server/zod-shared';
import ModalPromptMini from '@/UI/ModalPromptMini.vue';
import { useAssembleStore } from '@/stores/assemble';

const usersStore = useUsersStore();
const productStore = useProductStore();
const authStore = useAuthStore();
const assembleStore = useAssembleStore();
const navigationStore = useNavigationStore();
const route = useRoute();
const router = useRouter();

const state = reactive({
  idWithThisDesignation: Number(route.params.id),
  isSpecificationChanged: false,
  customProduct: false,
  keyPromptMini: null,
  obj: {
    articl: '',
    name: '',
    responsible: '',
    description: '',
    parametrs: [{ name: 'Норма времени на сборку', ez: 'ч', znach: 0 }],
    characteristic: [
      { name: 'Рекомендуемый остаток', ez: 'шт', znach: 0 },
      { name: 'Минимальный остаток', ez: 'шт', znach: 0 }
    ],
    designation: ''
  },
  docFiles: [],
  formData: null,
  modalMaterialKey: random(10, 999),
  modalMaterialIsShow: false,
  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],
  listDetalInitial: [],
  listCbedInitial: [],
  listPokDetInitial: [],
  listMaterialInitial: [],

  listMaterials: [],

  selectCharacteristic: null,
  selectParametrs: null,

  techProcessKey: null,
  variableDensity: 0,
  techProcesses: null,

  attention: false,

  select_model: 1,

  showBFM: false,
  generateKeyBFM: random(1, 999),
  show_node_modal: false,
  key_node_modal: random(1, 999),

  showCbed: false,
  generateKeyCbed: random(1, 999),

  id: null,
  documentsData: [],
  dataMedia: [],
  isEditAndCopt: computed(() => route.params.copy === 'true'),
  table_document_key: random(10, 999),

  showModalFile: false,
  fileModalKey: random(1, 999),
  loader: false,
  hashObjet: {},
  action_modal_key: null,
  getUsers: computed(() => usersStore.getUsers),
  getOneSelectProduct: computed(() => productStore.getOneSelectProduct),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseProduct', 'changeEverything')
  ),

  instanMaterial: 2
});

watch(
  () => state.customProduct,
  val => {
    if (val) {
      state.obj.name = `КИ ${state.obj.name}`;
    } else {
      state.obj.name = state.obj.name.replace(/^КИ/, '').trim();
    }
  }
);

watch(
  () => state.documentsData.length,
  function () {
    state.table_document_key = random(1, 999);
  }
);

const unmountPrompt = async (data: boolean): Promise<void> => {
  if (data) {
    await saveProduct();
  }
  state.keyPromptMini = null;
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

const unmountFilemodal = res => {
  if (res) state.documentsData = res;
  state.documentsData.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );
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

const historyAction = () => {
  state.action_modal_key = random(1, 888);
};

const checkDesignationUniq = async () => {
  if (isThisExclusionDesignation(state.obj.designation, true)) {
    state.idWithThisDesignation = 0;
    return;
  }
  const hash = sha256(state.obj.designation);
  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    state.idWithThisDesignation = state.hashObjet[hash];
  } else {
    state.loader = true;
    const result = await productStore.checkDesignationUniq(
      state.obj.designation
    );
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

const preSaveProduct = async () => {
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
  try {
    if (route.params.copy == 'true' || !state.isSpecificationChanged) {
      await saveProduct();
    } else {
      state.loader = true;
      const count = await assembleStore.fetchСountActiveKitsById(
        state.id,
        IzdType.product
      );
      state.loader = false;
      if (Number(count)) state.keyPromptMini = random(1, 999);
      else await saveProduct();
    }
  } finally {
    state.loader = false;
  }
};

const saveProduct = async () => {
  if (!state.formData) state.formData = new FormData();
  state.loader = true;

  state.formData.append(
    'techProcessID',
    state.isEditAndCopt ? null : state.techProcesses?.id || null
  );
  state.formData.append('name', state.obj.name);
  state.formData.append('articl', state.obj.articl);
  state.formData.append('responsible', state.obj.responsible);
  state.formData.append('description', state.obj.description);
  state.formData.append('parametrs', JSON.stringify(state.obj.parametrs));
  state.formData.append(
    'characteristic',
    JSON.stringify(state.obj.characteristic)
  );
  state.formData.append('designation', state.obj.designation);
  state.formData.append('attention', state.attention);
  state.formData.append('is_custom', state.customProduct);

  if (state.listDetal.length)
    state.formData.append('listDetal', JSON.stringify(state.listDetal));
  if (state.listCbed.length)
    state.formData.append('listCbed', JSON.stringify(state.listCbed));
  if (state.listPokDet.length)
    state.formData.append('listPokDet', JSON.stringify(state.listPokDet));
  if (state.materialList.length)
    state.formData.append('materialList', JSON.stringify(state.materialList));

  const files = state.documentsData.map(file => file.id).filter(Boolean);
  state.formData.append('file_base', JSON.stringify(files));
  try {
    if (route.params.copy == 'false') {
      state.formData.append('id', state.id);
      await productStore.updateProduct(state.formData);

      state.loader = false;
      state.formData = new FormData();
      window.location.reload();
    } else {
      const newProduct = await productStore.createNewProduct(state.formData);

      state.loader = false;
      state.formData = new FormData();
      await router.push(`/product/edit/false/${newProduct.id}`);
      window.location.reload();
    }
  } finally {
    state.formData = new FormData();
    state.loader = false;
  }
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

const responsDetal = detal => {
  if (!state.isSpecificationChanged) {
    state.isSpecificationChanged = !isListsEquial(
      state.listDetalInitial,
      detal
    );
  }
  state.listDetal = detal;
};

const addCharacteristic = () => {
  if (!state.obj.characteristic) state.obj.characteristic = [];
  state.obj.characteristic.push({ name: '', ez: '', znach: 0 });
};

const addParametrs = () => {
  state.obj.parametrs.push({ name: '', ez: '', znach: 0 });
};

const removeCharacteristic = () => {
  if (state.selectCharacteristic?.inx < 2 || !state.selectCharacteristic?.inx)
    return false;
  if (state.selectCharacteristic) {
    state.obj.characteristic.splice(state.selectCharacteristic.inx, 1);
    state.selectCharacteristic = null;
  }
};

const removeParametrs = () => {
  if (state.selectParametrs) {
    state.obj.parametrs.splice(state.selectParametrs.inx, 1);
    state.selectParametrs = null;
  }
};

const showTechProcess = () => (state.techProcessKey = random(1, 999));

const createTechProcess = () => (state.techProcessKey = random(1, 999));

const exit = () => {
  router.push('/basedetals');
  navigationStore.delitPathNavigate(route.path);
};

const responsCbed = res => {
  if (!state.isSpecificationChanged) {
    state.isSpecificationChanged = !isListsEquial(state.listCbedInitial, res);
  }
  state.listCbed = res;
};

const isListsEquial = (firstArray: any[], secondArray: any[]): boolean => {
  if (firstArray.length !== secondArray.length) return false;
  for (const currentItem of firstArray) {
    const findItemIndex = secondArray.find(elem => elem.id === currentItem.id);
    if (!findItemIndex) return false;
  }
  return true;
};

const updateForEdit = async () => {
  state.customProduct = state.getOneSelectProduct.is_custom;
  state.attention = state.getOneSelectProduct.attention;
  state.obj.name = state.getOneSelectProduct.name;
  state.obj.name = state.obj.name.replace(/^КИ/, '').trim();
  state.obj.articl = state.getOneSelectProduct.articl;
  state.obj.responsible = state.getOneSelectProduct.responsibleId || null;
  state.obj.description = state.getOneSelectProduct.description;
  state.obj.parametrs = state.getOneSelectProduct.parametrs;
  state.obj.characteristic = state.getOneSelectProduct.characteristic;
  state.materialList = state.getOneSelectProduct.materialList;
  state.listPokDet = state.getOneSelectProduct.listPokDet;
  state.listDetal = state.getOneSelectProduct.listDetal;
  state.listCbed = state.getOneSelectProduct.listCbed;

  state.listDetalInitial = [].concat(state.getOneSelectProduct.listDetal);
  state.listCbedInitial = [].concat(state.getOneSelectProduct.listCbed);
  state.listMaterialInitial = [].concat(state.getOneSelectProduct.materialList);
  state.listPokDetInitial = [].concat(state.getOneSelectProduct.listPokDet);

  state.obj.designation = state.getOneSelectProduct.designation;

  if (route.params.copy == 'false') {
    state.documentsData = state.getOneSelectProduct.documents;
    state.getOneSelectProduct.documents.forEach(file =>
      state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
    );

    const { techProcesses } = await productStore.getOneProductTechProcess(
      state.getOneSelectProduct.id
    );
    if (techProcesses) state.techProcesses = techProcesses;

    state.id = state.getOneSelectProduct.id;
  }
};

const addFileModal = () => {
  state.fileModalKey = random(1, 999);
  state.showModalFile = true;
};

const showModalNode = () => {
  state.show_node_modal = !state.show_node_modal;
  state.key_node_modal = random(1, 999);
};

onMounted(async () => {
  if (!route.params?.id) return router.back();
  if (route.params.copy == 'false') state.id = Number(route.params?.id);

  const res = await productStore.getAllProductById({
    id: Number(route.params.id),
    modelsInclude: [
      ModuleInclude.detal,
      ModuleInclude.cbed,
      ModuleInclude.document,
      ModuleInclude.material
    ]
  });
  productStore.setOneProduct(res);

  state.loader = true;
  await usersStore.getAllUsers({ light: true, checkedCaсhе: false });

  await updateForEdit();
  state.loader = false;
});
</script>

<style scoped>
.sle {
  background-color: white;
}
.content_block {
  display: flex;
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
  display: flex;
}
.title_block * {
  margin-left: 5px;
}
.title_block > div {
  display: flex;
  justify-content: center;
  align-items: center;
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
textarea {
  width: 100%;
}
.right_content {
  padding: 10px;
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
</style>
