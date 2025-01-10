<template>
  <div>
    <div>
      <h3>Редактировать оборудование</h3>
      <div class="block block_name">
        <p class="name_p">
          <span> Наименование: </span
          ><input
            type="text"
            v-model.trim="state.obj.name"
            @blur="checkNameUniq"
          />
          <label class="label" style="margin: 3px" for="attention"
            >Выделить</label
          >
          <input
            style="width: 10px"
            type="checkbox"
            id="attention"
            v-model="state.attention"
          />
        </p>
        <p class="name_p">
          <span> Ответственный: </span>
          <select class="select-small sle" v-model="state.obj.responsible">
            <option v-for="user in state.getUsers" :key="user" :value="user.id">
              {{ user.login }}
            </option>
          </select>
        </p>
      </div>
    </div>
    <div class="main_contents">
      <div class="left_content">
        <div>
          <h3>Выбор типа и подтипа</h3>
          <div>
            <DynamicComponentTable
              :title="'Тип (инструмента или оснастки)'"
              :items="state.allEquipmentType"
              :width="'width-260'"
              @clickMat="clickEquipment"
            />
            <DynamicComponentTable
              :title="'Подтип'"
              :items="state.allEquipmentSubtype"
              :width="'width-260'"
              @clickMat="clickEquipmentPT"
            />
          </div>
        </div>
        <div>
          <h3>Описание / примечание</h3>
          <textarea
            maxlength="250"
            cols="30"
            rows="10"
            v-model.trim="state.obj.description"
          ></textarea>
        </div>
        <h3>История изменений</h3>
        <h3>Принадлежность</h3>
      </div>
      <div class="right_content">
        <div>
          <h3>Параметра</h3>
          <div class="block inputs_block">
            <p>
              <span>Срок поставки в днях: </span>
              <input type="text" v-model.trim="state.obj.deliveryTime" />
            </p>
            <p>
              <span>Инвентарный №: </span>
              <input type="text" v-model.trim="state.obj.invNymber" />
            </p>
          </div>
        </div>
        <div>
          <h3>Поставщики</h3>
          <table class="table_provider">
            <thead>
              <tr>
                <th>ИНН</th>
                <th>Наименование</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="prov in state.providers" :key="prov">
                <td>{{ prov.inn }}</td>
                <td>{{ prov.name }}</td>
              </tr>
            </tbody>
          </table>
          <ModalListProvider
            @unmount="pushProvider"
            :key="state.keyWhenModalListProvider"
            v-if="state.showProvider"
          />
          <div class="btn-control" v-if="state.hasAcess">
            <button class="btn-small btn-add" @click="addProvider">
              Добавить из базы
            </button>
          </div>
        </div>
        <div v-if="state.dataMedia">
          <h3>Медиа файлы</h3>
          <MediaSlider
            v-if="state.dataMedia"
            :static="true"
            :data="state.dataMedia"
            :key="state.dataMedia.length"
            :width="'width: 30%;'"
            :width_main="'width: 97%;'"
          />
        </div>
        <div class="pointer-files-to-add">
          <label for="docsFileSelected"
            >Перенесите сюда файлы или кликните для добавления с вашего
            компьютера.</label
          >
          <input
            id="docsFileSelected"
            @change="e => addDock(e)"
            type="file"
            style="display: none"
            required
            multiple
          />
        </div>
        <div v-if="state.documents.length > 0">
          <h3>Документы</h3>
          <table class="file_table">
            <thead>
              <tr>
                <th>Файл</th>
              </tr>
            </thead>
            <tbody>
              <tr
                class="td-row"
                v-for="doc in state.documents"
                :key="doc"
                @click="setDocs(doc)"
              >
                <td>{{ doc.name }}</td>
              </tr>
            </tbody>
          </table>
          <div class="btn-control" v-if="state.hasAcess">
            <button class="btn-small" @click="openDock">Открыть</button>
            <button class="btn-small" @click="removeFile">Удалить</button>
          </div>
        </div>
        <ModalAddFile
          :parametrs="state.docFiles"
          :typeGetFile="'getfile'"
          v-if="state.isChangeFolderFile"
          @unmount="file_unmount"
          :key="state.keyWhenModalGenerate"
        />
        <div class="btn-control" style="margin-top: 50px">
          <button class="btn-small" @click="addFileModal">
            Добавить из базы
          </button>
        </div>
        <h3 @click="addInstrument" class="link_h3">
          Привязанный инструмент или оснастка
        </h3>
      </div>
    </div>
    <div class="edit-save-block block" v-if="state.hasAcess">
      <button class="btn-status" @click="exit">Отменить</button>
      <button class="btn-status btn-black" @click="saveEquipment">
        Сохранить
      </button>
    </div>
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.showFile"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <BaseTools
      :listInstrument="state.listInstrument"
      :key="state.instrumentKey"
      v-if="state.instrumentIsShow"
      @unmount_instrument="unmount_instrument"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.documents"
      @unmount="unmountFileModal"
    />
    <Loader v-if="state.loader" />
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
import { ModelDocuments } from '@sep-erp-server/zod-shared';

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

const addInstrument = () => {
  state.instrumentKey = random(10, 999);
  state.instrumentIsShow = true;
};
const removeFile = () => {
  if (isEmpty(state.itemFiles)) return 0;
};
const pushProvider = provider => {
  if (!provider) return 0;
  state.providers.push(provider);
  state.providersId.push({ id: provider.id });
};
const addProvider = () => {
  state.showProvider = true;
  state.keyWhenModalListProvider = random(10, 999);
};
const setDocs = dc => {
  state.itemFiles = dc;
};

const openDock = () => {
  if (isEmpty(state.itemFiles)) return 0;
  state.showFile = true;
  state.keyWhenModalGenerateFileOpen = random(10, 999);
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

const unmountFileModal = (res: ModelDocuments): void => {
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
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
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
