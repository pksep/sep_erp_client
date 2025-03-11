<template>
  <div data-testid="BaseEquipmentEdit-Container">
    <div data-testid="BaseEquipmentEdit-Header">
      <h3 data-testid="BaseEquipmentEdit-Title">Редактировать оборудование</h3>
      <div class="block block_name" data-testid="BaseEquipmentEdit-BlockName">
        <p class="name_p" data-testid="BaseEquipmentEdit-NameField">
          <span data-testid="BaseEquipmentEdit-NameLabel"> Наименование: </span>
          <input
            data-testid="BaseEquipmentEdit-NameInput"
            type="text"
            v-model.trim="state.obj.name"
            @blur="checkNameUniq"
          />
          <label
            data-testid="BaseEquipmentEdit-AttentionLabel"
            class="label"
            style="margin: 3px"
            for="attention"
            >Выделить</label
          >
          <input
            data-testid="BaseEquipmentEdit-AttentionCheckbox"
            style="width: 10px"
            type="checkbox"
            id="attention"
            v-model="state.attention"
          />
        </p>
        <p class="name_p" data-testid="BaseEquipmentEdit-ResponsibleField">
          <span data-testid="BaseEquipmentEdit-ResponsibleLabel">
            Ответственный:
          </span>
          <select
            data-testid="BaseEquipmentEdit-ResponsibleSelect"
            class="select-small sle"
            v-model="state.obj.responsible"
          >
            <option
              v-for="user in state.getUsers"
              :key="user"
              :value="user.id"
              :data-testid="`BaseEquipmentEdit-ResponsibleOption${user.id}`"
            >
              {{ user.login }}
            </option>
          </select>
        </p>
      </div>
    </div>
    <div class="main_contents" data-testid="BaseEquipmentEdit-MainContents">
      <div class="left_content" data-testid="BaseEquipmentEdit-LeftContent">
        <div data-testid="BaseEquipmentEdit-TypeSelection">
          <h3 data-testid="BaseEquipmentEdit-TypeTitle">
            Выбор типа и подтипа
          </h3>
          <div data-testid="BaseEquipmentEdit-TypeTables">
            <DynamicComponentTable
              data-testid="BaseEquipmentEdit-TypeTable"
              :title="'Тип (инструмента или оснастки)'"
              :items="state.allEquipmentType"
              :width="'width-260'"
              @clickMat="clickEquipment"
            />
            <DynamicComponentTable
              data-testid="BaseEquipmentEdit-SubtypeTable"
              :title="'Подтип'"
              :items="state.allEquipmentSubtype"
              :width="'width-260'"
              @clickMat="clickEquipmentPT"
            />
          </div>
        </div>
        <div data-testid="BaseEquipmentEdit-Description">
          <h3 data-testid="BaseEquipmentEdit-DescriptionTitle">
            Описание / примечание
          </h3>
          <textarea
            data-testid="BaseEquipmentEdit-DescriptionTextarea"
            maxlength="250"
            cols="30"
            rows="10"
            v-model.trim="state.obj.description"
          ></textarea>
        </div>
        <h3 data-testid="BaseEquipmentEdit-ChangeHistoryTitle">
          История изменений
        </h3>
        <h3 data-testid="BaseEquipmentEdit-OwnershipTitle">Принадлежность</h3>
      </div>
      <div class="right_content" data-testid="BaseEquipmentEdit-RightContent">
        <div data-testid="BaseEquipmentEdit-Parameters">
          <h3 data-testid="BaseEquipmentEdit-ParametersTitle">Параметра</h3>
          <div
            class="block inputs_block"
            data-testid="BaseEquipmentEdit-ParametersBlock"
          >
            <p data-testid="BaseEquipmentEdit-DeliveryTimeField">
              <span data-testid="BaseEquipmentEdit-DeliveryTimeLabel"
                >Срок поставки в днях:
              </span>
              <input
                data-testid="BaseEquipmentEdit-DeliveryTimeInput"
                type="text"
                v-model.trim="state.obj.deliveryTime"
              />
            </p>
            <p data-testid="BaseEquipmentEdit-InventoryNumberField">
              <span data-testid="BaseEquipmentEdit-InventoryNumberLabel"
                >Инвентарный №:
              </span>
              <input
                data-testid="BaseEquipmentEdit-InventoryNumberInput"
                type="text"
                v-model.trim="state.obj.invNymber"
              />
            </p>
          </div>
        </div>
        <div data-testid="BaseEquipmentEdit-Suppliers">
          <h3 data-testid="BaseEquipmentEdit-SuppliersTitle">Поставщики</h3>
          <table
            class="table_provider"
            data-testid="BaseEquipmentEdit-SuppliersTable"
          >
            <thead data-testid="BaseEquipmentEdit-SuppliersTableHead">
              <tr data-testid="BaseEquipmentEdit-SuppliersTableHeadRow">
                <th data-testid="BaseEquipmentEdit-SuppliersTableHeadInn">
                  ИНН
                </th>
                <th data-testid="BaseEquipmentEdit-SuppliersTableHeadName">
                  Наименование
                </th>
              </tr>
            </thead>
            <tbody data-testid="BaseEquipmentEdit-SuppliersTableBody">
              <tr
                v-for="prov in state.providers"
                :key="prov"
                :data-testid="`BaseEquipmentEdit-SuppliersTableRow${prov.inn}`"
              >
                <td data-testid="BaseEquipmentEdit-SuppliersTableInn">
                  {{ prov.inn }}
                </td>
                <td data-testid="BaseEquipmentEdit-SuppliersTableName">
                  {{ prov.name }}
                </td>
              </tr>
            </tbody>
          </table>
          <ModalListProvider
            data-testid="BaseEquipmentEdit-SuppliersModal"
            @unmount="pushProvider"
            :key="state.keyWhenModalListProvider"
            v-if="state.showProvider"
          />
          <div
            class="btn-control"
            data-testid="BaseEquipmentEdit-SuppliersButtonControl"
            v-if="state.hasAcess"
          >
            <button
              data-testid="BaseEquipmentEdit-SuppliersAddButton"
              class="btn-small btn-add"
              @click="addProvider"
            >
              Добавить из базы
            </button>
          </div>
        </div>
        <div v-if="state.dataMedia" data-testid="BaseEquipmentEdit-MediaFiles">
          <h3 data-testid="BaseEquipmentEdit-MediaFilesTitle">Медиа файлы</h3>
          <MediaSlider
            data-testid="BaseEquipmentEdit-MediaSlider"
            v-if="state.dataMedia"
            :static="true"
            :data="state.dataMedia"
            :key="state.dataMedia.length"
            :width="'width: 30%;'"
            :width_main="'width: 97%;'"
          />
        </div>
        <div
          class="pointer-files-to-add"
          data-testid="BaseEquipmentEdit-FileUpload"
        >
          <label
            data-testid="BaseEquipmentEdit-FileUploadLabel"
            for="docsFileSelected"
            >Перенесите сюда файлы или кликните для добавления с вашего
            компьютера.</label
          >
          <input
            data-testid="BaseEquipmentEdit-FileUploadInput"
            id="docsFileSelected"
            @change="e => addDock(e)"
            type="file"
            style="display: none"
            required
            multiple
          />
        </div>
        <div
          v-if="state.documents.length > 0"
          data-testid="BaseEquipmentEdit-Documents"
        >
          <h3 data-testid="BaseEquipmentEdit-DocumentsTitle">Документы</h3>
          <table
            class="file_table"
            data-testid="BaseEquipmentEdit-DocumentsTable"
          >
            <thead data-testid="BaseEquipmentEdit-DocumentsTableHead">
              <tr data-testid="BaseEquipmentEdit-DocumentsTableHeadRow">
                <th data-testid="BaseEquipmentEdit-DocumentsTableHeadFile">
                  Файл
                </th>
              </tr>
            </thead>
            <tbody data-testid="BaseEquipmentEdit-DocumentsTableBody">
              <tr
                class="td-row"
                v-for="doc in state.documents"
                :key="doc.id"
                @click="setDocs(doc)"
                :data-testid="`BaseEquipmentEdit-DocumentsTableRow${doc.id}`"
              >
                <td data-testid="BaseEquipmentEdit-DocumentsTableFileName">
                  {{ doc.name }}
                </td>
              </tr>
            </tbody>
          </table>
          <div
            class="btn-control"
            data-testid="BaseEquipmentEdit-DocumentsButtonControl"
            v-if="state.hasAcess"
          >
            <button
              data-testid="BaseEquipmentEdit-DocumentsOpenButton"
              class="btn-small"
              @click="openDock"
            >
              Открыть
            </button>
            <button
              data-testid="BaseEquipmentEdit-DocumentsRemoveButton"
              class="btn-small"
              @click="removeFile"
            >
              Удалить
            </button>
          </div>
        </div>
        <ModalAddFile
          data-testid="BaseEquipmentEdit-DocumentsModal"
          :parametrs="state.docFiles"
          v-if="state.isChangeFolderFile"
          @unmount="file_unmount"
          :key="state.keyWhenModalGenerate"
        />
        <div
          class="btn-control"
          style="margin-top: 50px"
          data-testid="BaseEquipmentEdit-Button-Control"
        >
          <button
            class="btn-small"
            @click="addFileModal"
            data-testid="BaseEquipmentEdit-AddForBase"
          >
            Добавить из базы
          </button>
        </div>
        <h3
          @click="addInstrument"
          class="link_h3"
          data-testid="BaseEquipmentEdit-AddInstrument"
        >
          Привязанный инструмент или оснастка
        </h3>
      </div>
    </div>
    <div
      class="edit-save-block block"
      v-if="state.hasAcess"
      data-testid="BaseEquipmentEdit-Block"
    >
      <button
        class="btn-status"
        @click="exit"
        data-testid="BaseEquipmentEdit-Block-Cancel"
      >
        Отменить
      </button>
      <button
        class="btn-status btn-black"
        @click="saveEquipment"
        data-testid="BaseEquipmentEdit-Block-Save"
      >
        Сохранить
      </button>
    </div>
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.showFile"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`BaseEquipmentEdit-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <BaseTools
      :listInstrument="state.listInstrument"
      :key="state.instrumentKey"
      v-if="state.instrumentIsShow"
      @unmount_instrument="unmount_instrument"
      :data-testid="`BaseEquipmentEdit-BaseTools${state.instrumentKey}`"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.documents"
      @unmount="unmount_filemodal"
      :data-testid="`BaseEquipmentEdit-ModalBaseFiles${state.fileModalKey}`"
    />
    <Loader v-if="state.loader" data-testid="BaseEquipmentEdit-Loader" />
  </div>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import { isEmpty, random } from 'lodash';
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import BaseTools from '@/components/Instrument/ModalBaseTool';
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import ModalListProvider from '@/components/BaseProvider/ModalListProvider';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { useEquipmentStore } from '@/stores/equipment';
import { reactive, computed, onMounted, onUpdated } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';
import { useUsersStore } from '@/stores/users';
import { sha256 } from 'js-sha256';

const usersStore = useUsersStore();
const authStore = useAuthStore();
const equipmentStore = useEquipmentStore();
const navigationStore = useNavigationStore();
const router = useRouter();
const route = useRoute();
const state = reactive({
  listInstrument: null,
  equipmentT: null,
  equipmentPT: null,
  docFiles: [],
  formData: null,
  isChangeFolderFile: false,
  keyWhenModalGenerate: random(10, 999),
  itemFiles: null,
  showFile: false,
  keyWhenModalGenerateFileOpen: random(10, 999),
  documents: [],
  showProvider: false,
  keyWhenModalListProvider: random(10, 999),
  providers: [],
  providersId: [],
  instrumentKey: random(10, 999),
  instrumentIsShow: false,
  obj: {
    name: '',
    parentId: null,
    deliveryTime: '',
    invNymber: '',
    description: '',
    responsible: '',
    id: null,
    instrumentIdList: []
  },
  hashObjet: {},
  idWithThisName: Number(route.params.id),
  loader: false,
  attention: false,
  showModalFile: false,
  fileModalKey: random(1, 999),
  dataMedia: [],
  allEquipmentType: computed(() => equipmentStore.allEquipmentType),
  allEquipmentSubtype: computed(() => equipmentStore.allEquipmentSubtype),
  equipment: computed(() => equipmentStore.equipment),
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseEquipment', 'changeEverything')
  )
});

onUpdated(() => {
  if (isEmpty(equipmentStore.equipment)) router.push('/baseequipment');
});

const saveEquipment = () => {
  if (route.params.copy == 'false' && !state.obj.id) return 0;
  if (route.params.copy != 'false' && !state.equipmentPT)
    return showMessage('', 'Выберите Подтип', 'w');
  if (route.params.copy != 'false' && !state.equipmentT)
    return showMessage('', 'Выберите тип', 'w');
  if (state.obj.name.length < 3)
    return showMessage('', 'Наименование должно быть длинее 3-символов', 'w');
  if (
    state.idWithThisName !== Number(route.params.id) &&
    state.idWithThisName
  ) {
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');
  }
  if (!state.formData) state.formData = new FormData();

  state.formData.append('name', state.obj.name);
  state.formData.append('deliveryTime', state.obj.deliveryTime);
  state.formData.append('responsible', state.obj.responsible);
  state.formData.append('invNymber', state.obj.invNymber);
  state.formData.append('description', state.obj.description);
  state.formData.append('providers', JSON.stringify(state.providersId));
  state.formData.append(
    'instrumentIdList',
    JSON.stringify(state.obj.instrumentIdList)
  );
  state.formData.append('attention', state.attention);

  const files = state.documents.map(file => file.id);
  state.formData.append('file_base', JSON.stringify(files));

  if (route.params.copy == 'false') {
    state.formData.append('id', state.obj.id);
    equipmentStore.updateEquipment(state.formData);
  } else {
    if (!state.equipmentPT && !state.equipmentT) return 0;
    state.formData.append('parentId', state.equipmentPT.id);
    state.formData.append('rootParentId', state.equipmentT.id);

    equipmentStore.createEquipment(state.formData);
  }

  setTimeout(() => window.location.reload(), 3000);
};

const checkedUpdate = () => {
  if (isEmpty(state.equipment)) return router.push('/baseequipment');

  if (state.equipment.nameInstrument)
    state.listInstrument = state.equipment.nameInstrument;

  if (route.params.copy == 'false') {
    state.obj.parentId = state.equipment.equipmentPTypeId;
    equipmentStore.filterAllEquipmentById({
      type: state.equipment.rootParentId,
      pType: state.equipment.equipmentPTypeId
    });
  }

  state.obj.id = state.equipment.id;
  state.obj.name = state.equipment.name;
  state.obj.deliveryTime = state.equipment.deliveryTime;
  state.obj.invNymber = state.equipment.invNymber;
  state.obj.description = state.equipment.description;
  state.documents = state.equipment.documents;

  state.documents.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );

  state.providers = state.equipment.providers;
  state.attention = state.equipment.attention;
  state.providers.forEach(provider => {
    state.providersId.push({ id: provider.id });
  });

  if (state.equipment.user) state.obj.responsible = state.equipment.user.id;
};

const checkNameUniq = async () => {
  const hash = sha256(state.obj.name);
  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    state.idWithThisName = state.hashObjet[hash];
  } else {
    const result = await equipmentStore.checkNameUniq(state.obj.name);
    state.idWithThisName = result;
    state.hashObjet[hash] = result;
  }
  if (
    state.idWithThisName !== Number(route.params.id) &&
    state.idWithThisName
  ) {
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');
  }
};

const clickEquipment = eq => {
  state.equipmentT = eq;
  equipmentStore.filterAllPTEquipment(eq);
};

const clickEquipmentPT = eq => {
  state.equipmentPT = eq;
};
const addDock = val => {
  if (!val?.target?.files) return null;
  [...val.target.files].forEach(f => {
    state.docFiles.push(f);
  });
  state.keyWhenModalGenerate = random(10, 999);
  state.isChangeFolderFile = true;
};

const file_unmount = e => {
  if (!e) return 0;
  state.formData = e.formData;

  for (const file of state.formData.getAll('document')) {
    state.documents.push(file);
    const sliderData = {
      path: file.url,
      type: file.typefile,
      name: file.name
    };
    state.dataMedia.push(sliderData);
  }
};
const unmount_instrument = instrument => {
  state.obj.instrumentIdList = instrument.instrumentListId;
  state.listInstrument = instrument.instrumentList;
};
const exit = () => {
  router.push('/baseequipment');
  navigationStore.delitPathNavigate(route.path);
};
const unmount_filemodal = res => {
  if (res) state.documents = res;

  state.documents.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );
};
const addFileModal = () => {
  state.fileModalKey = random(1, 999);
  state.showModalFile = true;
};

onMounted(async () => {
  if (!route.params.id) return router.push('/baseequipment');

  state.loader = true;
  await equipmentStore.fetchOneEquipment(route.params.id);
  await checkedUpdate();
  await usersStore.getAllUsers({ light: true, checkedCaсhе: false });
  state.loader = false;
});
</script>

<style>
.file_table {
  width: 590px;
  margin-left: 10px;
}
.instr_select {
  width: 210px;
}
.name_p {
  display: flex;
  align-items: center;
}
.name_p * {
  margin-left: 5px;
}
.name_p * {
  margin-left: 5px;
}
.name_p input {
  width: 370px;
}
.block_name {
  width: 1200px;
  padding: 5px;
}
.width-260 {
  width: 260px;
}
.main_contents {
  display: flex;
  width: 100%;
  flex-direction: row;
}
.left_content {
  width: 600px;
  display: flex;
  flex-direction: column;
}
.right_content {
  width: 600px;
}
textarea {
  width: 545px;
}
.inputs_block p {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.table_provider {
  width: 100%;
}
.table_provider th:first-child {
  width: 30%;
}
.pointer-files-to-add {
  margin-top: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
