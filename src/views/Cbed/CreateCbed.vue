<template>
  <div class="main_block_content">
    <div class="left_content">
      <h3>Создать сборочную единицу</h3>
      <div class="block title_block">
        <p>
          <span>Артикул: </span
          ><input
            type="text"
            @blur="checkArticulUniq"
            v-model.trim="state.obj.articl"
          />
          <span>Наименование: </span
          ><input type="text" v-model.trim="state.obj.name" />
          <span>Ответственный: </span>
          <select class="select-small sle" v-model="state.obj.responsible">
            <option v-for="user in state.getUsers" :key="user" :value="user.id">
              {{ user.login }}
            </option>
          </select>
          <label class="label" for="attention">Выделить</label>
          <input type="checkbox" id="attention" v-model="state.attention" />
        </p>
      </div>

      <div class="content_left_block">
        <div class="content_left_block_left">
          <div>
            <h3>Комплектация</h3>
            <TableSpetification
              :listCbed="state.listCbed"
              :listDetal="state.listDetal"
              :listPokDet="state.listPokDet"
              :materialList="state.materialList"
              :type_izd="'cbed'"
            />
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
            <div class="btn-control">
              <select
                class="btn-add select-small"
                v-model="state.select_model"
                @change="changeSelected"
              >
                <option value="1">Добавить</option>
                <option value="2">Сборочную единицу (тип СБ)</option>
                <option value="3">Деталь (тип Д)</option>
                <option value="4">
                  Стандартную или покупную деталь (тип ПД)
                </option>
                <option value="5">Расходный материал (тип РМ)</option>
              </select>
            </div>
          </div>
        </div>
        <div class="content_left_block_right">
          <div>
            <h3>Описание / Примечание</h3>
            <textarea
              maxlength="250"
              class="textarea"
              v-model.trim="state.obj.description"
              cols="30"
              rows="10"
            ></textarea>
          </div>
          <div>
            <div class="slider">
              <h3>Фото и видео</h3>
              <MediaSlider
                v-if="state.dataMedia.length"
                :static="true"
                :data="state.dataMedia"
                :key="state.dataMedia.length"
                :width="'width: 30%;'"
                :width_main="'width: 97%;'"
              />
            </div>
            <h3>Документы</h3>
            <MiniTableDocument
              :arrFileGet="state.documentsData"
              @unmount="setDocs"
              style="margin-top: 50px"
              :key="state.documentsData.length"
            />
            <div style="height: 50px">
              <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
            </div>
          </div>
          <div class="btn-control" style="margin-top: 20px">
            <button class="btn-small" @click="addFileModal">
              Добавить из базы
            </button>
          </div>
          <h3 class="link_h3" @click="showTechProcess" style="margin-top: 50px">
            Технологический процес
          </h3>
          <ModalTechProcess
            v-if="state.techProcessIsShow"
            :key="state.techProcessKey"
            :izd_type="'cbed'"
            @unmount="unmount_tech_process"
            :techProcessID="state.techProcessID"
          />
          <h3 class="link_h3">Себестоимость</h3>
          <h3 class="link_h3">История изменений</h3>
        </div>
      </div>
      <div
        class="btn-control out-btn-control control-save"
        v-if="state.hasAcess"
      >
        <button class="btn-status" @click="exit">В базу</button>
        <button
          class="btn-status btn-black"
          style="height: 0px"
          @click="saveCbed"
        >
          Сохранить
        </button>
      </div>
    </div>

    <div class="right_content">
      <div>
        <h3>Параметры</h3>
        <table class="tables_bf">
          <tr>
            <th>Наименование</th>
            <th>ЕИ</th>
            <th>Значение</th>
          </tr>
          <tr
            class="tr_haracteristic td-row"
            v-for="(par, inx) in state.obj.parametrs"
            :key="par.name + inx"
            @click="state.selectParametrs = { par, inx }"
          >
            <td>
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
            <td>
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
            <td>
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
        </table>
        <div class="btn-control" v-if="state.hasAcess">
          <button class="btn-add btn-small" @click="addParametrs">
            Добавить
          </button>
          <button class="btn-small" @click="removeParametrs">Удалить</button>
        </div>
      </div>
      <div>
        <h3>Характеристики</h3>
        <table class="tables_bf">
          <tr>
            <th>Наименование</th>
            <th>ЕИ</th>
            <th>Значение</th>
          </tr>
          <tr
            class="tr_haracteristic td-row"
            v-for="(har, inx) in state.obj.characteristic"
            :key="har.name + inx"
            @click="state.selectHaracteristic = { har, inx }"
          >
            <td>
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
            <td>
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
            <td>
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
        </table>
        <div class="btn-control" v-if="state.hasAcess">
          <button class="btn-add btn-small" @click="addHaracteristic">
            Добавить
          </button>
          <button class="btn-small" @click="removeHaracteristic">
            Удалить
          </button>
        </div>
      </div>
      <h3 class="link_h3">Принадлежность</h3>
    </div>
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
      :search="state.obj.articl"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/js/';
import TableSpetification from '@/components/CbEd/TableSptification';
import ModalBaseCbed from '@/components/CbEd/ModalBaseCbed';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import ModalBaseDetal from '@/components/BaseDetal/ModalBaseDetal';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import MiniTableDocument from '@/components/FileBase/MiniTable';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { PATH_TO_FILE_CDN } from '@/js/path';
import { onMounted, reactive, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';
import { useCbedStore } from '@/stores/cbed';
import { useUsersStore } from '@/stores/users';
import { sha256 } from 'js-sha256';

const usersStore = useUsersStore();
const cbedStore = useCbedStore();
const authStore = useAuthStore();
const navigationStore = useNavigationStore();
const router = useRouter();
const route = useRoute();

const state = reactive({
  obj: {
    articl: '',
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
  idWithThisArticl: -1,
  techProcessIsShow: false,
  techProcessKey: random(10, 999),
  variableDensity: 0,
  techProcessID: localStorage.getItem('tpID') || null,
  documentsData: [],

  data_arr: [],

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

const unmount_tech_process = tp => {
  if (!tp?.id) return false;

  state.techProcessID = tp.id;
  localStorage.setItem('tpID', state.techProcessID);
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
const checkArticulUniq = async () => {
  if (state.obj.articl === '-') {
    state.idWithThisArticl = 0;
    return;
  }
  const hash = sha256(state.obj.articl);
  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    state.idWithThisArticl = state.hashObjet[hash];
  } else {
    const result = await cbedStore.checkArticlUniq(state.obj.articl);
    state.idWithThisArticl = result;
    state.hashObjet[hash] = result;
  }
  if (state.idWithThisArticl) {
    return showMessage('', 'Объект с таким артикулом уже существует', 'w');
  }
};
const saveCbed = async () => {
  if (state.obj.name.length < 3)
    return showMessage(
      '',
      'Наименование должно быть длинее или равно 3-м символам',
      'w'
    );
  if (state.idWithThisArticl) {
    return showMessage('', 'Объект с таким артикулом уже существует', 'w');
  }
  if (!state.formData) state.formData = new FormData();

  state.formData.append('techProcessID', state.techProcessID || null);
  state.formData.append('name', state.obj.name);
  state.formData.append('articl', state.obj.articl);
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

  showMessage(
    '',
    'Сборочная единица усешно создана. Перенаправление на главную страницу...',
    's'
  );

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

const showTechProcess = () => {
  state.techProcessIsShow = true;
  state.techProcessKey = random(1, 999);
};

const exit = () => {
  router.back();
  navigationStore.delitPathNavigate(route.path);
};

const addFileModal = () => {
  state.fileModalKey = random(1, 999);
  state.showModalFile = true;
};

onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
  // state.data_arr = await cbedStore.getAllCbedArticl();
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
