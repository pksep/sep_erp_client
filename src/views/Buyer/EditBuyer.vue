<template>
  <div>
    <h3 data-testid="EditBuyer-Title-EditBuyer">Редактировать покупателя</h3>
    <div class="block">
      <span data-testid="EditBuyer-Label-Name">Наименование:</span>
      <input
        data-testid="EditBuyer-Input-Name"
        class="input_name"
        type="text"
        v-model="state.obj.name"
        @blur="checkNameUniq"
      />
      <span data-testid="EditBuyer-Label-INN">ИНН:</span>
      <input
        data-testid="EditBuyer-Input-INN"
        type="text"
        v-model="state.obj.inn"
      />
      <span data-testid="EditBuyer-Label-KPP">КПП:</span>
      <input
        data-testid="EditBuyer-Input-KPP"
        type="text"
        v-model="state.obj.cpp"
      />
      <label class="label" style="margin: 3px" for="attention">Выделить</label>
      <input
        style="width: 10px"
        type="checkbox"
        id="attention"
        v-model="state.attention"
      />
    </div>
    <div class="main_content">
      <div class="left_content">
        <div>
          <h3>Реквизиты</h3>
          <table class="recvizits">
            <tbody>
              <tr v-for="(rek, index) in state.obj.rekvisit" :key="index">
                <th>{{ rek.name }}</th>
                <td class="td-row">
                  <input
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
          <h3>Контакты</h3>
          <table class="recvizits">
            <tbody>
              <tr
                class="td-row"
                v-for="(cont, index) in state.obj.contact"
                :key="cont"
                @click="getContact(cont, index)"
              >
                <th v-text="cont.initial"></th>
                <td v-text="cont.description"></td>
              </tr>
            </tbody>
          </table>
          <div class="btn-control" v-if="state.hasAcess">
            <button class="btn-small" @click="delContact" v-if="state.contact">
              Удалить
            </button>
            <button class="btn-small" @click="editContact" v-if="state.contact">
              Редактировать
            </button>
            <button class="btn-small btn-add" @click="addContact">
              Добавить
            </button>
          </div>
        </div>
        <div>
          <h3>Описание / Примечание</h3>
          <textarea
            maxlength="250"
            v-model="state.obj.description"
            cols="30"
            rows="10"
          ></textarea>
        </div>
      </div>

      <div class="right_content">
        <div>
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
          <h3>Документы</h3>
          <table style="width: 100%">
            <thead>
              <tr>
                <th>Файл</th>
              </tr>
            </thead>
            <tbody>
              <tr
                class="td-row"
                v-for="doc in state.obj.documents"
                :key="doc"
                @click="clickDoc(doc)"
              >
                <td>{{ doc.name }}</td>
              </tr>
            </tbody>
          </table>
          <div style="height: 50px">
            <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
          </div>
          <div class="btn-control" style="margin-top: 50px">
            <button class="btn-small" @click="addFileModal">
              Добавить из базы
            </button>
          </div>
        </div>
      </div>
    </div>
    <div class="edit-save-block block" v-if="state.hasAcess">
      <button class="btn-status" @click="exit">Отменить</button>
      <button class="btn-status btn-black" @click="addbuyer">Сохранить</button>
    </div>
    <ModalAddContact
      :key="state.keyModal"
      @unmount="unmount"
      v-if="state.isShow"
      :parametrs="state.contact"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.obj.documents"
      @unmount="unmount_filemodal"
    />
  </div>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import { random } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalAddContact from '@/components/BaseProvider/ModalAddContact';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { PATH_TO_FILE_CDN } from '@/utils/path';

import { useRoute, useRouter } from 'vue-router';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';
import { useBuyerStore } from '@/stores/buyer';
import { sha256 } from 'js-sha256';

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
  idWithThisName: Number(route.params.id),
  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(10, 999),
  buyer: null,
  attention: false,
  showModalFile: false,
  fileModalKey: random(1, 999),
  id: null,
  hashObjet: {},
  dataMedia: [],
  getSetBuyer: computed(() => buyerStore.getSetBuyer),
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

const checkNameUniq = async () => {
  const hash = sha256(state.obj.name);
  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    state.idWithThisName = state.hashObjet[hash];
  } else {
    const result = await buyerStore.checkNameUniq(state.obj.name);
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

const addbuyer = async () => {
  if (state.obj.name.length < 5)
    return showMessage(
      '',
      'Наименование должно быть от 5 символов и больше',
      'w'
    );
  if (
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
  state.formData.append('attention', state.attention);

  state.formData.append('id', state.id);

  const files = state.obj.documents.map(file => file.id);
  state.formData.append('file_base', JSON.stringify(files));

  try {
    await buyerStore.updateOneBuyer(state.formData);

    showMessage('', 'Покупатель успешно обновлен.', 's');
    setTimeout(() => {
      window.location.reload();
    }, 3000);
  } catch (error) {
    console.error('Произошла ошибка при обновлении данных покупателя:', error);
  }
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

const setBuyer = buyer => {
  state.buyer = buyer;
  state.obj.name = buyer?.name;
  state.obj.inn = buyer?.inn;
  state.obj.cpp = buyer?.cpp;
  state.obj.description = buyer?.description;
  state.attention = buyer?.attention;
  state.id = buyer?.id;
  if (buyer?.contacts) state.obj.contact = JSON.parse(buyer.contacts);

  if (buyer?.rekvisit) state.obj.rekvisit = JSON.parse(buyer.rekvisit);

  if (buyer?.documents) state.obj.documents = buyer.documents;
  state.obj.documents.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );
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

onMounted(async () => {
  if (!route.params.id) router.back();
  await buyerStore.getById({ id: Number(route.params.id) });
  setBuyer(state.getSetBuyer);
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
  width: 100vh;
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
