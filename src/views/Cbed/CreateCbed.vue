<template>
  <main class="editor">
    <h3 class="editor__headings">Создать сборочную единицу</h3>
    <div class="editor__left">
      <section class="editor__information">
        <div class="editor__information-top">
          <div class="editor__information-inputs">
            <span>Обозначение: </span>
            <input
              type="text"
              @blur="checkDesignationUniq"
              v-model.trim="state.obj.designation"
            />
          </div>
          <div class="editor__information-inputs">
            <span>Наименование: </span
            ><input type="text" v-model.trim="state.obj.name" />
          </div>
          <div class="editor__information-responsible">
            <span>Ответственный: </span>
          </div>
          <div>
            <label class="label" for="attention">Выделить в поиске </label>
            <input type="checkbox" id="attention" v-model="state.attention" />
          </div>
        </div>
        <div class="editor__information-btns">
          <template v-for="item in state.informationButtons" :key="item.text">
            <YButton type="outline">
              {{ item.text }}
            </YButton>
          </template>
        </div>
      </section>
      <section class="editor__information-description">
        <h3>Описание / Примечание</h3>
        <textarea
          maxlength="250"
          class="textarea"
          v-model.trim="state.obj.description"
          cols="30"
          rows="10"
        ></textarea>
      </section>
    </div>
    <!--
      <div class="block title_block">
        <p>
          <select class="select-small sle" v-model="state.obj.responsible">
            <option v-for="user in state.getUsers" :key="user" :value="user.id">
              {{ user.login }}
            </option>
          </select>
        </p>
      </div>
      -->
    <section class="editor__specification">
      <Specification :tableSpecification="tableSpecification" type-izd="cbed" />
      <!-- Покупные Детали -->
      <ModalBaseMaterial
        :key="state.modalMaterialKey"
        v-if="state.modalMaterialIsShow"
        @unmount_material="unmount_material"
        :instanMaterial="state.instanMaterial"
        :getOneMaterial="false"
        :allMaterial="state.listMaterials"
      />
      <ModalBaseDetal
        v-if="state.showBFM"
        :key="state.generateKeyBFM"
        @responsDetal="responsDetal"
        :getListDetal="true"
        :listDetal="state.listDetal"
      />
      <div class="editor__characteristic">
        <div>
          <h3>Параметры</h3>
          <div class="table-yui-kit__border">
            <table class="table-yui-kit">
              <thead>
                <tr class="table-yui-kit__tr">
                  <th class="table-yui-kit__th colored">Наименование</th>
                  <th class="table-yui-kit__th colored">ЕИ</th>
                  <th class="table-yui-kit__th colored">Значение</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  class="table-yui-kit__tr"
                  v-for="(par, inx) in state.obj.parametrs"
                  :key="par.name + inx"
                  @click="state.selectParametrs = { par, inx }"
                >
                  <td class="table-yui-kit__td">
                    <input
                      type="text"
                      :value="par.name"
                      class="inputs-small"
                      @change="
                        e =>
                          changeParametrs(
                            (e.target as HTMLInputElement).value,
                            'name',
                            inx
                          )
                      "
                    />
                  </td>
                  <td class="table-yui-kit__td">
                    <input
                      type="text"
                      :value="par.ez"
                      style="width: 50px; text-align: center"
                      class="inputs-small small"
                      @change="
                        e =>
                          changeParametrs(
                            (e.target as HTMLInputElement).value,
                            'ez',
                            inx
                          )
                      "
                    />
                  </td>
                  <td class="table-yui-kit__td">
                    <input
                      type="text"
                      :value="par.znach"
                      style="width: 50px; text-align: center"
                      class="inputs-small"
                      @change="
                        e =>
                          changeParametrs(
                            (e.target as HTMLInputElement).value,
                            'znach',
                            inx
                          )
                      "
                    />
                  </td>
                </tr>
                <tr clss="table-yui-kit__tr">
                  <td class="table-yui-kit__td_buttons" colspan="3">
                    <div class="characteristic__buttons">
                      <YButton type="ghost" @click="addParametrs">
                        <template v-slot:left-icon>
                          <YIcon width="16" height="16" name="plus" />
                        </template>
                        Добавить
                      </YButton>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h3>Характеристики</h3>
          <div class="table-yui-kit__border">
            <table class="table-yui-kit">
              <thead>
                <tr class="table-yui-kit__tr">
                  <th class="table-yui-kit__th colored">Наименование</th>
                  <th class="table-yui-kit__th colored">ЕИ</th>
                  <th class="table-yui-kit__th colored">Значение</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  class="table-yui-kit__tr"
                  v-for="(har, inx) in state.obj.characteristic"
                  :key="har.name + inx"
                  @click="state.selectHaracteristic = { har, inx }"
                >
                  <td class="table-yui-kit__td">
                    <input
                      type="text"
                      :value="har.name"
                      class="inputs-small"
                      @change="
                        e =>
                          changeHaracteristic(
                            (e.target as HTMLInputElement).value,
                            'name',
                            inx
                          )
                      "
                    />
                  </td>
                  <td class="table-yui-kit__td">
                    <input
                      type="text"
                      :value="har.ez"
                      style="width: 50px; text-align: center"
                      class="inputs-small small"
                      @change="
                        e =>
                          changeHaracteristic(
                            (e.target as HTMLInputElement).value,
                            'ez',
                            inx
                          )
                      "
                    />
                  </td>
                  <td class="table-yui-kit__td">
                    <input
                      type="text"
                      :value="har.znach"
                      style="width: 50px; text-align: center"
                      class="inputs-small"
                      @change="
                        e =>
                          changeHaracteristic(
                            (e.target as HTMLInputElement).value,
                            'znach',
                            inx
                          )
                      "
                    />
                  </td>
                </tr>
                <tr class="table-yui-kit__tr">
                  <td class="table-yui-kit__td_buttons" colspan="3">
                    <div class="characteristic__buttons">
                      <YButton type="ghost" @click="addHaracteristic">
                        <template v-slot:left-icon>
                          <YIcon width="16" height="16" name="plus" />
                        </template>
                        Добавить
                      </YButton>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div class="editor__specification-media">
        <div>
          <h3>Медиа файлы</h3>
          <MediaSlider
            v-if="state.dataMedia.length"
            :static="true"
            :data="state.dataMedia"
            :key="state.dataMedia.length"
            :width="'width: 30%;'"
            :width_main="'width: 97%;'"
          />
          <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
        </div>
        <YButton @click="addFileModal">
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="plus" />
          </template>
          Добавить из базы
        </YButton>
      </div>
    </section>
    <ButtonSaveAndCancel @click="saveCbed" />
    <ModalBaseCbed
      v-if="state.showCbed"
      :key="state.generateKeyCbed"
      @responsCbed="responsCbed"
      :getListCbed="true"
      :listCbed="state.listCbed"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.documentsData"
      @unmount="unmount_filemodal"
      :search="state.obj.designation"
    />
    <Loader v-if="state.loader" />
  </main>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import Specification from '@/components/Specification/Specification';
import ModalBaseCbed from '@/components/CbEd/ModalBaseCbed';
import ModalBaseDetal from '@/components/BaseDetal/ModalBaseDetal';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import MiniTableDocument from '@/components/FileBase/MiniTable';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { onMounted, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useCbedStore } from '@/stores/cbed';
import { useUsersStore } from '@/stores/users';
import { sha256 } from 'js-sha256';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import { isThisExclusionDesignation } from '@/utils/methods';
import ButtonSaveAndCancel from '@/components/CbEd/ButtonSaveAndCancel';

const usersStore = useUsersStore();
const cbedStore = useCbedStore();
const authStore = useAuthStore();
const router = useRouter();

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
  informationButtons: [
    {
      text: 'Технологический процесс'
    },
    {
      text: 'Себестоимость'
    },
    {
      text: 'Принадлежность'
    },
    {
      text: 'История изменений'
    }
  ],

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

const tableSpecification = useSpecificationItems({
  entity: {
    cbed: state.listCbed,
    detal: state.listDetal,
    pokDet: state.listPokDet,
    material: state.materialList
  }
});

const unmount_filemodal = res => {
  if (res) state.documentsData = res;
  state.documentsData.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );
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

const unmount_material = mat => {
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

  const files = state.documentsData.map(file => file.id);
  state.formData.append('file_base', JSON.stringify(files));

  showMessage('', 'Сборочная единица усешно создана', 's');

  const res = await cbedStore.createNewCbEd(state.formData);
  setTimeout(() => {
    router.push({
      path: `/cbed/edit/false/${res.id}`
    });
  }, 3000);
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

const changeHaracteristic = (val, inst, inx) => {
  if (inst == 'name') state.obj.characteristic[inx].name = val;
  if (inst == 'ez') state.obj.characteristic[inx].ez = val;
  if (inst == 'znach') state.obj.characteristic[inx].znach = val;
};

const changeParametrs = (val, inst, inx) => {
  if (inst == 'name') state.obj.parametrs[inx].name = val;
  if (inst == 'ez') state.obj.parametrs[inx].ez = val;
  if (inst == 'znach') {
    state.obj.parametrs[inx].znach = val;
  }
};

const addFileModal = () => {
  state.fileModalKey = random(1, 999);
  state.showModalFile = true;
};

onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
  state.loader = false;
});
</script>

<style scoped>
.complectaion {
  display: grid;
  grid-template-columns: 1fr 0.5fr;
  column-gap: 10px;
}

.complectaion__block {
  display: grid;
  justify-content: center;
  border: 1px solid #9cbeff;
  padding: 11.5px;
  border-radius: 5px;

  & .complectaion__block-text {
    font-size: 14px;
  }
}

.editor__characteristic {
  background: var(--white);
  padding: 15px;
}

.characteristic__buttons {
  display: grid;
  justify-items: center;
}

.editor {
  display: grid;
  gap: 20px;
}

.editor__specification {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.editor__specification-media {
  padding: 15px;
  background: var(--white);
}

.editor__left {
  display: grid;
  grid-template-columns: 1fr 0.5fr;
  column-gap: 20px;
}

.editor__information {
  display: grid;
  row-gap: 15px;
  padding: 20px;
  background: white;
}

.editor__information-top {
  display: flex;
  gap: 20px;
}

.editor__information-btns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.editor__information-inputs {
  display: grid;
  gap: 5px;
}

.table-yui-kit {
  margin: 0;
  border: none;
  font-size: 14px;
  width: 100%;
}

.table-yui-kit__td_buttons {
  border: none;
  text-align: center;
  vertical-align: middle;
}

/* OLD STYLES */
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
