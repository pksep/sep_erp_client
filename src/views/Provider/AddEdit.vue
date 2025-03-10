<template data-testid="AddEdit-Template-Root">
  <div>
    <h3 data-testid="AddEdit-Heading-EditOrCreate">
      {{ route.params.id ? 'Редактировать' : 'Создать' }}
      поставщика
    </h3>
    <div class="block" data-testid="AddEdit-Block-Details">
      <span data-testid="AddEdit-Label-Name">Наименование:</span>
      <input
        class="input_name"
        type="text"
        v-model="state.obj.name"
        @blur="checkNameUniq"
        data-testid="AddEdit-Input-Name"
      />
      <span data-testid="AddEdit-Label-INN">ИНН:</span>
      <input
        type="text"
        v-model="state.obj.inn"
        data-testid="AddEdit-Input-INN"
      />
      <span data-testid="AddEdit-Label-KPP">КПП:</span>
      <input
        type="text"
        v-model="state.obj.cpp"
        data-testid="AddEdit-Input-KPP"
      />
      <label
        class="label"
        style="margin: 3px"
        for="attention"
        data-testid="AddEdit-Label-Attention"
        >Выделить</label
      >
      <input
        style="width: 10px"
        type="checkbox"
        id="attention"
        v-model="state.attention"
        data-testid="AddEdit-Checkbox-Attention"
      />
    </div>
    <div class="main_content">
      <div class="left_content">
        <div data-testid="AddEdit-Section-Requisites">
          <h3 data-testid="AddEdit-Heading-Requisites">Реквизиты</h3>
          <table class="recvizits" data-testid="AddEdit-Table-Requisites">
            <tbody>
              <tr
                v-for="(rek, index) in state.obj.rekvisit"
                :key="rek.name + index"
                :data-testid="`AddEdit-Row-Requisite${rek.id}`"
              >
                <th data-testid="AddEdit-Cell-RequisiteName">{{ rek.name }}</th>
                <td
                  class="td-row"
                  data-testid="AddEdit-Cell-RequisiteDescription"
                >
                  <input
                    type="text"
                    class="rek"
                    :value="rek.description"
                    @change="
                      e =>
                        changeRek((e.target as HTMLInputElement).value, index)
                    "
                    data-testid="AddEdit-Input-RequisiteDescription"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div data-testid="AddEdit-Section-Contacts">
          <h3 data-testid="AddEdit-Heading-Contacts">Контакты</h3>
          <table class="recvizits" data-testid="AddEdit-Table-Contacts">
            <tbody>
              <tr
                class="td-row"
                v-for="(cont, index) in state.obj.contact"
                :key="cont"
                @click="getContact(cont, index)"
                :data-testid="`AddEdit-Row-Contact${cont.id}`"
              >
                <th
                  v-text="cont.initial"
                  data-testid="AddEdit-Cell-ContactInitial"
                ></th>
                <td
                  v-text="cont.description"
                  data-testid="AddEdit-Cell-ContactDescription"
                ></td>
              </tr>
            </tbody>
          </table>
          <div
            class="btn-control"
            v-if="state.hasAcess"
            data-testid="AddEdit-Controls-Contacts"
          >
            <button
              class="btn-small"
              @click="delContact"
              v-if="state.contact"
              data-testid="AddEdit-Button-DeleteContact"
            >
              Удалить
            </button>
            <button
              class="btn-small"
              @click="editContact"
              v-if="state.contact"
              data-testid="AddEdit-Button-EditContact"
            >
              Редактировать
            </button>
            <button
              class="btn-small btn-add"
              @click="addContact"
              data-testid="AddEdit-Button-AddContact"
            >
              Добавить
            </button>
          </div>
        </div>
        <div data-testid="AddEdit-Section-Description">
          <h3 data-testid="AddEdit-Heading-Description">
            Описание / Примечание
          </h3>
          <textarea
            maxlength="250"
            v-model="state.obj.description"
            cols="30"
            rows="10"
            data-testid="AddEdit-Textarea-Description"
          ></textarea>
        </div>
      </div>

      <div
        class="right_content"
        data-testid="AddEdit-Section-MediaAndDocuments"
      >
        <div>
          <div v-if="state.dataMedia" data-testid="AddEdit-Section-Media">
            <h3 data-testid="AddEdit-Heading-Media">Медиа файлы</h3>
            <MediaSlider
              v-if="state.dataMedia"
              :static="true"
              :data="state.dataMedia"
              :key="state.dataMedia.length"
              :width="'width: 30%;'"
              :width_main="'width: 97%;'"
              data-testid="AddEdit-MediaSlider"
            />
          </div>
          <h3 data-testid="AddEdit-Heading-Documents">Документы</h3>
          <table style="width: 100%" data-testid="AddEdit-Table-Documents">
            <thead>
              <tr data-testid="AddEdit-Row-DocumentsHeader">
                <th data-testid="AddEdit-Cell-DocumentsHeader">Файл</th>
              </tr>
            </thead>
            <tbody>
              <tr
                class="td-row"
                v-for="doc in state.obj.documents"
                :key="doc.id"
                @click="clickDoc(doc)"
                data-testid="AddEdit-Row-Document"
              >
                <td :data-testid="`AddEdit-Cell-DocumentName${doc.id}`">
                  {{ doc.name }}
                </td>
              </tr>
            </tbody>
          </table>
          <div style="height: 50px" data-testid="AddEdit-Section-FileLoader">
            <FileLoader
              :typeGetFile="'getfile'"
              @unmount="file_unmount"
              data-testid="AddEdit-FileLoader"
            />
          </div>
          <div
            class="btn-control"
            style="margin-top: 50px"
            data-testid="AddEdit-Controls-Documents"
          >
            <button
              class="btn-small"
              @click="addFileModal"
              data-testid="AddEdit-Button-AddFileFromBase"
            >
              Добавить из базы
            </button>
          </div>
        </div>
        <h3
          class="link_h3"
          @click="openMaterial"
          style="margin-top: 30px"
          data-testid="AddEdit-Heading-Materials"
        >
          Поставляемый материал
        </h3>
        <TableMaterialFilter
          :id_product="state.id_product"
          data-testid="AddEdit-TableMaterialFilter"
        />

        <div
          v-if="state.materialList.length"
          data-testid="AddEdit-Section-MaterialsList"
        >
          <h3 data-testid="AddEdit-Heading-AddedMaterials">
            Добавленные материалы
          </h3>
          <div>
            <table
              style="width: 100%"
              data-testid="AddEdit-Table-AddedMaterials"
            >
              <thead>
                <tr data-testid="AddEdit-Row-AddedMaterialsHeader">
                  <th data-testid="AddEdit-Cell-AddedMaterialsHeader">
                    Наименование
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="material of state.materialList"
                  :key="material"
                  class="td-row"
                  :data-testid="`AddEdit-Row-AddedMaterial${material.id}`"
                >
                  <td data-testid="AddEdit-Cell-AddedMaterialName">
                    {{ material.name }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3
            class="link_h3"
            @click="addInstrument"
            style="margin-top: 30px"
            data-testid="AddEdit-Heading-Instruments"
          >
            Поставляемый Инструмент
          </h3>
          <div>
            <table style="width: 100%" data-testid="AddEdit-Table-Instruments">
              <thead>
                <tr data-testid="AddEdit-Row-InstrumentsHeader">
                  <th data-testid="AddEdit-Cell-InstrumentsHeader">
                    Наименование
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="tool of state.toolList"
                  :key="tool.id"
                  class="td-row"
                  :data-testid="`AddEdit-Row-Instrument${tool.id}`"
                >
                  <td data-testid="AddEdit-Cell-InstrumentName">
                    {{ tool.name }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3
            class="link_h3"
            @click="addEquipment"
            style="margin-top: 30px"
            data-testid="AddEdit-Heading-Equipment"
          >
            Поставляемое оборудование
          </h3>
          <div>
            <table style="width: 100%" data-testid="AddEdit-Table-Equipment">
              <thead>
                <tr data-testid="AddEdit-Row-EquipmentHeader">
                  <th data-testid="AddEdit-Cell-EquipmentHeader">
                    Наименование
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="equipment of state.equipmentList"
                  :key="equipment.id"
                  class="td-row"
                  :data-testid="`AddEdit-Row-Equipment${equipment.id}`"
                >
                  <td data-testid="AddEdit-Cell-EquipmentName">
                    {{ equipment.name }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
    <div
      class="edit-save-block block"
      v-if="state.hasAcess"
      data-testid="AddEdit-Section-SaveControls"
    >
      <button
        class="btn-status"
        @click="exit"
        data-testid="AddEdit-Button-Cancel"
      >
        Отменить
      </button>
      <button
        class="btn-status btn-black"
        @click="addProvider"
        data-testid="AddEdit-Button-Save"
      >
        Сохранить
      </button>
    </div>
    <ModalAddContact
      :key="state.keyModal"
      @unmount="unmount"
      :parametrs="state.contact"
      v-if="state.isShow"
      :data-testid="`AddEdit-ModalAddContact${state.keyModal}`"
    />
    <ModalBaseMaterial
      :key="state.modalMaterialKey"
      v-if="state.modalMaterialIsShow"
      @unmount_material="unmount_material"
      :instanMaterial="3"
      :getOneMaterial="false"
      :matLightList="true"
      :allMaterial="state.materialList"
      :data-testid="`AddEdit-ModalBaseMaterial${state.modalMaterialKey}`"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`AddEdit-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <BaseTools
      :key="state.instrumentKey"
      v-if="state.instrumentMerIsShow"
      @unmount_instrument="unmount_instrument"
      :listInstrument="state.toolList"
      :data-testid="`AddEdit-BaseTools${state.instrumentKey}`"
    />
    <ModalBaseEquipment
      :key="state.eqKey"
      v-if="state.eqIsShow"
      @unmount_eq="unmount_eq"
      :listEquipment="state.equipmentList"
      :data-testid="`AddEdit-ModalBaseEquipment${state.eqKey}`"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.obj.documents"
      @unmount="unmount_filemodal"
      :data-testid="`AddEdit-ModalBaseFiles${state.fileModalKey}`"
    />
  </div>
</template>
<script setup lang="ts">
import ModalAddContact from '@/components/BaseProvider/ModalAddContact';
import { random, isEmpty } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import BaseTools from '@/components/Instrument/ModalBaseTool';
import ModalBaseEquipment from '@/components/Equipment/ModalBaseEquipment';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import TableMaterialFilter from '@/components/BaseProvider/TableMaterialFilter';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { computed, onMounted, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useProvidersStore } from '@/stores/providers';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';
import { showMessage } from '@/utils';
import { sha256 } from 'js-sha256';

const route = useRoute();
const router = useRouter();
const providerStore = useProvidersStore();
const authStore = useAuthStore();
const navigationStore = useNavigationStore();
const state = reactive({
  obj: {
    id: null,
    name: '',
    inn: '',
    cpp: '',
    description: '',
    contact: [],
    rekvisit: [
      { name: 'Юр. адрес', description: '' },
      { name: 'Телефон', description: '' },
      { name: 'Сайт', description: '' },
      { name: 'Эл.почта', description: '' }
    ],
    materials: [],
    documents: []
  },
  keyModal: random(1, 999),
  isShow: false,
  contact: null,
  formData: null,
  materials: [],
  id_product: null,

  modalMaterialKey: random(1, 999),
  modalMaterialIsShow: false,
  materialList: [],
  toolList: [],
  equipmentList: [],
  toolListId: [],
  equipmentListId: [],
  idWithThisName: -1,
  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(10, 999),
  instrumentKey: random(1, 999),
  instrumentMerIsShow: false,
  eqKey: random(1, 999),
  eqIsShow: false,
  attention: false,
  showModalFile: false,
  fileModalKey: random(1, 999),
  dataMedia: [],
  hashObjet: {},
  getSetProvider: computed(() => providerStore.getSetProvider),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseProvider', 'changeEverything')
  )
});

const unmount = data => {
  if (!data) return 0;
  if (state.contact)
    return (state.obj.contact[state.contact.index] = { ...data });
  state.obj.contact.push({ ...data });
};

const unmount_material = res => {
  if (res.materialList) {
    state.obj.materials = res.materialList.map(
      currentMaterial => currentMaterial.id
    );
    state.materialList = res.materialList;
  }
};

const unmount_eq = eqs => {
  if (!eqs) return false;
  state.equipmentList = eqs.equipmentList;
  state.equipmentListId = eqs.equipmentListId;
};

const unmount_instrument = instrs => {
  state.toolList = [];
  if (!instrs) return false;

  state.toolList = instrs.instrumentList;
  state.toolListId = instrs.instrumentListId;
};

const addContact = () => {
  state.contact = null;
  state.keyModal = random(1, 999);
  state.isShow = true;
};

const getContact = (cont, index) => {
  state.contact = { cont, index };
};

const delContact = () => {
  if (!state.contact) return 0;
  state.obj.contact = state.obj.contact.filter(
    (a, index) => index != state.contact.index
  );
};

const editContact = () => {
  if (!state.contact) return 0;
  state.keyModal = random(1, 999);
  state.isShow = true;
};

const changeRek = (e, inx) => {
  state.obj.rekvisit.forEach((rek, index) => {
    if (index == inx) state.obj.rekvisit[index].description = e.trim();
  });
};
const checkNameUniq = async () => {
  const hash = sha256(state.obj.name);
  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    state.idWithThisName = state.hashObjet[hash];
  } else {
    const result = await providerStore.checkNameUniq(state.obj.name);
    state.idWithThisName = result;
    state.hashObjet[hash] = result;
  }
  if (!route.params.id) {
    if (state.idWithThisName)
      return showMessage(
        '',
        'Объект с таким наименованием уже существует',
        'w'
      );
  } else if (
    state.idWithThisName !== Number(route.params.id) &&
    state.idWithThisName
  ) {
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');
  }
};
const addProvider = async () => {
  if (state.obj.name.length < 5) return 0;
  if (!route.params.id) {
    if (state.idWithThisName)
      return showMessage(
        '',
        'Объект с таким наименованием уже существует',
        'w'
      );
  } else if (
    state.idWithThisName !== Number(route.params.id) &&
    state.idWithThisName
  ) {
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');
  }
  if (!state.formData) state.formData = new FormData();

  state.formData.append('name', state.obj.name);
  const rekvisit = JSON.stringify(state.obj.rekvisit);
  state.formData.append('rekvisit', rekvisit);
  const contact = JSON.stringify(state.obj.contact);
  state.formData.append('contacts', contact);
  state.formData.append('inn', state.obj.inn);
  state.formData.append('cpp', state.obj.cpp);
  state.formData.append('description', state.obj.description);
  state.formData.append('id', state.obj.id);
  state.formData.append('attention', state.attention);
  state.formData.append('materialList', JSON.stringify(state.obj.materials));
  state.formData.append('toolListId', JSON.stringify(state.toolListId));
  state.formData.append(
    'equipmentListId',
    JSON.stringify(state.equipmentListId)
  );

  const files = state.obj.documents.map(file => file.id);
  state.formData.append('file_base', JSON.stringify(files));

  const res = await providerStore.addOneProvider(state.formData);
  if (route.params.id) {
    setTimeout(() => window.location.reload(), 3000);
  } else {
    setTimeout(() => {
      router.push({
        path: `/provider/edit/${res.id}`
      });
    }, 3000);
  }
};

const file_unmount = e => {
  if (!e) return 0;
  state.formData = e.formData;
  if (
    state.formData.getAll('document') &&
    state.formData.getAll('document').length
  ) {
    for (const file of e.formData.getAll('document')) {
      state.obj.documents.push(file);
      const sliderData = {
        path: file.url,
        type: file.typefile,
        name: file.name
      };
      state.dataMedia.push(sliderData);
    }
  }
};

const openMaterial = () => {
  state.modalMaterialKey = random(10, 999);
  state.modalMaterialIsShow = true;
};

const clickDoc = files => {
  if (!files) return false;
  state.itemFiles = files;
  state.keyWhenModalGenerateFileOpen = random(10, 999);
};

const exit = () => {
  router.push('/baseprovider');
  navigationStore.delitPathNavigate(route.path);
};

const addInstrument = () => {
  state.instrumentKey = random(1, 999);
  state.instrumentMerIsShow = true;
};

const addEquipment = () => {
  state.eqIsShow = true;
  state.eqKey = random(10, 999);
};

const unmount_filemodal = res => {
  if (res) state.obj.documents = res;
  state.obj.documents.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );
};

const addFileModal = () => {
  state.fileModalKey = random(1, 999);
  state.showModalFile = true;
};

onMounted(async () => {
  if (route.params.id) {
    await providerStore.fetchGetOneProvider(Number(route.params.id));
    if (isEmpty(state.getSetProvider)) router.push('/baseprovider');

    const provider = state.getSetProvider;
    if (provider.equipments && provider.equipments.length) {
      state.equipmentList = provider.equipments;
      state.equipmentListId = provider.equipments.map(eq => eq.id);
    }
    if (provider.nameInstans && provider.nameInstans.length) {
      state.toolList = provider.nameInstans;
      state.toolListId = provider.nameInstans.map(tool => tool.id);
    }
    state.materials = provider.materials;
    state.obj.id = provider.id;
    state.obj.name = provider.name;
    state.obj.inn = provider.inn;
    state.obj.cpp = provider.cpp;
    state.attention = provider.attention;
    state.obj.description = provider.description;

    if (provider.contacts) state.obj.contact = JSON.parse(provider.contacts);

    if (provider.rekvisit) state.obj.rekvisit = JSON.parse(provider.rekvisit);
    if (provider.documents) state.obj.documents = provider.documents;
    state.obj.documents.forEach(file =>
      state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
    );

    if (provider.materials.length) state.id_product = provider.id;
  }
});
</script>

<style scoped>
.pointer-files-to-add {
  margin: 10px;
  height: 120px;
  display: flex;
}
.pointer-files-to-add label {
  display: flex;
  align-items: center;
}
.rek {
  border: none;
  width: 95%;
}
.block {
  width: 1050px;
}
.block * {
  margin: 5px;
}
.input_name {
  width: 310px;
}
.recvizits td {
  width: 400px;
}
.recvizits th {
  width: 169px;
}
textarea {
  width: 100%;
}
.left_content {
  width: 600px;
}
.right_content {
  width: 600px;
  margin-left: 40px;
}
.main_content {
  display: flex;
  margin-bottom: 50px;
}
.material_post_table th,
td {
  width: 33%;
}
.material_post_table {
  width: 100%;
}
.scroll-table {
  width: 100%;
  height: 450px;
}
</style>
