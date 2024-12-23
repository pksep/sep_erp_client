<template>
  <div class="main_block_content">
    <div class="left_content">
      <h3 npo-copy>{{ route.name }}</h3>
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
        <div class="content_left_block_left">
          <div>
            <h3>Комплектация</h3>
            <table class="tables_bf">
              <thead>
                <tr>
                  <th>Обозначение</th>
                  <th>Наименование</th>
                  <th>Ед.</th>
                  <th>Кол-вл</th>
                </tr>
                <tr>
                  <th colspan="4">Расходные материалы (Тип РМ)</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="material in state.materialList" :key="material">
                  <td>{{ material.designation }}</td>
                  <td>{{ material.name }}</td>
                  <td>
                    <span v-if="material.units == 1"> шт</span>
                    <span v-if="material.units == 2"> л </span>
                    <span v-if="material.units == 3"> кг</span>
                    <span v-if="material.units == 4"> м </span>
                    <span v-if="material.units == 5"> м.куб</span>
                  </td>
                  <td>{{ material.quantity }}</td>
                </tr>
              </tbody>
            </table>
            <ModalBaseMaterial
              :key="state.modalMaterialKey"
              v-if="state.modalMaterialIsShow"
              @unmount_material="unmountMaterial"
              :instan-material="3"
              :get-one-material="false"
              :all-material="state.materialList"
            />
            <div class="btn-control" v-if="state.hasAcess">
              <button class="btn-small btn-add" @click="addPokMat">
                Добавить
              </button>
            </div>
          </div>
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
        </div>
        <div class="content_left_block_right">
          <div>
            <h3>Параметры детали</h3>
            <table class="tables_bf">
              <thead>
                <tr>
                  <th>Наименование</th>
                  <th>ЕИ</th>
                  <th>Значение</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    Норма времени подготовительная (учитывается только один раз
                    при изготовлении партии)
                  </td>
                  <td class="td_center">
                    {{ state.obj.parametrs.preTime.ez }}
                  </td>
                  <td class="td_center">
                    {{ state.obj.parametrs.preTime.znach }}
                  </td>
                </tr>
                <tr>
                  <td>Норма времени вспомогателная</td>
                  <td class="td_center">
                    {{ state.obj.parametrs.helperTime.ez }}
                  </td>
                  <td class="td_center">
                    {{ state.obj.parametrs.helperTime.znach }}
                  </td>
                </tr>
                <tr>
                  <td>Норма времени основная</td>
                  <td class="td_center">
                    {{ state.obj.parametrs.mainTime.ez }}
                  </td>
                  <td class="td_center">
                    {{ state.obj.parametrs.mainTime.znach }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div>
            <HaracteristicZag
              v-if="state.show_harater_zag"
              ref="haracteristicZagRef"
              @unmount_har_zam="unmount_har_zam"
              :parent="state.obj"
              :mat_zag_props="state.mat_zag"
              :mat_zag_zam_props="state.mat_zag_zam"
            />
          </div>

          <h3 class="link_h3" @click="showTechProcess">
            Технологический процес
            <span style="font-size: 12px">
              ({{
                state.techProcesses?.operations?.length
                  ? state.techProcesses.operations.length
                  : 0
              }}
              операции)</span
            >
          </h3>
          <ModalTechProcess
            v-if="state.techProcessIsShow"
            :key="state.techProcessKey"
            @unmount="unmount_tech_process"
            :techProcessID="state.techProcessID"
            :entity-id="state.id"
            :entity-type="IzdType.detal"
          />
          <h3 class="link_h3">Себестоимость</h3>
          <h3 class="link_h3" @click="historyAction">История изменений</h3>
          <h3 class="link_h3" @click="showModalNode">Принадлежность</h3>
          <NodeParent
            v-if="state.getOneSelectDetal && state.show_node_modal"
            :izd="state.getOneSelectDetal"
            :key="state.key_node_modal"
            :no_show_det="'true'"
            :css="'full'"
            :title="' '"
          />
        </div>
      </div>
      <div class="container__out-btn-control">
        <div
          class="btn-control out-btn-control control-save"
          v-if="state.hasAcess"
        >
          <button class="btn-status" @click="exit">В базу</button>
          <button
            class="btn-status btn-black"
            style="height: 0px"
            :disabled="state.loader"
            @click="saveDetal"
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>

    <div class="right_content">
      <div>
        <h3>Документы</h3>
        <div class="slider">
          <h3>Фото и видео</h3>
          <MediaSlider
            v-if="state.dataMedia"
            :static="true"
            :data="state.dataMedia"
            :key="state.dataMedia.length"
            :width="'width: 30%;'"
            :width_main="'width: 97%;'"
          />
        </div>
        <TableDocument
          v-if="state.documentsData.length"
          :title="''"
          :documents="state.documentsData"
          :key="state.table_document_key"
        />
        <div class="btn-control" style="width: 100%">
          <button class="btn-small" @click="addFileModal">
            Добавить из базы
          </button>
        </div>
        <div style="height: 50px">
          <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
        </div>
      </div>
    </div>
    <ModalHistoryAction
      v-if="state.action_modal_key"
      :key="state.action_modal_key"
      :type="'detal'"
      :object_id="state.getOneSelectDetal.id"
      :name="`Обозначение: ${state.obj.designation}, Наименование: ${state.obj.name}`"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.documentsData"
      @unmount="unmount_filemodal"
      :search="state.getOneSelectDetal.designation"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import HaracteristicZag from '@/components/BaseDetal/HaracteristicZag';
import ModalHistoryAction from '@/components/ModalHistoryAction';
import NodeParent from '@/components/Materials/TableNode';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import { useRoute, useRouter } from 'vue-router';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import { useNavigationStore } from '@/stores/navigation';
import { useUsersStore } from '@/stores/users';
import { ModuleInclude } from '@sep-erp-server/zod-shared';
import { IEditDetalProps } from '@/views/Detal/interfaces/interfaces';
import { IzdType } from '@sep-erp-server/zod-shared';
import { sha256 } from 'js-sha256';
import { isThisExclusionDesignation } from '@sep-erp-server/zod-shared';

const usersStore = useUsersStore();
const detalStore = useDetalStore();
const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const navigationStore = useNavigationStore();
const props = withDefaults(defineProps<IEditDetalProps>(), {});

const state = reactive({
  obj: {
    designation: '',
    name: '',
    responsible: '',
    description: '',
    parametrs: {
      preTime: { ez: 'ч', znach: 0 },
      helperTime: { ez: 'ч', znach: 0 },
      mainTime: { ez: 'ч', znach: 0 }
    },
    characteristic: [{ name: 'Масса детали', ez: 'кг', znach: 0 }],
    workpiece_characterization: {
      dxl: {
        d: 0,
        l: 0
      },
      length: 0,
      width: 0,
      height: 0,
      wallThickness: 0,
      outsideDiameter: 0,
      thickness: 0,
      areaCrossSectional: 0,
      mass: 0,
      trash: 0
    }
  },
  showModalFile: false,
  fileModalKey: random(1, 999),
  show_node_modal: false,
  key_node_modal: random(1, 999),
  formData: null,
  modalMaterialKey: random(10, 999),
  modalMaterialIsShow: false,
  mat_zag: null,
  mat_zag_zam: null,
  materialList: [],
  techProcessIsShow: false,
  techProcessKey: random(10, 999),
  techProcessID: localStorage.getItem('tpID') || null,
  techProcesses: null,
  id: null,
  documentsData: [],
  dataMedia: [],
  attention: false,
  hashObjet: {},
  action_modal_key: null,
  table_document_key: random(10, 999),
  idWithThisDesignation: Number(route.params.id),
  isEditAndCopt: computed(() => route.params.editAndCopt === 'true'),
  loader: false,
  show_harater_zag: false,
  getOneSelectDetal: computed(() => detalStore.getOneSelectDetal),
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  )
});

const haracteristicZagRef = ref(null);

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

const unmount_har_zam = ({
  workpiece_characterization,
  characteristic,
  mat_zag,
  mat_zag_zam
}) => {
  state.mat_zag = mat_zag;
  state.mat_zag_zam = mat_zag_zam;
  state.obj.workpiece_characterization = workpiece_characterization;
  state.obj.characteristic = characteristic;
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

const unmountMaterial = mat => {
  if (mat) state.materialList = mat.materialList;
};

const unmount_tech_process = tp => {
  if (!tp?.id) return false;

  state.techProcessID = tp.id;
  localStorage.setItem('tpID', state.techProcessID);
  if (tp.opers.length) {
    state.obj.parametrs.preTime.znach = 0;
    state.obj.parametrs.helperTime.znach = 0;
    state.obj.parametrs.mainTime.znach = 0;
    tp.opers.forEach(op => {
      state.obj.parametrs.preTime.znach =
        Number(state.obj.parametrs.preTime.znach) + Number(op.preTime);
      state.obj.parametrs.helperTime.znach =
        Number(state.obj.parametrs.helperTime.znach) + Number(op.helperTime);
      state.obj.parametrs.mainTime.znach =
        Number(state.obj.parametrs.mainTime.znach) + Number(op.mainTime);
    });
    state.obj.parametrs.preTime.znach = parseFloat(
      (state.obj.parametrs.preTime.znach / 60).toFixed(2)
    );
    state.obj.parametrs.helperTime.znach = parseFloat(
      (state.obj.parametrs.helperTime.znach / 60).toFixed(2)
    );
    state.obj.parametrs.mainTime.znach = parseFloat(
      (state.obj.parametrs.mainTime.znach / 60).toFixed(2)
    );
  }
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
    const result = await detalStore.checkDesignationUniq(state.obj.designation);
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
const saveDetal = async (): Promise<void> => {
  if (!haracteristicZagRef.value.isAllVariableRecord()) {
    return showMessage(
      '',
      'Все характеристики детали должны быть заполнены',
      'w'
    );
  }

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

  state.formData.append('techProcessID', state.techProcessID || null);
  state.formData.append('name', state.obj.name);
  state.formData.append('designation', state.obj.designation);
  state.formData.append('responsible', state.obj.responsible);
  state.formData.append('description', state.obj.description);
  state.formData.append('parametrs', JSON.stringify(state.obj.parametrs));
  state.formData.append(
    'characteristic',
    JSON.stringify(state.obj.characteristic)
  );
  state.formData.append(
    'workpiece_characterization',
    JSON.stringify(state.obj.workpiece_characterization)
  );

  state.formData.append('attention', state.attention);
  state.formData.append('id', state.id);

  const files = state.documentsData.map(file => file.id).filter(Boolean);
  state.formData.append('file_base', JSON.stringify(files));

  state.formData.append('mat_zag', state.mat_zag ? state.mat_zag.id : '');
  state.formData.append(
    'mat_zag_zam',
    state.mat_zag_zam ? state.mat_zag_zam.id : ''
  );

  state.materialList = state.materialList.map(item => {
    return {
      quantity: item.quantity,
      units: item.units,
      designation: item.designation,
      id: item.id,
      name: item.name
    };
  });
  state.formData.append('materialList', JSON.stringify(state.materialList));
  if (props.editAndCopt == 'true') {
    const res = await detalStore.createNewDetal(state.formData);
    res?.id && showMessage('', 'Деталь успешно создана.', 's');
  } else {
    const res = await detalStore.fetchUpdateDetal(state.formData);
    res?.id && showMessage('', 'Деталь успешно обновлена.', 's');
  }

  clearData();
};

const clearData = () => {
  setTimeout(() => {
    state.loader = false;
    state.formData = new FormData();
    window.location.reload();
  }, 1000);

  navigationStore.delitPathNavigate(route.path);
};

const addPokMat = () => {
  state.modalMaterialKey = random(10, 999);
  state.modalMaterialIsShow = true;
};

const showTechProcess = () => {
  state.techProcessIsShow = true;
  state.techProcessKey = random(1, 999);
};

const exit = () => {
  router.push('/basedetals');
  navigationStore.delitPathNavigate(route.path);
};

const historyAction = () => {
  state.action_modal_key = random(1, 888);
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

  const res = await detalStore.getOneDetal({
    id: Number(route.params.id),
    modelsInclude: [
      ModuleInclude.user,
      ModuleInclude.document,
      ModuleInclude.product,
      ModuleInclude.cbed,
      ModuleInclude.material
    ]
  });
  detalStore.addOneSelectDetal(res);

  state.loader = true;
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });

  const detal = state.getOneSelectDetal;
  state.obj.designation = detal.designation;
  state.obj.name = detal.name;
  state.obj.description = detal.description;
  state.obj.parametrs = detal.parametrs;
  state.obj.workpiece_characterization = detal.workpiece_characterization;

  state.attention = detal.attention;
  state.obj.characteristic = detal.characteristic;
  state.obj.responsible = detal.user ? detal.user.id : null;

  detal.materials.forEach(e => {
    if (detal?.mat_zag == e.id) state.mat_zag = e;
    if (detal?.mat_zag_zam == e.id) state.mat_zag_zam = e;
  });

  const { techProcesses } = await detalStore.getOneDetalTechProcess(detal.id);

  if (techProcesses && props.editAndCopt == 'false') {
    state.techProcessID = techProcesses.id;
    state.techProcesses = techProcesses;
  }

  if (detal.materialList && detal.materialList.length)
    state.materialList = detal.materialList;

  state.id = detal.id;

  state.documentsData = detal.documents;
  detal.documents.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );

  state.show_harater_zag = true;
  state.loader = false;
});
</script>

<style scoped>
.sle {
  background-color: white;
}
select {
  width: 100px;
}
.right_content > div {
  margin-top: 100px;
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
  width: 100%;
  display: flex;
  justify-content: space-between;
}
.title_block p * {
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
</style>
