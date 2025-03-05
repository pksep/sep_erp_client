<template>
  <div class="main_block_content" data-testid="EditDetal-main_block_content">
    <div class="left_content" data-testid="EditDetal-left_content">
      <h3 npo-copy data-testid="EditDetal-route-name">{{ route.name }}</h3>
      <div class="block title_block" data-testid="EditDetal-title_block">
        <p data-testid="EditDetal-title_block-p">
          <span data-testid="EditDetalTitle_blockDesignationSpan"
            >Обозначение: </span
          ><input
            type="text"
            v-model.trim="state.obj.designation"
            @blur="checkDesignationUniq"
            data-testid="EditDetalTitle_blockDesignationInput"
          />
          <span data-testid="EditDetalTitle_blockNameSpan">Наименование: </span
          ><input
            type="text"
            v-model.trim="state.obj.name"
            data-testid="EditDetalTitle_blockNameInput"
          />
          <span data-testid="EditDetalTitle_blockResponsibleSpan"
            >Ответственный:
          </span>
          <select
            class="select-small sle"
            v-model="state.obj.responsible"
            data-testid="EditDetalTitle_blockResponsibleSelect"
          >
            <option
              v-for="user in state.getUsers"
              :key="user"
              :value="user.id"
              data-testid="EditDetalTitle_blockResponsibleOption"
            >
              {{ user.login }}
            </option>
          </select>
          <label
            class="label"
            for="attention"
            data-testid="EditDetalTitle_blockAttentionLabel"
          >
            Выделить
          </label>
          <input
            type="checkbox"
            id="attention"
            v-model="state.attention"
            data-testid="EditDetalTitle_blockAttentionCheckbox"
          />
        </p>
      </div>

      <div
        class="content_left_block"
        data-testid="EditDetal-content_left_block"
      >
        <div
          class="content_left_block_left"
          data-testid="EditDetal-content_left_block_left"
        >
          <div data-testid="EditDetal-content_left_block_left-komplektacia">
            <h3 data-testid="EditDetalContent_left_block_leftKomplektaciaH3">
              Комплектация
            </h3>
            <table
              class="tables_bf"
              data-testid="EditDetalContent_left_block_leftKomplektaciaTable"
            >
              <thead
                data-testid="EditDetal-Content_left_block_leftKomplektaciaTableThead"
              >
                <tr
                  data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTheadTr1"
                >
                  <th
                    data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTheadTr1Oboznachenie"
                  >
                    Обозначение
                  </th>
                  <th
                    data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTheadTr1Naimenovanie"
                  >
                    Наименование
                  </th>
                  <th
                    data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTheadTr1Ed"
                  >
                    Ед.
                  </th>
                  <th
                    data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTheadTr1Kolvl"
                  >
                    Кол-вл
                  </th>
                </tr>
                <tr
                  data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTheadTr2"
                >
                  <th
                    colspan="4"
                    data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTheadTr2RashodnyeMaterialy"
                  >
                    Расходные материалы (Тип РМ)
                  </th>
                </tr>
              </thead>
              <tbody
                data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTbody"
              >
                <tr
                  v-for="material in state.materialList"
                  :key="material"
                  data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTbodyTr"
                >
                  <td
                    data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTbodyTrDesignation"
                  >
                    {{ material.designation }}
                  </td>
                  <td
                    data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTbodyTrName"
                  >
                    {{ material.name }}
                  </td>
                  <td
                    data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTbodyTrUnits"
                  >
                    <span
                      v-if="material.units == 1"
                      data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTbodyTrUnitsSh"
                    >
                      шт</span
                    >
                    <span
                      v-if="material.units == 2"
                      data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTbodyTrUnitsL"
                    >
                      л
                    </span>
                    <span
                      v-if="material.units == 3"
                      data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTbodyTrUnitsKg"
                    >
                      кг</span
                    >
                    <span
                      v-if="material.units == 4"
                      data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTbodyTrUnitsM"
                    >
                      м
                    </span>
                    <span
                      v-if="material.units == 5"
                      data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTbodyTrUnitsM3"
                    >
                      м.куб</span
                    >
                  </td>
                  <td
                    data-testid="EditDetal-Content_left_block_leftKomplektaciaTableTbodyTrQuantity"
                  >
                    {{ material.quantity }}
                  </td>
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
              data-testid="EditDetalContent_left_block_leftKomplektaciaModalbasematerial"
            />
            <div
              class="btn-control"
              v-if="state.hasAcess"
              data-testid="EditDetal-Content_left_block_leftKomplektaciaBtnControl"
            >
              <button
                class="btn-small btn-add"
                @click="addPokMat"
                data-testid="EditDetal-Content_left_block_leftKomplektaciaBtnControlAdd"
              >
                Добавить
              </button>
            </div>
          </div>
          <div data-testid="EditDetal-content_left_block_left-opisanie">
            <h3 data-testid="EditDetalContent_left_block_leftOpisanieH3">
              Описание / Примечание
            </h3>
            <textarea
              maxlength="250"
              class="textarea"
              v-model.trim="state.obj.description"
              cols="30"
              rows="10"
              data-testid="EditDetalContent_left_block_leftOpisanieTextarea"
            ></textarea>
          </div>
        </div>
        <div
          class="content_left_block_right"
          data-testid="EditDetal-content_left_block_right"
        >
          <div data-testid="EditDetal-content_left_block_right-parametry">
            <h3 data-testid="EditDetalContent_left_block_rightParametryH3">
              Параметры детали
            </h3>
            <table
              class="tables_bf"
              data-testid="EditDetalContent_left_block_rightParametryTable"
            >
              <thead
                data-testid="EditDetal-Content_left_block_rightParametryTableThead"
              >
                <tr
                  data-testid="EditDetal-Content_left_block_rightParametryTableTheadTr"
                >
                  <th
                    data-testid="EditDetal-Content_left_block_rightParametryTableTheadTrNaimenovanie"
                  >
                    Наименование
                  </th>
                  <th
                    data-testid="EditDetal-Content_left_block_rightParametryTableTheadTrEi"
                  >
                    ЕИ
                  </th>
                  <th
                    data-testid="EditDetal-Content_left_block_rightParametryTableTheadTrZnachenie"
                  >
                    Значение
                  </th>
                </tr>
              </thead>
              <tbody
                data-testid="EditDetal-Content_left_block_rightParametryTableTbody"
              >
                <tr
                  data-testid="EditDetal-Content_left_block_rightParametryTableTbodyTr1"
                >
                  <td
                    data-testid="EditDetal-Content_left_block_rightParametryTableTbodyTr1NormaVremeniPodgotovitelnoy"
                  >
                    Норма времени подготовительная (учитывается только один раз
                    при изготовлении партии)
                  </td>
                  <td
                    class="td_center"
                    data-testid="EditDetal-Content_left_block_rightParametryTableTbodyTr1Ez"
                  >
                    {{ state.obj.parametrs.preTime.ez }}
                  </td>
                  <td
                    class="td_center"
                    data-testid="EditDetal-Content_left_block_rightParametryTableTbodyTr1Znach"
                  >
                    {{ state.obj.parametrs.preTime.znach }}
                  </td>
                </tr>
                <tr
                  data-testid="EditDetal-Content_left_block_rightParametryTableTbodyTr2"
                >
                  <td
                    data-testid="EditDetal-Content_left_block_rightParametryTableTbodyTr2NormaVremeniVspomogatelnoy"
                  >
                    Норма времени вспомогателная
                  </td>
                  <td
                    class="td_center"
                    data-testid="EditDetal-Content_left_block_rightParametryTableTbodyTr2Ez"
                  >
                    {{ state.obj.parametrs.helperTime.ez }}
                  </td>
                  <td
                    class="td_center"
                    data-testid="EditDetal-Content_left_block_rightParametryTableTbodyTr2Znach"
                  >
                    {{ state.obj.parametrs.helperTime.znach }}
                  </td>
                </tr>
                <tr
                  data-testid="EditDetal-Content_left_block_rightParametryTableTbodyTr3"
                >
                  <td
                    data-testid="EditDetal-Content_left_block_rightParametryTableTbodyTr3NormaVremeniOsnovnoy"
                  >
                    Норма времени основная
                  </td>
                  <td
                    class="td_center"
                    data-testid="EditDetal-Content_left_block_rightParametryTableTbodyTr3Ez"
                  >
                    {{ state.obj.parametrs.mainTime.ez }}
                  </td>
                  <td
                    class="td_center"
                    data-testid="EditDetal-Content_left_block_rightParametryTableTbodyTr3Znach"
                  >
                    {{ state.obj.parametrs.mainTime.znach }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div
            data-testid="EditDetal-content_left_block_right-haracteristiczag"
          >
            <HaracteristicZag
              v-if="state.show_harater_zag"
              ref="haracteristicZagRef"
              @unmount_har_zam="unmount_har_zam"
              :parent="state.obj"
              :mat_zag_props="state.mat_zag"
              :mat_zag_zam_props="state.mat_zag_zam"
              data-testid="EditDetalContent_left_block_rightHaracteristiczagComponent"
            />
          </div>

          <h3
            class="link_h3"
            @click="showTechProcess"
            v-if="!state.isEditAndCopt"
            data-testid="EditDetalContent_left_block_rightTechprocessH3"
          >
            Технологический процес
            <span
              style="font-size: 12px"
              data-testid="EditDetalContent_left_block_rightTechprocessSpan"
            >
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
            data-testid="EditDetal-content_left_block_right-modaltchprocess"
          />
          <h3
            class="link_h3"
            data-testid="EditDetalContent_left_block_rightSebestoimostH3"
          >
            Себестоимость
          </h3>
          <h3
            class="link_h3"
            @click="historyAction"
            data-testid="EditDetal-Content_left_block_rightIstoriyaIzmeneniyH3"
          >
            История изменений
          </h3>
          <h3
            class="link_h3"
            @click="showModalNode"
            data-testid="EditDetalContent_left_block_rightPrinadlezhnostH3"
          >
            Принадлежность
          </h3>
          <NodeParent
            v-if="state.getOneSelectDetal && state.show_node_modal"
            :izd="state.getOneSelectDetal"
            :key="state.key_node_modal"
            :no_show_det="'true'"
            :css="'full'"
            :title="' '"
            data-testid="EditDetal-content_left_block_right-nodeparent"
          />
        </div>
      </div>
      <div
        class="container__out-btn-control"
        data-testid="EditDetalContainer__outBtnControl"
      >
        <div
          class="btn-control out-btn-control control-save"
          v-if="state.hasAcess"
          data-testid="EditDetal-Container__outBtnControlBtnControl"
        >
          <button
            class="btn-status"
            @click="exit"
            data-testid="EditDetal-Container__outBtnControlBtnControlVBase"
          >
            В базу
          </button>
          <button
            class="btn-status btn-black"
            style="height: 0px"
            :disabled="state.loader"
            @click="saveDetal"
            data-testid="EditDetal-Container__outBtnControlBtnControlSohranit"
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>

    <div class="right_content" data-testid="EditDetal-right_content">
      <div data-testid="EditDetal-right_content-dokumenty">
        <h3 data-testid="EditDetalRight_contentDokumentyH3">Документы</h3>
        <div class="slider" data-testid="EditDetal-Right_contentFotoIVideo">
          <h3 data-testid="EditDetal-Right_contentFotoIVideoH3">
            Фото и видео
          </h3>
          <MediaSlider
            v-if="state.dataMedia"
            :static="true"
            :data="state.dataMedia"
            :key="state.dataMedia.length"
            :width="'width: 30%;'"
            :width_main="'width: 97%;'"
            data-testid="EditDetal-Right_contentFotoIVideoMediaslider"
          />
        </div>
        <TableDocument
          v-if="state.documentsData.length"
          :title="''"
          :documents="state.documentsData"
          :key="state.table_document_key"
          data-testid="EditDetal-right_content-tabledocument"
        />
        <div
          class="btn-control"
          style="width: 100%"
          data-testid="EditDetalRight_contentBtnControl"
        >
          <button
            class="btn-small"
            @click="addFileModal"
            data-testid="EditDetal-Right_contentBtnControlDobavitIzBazy"
          >
            Добавить из базы
          </button>
        </div>
        <div
          style="height: 50px"
          data-testid="EditDetal-right_content-fileloader"
        >
          <FileLoader
            :typeGetFile="'getfile'"
            @unmount="file_unmount"
            data-testid="EditDetalRight_contentFileloaderComponent"
          />
        </div>
      </div>
    </div>
    <ModalHistoryAction
      v-if="state.action_modal_key"
      :key="state.action_modal_key"
      :type="'detal'"
      :object_id="state.getOneSelectDetal.id"
      :name="`Обозначение: ${state.obj.designation}, Наименование: ${state.obj.name}`"
      data-testid="EditDetal-modalhistoryaction"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.documentsData"
      @unmount="unmount_filemodal"
      :search="state.getOneSelectDetal.designation"
      data-testid="EditDetal-modalbasefiles"
    />
    <Loader v-if="state.loader" data-testid="EditDetal-loader" />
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
import { computed, onBeforeMount, reactive, ref, watch } from 'vue';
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
  isChangeZam: false,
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
    state.loader = true;
    const res = await detalStore.createNewDetal(state.formData);
    state.loader = false;
    if (res?.id) {
      showMessage('', 'Деталь успешно создана.', 's');
      await reloadPage(res?.id);
    }
  } else {
    state.loader = true;
    const res = await detalStore.fetchUpdateDetal(state.formData);
    state.loader = false;
    if (res?.id) {
      showMessage('', 'Деталь успешно обновлена.', 's');
      await reloadPage(res?.id);
    }
  }
};

const reloadPage = async (detalId?: number): Promise<void> => {
  setTimeout(async () => {
    state.formData = new FormData();
    state.loader = false;

    await router.push({
      path: `/detal/edit/false/${detalId}`
    });
    location.reload();
  }, 1000);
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

onBeforeMount(async () => {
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
  await usersStore.getAllUsers({ light: true, checkedCaсhе: false });

  const detal = res;
  state.obj.designation = detal.designation;
  state.obj.name = detal.name;
  state.obj.description = detal.description;
  state.obj.parametrs = detal.parametrs;
  state.obj.workpiece_characterization = detal.workpiece_characterization;

  state.attention = detal.attention;
  state.obj.characteristic = detal.characteristic;
  state.obj.responsible = detal.user ? detal.user.id : null;

  const materialsMap = [];

  for (const material of detal.materials) {
    if (detal?.mat_zag === material.id) {
      materialsMap[0] = material;
    }
    if (detal?.mat_zag_zam === material.id) {
      materialsMap[1] = material;
    }
  }

  [state.mat_zag, state.mat_zag_zam] = materialsMap;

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
