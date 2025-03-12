<template>
  <div class="main_block_content" data-testid="CreateProduct-Main">
    <h3 data-testid="CreateProduct-Title-CreateProduct">Создать изделие</h3>
    <div class="block title_block" data-testid="CreateProduct-Block-Title">
      <p data-testid="CreateProduct-DesignationParagraph">
        <span data-testid="CreateProduct-DesignationTitle">Обозначение: </span
        ><input
          type="text"
          @blur="checkDesignationUniq"
          v-model.trim="state.obj.designation"
          data-testid="CreateProduct-Input-Designation"
        />
      </p>
      <p data-testid="CreateProduct-Paragraph-Articl">
        <span data-testid="CreateProduct-Title-Articl">Артикул: </span
        ><input
          type="text"
          v-model.trim="state.obj.articl"
          data-testid="CreateProduct-Input-Articl"
        />
      </p>
      <p data-testid="CreateProduct-Paragraph-Name">
        <span data-testid="CreateProduct-Title-Name">Наименование: </span
        ><input
          type="text"
          v-model.trim="state.obj.name"
          data-testid="CreateProduct-Input-Name"
        />
      </p>
      <p data-testid="CreateProduct-Paragraph-Responsible">
        <span data-testid="CreateProduct-Text-Responsible"
          >Ответственный:
        </span>
        <select
          class="select-small sle"
          v-model="state.obj.responsible"
          data-testid="CreateProduct-Select-Responsible"
        >
          <option
            v-for="user in state.getUsers"
            :key="user"
            :value="user.id"
            :data-testid="`CreateProduct-Option-User${user.id}`"
          >
            {{ user.login }}
          </option>
        </select>
      </p>
      <p data-testid="CreateProduct-Paragraph-Attention">
        <label
          class="label"
          for="attention"
          data-testid="CreateProduct-Label-Attention"
          >Выделить</label
        >
        <input
          type="checkbox"
          id="attention"
          v-model="state.attention"
          data-testid="CreateProduct-Checkbox-Attention"
        />
      </p>
    </div>
    <div class="content_block" data-testid="CreateProduct-ContentBlock">
      <div class="left_content" data-testid="CreateProduct-ContentLeft">
        <div
          class="content_left_block"
          data-testid="CreateProduct-ContentLeft-LeftBlock"
        >
          <div
            class="content_left_block_left"
            data-testid="CreateProduct-ContentLeft-Left"
          >
            <div data-testid="CreateProduct-Compection">
              <h3 data-testid="CreateProduct-Title-Complectation">
                Комплектация
              </h3>
              <TableSpetification
                :listCbed="state.listCbed"
                :listDetal="state.listDetal"
                :listPokDet="state.listPokDet"
                :materialList="state.materialList"
                :type_izd="'izd'"
              />
              <!-- Покупные Детали -->
              <ModalBaseMaterial
                :key="state.modalMaterialKey"
                v-if="state.modalMaterialIsShow"
                @unmount_material="unmount_material"
                :instanMaterial="state.instanMaterial"
                :getOneMaterial="false"
                :allMaterial="state.listMaterials"
                :data-testid="`CreateProduct-ModalBaseMaterial${state.modalMaterialKey}`"
              />
              <ModalBaseDetal
                v-if="state.showBFM"
                :key="state.generateKeyBFM"
                @responsDetal="responsDetal"
                :getListDetal="true"
                :listDetal="state.listDetal"
                :data-testid="`CreateProduct-ModalBaseDetal${state.generateKeyBFM}`"
              />
              <div
                class="btn-control"
                data-testid="CreateProduct-ButtonControl"
              >
                <select
                  class="btn-add select-small"
                  v-model="state.select_model"
                  @change="changeSelected"
                  data-testid="CreateProduct-Select-SelectModel"
                >
                  <option value="1" data-testid="CreateProduct-Option-Add">
                    Добавить
                  </option>
                  <option
                    value="2"
                    data-testid="CreateProduct-Option-AssemblyUnit"
                  >
                    Сборочную единицу (тип СБ)
                  </option>
                  <option value="3" data-testid="CreateProduct-Option-Detail">
                    Деталь (тип Д)
                  </option>
                  <option
                    value="4"
                    data-testid="CreateProduct-Option-StandardPurchasedDetail"
                  >
                    Стандартную или покупную деталь (тип ПД)
                  </option>
                  <option
                    value="5"
                    data-testid="CreateProduct-Option-ConsumableMaterial"
                  >
                    Расходный материал (тип РМ)
                  </option>
                </select>
              </div>
              <div data-testid="CreateProduct-Parameters">
                <h3 data-testid="CreateProduct-Title-Parameters">Параметры</h3>
                <table
                  class="tables_bf"
                  data-testid="CreateProduct-Parameters-Table"
                >
                  <thead data-testid="CreateProduct-Parameters-Thead">
                    <tr data-testid="CreateProduct-Parameters-TableRow">
                      <th data-testid="CreateProduct-ParametersTbody-Name">
                        Наименование
                      </th>
                      <th data-testid="CreateProduct-ParametersTbody-Ez">ЕИ</th>
                      <th data-testid="CreateProduct-ParametersTbody-Znach">
                        Значение
                      </th>
                    </tr>
                  </thead>
                  <tbody data-testid="CreateProduct-ParametersTbody-Tbody">
                    <tr
                      class="tr_haracteristic td-row"
                      v-for="(par, inx) in state.obj.parametrs"
                      :key="inx"
                      @click="state.selectParametrs = { par, inx }"
                      :data-testid="`CreateProduct-TableRow-Parameter${inx}`"
                    >
                      <td data-testid="CreateProduct-TableCell-ParameterName">
                        <input
                          type="text"
                          class="inputs-small"
                          v-model="state.obj.parametrs[inx]['name']"
                          data-testid="CreateProduct-Input-ParameterName"
                        />
                      </td>
                      <td data-testid="CreateProduct-TableCell-ParameterEz">
                        <input
                          type="text"
                          style="width: 50px; text-align: center"
                          class="inputs-small small"
                          v-model="state.obj.parametrs[inx]['ez']"
                          data-testid="CreateProduct-Input-ParameterEz"
                        />
                      </td>
                      <td data-testid="CreateProduct-TableCell-ParameterZnach">
                        <input
                          type="text"
                          style="width: 50px; text-align: center"
                          class="inputs-small"
                          v-model="state.obj.parametrs[inx]['znach']"
                          data-testid="CreateProduct-Input-ParameterZnach"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div class="btn-control" v-if="state.hasAcess">
                  <button
                    class="btn-add btn-small"
                    @click="addParametrs"
                    data-testid="CreateProduct-Button-AddParameter"
                  >
                    Добавить
                  </button>
                  <button
                    class="btn-small"
                    @click="removeParametrs"
                    data-testid="CreateProduct-Button-RemoveParameter"
                  >
                    Удалить
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div class="content_left_block_right">
            <div>
              <h3 data-testid="CreateProduct-Title-DescribeApplicable">
                Описание / Примечание
              </h3>
              <textarea
                maxlength="250"
                class="textarea"
                v-model.trim="state.obj.description"
                cols="30"
                rows="10"
                data-testid="CreateProduct-Textarea-Description"
              ></textarea>
            </div>
            <div data-testid="CreateProduct-Slider-Root">
              <div class="slider" data-testid="CreateProduct-Slider">
                <h3 data-testid="CreateProduct-Title-PhotosAndVideos">
                  Фото и видео
                </h3>
                <MediaSlider
                  v-if="state.dataMedia.length"
                  :static="true"
                  :data="state.dataMedia"
                  :key="state.dataMedia.length"
                  :width="'width: 30%;'"
                  :width_main="'width: 97%;'"
                  data-testid="CreateProduct-Slider-DataMedia"
                />
              </div>
              <h3 data-testid="CreateProduct-Title-Documents">Документы</h3>
              <MiniTableDocument
                :arrFileGet="state.documentsData"
                @unmount="setDocs"
                style="margin-top: 50px"
                :key="state.documentsData.length"
              />
              <div style="height: 50px" data-testid="CreateProduct-FileLoader">
                <FileLoader
                  :typeGetFile="'getfile'"
                  @unmount="file_unmount"
                  data-testid="CreateProduct-FileLoader-Input"
                />
              </div>
              <div
                class="btn-control"
                style="margin-top: 20px"
                v-if="state.hasAcess"
                data-testid="CreateProduct-ButtonControl"
              >
                <button
                  class="btn-small"
                  @click="addFileModal"
                  data-testid="CreateProduct-Button-AddFileFromBase"
                >
                  Добавить из базы
                </button>
              </div>
            </div>
            <h3 class="link_h3" data-testid="CreateProduct-Title-CostPrice">
              Себестоимость
            </h3>
            <h3 class="link_h3" data-testid="CreateProduct-Title-ChangeHistory">
              История изменений
            </h3>
          </div>
        </div>
        <div
          class="container__out-btn-control"
          v-if="state.hasAcess"
          data-testid="CreateProduct-ButtonControl-Container"
        >
          <div
            class="btn-control out-btn-control control-save"
            data-testid="CreateProduct-ButtonControl-ContainerStatus"
          >
            <button
              class="btn-status"
              @click="exit"
              data-testid="CreateProduct-Button-BackToBase"
            >
              В базу
            </button>
            <button
              class="btn-status btn-black"
              style="height: 0px"
              :disabled="state.loader"
              @click="saveProduct"
              data-testid="CreateProduct-Button-Save"
            >
              Сохранить
            </button>
          </div>
        </div>
      </div>

      <div class="right_content" data-testid="CreateProduct-RightContent">
        <div data-testid="CreateProduct-Characteristic-Wrapper">
          <h3 data-testid="CreateProduct-Title-Charactestic">Характеристики</h3>
          <table
            class="tables_bf"
            data-testid="CreateProduct-CharacteristicTable"
          >
            <thead data-testid="CreateProduct-CharacteristicTable-Thead">
              <tr data-testid="CreateProduct-CharacteristicTable-TableRow">
                <th data-testid="CreateProduct-Characteristic-Name">
                  Наименование
                </th>
                <th data-testid="CreateProduct-Characteristic-Ez">ЕИ</th>
                <th data-testid="CreateProduct-Characteristic-Znach">
                  Значение
                </th>
              </tr>
            </thead>
            <tbody data-testid="CreateProduct-CharacteresticTbody">
              <tr
                class="tr_haracteristic td-row"
                v-for="(har, inx) in state.obj.characteristic"
                :key="inx"
                @click="state.selectCharacteristic = { har, inx }"
                :data-testid="`CreateProduct-CharacteristicTable-Tbody${inx}`"
              >
                <td data-testid="CreateProduct-TableCell-CharacteristicName">
                  <input
                    type="text"
                    class="inputs-small"
                    v-model="state.obj.characteristic[inx]['name']"
                    data-testid="CreateProduct-Input-CharacteristicName"
                  />
                </td>
                <td data-testid="CreateProduct-TableCell-CharacteristicEz">
                  <input
                    type="text"
                    style="width: 50px; text-align: center"
                    class="inputs-small small"
                    v-model="state.obj.characteristic[inx]['ez']"
                    data-testid="CreateProduct-Input-CharacteristicEz"
                  />
                </td>
                <td data-testid="CreateProduct-TableCell-CharacteristicZnach">
                  <input
                    type="text"
                    style="width: 50px; text-align: center"
                    class="inputs-small"
                    v-model="state.obj.characteristic[inx]['znach']"
                    data-testid="CreateProduct-Input-CharacteristicZnach"
                  />
                </td>
              </tr>
            </tbody>
          </table>
          <div
            class="btn-control"
            v-if="state.hasAcess"
            data-testid="CreateProduct-Button-Control"
          >
            <button
              class="btn-add btn-small"
              @click="addHaracteristic"
              data-testid="CreateProduct-Button-AddCharacteristic"
            >
              Добавить
            </button>
            <button
              class="btn-small"
              @click="removeHaracteristic"
              data-testid="CreateProduct-Button-RemoveCharacteristic"
            >
              Удалить
            </button>
          </div>
        </div>
        <h3 class="link_h3" data-testid="CreateProduct-Title-Applicable">
          Принадлежность
        </h3>
      </div>
    </div>
    <ModalBaseCbed
      v-if="state.showCbed"
      :key="state.generateKeyCbed"
      @responsCbed="responsCbed"
      :getListCbed="true"
      :listCbed="state.listCbed"
      :data-testid="`CreateProduct-ModalBaseCbed${state.generateKeyCbed}`"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.documentsData"
      @unmount="unmount_filemodal"
      :search="state.obj.articl"
      :data-testid="`CreateProduct-ModalBaseFiles${state.fileModalKey}`"
    />
    <Loader v-if="state.loader" data-testid="CreateProduct-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalBaseCbed from '@/components/CbEd/ModalBaseCbed';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalBaseDetal from '@/components/BaseDetal/ModalBaseDetal';
import TableSpetification from '@/components/CbEd/TableSptification';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import MiniTableDocument from '@/components/FileBase/MiniTable';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { computed, onMounted, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';
import { useProductStore } from '@/stores/product';
import { useUsersStore } from '@/stores/users';
import { sha256 } from 'js-sha256';
import { isThisExclusionDesignation } from '@sep-erp-server/zod-shared';

const usersStore = useUsersStore();
const productStore = useProductStore();
const authStore = useAuthStore();
const navigationStore = useNavigationStore();
const route = useRoute();
const router = useRouter();
const state = reactive({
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

  selectCharacteristic: null,
  selectParametrs: null,
  instanMaterial: null,
  variableDensity: 0,
  documentsData: [],

  select_model: 1,

  showBFM: false,
  generateKeyBFM: random(1, 999),
  hashObjet: {},
  showCbed: false,
  generateKeyCbed: random(1, 999),
  idWithThisDesignation: -1,
  showModalFile: false,
  fileModalKey: random(1, 999),
  loader: false,
  dataMedia: [],
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseProduct', 'changeEverything')
  )
});

const setDocs = doc => {
  console.log(doc);
};

const file_unmount = e => {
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

const unmount_filemodal = res => {
  if (res) state.documentsData = res;
  state.documentsData.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );
};

const unmount_material = mat => {
  if (state.instanMaterial == 2) state.listPokDet = mat.materialList;
  if (state.instanMaterial == 3) state.materialList = mat.materialList;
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
  if (state.idWithThisDesignation) {
    return showMessage('', 'Объект с таким Обозначением уже существует', 'w');
  }
};

const saveProduct = async () => {
  await checkDesignationUniq();
  if (state.obj.name.length < 3) {
    return showMessage(
      '',
      'Наименование должно быть длинее или равно 3-м символам',
      'w'
    );
  }
  if (state.idWithThisDesignation) {
    return showMessage('', 'Объект с таким Обозначением уже существует', 'w');
  }

  if (!state.formData) state.formData = new FormData();
  state.loader = true;
  state.formData.append('techProcessID', null);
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

  if (state.listDetal.length)
    state.formData.append('listDetal', JSON.stringify(state.listDetal));
  if (state.listCbed?.length)
    state.formData.append('listCbed', JSON.stringify(state.listCbed));

  state.formData.append('listPokDet', JSON.stringify(state.listPokDet));

  state.formData.append('materialList', JSON.stringify(state.materialList));

  const files = state.documentsData.map(file => file.id).filter(Boolean);
  state.formData.append('file_base', JSON.stringify(files));
  try {
    const res = await productStore.createNewProduct(state.formData);

    state.loader = false;
    state.formData = new FormData();
    router.push({
      path: `/product/edit/false/${res.id}`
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
      state.generateKeyBFM = random(1, 11999);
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
  state.listDetal = detal;
};

const addHaracteristic = () => {
  state.obj.characteristic.push({ name: '', ez: '', znach: 0 });
};

const addParametrs = () => {
  state.obj.parametrs.push({ name: '', ez: '', znach: 0 });
};

const removeHaracteristic = () => {
  if (state.selectCharacteristic.inx < 2) return false;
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

const exit = () => {
  router.push('/basedetals');
  navigationStore.delitPathNavigate(route.path);
};

const responsCbed = res => {
  state.listCbed = res;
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
  align-items: center;
}
.title_block * {
  margin-left: 5px;
}
.title_block input[type='text'] {
  width: 190px;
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
