<template>
  <div class="main_block_content" data-testid="CreateCbed-MainContainer">
    <div class="left_content" data-testid="CreateCbed-LeftContent">
      <h3 data-testid="CreateCbed-Title">Создать сборочную единицу</h3>
      <div class="block title_block" data-testid="CreateCbed-Title-Block">
        <p data-testid="CreateCbed-Title-Paragraph">
          <span data-testid="CreateCbed-Input-Name">Обозначение: </span
          ><input
            type="text"
            @blur="checkDesignationUniq"
            v-model.trim="state.obj.designation"
            data-testid="CreateCbed-Input-Designation"
          />
          <span data-testid="CreateCbed-Text-Name">Наименование: </span
          ><input
            type="text"
            v-model.trim="state.obj.name"
            data-testid="CreateCbed-Input-Name"
          />
          <span data-testid="CreateCbed-Text-Responsible">Ответственный: </span>
          <select
            data-testid="CreateCbed-Select-Responsible"
            class="select-small sle"
            v-model="state.obj.responsible"
          >
            <option
              v-for="user in state.getUsers"
              :data-testid="`CreateCbed-Option-Responsible${user.id}`"
              :key="user"
              :value="user.id"
            >
              {{ user.login }}
            </option>
          </select>
          <label
            class="label"
            for="attention"
            data-testid="CreateCbed-Label-Highlight"
            >Выделить</label
          >
          <input
            type="checkbox"
            id="attention"
            v-model="state.attention"
            data-testid="CreateCbed-Label-HighlightCheckbox"
          />
        </p>
      </div>

      <div class="content_left_block" data-testid="CreateCbed-ContentBlock">
        <div
          class="content_left_block_left"
          data-testid="CreateCbed-ContentBlock-Left"
        >
          <div data-testid="CreateCbed-Complectation-Wrapper">
            <h3 data-testid="CreateCbed-Complectation-Title">Комплектация</h3>
            <TableSpetification
              :listCbed="state.listCbed"
              :listDetal="state.listDetal"
              :listPokDet="state.listPokDet"
              :materialList="state.materialList"
              :type_izd="'cbed'"
              data-testid="CreateCbed-Complectation-TableSpetification"
            />
            <!-- Покупные Детали -->
            <ModalBaseMaterial
              :key="state.modalMaterialKey"
              v-if="state.modalMaterialIsShow"
              @unmount_material="unmountMaterial"
              :instanMaterial="state.instanMaterial"
              :getOneMaterial="false"
              :allMaterial="state.listMaterials"
              :data-testid="`CreateCbed-ModalBaseMaterial${state.modalMaterialKey}`"
            />
            <ModalBaseDetal
              v-if="state.showBFM"
              :key="state.generateKeyBFM"
              @responsDetal="responsDetal"
              :getListDetal="true"
              :listDetal="state.listDetal"
              :data-testid="`CreateCbed-ModalBaseDetal${state.generateKeyBFM}`"
            />
            <div class="btn-control" data-testid="CreateCbed-Button-Control">
              <select
                class="btn-add select-small"
                v-model="state.select_model"
                @change="changeSelected"
                data-testid="CreateCbed-SelectModel"
              >
                <option data-testid="CreateCbed-SelectModel-Option1" value="1">
                  Добавить
                </option>
                <option data-testid="CreateCbed-SelectModel-Option2" value="2">
                  Сборочную единицу (тип СБ)
                </option>
                <option data-testid="CreateCbed-SelectModel-Option3" value="3">
                  Деталь (тип Д)
                </option>
                <option value="4" data-testid="CreateCbed-SelectModel-Option4">
                  Стандартную или покупную деталь (тип ПД)
                </option>
                <option value="5" data-testid="CreateCbed-SelectModel-Option5">
                  Расходный материал (тип РМ)
                </option>
              </select>
            </div>
          </div>
        </div>
        <div
          class="content_left_block_right"
          data-testid="CreateCbed-Description"
        >
          <div data-testid="CreateCbed-Description-Wrapper">
            <h3 data-testid="CreateCbed-Description-Title">
              Описание / Примечание
            </h3>
            <textarea
              maxlength="250"
              class="textarea"
              v-model.trim="state.obj.description"
              data-testid="CreateCbed-Description-Textarea"
              cols="30"
              rows="10"
            ></textarea>
          </div>
          <div data-testid="CreateCbed-Slider">
            <div class="slider" data-testid="CreateCbed-Slider-Wrapper">
              <h3 data-testid="CreateCbed-Slider-Title">Фото и видео</h3>
              <MediaSlider
                v-if="state.dataMedia.length"
                :static="true"
                :data="state.dataMedia"
                :key="state.dataMedia.length"
                :width="'width: 30%;'"
                :width_main="'width: 97%;'"
                data-testid="CreateCbed-Slider-MediaSlider"
              />
            </div>
            <h3 data-testid="CreateCbed-Documents">Документы</h3>
            <MiniTableDocument
              :arrFileGet="state.documentsData"
              @unmount="setDocs"
              style="margin-top: 50px"
              :key="state.documentsData.length"
              data-testid="CreateCbed-Documents-Table"
            />
            <div
              style="height: 50px"
              data-testid="CreateCbed-FileLoader-Wrapper"
            >
              <FileLoader
                :typeGetFile="'getfile'"
                @unmount="unmountFile"
                data-testid="CreateCbed-FileLoader"
              />
            </div>
          </div>
          <div
            class="btn-control"
            style="margin-top: 20px"
            data-testid="CreateCbed-Button-Control"
          >
            <button
              class="btn-small"
              @click="addFileModal"
              data-testid="CreateCbed-AddedBase"
            >
              Добавить из базы
            </button>
          </div>
          <h3 class="link_h3" data-testid="CreateCbed-CostPrice">
            Себестоимость
          </h3>
          <h3 class="link_h3" data-testid="CreateCbed-HistoryChange">
            История изменений
          </h3>
        </div>
      </div>
      <div
        class="btn-control out-btn-control control-save"
        v-if="state.hasAcess"
        data-testid="CreateCbed-Button-Control"
      >
        <button
          class="btn-status"
          @click="exit"
          data-testid="CreateCbed-Button-InBase"
        >
          В базу
        </button>
        <button
          class="btn-status btn-black"
          style="height: 0px"
          :disabled="state.loader"
          @click="saveCbed"
          data-testid="CreateCbed-Button-Save"
        >
          Сохранить
        </button>
      </div>
    </div>

    <div class="right_content" data-testid="CreateCbed-RightContent">
      <div data-testid="CreateCbed-RightContent-Wrapper">
        <h3 data-testid="CreateCbed-RightContent-Title">Параметры</h3>
        <table
          class="tables_bf"
          data-testid="CreateCbed-RightContent-ParametersTable"
        >
          <thead data-testid="CreateCbed-ParametersTable-Thead">
            <tr data-testid="CreateCbed-ParametersTable-TableRow">
              <th data-testid="CreateCbed-ParametersTableHead-Name">
                Наименование
              </th>
              <th data-testid="CreateCbed-ParametersTableHead-Ez">ЕИ</th>
              <th data-testid="CreateCbed-ParametersTableHead-Znach">
                Значение
              </th>
            </tr>
          </thead>
          <tbody data-testid="CreateCbed-ParametersTable-Tbody">
            <tr
              class="tr_haracteristic td-row"
              v-for="(par, inx) in state.obj.parametrs"
              :key="inx"
              @click="state.selectParametrs = { par, inx }"
              :data-testid="`CreateCbed-ParametersTableBody-TableRow${inx}`"
            >
              <td data-testid="CreateCbed-ParametersBody-Name">
                <input
                  type="text"
                  class="inputs-small"
                  v-model="state.obj.parametrs[inx]['name']"
                  data-testid="CreateCbed-ParametersBody-NameInput"
                />
              </td>
              <td data-testid="CreateCbed-ParametersBody-Ez">
                <input
                  type="text"
                  style="width: 50px; text-align: center"
                  class="inputs-small small"
                  data-testid="CreateCbed-ParametersBody-EzInput"
                  v-model="state.obj.parametrs[inx]['ez']"
                />
              </td>
              <td data-testid="CreateCbed-ParametersBody-Input">
                <input
                  type="text"
                  style="width: 50px; text-align: center"
                  class="inputs-small"
                  data-testid="CreateCbed-ParametersBody-ZnachInput"
                  v-model="state.obj.parametrs[inx]['znach']"
                />
              </td>
            </tr>
          </tbody>
        </table>
        <div
          class="btn-control"
          v-if="state.hasAcess"
          data-testid="CreateCbed-ParametersBody-ButtonControl"
        >
          <button
            class="btn-add btn-small"
            @click="addParametrs"
            data-testid="CreateCbed-ParametersBody-Added"
          >
            Добавить
          </button>
          <button
            class="btn-small"
            @click="removeParametrs"
            data-testid="CreateCbed-ParametersBody-Delete"
          >
            Удалить
          </button>
        </div>
      </div>
      <div data-testid="CreateCbed-Characteristics">
        <h3 data-testid="CreateCbed-Characteristics-Title">Характеристики</h3>
        <table class="tables_bf" data-testid="CreateCbed-Characteristics-Table">
          <thead data-testid="CreateCbed-Characteristics-Thead">
            <tr data-testid="CreateCbed-CharacteristicsHead-TableRow">
              <th data-testid="CreateCbed-CharacteristicsHead-Name">
                Наименование
              </th>
              <th data-testid="CreateCbed-CharacteristicsHead-Ez">ЕИ</th>
              <th data-testid="CreateCbed-CharacteristicsHead-Znach">
                Значение
              </th>
            </tr>
          </thead>
          <tbody data-testid="CreateCbed-Characteristics-Tbody">
            <tr
              class="tr_haracteristic td-row"
              v-for="(har, inx) in state.obj.characteristic"
              :key="inx"
              @click="state.selectHaracteristic = { har, inx }"
              :data-testid="`CreateCbed-Characteristics-TableRow${inx}`"
            >
              <td data-testid="CreateCbed-CharacteristicsData-Name">
                <input
                  type="text"
                  class="inputs-small"
                  v-model="state.obj.characteristic[inx]['name']"
                  data-testid="CreateCbed-CharacteristicsData-NameInput"
                />
              </td>
              <td data-testid="CreateCbed-CharacteristicsData-Ez">
                <input
                  type="text"
                  style="width: 50px; text-align: center"
                  class="inputs-small small"
                  data-testid="CreateCbed-CharacteristicsData-EzInput"
                  v-model="state.obj.characteristic[inx]['ez']"
                />
              </td>
              <td data-testid="CreateCbed-CharacteristicsData-Znach">
                <input
                  type="text"
                  style="width: 50px; text-align: center"
                  class="inputs-small"
                  data-testid="CreateCbed-CharacteristicsData-ZnachInput"
                  v-model="state.obj.characteristic[inx]['znach']"
                />
              </td>
            </tr>
          </tbody>
        </table>
        <div
          class="btn-control"
          v-if="state.hasAcess"
          data-testid="CreateCbed-ButtonControl"
        >
          <button
            class="btn-add btn-small"
            @click="addHaracteristic"
            data-testid="CreateCbed-ButtonControl-Add"
          >
            Добавить
          </button>
          <button
            class="btn-small"
            @click="removeHaracteristic"
            data-testid="CreateCbed-ButtonControl-Remove"
          >
            Удалить
          </button>
        </div>
      </div>
      <h3 class="link_h3" data-testid="CreateCbed-ButtonControl-Applicable">
        Принадлежность
      </h3>
    </div>
    <ModalBaseCbed
      v-if="state.showCbed"
      :key="state.generateKeyCbed"
      @responsCbed="responsCbed"
      :getListCbed="true"
      :listCbed="state.listCbed"
      :data-testid="`CreateCbed-ModalBaseCbed${state.generateKeyCbed}`"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.documentsData"
      @unmount="unmountFilemodal"
      :search="state.obj.designation"
      :data-testid="`CreateCbed-ModalBaseFiles${state.fileModalKey}`"
    />
    <Loader v-if="state.loader" data-testid="CreateCbed-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import TableSpetification from '@/components/CbEd/TableSptification';
import ModalBaseCbed from '@/components/CbEd/ModalBaseCbed';
import ModalBaseDetal from '@/components/BaseDetal/ModalBaseDetal';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import MiniTableDocument from '@/components/FileBase/MiniTable';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { onMounted, reactive, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';
import { useCbedStore } from '@/stores/cbed';
import { useUsersStore } from '@/stores/users';
import { sha256 } from 'js-sha256';
import { isThisExclusionDesignation } from '@sep-erp-server/zod-shared';

const usersStore = useUsersStore();
const cbedStore = useCbedStore();
const authStore = useAuthStore();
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
    characteristic: [{ name: 'Масса детали', ez: 'кг', znach: 0 }]
  },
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
  idWithThisDesignation: -1,
  techProcessIsShow: false,
  techProcessKey: random(10, 999),
  variableDensity: 0,
  documentsData: [],

  select_model: 1,

  showBFM: false,
  generateKeyBFM: random(1, 999),
  hashObjet: {},
  showCbed: false,
  generateKeyCbed: random(1, 999),

  showModalFile: false,
  fileModalKey: random(1, 999),
  loader: false,
  dataMedia: [],
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseCbed', 'changeEverything')
  ),

  instanMaterial: 1
});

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
  if (state.instanMaterial == 2) state.listPokDet = mat.materialList;
  if (state.instanMaterial == 3) state.materialList = mat.materialList;
};

const setDocs = doc => {
  console.log(doc);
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
  if (state.idWithThisDesignation) {
    return showMessage('', 'Объект с таким обозначением уже существует', 'w');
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
  if (state.idWithThisDesignation) {
    return showMessage('', 'Объект с таким обозначением уже существует', 'w');
  }
  if (!state.formData) state.formData = new FormData();
  state.loader = true;
  state.formData.append('techProcessID', null);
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
    const res = await cbedStore.createNewCbEd(state.formData);

    state.formData = new FormData();
    state.loader = false;
    router.push({
      path: `/cbed/edit/false/${res.id}`
    });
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

const responsCbed = res => {
  state.listCbed = res;
};

const responsDetal = detal => {
  state.listDetal = detal;
};

const addHaracteristic = () => {
  state.obj.characteristic.push({ name: '', ez: '', znach: 0 });
};

const addParametrs = () => {
  state.obj.parametrs.push({ name: '', ez: '', znach: 0 });
};

const removeHaracteristic = () => {
  if (state.selectHaracteristic) {
    state.obj.characteristic.splice(state.selectHaracteristic.inx, 1);
    state.selectHaracteristic = null;
  }
};

const removeParametrs = () => {
  if (state.selectParametrs) {
    state.obj.parametrs.splice(state.selectParametrs.inx, 1);
    state.selectParametrs = null;
  }
};

const exit = () => {
  router.push('/basedetals');
  navigationStore.delitPathNavigate(route.path);
};

const addFileModal = () => {
  state.fileModalKey = random(1, 999);
  state.showModalFile = true;
};

onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checkedCaсhе: false });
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
.right_content h3 {
  margin-left: 40px;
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
