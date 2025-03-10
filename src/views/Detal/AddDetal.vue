<template>
  <div class="main_block_content" data-testid="AddDetal-main_block_content">
    <div class="left_content" data-testid="AddDetal-left_content">
      <h3>Создать деталь</h3>
      <div class="block title_block">
        <p>
          <span>Обозначение: </span
          ><input
            type="text"
            v-model.trim="state.obj.designation"
            @blur="checkDesignationUniq"
            data-testid="AddDetal-designation_input"
          />
          <span>Наименование: </span
          ><input
            type="text"
            v-model.trim="state.obj.name"
            data-testid="AddDetal-name_input"
          />
          <span>Ответственный: </span>
          <select
            class="select-small sle"
            v-model="state.obj.responsible"
            data-testid="AddDetal-responsible_select"
          >
            <option v-for="user in state.getUsers" :key="user" :value="user.id">
              {{ user.login }}
            </option>
          </select>
          <label class="label" for="attention">Выделить</label>
          <input
            type="checkbox"
            id="attention"
            v-model="state.attention"
            data-testid="AddDetal-attention_checkbox"
          />
        </p>
      </div>

      <div class="content_left_block">
        <div class="content_left_block_left">
          <div>
            <h3>Комплектация</h3>
            <table class="tables_bf" data-testid="AddDetal-material_table">
              <thead>
                <tr data-testid="AddDetal-material_table_header">
                  <th>Артикул</th>
                  <th>Наименование</th>
                  <th>Ед.</th>
                  <th>Кол-вл</th>
                </tr>
                <tr data-testid="AddDetal-material_table_header">
                  <th colspan="4">Расходные материалы (Тип РМ)</th>
                </tr>
              </thead>
              <tbody data-testid="AddDetal-material_table_body">
                <tr
                  v-for="material in state.materialList"
                  :key="material.mat"
                  data-testid="AddDetal-material_table_row"
                >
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
              @unmount_material="unmount_material"
              :instanMaterial="3"
              :getOneMaterial="false"
              :allMaterial="state.materialList"
              data-testid="AddDetal-modal_base_material"
            />
            <div
              class="btn-control"
              v-if="state.hasAcess"
              data-testid="AddDetal-add_material_button"
            >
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
              data-testid="AddDetal-description_textarea"
            ></textarea>
          </div>
        </div>
        <div class="content_left_block_right">
          <div>
            <h3>Параметры детали</h3>
            <table class="tables_bf" data-testid="AddDetal-parameters_table">
              <thead>
                <tr data-testid="AddDetal-parameters_table_header">
                  <th>Наименование</th>
                  <th>ЕИ</th>
                  <th>Значение</th>
                </tr>
              </thead>
              <tbody data-testid="AddDetal-parameters_table_body">
                <tr data-testid="AddDetal-parameters_table_row">
                  <td>
                    Норма времени подготовительная (учитывается только один раз
                    при изготовлении партии)
                  </td>
                  <td class="center">{{ state.obj.parametrs.preTime.ez }}</td>
                  <td class="center">
                    {{ state.obj.parametrs.preTime.znach }}
                  </td>
                </tr>

                <tr data-testid="AddDetal-parameters_table_row">
                  <td>Норма времени вспомогателная</td>
                  <td class="center">
                    {{ state.obj.parametrs.helperTime.ez }}
                  </td>
                  <td class="center">
                    {{ state.obj.parametrs.helperTime.znach }}
                  </td>
                </tr>
                <tr data-testid="AddDetal-parameters_table_row">
                  <td>Норма времени основная</td>
                  <td class="center">{{ state.obj.parametrs.mainTime.ez }}</td>
                  <td class="center">
                    {{ state.obj.parametrs.mainTime.znach }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div>
            <HaracteristicZag
              @unmount_har_zam="unmount_har_zam"
              :acess="state.hasAcess"
              ref="haracteristicZagRef"
              data-testid="AddDetal-haractersitics_zag"
            />
          </div>

          <h3 class="link_h3" data-testid="AddDetal-cost_header">
            Себестоимость
          </h3>
          <h3 class="link_h3" data-testid="AddDetal-change_history_header">
            История изменений
          </h3>
          <h3 class="link_h3" data-testid="AddDetal-ownership_header">
            Принадлежность
          </h3>
        </div>
      </div>
      <div class="container__out-btn-control" v-if="state.hasAcess">
        <div
          class="btn-control out-btn-control control-save"
          data-testid="AddDetal-out_btn_control"
        >
          <button
            class="btn-status"
            @click="exit"
            data-testid="AddDetal-base_button"
          >
            В базу
          </button>
          <button
            class="btn-status btn-black"
            style="height: 0px"
            @click="saveDetal"
            data-testid="AddDetal-save_button"
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>

    <div class="right_content">
      <div>
        <div v-if="state.dataMedia" data-testid="AddDetal-media_files">
          <h3>Медиа файлы</h3>
          <MediaSlider
            v-if="state.dataMedia"
            :static="true"
            :data="state.dataMedia"
            :key="state.dataMedia.length"
            :width="'width: 30%;'"
            :width_main="'width: 97%;'"
            data-testid="AddDetal-media_slider"
          />
        </div>
        <h3 data-testid="AddDetal-documents_header">Документы</h3>
        <MiniTableDocument
          :arrFileGet="state.documentsData"
          @unmount="setDocs"
          style="margin-top: 50px"
          :key="state.documentsData.length"
          data-testid="AddDetal-mini_table_document"
        />
        <div style="height: 50px" data-testid="AddDetal-file_loader">
          <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
        </div>
      </div>
      <div
        class="btn-control"
        v-if="state.hasAcess"
        data-testid="AddDetal-add_file_button"
      >
        <button
          class="btn-small"
          @click="addFileModal"
          style="margin-top: 50px"
        >
          Добавить из базы
        </button>
      </div>
    </div>
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.documentsData"
      @unmount="unmount_filemodal"
      :search="state.obj.designation"
      data-testid="AddDetal-modal_base_files"
    />
    <Loader v-if="state.loader" data-testid="AddDetal-loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils';
import HaracteristicZag from '@/components/BaseDetal/HaracteristicZag';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import MediaSlider from '@/components/FileBase/MediaSlider';
import MiniTableDocument from '@/components/FileBase/MiniTable';
import { useRoute, useRouter } from 'vue-router';
import { computed, onMounted, reactive, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import { useNavigationStore } from '@/stores/navigation';
import { useUsersStore } from '@/stores/users';
import { sha256 } from 'js-sha256';
import { isThisExclusionDesignation } from '@sep-erp-server/zod-shared';

const usersStore = useUsersStore();
const detalStore = useDetalStore();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const navigationStore = useNavigationStore();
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
  formData: null,
  modalMaterialKey: random(10, 999),
  modalMaterialIsShow: false,
  mat_zag: null,
  mat_zag_zam: null,
  materialList: [],
  documentsData: [],
  variableDensity: 0,
  attention: false,
  hashObjet: {},
  loader: false,
  idWithThisDesignation: -1,
  dataMedia: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  ),
  getUsers: computed(() => usersStore.getUsers)
});

const haracteristicZagRef = ref(null);

const setDocs = doc => {
  console.log(doc);
};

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

const unmount_material = mat => {
  if (mat) state.materialList = mat.materialList;
};

const routeToBaseDetal = res => {
  if (res.id) showMessage('', 'Деталь усешно создана.', 's');

  setTimeout(() => {
    state.loader = false;
    router.push({
      path: `/detal/edit/false/${res.id}`
    });
  }, 1);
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
  if (state.idWithThisDesignation) {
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
  state.formData.append(
    'workpiece_characterization',
    JSON.stringify(state.obj.workpiece_characterization)
  );
  state.formData.append('attention', state.attention);

  const files = state.documentsData.map(file => file.id).filter(Boolean);
  state.formData.append('file_base', JSON.stringify(files));

  state.formData.append('mat_zag', state.mat_zag ? state.mat_zag.id : null);
  state.formData.append(
    'mat_zag_zam',
    state.mat_zag_zam ? state.mat_zag_zam.id : null
  );

  // Пробегаемся по материалам и добавляем нужные поля
  const matListsPrepend = state.materialList.map(item => {
    return {
      quantity: item.quantity,
      units: item.units,
      designation: item.designation,
      id: item.id,
      name: item.name
    };
  });
  state.formData.append('materialList', JSON.stringify(matListsPrepend));

  const res = await detalStore.createNewDetal(state.formData);
  state.formData = new FormData();
  return routeToBaseDetal(res);
};

const addPokMat = () => {
  state.modalMaterialKey = random(10, 999);
  state.modalMaterialIsShow = true;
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
select {
  width: 100px;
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
.title_block {
  width: 100%;
  display: flex;
  justify-content: space-between;
}
.title_block p * {
  margin-left: 5px;
}
.title_block input {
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
</style>
