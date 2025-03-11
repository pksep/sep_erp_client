<template>
  <div>
    <div data-testid="BaseEquipmentAdd-EquipmentCreation-Container">
      <h3 data-testid="BaseEquipmentAdd-EquipmentCreation-Heading">
        Создать оборудование
      </h3>
      <div
        class="block block_name"
        data-testid="BaseEquipmentAdd-EquipmentCreation-Block"
      >
        <p
          class="name_p"
          data-testid="BaseEquipmentAdd-EquipmentCreation-Paragraph"
        >
          <span data-testid="BaseEquipmentAdd-EquipmentCreation-NameLabel"
            >Наименование:</span
          >
          <input
            type="text"
            v-model.trim="state.obj.name"
            @blur="checkNameUniq"
            data-testid="BaseEquipmentAdd-EquipmentCreation-NameInput"
          />
          <label
            class="label"
            style="margin: 3px"
            for="attention"
            data-testid="BaseEquipmentAdd-EquipmentCreation-AttentionLabel"
          >
            Выделить
          </label>
          <input
            style="width: 10px"
            type="checkbox"
            id="attention"
            v-model="state.attention"
            data-testid="BaseEquipmentAdd-EquipmentCreation-AttentionCheckbox"
          />
        </p>
        <p
          class="name_p"
          data-testid="BaseEquipmentAdd-EquipmentCreation-ResponsibleP"
        >
          <span
            data-testid="BaseEquipmentAdd-EquipmentCreation-ResponsibleLabel"
            >Ответственный:</span
          >
          <select
            class="select-small sle"
            v-model="state.obj.responsible"
            data-testid="BaseEquipmentAdd-EquipmentCreation-ResponsibleSelect"
          >
            <option
              v-for="user in state.getUsers"
              :key="user.id"
              :data-testid="`BaseEquipmentAdd-EquipmentCreation-ResponsibleSelect${user.id}`"
              :value="user.id"
            >
              {{ user.login }}
            </option>
          </select>
        </p>
      </div>
    </div>
    <div class="main_contents" data-testid="BaseEquipmentAdd-MainCotent">
      <div class="left_content" data-testid="BaseEquipmentAdd-LeftContent">
        <div data-testid="BaseEquipmentAdd-EquipmentSelection-Container">
          <h3 data-testid="BaseEquipmentAdd-EquipmentSelection-Heading">
            Выбор типа и подтипа
          </h3>
          <div
            data-testid="BaseEquipmentAdd-EquipmentSelection-TablesContainer"
          >
            <DynamicComponentTable
              :title="'Тип (инструмента или оснастки)'"
              :items="state.allEquipmentType"
              :width="'width-260'"
              @search="searhType"
              @clickMat="clickEquipment"
              data-testid="BaseEquipmentAdd-EquipmentSelection-TypeTable"
            />
            <DynamicComponentTable
              :title="'Подтип'"
              :items="state.allEquipmentSubtype"
              :width="'width-260'"
              @search="searhPType"
              @clickMat="clickEquipmentPT"
              data-testid="BaseEquipmentAdd-EquipmentSelection-SubtypeTable"
            />
          </div>
        </div>
        <div data-testid="BaseEquipmentAdd-Block">
          <h3 data-testid="BaseEquipmentAdd-Block-Title">
            Описание / примечание
          </h3>
          <textarea
            maxlength="250"
            cols="30"
            rows="10"
            data-testid="BaseEquipmentAdd-Block-Textarea"
            v-model.trim="state.obj.description"
          ></textarea>
        </div>
        <h3 data-testid="BaseEquipmentAdd-Block-HistoryChanges">
          История изменений
        </h3>
        <h3 data-testid="BaseEquipmentAdd-Block-Accessory">Принадлежность</h3>
      </div>
      <div class="right_content" data-testid="BaseEquipmentAdd-RightContent">
        <div data-testid="BaseEquipmentAdd-RightContent-Parameters">
          <h3 data-testid="BaseEquipmentAdd-RightContentParameters-Title">
            Параметры
          </h3>
          <div
            class="block inputs_block"
            data-testid="BaseEquipmentAdd-RightContentParameters-Block"
          >
            <p
              data-testid="BaseEquipmentAdd-RightContentParameters-BlockParagraph"
            >
              <span data-testid="BaseEquipmentAdd-ParametersParagraph-Text"
                >Срок поставки в днях:
              </span>
              <input
                type="text"
                v-model.trim="state.obj.deliveryTime"
                data-testid="BaseEquipmentAdd-ParametersParagraph-Input"
              />
            </p>
            <p data-testid="BaseEquipmentAdd-InventaryParagraph">
              <span data-testid="BaseEquipmentAdd-InventaryParagraph-Text"
                >Инвентарный №:
              </span>
              <input
                type="text"
                v-model.trim="state.obj.invNymber"
                data-testid="BaseEquipmentAdd-InventaryParagraph-Input"
              />
            </p>
          </div>
        </div>
        <div data-testid="BaseEquipmentAdd-Buyers">
          <h3 data-testid="BaseEquipmentAdd-Buyers-Title">Поставщики</h3>
          <table
            class="table_provider"
            data-testid="BaseEquipmentAdd-Buyers-Table"
          >
            <thead data-testid="BaseEquipmentAdd-Buyers-Table-Thead">
              <tr data-testid="BaseEquipmentAdd-Buyers-Table-TableRow">
                <th data-testid="BaseEquipmentAdd-Buyers-Table-Inn">ИНН</th>
                <th data-testid="BaseEquipmentAdd-Buyers-Table-Name">
                  Наименование
                </th>
              </tr>
            </thead>
            <tbody data-testid="BaseEquipmentAdd-Buyers-Tbody">
              <tr
                v-for="prov in state.providers"
                :key="prov"
                :data-testid="`BaseEquipmentAdd-Buyers-Tbody${prov.inn}`"
              >
                <td data-testid="BaseEquipmentAdd-TbodyBuyers-Inn">
                  {{ prov.inn }}
                </td>
                <td data-testid="BaseEquipmentAdd-TbodyBuyers-Name">
                  {{ prov.name }}
                </td>
              </tr>
            </tbody>
          </table>
          <div
            class="btn-control"
            v-if="state.hasAcess"
            data-testid="BaseEquipmentAdd-ButtonControl"
          >
            <button
              class="btn-small btn-add"
              @click="addProvider"
              data-testid="BaseEquipmentAdd-ButtonControl-Button"
            >
              Добавить из базы
            </button>
          </div>
        </div>
        <div
          v-if="state.dataMedia"
          data-testid="BaseEquipmentAdd-ButtonControl-dataMedia"
        >
          <h3 data-testid="BaseEquipmentAdd-dataMedia-Title">Медиа файлы</h3>
          <MediaSlider
            v-if="state.dataMedia"
            :static="true"
            :data="state.dataMedia"
            :key="state.dataMedia.length"
            data-testid="BaseEquipmentAdd-dataMedia-MediaSlider"
            :width="'width: 30%;'"
            :width_main="'width: 97%;'"
          />
        </div>
        <MiniTableDocuments
          :arrFileGet="state.docFiles"
          @unmount="setDocs"
          :key="state.docFiles.length"
          data-testid="BaseEquipmentAdd-MiniTableDocuments"
        />
        <div
          class="pointer-files-to-add"
          data-testid="BaseEquipmentAdd-FileLoader"
        >
          <label
            for="docsFileSelected"
            data-testid="BaseEquipmentAdd-FileLoader-Label"
            >Перенесите сюда файлы или кликните для добавления с вашего
            компьютера.</label
          >
          <input
            id="docsFileSelected"
            @change="e => addDock(e)"
            type="file"
            style="display: none"
            required
            data-testid="BaseEquipmentAdd-FileLoader-Input"
            multiple
          />
        </div>
        <h3
          @click="addInstrument"
          class="link_h3"
          data-testid="BaseEquipmentAdd-addInstrumnet-Title"
        >
          Привязанный инструмент или оснастка
        </h3>
        <div
          class="btn-control"
          style="margin-top: 50px"
          data-testid="BaseEquipmentAdd-ButtonControl"
        >
          <button
            class="btn-small"
            @click="addFileModal"
            data-testid="BaseEquipmentAdd-ButtonControl-Add"
          >
            Добавить из базы
          </button>
        </div>
        <ModalAddFile
          :parametrs="state.docFiles"
          :typeGetFile="'getfile'"
          v-if="state.isChangeFolderFile"
          @unmount="file_unmount"
          :key="state.keyWhenModalGenerate"
          :data-testid="`BaseEquipmentAdd-ModalAddFile${state.keyWhenModalGenerate}`"
        />
      </div>
    </div>
    <div
      class="edit-save-block block"
      v-if="state.hasAcess"
      data-testid="BaseEquipmentAdd-SaveBlock"
    >
      <button
        class="btn-status"
        @click="exit"
        data-testid="BaseEquipmentAdd-SaveBlock-Cancel"
      >
        Отменить
      </button>
      <button
        class="btn-status btn-black"
        @click="addEquipment"
        data-testid="BaseEquipmentAdd-SaveBlock-Savel"
      >
        Сохранить
      </button>
    </div>
    <ModalListProvider
      @unmount="pushProvider"
      :key="state.keyWhenModalListProvider"
      v-if="state.showProvider"
      :data-testid="`BaseEquipmentAdd-ModalListProvider${state.keyWhenModalListProvider}`"
    />
    <BaseTools
      :listInstrument="state.listInstrument"
      :key="state.instrumentKey"
      v-if="state.instrumentIsShow"
      @unmount_instrument="unmount_instrument"
      :data-testid="`BaseEquipmentAdd-BaseTools${state.instrumentKey}`"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.docFiles"
      @unmount="unmount_filemodal"
      :data-testid="`BaseEquipmentAdd-ModalBaseFiles${state.fileModalKey}`"
    />
    <Loader v-if="state.loader" data-testid="BaseEquipmentAdd-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import BaseTools from '@/components/Instrument/ModalBaseTool';
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import ModalListProvider from '@/components/BaseProvider/ModalListProvider';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import MediaSlider from '@/components/FileBase/MediaSlider';
import MiniTableDocuments from '@/components/FileBase/MiniTable';
import { onMounted, reactive, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useEquipmentStore } from '@/stores/equipment';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';
import { useUsersStore } from '@/stores/users';
import { sha256 } from 'js-sha256';

const usersStore = useUsersStore();
const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();
const equipmentStore = useEquipmentStore();
const navigationStore = useNavigationStore();
const state = reactive({
  equipmentT: null,
  equipmentPT: null,
  docFiles: [],
  formData: null,
  isChangeFolderFile: false,
  showProvider: false,
  keyWhenModalGenerate: random(10, 999),
  keyWhenModalListProvider: random(10, 999),
  providers: [],
  providersId: [],
  instrumentKey: random(10, 999),
  instrumentIsShow: false,
  fileModalKey: random(1, 999),
  showModalFile: false,

  obj: {
    name: '',
    parentId: null,
    deliveryTime: '',
    invNymber: '',
    description: '',
    responsible: '',
    instrumentIdList: []
  },
  hashObjet: {},
  listInstrument: null,
  idWithThisName: -1,
  loader: false,
  attention: false,
  dataMedia: [],
  allEquipmentType: computed(() => equipmentStore.allEquipmentType),
  allEquipmentSubtype: computed(() => equipmentStore.allEquipmentSubtype),
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseEquipment', 'changeEverything')
  )
});

const addProvider = () => {
  state.showProvider = true;
  state.keyWhenModalListProvider = random(10, 999);
};

const pushProvider = provider => {
  if (!provider) return 0;
  state.providers.push(provider);
  state.providersId.push({ id: provider.id });
};

const addInstrument = () => {
  state.instrumentKey = random(10, 999);
  state.instrumentIsShow = true;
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
  if (state.idWithThisName)
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');
};

const addEquipment = async () => {
  if (!state.equipmentPT) return showMessage('', 'Выберите Подтип', 'w');
  if (!state.equipmentT) return showMessage('', 'Выберите тип', 'w');
  if (state.obj.name.length < 3)
    return showMessage('', 'Наименование должно быть длинее 3-символов', 'w');
  if (state.idWithThisName)
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');
  if (!state.formData) state.formData = new FormData();
  state.obj.parentId = state.equipmentPT.id;

  state.formData.append('name', state.obj.name);
  state.formData.append('deliveryTime', state.obj.deliveryTime);
  state.formData.append('invNymber', state.obj.invNymber);
  state.formData.append('description', state.obj.description);
  state.formData.append('parentId', state.obj.parentId);
  state.formData.append('providers', JSON.stringify(state.providersId));
  state.formData.append('responsible', state.obj.responsible);
  state.formData.append(
    'instrumentIdList',
    JSON.stringify(state.obj.instrumentIdList)
  );
  state.formData.append('rootParentId', state.equipmentT.id);
  state.formData.append('attention', state.attention);

  const files = state.docFiles.map(file => file.id);
  state.formData.append('file_base', JSON.stringify(files));

  const res = await equipmentStore.createEquipment(state.formData);

  setTimeout(() => {
    router.push({
      path: `/equipment/edit/false/${res.id}`
    });
  }, 3000);
};

const setDocs = doc => {
  console.log(doc);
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

const searhType = eq => {
  equipmentStore.searchTypeEq(eq);
};

const searhPType = eq => {
  navigationStore.delitPathNavigate(eq);
};

const exit = () => {
  router.push('/baseequipment');
  navigationStore.delitPathNavigate(route.path);
};
const unmount_filemodal = res => {
  if (res) state.docFiles = res;

  state.docFiles.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );
};
const addFileModal = () => {
  state.fileModalKey = random(1, 999);
  state.showModalFile = true;
};

onMounted(async () => {
  state.loader = true;
  await equipmentStore.fetchAllEquipmentType();
  await usersStore.getAllUsers({ light: true, checkedCaсhе: false });
  await equipmentStore.getAllEquipmentPType();
  state.loader = false;
});
</script>
<style>
.sle {
  background-color: white;
}
.block_name {
  display: flex;
}
.instr_select {
  width: 210px;
}
.name_p {
  display: flex;
  align-items: center;
  margin-left: 10px;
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
