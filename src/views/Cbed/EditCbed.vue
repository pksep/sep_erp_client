<template>
  <div class="main_block_content">
    <div class="left_content">
      <h3>Редактировать сборочную единицу</h3>
      <div class="block title_block">
        <p>
          <span>Обозначение: </span
          ><input
            type="text"
            v-model.trim="state.obj.designation"
            @blur="checkDesignationUniq"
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
        <div>
          <div>
            <Specification
              ref="refSpecification"
              :tableSpecification="tableSpecification"
              :izd="state.getOneSelectCbEd"
              :type-izd="IzdType.cbed"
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
            <!--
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
            </div> -->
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
            <TableDocument
              v-if="state.documentsData.length"
              :title="''"
              :key="state.table_document_key"
              :documents="state.documentsData"
            />
          </div>
          <div>
            <h3>Документы</h3>
            <div style="height: 50px">
              <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
            </div>
            <div
              class="btn-control"
              style="margin-top: 20px"
              v-if="state.hasAcess"
            >
              <button class="btn-small" @click="addFileModal">
                Добавить из базы
              </button>
            </div>
          </div>
          <h3 class="link_h3" @click="showTechProcess" style="margin-top: 50px">
            Технологический процес
            <span style="font-size: 12px">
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
            @unmount="unmount_tech_process"
            :techProcessID="state.techProcesses?.id"
          />
          <h3 class="link_h3">Себестоимость</h3>
          <h3 class="link_h3" @click="historyAction()">История изменений</h3>
        </div>
      </div>
      <div class="container__out-btn-control" v-if="state.hasAcess">
        <div class="btn-control out-btn-control control-save">
          <button class="btn-status" @click="exit">В базу</button>
          <button
            class="btn-status btn-black"
            style="height: 0px"
            :disabled="state.loader"
            @click="saveCbed"
          >
            {{ route.params.copy == 'false' ? 'Обновить ' : 'Добавить' }}
          </button>
        </div>
      </div>
    </div>

    <div class="right_content">
      <div v-if="state.dataMedia">
        <h3>Медиа файлы</h3>
        <MediaSlider
          v-if="state.dataMedia.length"
          :data="state.dataMedia"
          :static="true"
          :key="state.dataMedia.length"
          :width="'width: 30%;'"
          :width_main="'width: 97%;'"
        />
      </div>
      <div>
        <h3>Параметры</h3>
        <table class="tables_bf">
          <thead>
            <tr>
              <th>Наименование</th>
              <th>ЕИ</th>
              <th>Значение</th>
            </tr>
          </thead>
          <tbody>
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
          </tbody>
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
          <thead>
            <tr>
              <th>Наименование</th>
              <th>ЕИ</th>
              <th>Значение</th>
            </tr>
          </thead>
          <tbody>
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
          </tbody>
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
      <h3 class="link_h3" @click="showModalNode">Принадлежность</h3>
      <NodeParent
        v-if="state.selectedCbedNode && state.show_node_modal"
        :izd="state.selectedCbedNode"
        :key="state.key_node_modal"
        :no_show_det="'true'"
        :css="'full'"
        :title="' '"
      />
    </div>
    <ModalBaseCbed
      v-if="state.showCbed"
      :key="state.generateKeyCbed"
      @responsCbed="responsCbed"
      :getListCbed="true"
      :relativeCbedId="route.params?.id"
      :listCbed="state.listCbed"
    />
    <ModalHistoryAction
      v-if="state.action_modal_key"
      :key="state.action_modal_key"
      :type="'cbed'"
      :object_id="state.getOneSelectCbEd.id"
      :name="`Обозначение: ${state.obj.designation}, Наименование: ${state.obj.name}`"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.documentsData"
      @unmount="unmount_filemodal"
      :search="state.obj.designation"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import Specification from '@/components/Specification/Specification';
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
import { ref, onMounted, reactive, watch, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';
import { useCbedStore } from '@/stores/cbed';
import { useUsersStore } from '@/stores/users';
import { ModuleInclude } from '@sep-erp-server/zod-shared';
import { sha256 } from 'js-sha256';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';

import { IzdType } from '@sep-erp-server/zod-shared';
import { isThisExclusionDesignation } from '@sep-erp-server/zod-shared';

const usersStore = useUsersStore();
const cbedStore = useCbedStore();
const authStore = useAuthStore();
const navigationStore = useNavigationStore();
const router = useRouter();
const route = useRoute();

const refSpecification = ref(null);

const state = reactive({
  obj: {
    designation: '',
    name: '',
    responsible: '',
    description: '',
    parametrs: [{ name: 'Норма времени на сборку', ez: 'ч', znach: 0 }],
    characteristic: [{ name: 'Масса', ez: 'кг', znach: 0 }]
  },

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

const tableSpecification = useSpecificationItems({
  entity: {
    cbed: state.listCbed,
    detal: state.listDetal,
    pokDet: state.listPokDet,
    material: state.materialList
  },
  functions: refSpecification.value?.openFn()
});

watch(
  () => state.documentsData.length,
  function () {
    state.table_document_key = random(1, 999);
  }
);

const unmount_filemodal = res => {
  if (res) state.documentsData = res;
  state.documentsData.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );
};

const unmount_tech_process = tp => {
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
  state.formData.append('techProcessID', state.techProcesses?.id || null);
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

  if (route.params.copy == 'false') {
    state.formData.append('id', state.id);
    await cbedStore.updateCbed(state.formData);
    showMessage('', 'Сборочная единица усешно Обновлена.', 's');
  } else {
    showMessage('', 'Сборочная единица усешно Создана.', 's');
    await cbedStore.createNewCbEd(state.formData);
  }

  setTimeout(() => {
    state.loader = false;
    window.location.reload();
  }, 1000);
};

/*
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
*/

const responsDetal = detal => {
  state.listDetal = detal;
};

const responsCbed = res => {
  state.listCbed = res;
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

const changeHaracteristic = (val, inst, inx) => {
  if (inst == 'name') state.obj.characteristic[inx].name = val;
  if (inst == 'ez') state.obj.characteristic[inx].ez = val;
  if (inst == 'znach') state.obj.characteristic[inx].znach = val;
};

const changeParametrs = (val, inst, inx) => {
  if (inst == 'name') state.obj.parametrs[inx].name = val;
  if (inst == 'ez') state.obj.parametrs[inx].ez = val;
  if (inst == 'znach') state.obj.parametrs[inx].znach = val;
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

  if (route.params.copy == 'false') {
    state.documentsData = state.getOneSelectCbEd.documents;

    state.documentsData.forEach(file =>
      state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
    );
    state.id = state.getOneSelectCbEd.id;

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
  if (typeof state.getOneSelectCbEd.cbed == 'string')
    state.getOneSelectCbEd.cbed = JSON.parse(state.getOneSelectCbEd.cbed);
  state.selectedCbedNode = Object.assign({}, state.getOneSelectCbEd);
  state.show_node_modal = !state.show_node_modal;
  state.key_node_modal = random(1, 999);
};

onMounted(async () => {
  if (!route.params?.id) return router.back();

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
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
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
