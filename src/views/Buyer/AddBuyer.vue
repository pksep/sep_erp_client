<template>
  <div data-testid="AddBuyer">
    <h3 data-testid="AddBuyer-Title-CreateBuyer">Создать покупателя</h3>
    <div class="block">
      <span data-testid="AddBuyer-Label-Name">Наименование:</span>
      <input
        data-testid="AddBuyer-Input-Name"
        class="input_name"
        type="text"
        v-model="state.obj.name"
        @blur="checkNameUniq"
      />
      <span data-testid="AddBuyer-Label-INN">ИНН:</span>
      <input
        data-testid="AddBuyer-Input-INN"
        type="text"
        v-model="state.obj.inn"
      />
      <span data-testid="AddBuyer-Label-KPP">КПП:</span>
      <input
        data-testid="AddBuyer-Input-KPP"
        type="text"
        v-model="state.obj.cpp"
      />
      <label
        data-testid="AddBuyer-Label-Attention"
        class="label"
        style="margin: 3px"
        for="attention"
        >Выделить</label
      >
      <input
        data-testid="AddBuyer-Checkbox-Attention"
        style="width: 10px"
        type="checkbox"
        id="attention"
        v-model="state.attention"
      />
    </div>
    <div class="main_content">
      <div class="left_content">
        <div>
          <h3 data-testid="AddBuyer-Title-Requisites">Реквизиты</h3>
          <table data-testid="AddBuyer-Table-Requisites" class="recvizits">
            <tbody>
              <tr
                v-for="(rek, index) in state.obj.rekvisit"
                :key="rek.name"
                :data-testid="`AddBuyer-Table-Requisites${toPascalCase(rek.name)}`"
              >
                <th>{{ rek.name }}</th>
                <td class="td-row">
                  <input
                    data-testid="AddBuyer-Input-RequisiteDescription"
                    type="text"
                    class="rek"
                    :value="rek.description"
                    @change="
                      e =>
                        changeRek((e.target as HTMLInputElement).value, index)
                    "
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div>
          <h3 data-testid="AddBuyer-Title-Contacts">Контакты</h3>
          <table data-testid="AddBuyer-Table-Contacts" class="recvizits">
            <tbody data-testid="AddBuyer-Table-ContactsTbody">
              <tr
                class="td-row"
                v-for="(cont, index) in state.obj.contact"
                :key="cont"
                :data-testid="`AddBuyer-Table-ContactsTbody${cont.id}`"
                @click="getContact(cont, index)"
              >
                <th
                  v-text="cont.initial"
                  :data-testid="`AddBuyer-Table-TheadInitial${cont.id}`"
                ></th>
                <td
                  v-text="cont.description"
                  :data-testid="`AddBuyer-Table-Description${cont.id}`"
                ></td>
              </tr>
            </tbody>
          </table>
          <div
            data-testid="AddBuyer-Div-ContactControls"
            class="btn-control"
            v-if="state.hasAcess"
          >
            <button
              data-testid="AddBuyer-Button-DeleteContact"
              class="btn-small"
              @click="delContact"
              v-if="state.contact"
            >
              Удалить
            </button>
            <button
              data-testid="AddBuyer-Button-EditContact"
              class="btn-small"
              @click="editContact"
              v-if="state.contact"
            >
              Редактировать
            </button>
            <button
              data-testid="AddBuyer-Button-AddContact"
              class="btn-small btn-add"
              @click="addContact"
            >
              Добавить
            </button>
          </div>
        </div>
        <div>
          <h3 data-testid="AddBuyer-Title-Description">
            Описание / Примечание
          </h3>
          <textarea
            data-testid="AddBuyer-Textarea-Description"
            maxlength="250"
            v-model="state.obj.description"
            cols="30"
            rows="10"
          ></textarea>
        </div>
      </div>

      <div class="right_content" data-testid="AddBuyer-RightContent">
        <div data-testid="AddBuyer-MediaFiles">
          <div data-testid="AddBuyer-MediaFiles-Wrapper" v-if="state.dataMedia">
            <h3 data-testid="AddBuyer-Title-MediaFiles">Медиа файлы</h3>
            <MediaSlider
              data-testid="AddBuyer-MediaSlider-MediaFiles"
              v-if="state.dataMedia"
              :static="true"
              :data="state.dataMedia"
              :key="state.dataMedia.length"
              :width="'width: 30%;'"
              :width_main="'width: 97%;'"
            />
          </div>
          <h3 data-testid="AddBuyer-Title-Documents">Документы</h3>
          <table data-testid="AddBuyer-Table-Documents" style="width: 100%">
            <thead data-testid="AddBuyer-Table-TableHead">
              <tr data-testid="AddBuyer-Table-TableRow">
                <th data-testid="AddBuyer-Table-TableHeader">Файл</th>
              </tr>
            </thead>
            <tbody data-testid="AddBuyer-TableBody">
              <tr
                class="td-row"
                v-for="doc in state.obj.documents"
                :data-testid="`AddBuyer-TableBody-TableRow${doc.id}`"
                :key="doc"
                @click="clickDoc(doc)"
              >
                <td :data-testid="`AddBuyer-TableBody-Name${doc.id}`">
                  {{ doc.name }}
                </td>
              </tr>
            </tbody>
          </table>
          <div data-testid="AddBuyer-Div-FileLoader" style="height: 50px">
            <FileLoader
              data-testid="AddBuyer-FileLoader"
              :typeGetFile="'getfile'"
              @unmount="file_unmount"
            />
          </div>
          <div
            data-testid="AddBuyer-Div-AddFileControls"
            class="btn-control"
            style="margin-top: 50px"
          >
            <button
              data-testid="AddBuyer-Button-AddFileFromBase"
              class="btn-small"
              @click="addFileModal"
            >
              Добавить из базы
            </button>
          </div>
        </div>
      </div>
    </div>
    <div
      class="edit-save-block block"
      v-if="state.hasAcess"
      data-testid="AddBuyer-SaveBlock"
    >
      <button
        data-testid="AddBuyer-Button-Cancel"
        class="btn-status"
        @click="exit"
      >
        Отменить
      </button>
      <button
        data-testid="AddBuyer-Button-Save"
        class="btn-status btn-black"
        @click="addbuyer"
      >
        Сохранить
      </button>
    </div>
    <ModalAddContact
      :key="state.keyModal"
      @unmount="unmount"
      v-if="state.isShow"
      :parametrs="state.contact"
      :data-testid="`AddBuyer-Modal-AddContact${state.keyModal}`"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      data-testid="`AddBuyer-Modal-OpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <ModalBaseFiles
      :data-testid="`AddBuyer-Modal-BaseFiles${state.fileModalKey}`"
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.obj.documents"
      @unmount="unmount_filemodal"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalAddContact from '@/components/BaseProvider/ModalAddContact';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import MediaSlider from '@/components/FileBase/MediaSlider';

import { computed, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';
import { useBuyerStore } from '@/stores/buyer';
import { sha256 } from 'js-sha256';
import { toPascalCase } from '@/utils';

const route = useRoute();
const router = useRouter();
const buyerStore = useBuyerStore();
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
    documents: []
  },
  keyModal: random(1, 2213),
  isShow: false,
  contact: null,
  formData: null,
  idWithThisName: -1,
  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(10, 999),
  hashObjet: {},
  attention: false,
  showModalFile: false,
  fileModalKey: random(1, 999),
  dataMedia: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseBuyer', 'changeEverything')
  )
});
const unmount = data => {
  if (!data) return 0;
  if (state.contact)
    return (state.obj.contact[state.contact.index] = { ...data });
  state.obj.contact.push({ ...data });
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
    const result = await buyerStore.checkNameUniq(state.obj.name);
    state.idWithThisName = result;
    state.hashObjet[hash] = result;
  }
  if (state.idWithThisName)
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');
};

const addbuyer = async () => {
  if (state.obj.name.length < 5)
    return showMessage('', 'Необходимо наименование больше 4 символов', 'w');

  if (!state.formData) state.formData = new FormData();

  state.formData.append('name', state.obj.name);
  const rekvisit = JSON.stringify(state.obj.rekvisit);
  state.formData.append('rekvisit', rekvisit);
  const contact = JSON.stringify(state.obj.contact);
  state.formData.append('contacts', contact);
  state.formData.append('inn', state.obj.inn);
  state.formData.append('cpp', state.obj.cpp);
  state.formData.append('description', state.obj.description);
  state.formData.append('attention', state.attention);

  const files = state.obj.documents.map(file => file.id);
  state.formData.append('file_base', JSON.stringify(files));

  const result = await buyerStore.addOneBuyer(state.formData);

  showMessage('', 'Покупатель успешно создан', 's');
  setTimeout(() => {
    router.push({
      path: `/buyer/edit/${result.id}`
    });
  }, 3000);
};

const file_unmount = e => {
  if (!e) return 0;
  if (e.formData.getAll('document') && e.formData.getAll('document').length) {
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
  state.formData = e.formData;
};

const clickDoc = files => {
  if (files) {
    state.itemFiles = files;
    state.keyWhenModalGenerateFileOpen = random(10, 999);
  }
};

const exit = () => {
  router.push('/basebuyer');
  navigationStore.delitPathNavigate(route.path);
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
</style>
