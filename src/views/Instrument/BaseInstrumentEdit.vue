<template>
  <div>
    <div>
      <h3>Создать инструмент или оснастку</h3>
      <div class="block block_name">
        <p class="name_p">
          <span> Наименование (Марка/типоразмер): </span>
          <input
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
      </div>
    </div>
    <div class="main_contents">
      <div class="left_content">
        <div>
          <h3>Выбор типа и подтипа</h3>
          <div>
            <DynamicComponentTable
              :title="'Тип (инструмента или оснастки)'"
              :items="state.allTypeInstrument"
              :width="'width-260'"
              @clickMat="clickTInstrument"
            />
            <DynamicComponentTable
              :title="'Подтип'"
              :items="state.allSubtypeInstrument"
              :width="'width-260'"
              @clickMat="clickPTInstrument"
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
          <h3>Параметры</h3>
          <div class="block inputs_block">
            <p>
              <span>Срок поставки в днях: </span>
              <input type="text" v-model.trim="state.obj.deliveryTime" />
            </p>
            <p>
              <span>Среднестатистическое мес. потребление: </span>
              <input type="text" v-model.trim="state.obj.mountUsed" />
            </p>
            <p>
              <span>Мин. остаток на складе: </span>
              <input type="text" v-model.trim="state.obj.min_remaining" />
            </p>
            <p>
              <span>Ответственный: </span> {{ state.responsible_user?.login }}

              <img
                src="@/assets/img/link.jpg"
                @click="selectUser"
                class="link_img"
                atl="Показать"
              />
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
        <div>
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
          <h3>Документы</h3>
          <MiniTableDocuments
            :arrFileGet="[...state.arrFileGet, ...state.documents]"
            @unmount="setDocs"
            :key="new Date().getTime()"
          />
          <div style="height: 50px">
            <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
          </div>
          <div class="btn-control" v-if="state.hasAcess">
            <button class="btn-small" @click="addFileModal">
              Добавить файл из базы
            </button>
            <button class="btn-small" @click="removeFile">Удалить</button>
          </div>
        </div>
      </div>
    </div>
    <div class="edit-save-block block" v-if="state.hasAcess">
      <button class="btn-status" @click="exit">Отменить</button>
      <button class="btn-status btn-black" @click="addInstrument">
        Сохранить
      </button>
    </div>
    <ModalUsersList
      v-if="state.keyModalUser"
      :key="state.keyModalUser"
      :get_one="true"
      @unmount="unmount_user"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.arrFileGet"
      @unmount="unmountFileModal"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import { isEmpty, random } from 'lodash';
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import MiniTableDocuments from '@/components/FileBase/MiniTable';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalListProvider from '@/components/BaseProvider/ModalListProvider';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import MediaSlider from '@/components/FileBase/MediaSlider';
import ModalUsersList from '@/components/Users/ModalListUser';
import { computed, onMounted, onUpdated, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useInstrumentStore } from '@/stores/instrument';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';
import { useUsersStore } from '@/stores/users';
import { sha256 } from 'js-sha256';
import { ModelDocuments } from '@sep-erp-server/zod-shared';

const route = useRoute();
const router = useRouter();
const userStore = useUsersStore();
const instrumentStore = useInstrumentStore();
const authStore = useAuthStore();
const navigationStore = useNavigationStore();
const state = reactive({
  TInstrument: null,
  PTInstrument: null,
  formData: null,
  itemFiles: null,
  documents: [],
  showProvider: false,
  keyWhenModalListProvider: random(10, 999),
  providers: [],
  providersId: [],
  obj: {
    name: '',
    parentId: null,
    // edzim: 'Выбериате тип еи',
    deliveryTime: '',
    mountUsed: '',
    min_remaining: '',
    description: '',
    id: null
  },
  idWithThisName: Number(route.params.id),
  responsible_user: null,
  keyModalUser: 0,
  loader: false,
  attention: false,
  hashObjet: {},
  fileModalKey: random(1, 999),
  showModalFile: false,
  arrFileGet: [],
  dataMedia: [],
  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  )
});

const unmountFileModal = (res: ModelDocuments): void => {
  if (res) state.arrFileGet = res;
  state.arrFileGet.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );
};
const unmount_user = async user => {
  state.responsible_user = user;
};

const checkNameUniq = async () => {
  const hash = sha256(state.obj.name);
  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    state.idWithThisName = state.hashObjet[hash];
  } else {
    const result = await instrumentStore.checkNameUniq(state.obj.name);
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

const addInstrument = async () => {
  if (route.params.copy == 'false' && !state.obj.id) return 0;
  if (route.params.copy != 'false' && !state.PTInstrument)
    return showMessage('', 'Выберите Подтип', 'w');
  if (route.params.copy != 'false' && !state.TInstrument)
    return showMessage('', 'Выберите тип', 'w');
  if (state.obj.name.length < 3)
    return showMessage('', 'Наименование должно быть длинее 3-символов', 'w');

  if (!state.formData) state.formData = new FormData();
  if (
    state.idWithThisName !== Number(route.params.id) &&
    state.idWithThisName
  ) {
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');
  }
  state.formData.append('name', state.obj.name);
  state.formData.append('deliveryTime', state.obj.deliveryTime);
  state.formData.append('mountUsed', state.obj.mountUsed);
  state.formData.append('min_remaining', state.obj.min_remaining);
  state.formData.append('description', state.obj.description);
  state.formData.append('providers', JSON.stringify(state.providersId));
  state.formData.append('attention', state.attention);
  state.formData.append(
    'responsible_user_id',
    state.responsible_user?.id || null
  );

  const file_arr = state.arrFileGet.map(el => el.id);
  state.formData.append('documents_base', JSON.stringify(file_arr));

  if (route.params.copy == 'false') {
    state.formData.append('id', state.obj.id);
    await instrumentStore.updateNameInstrument(state.formData);
  } else {
    if (!state.PTInstrument && !state.TInstrument) return 0;

    state.formData.append('rootParentId', state.TInstrument.id);
    state.formData.append('parentId', state.PTInstrument.id);
    await instrumentStore.addNameInstrument(state.formData);
  }
  exit();
};

const addFileModal = () => {
  state.fileModalKey = random(1, 999);
  state.showModalFile = true;
};
const removeFile = async () => {
  if (isEmpty(state.itemFiles)) return 0;
  await instrumentStore.removeFileInstrument(state.itemFiles.id);
  state.documents = state.documents.filter(dc => dc.id != state.itemFiles.id);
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
const checkedUpdate = async () => {
  if (isEmpty(state.getOneNameInstrument)) return router.push('/basetools');

  if (route.params.copy == 'false') {
    instrumentStore.filterAllInstrumentNyId({
      type: state.getOneNameInstrument.rootParentId,
      pType: state.getOneNameInstrument.parent.id
    });

    state.obj.id = state.getOneNameInstrument.id;
    state.obj.parentId = state.getOneNameInstrument.parent.id;
  }

  state.obj.name = state.getOneNameInstrument.name;
  state.obj.deliveryTime = state.getOneNameInstrument.deliveryTime;
  state.obj.mountUsed = state.getOneNameInstrument.mountUsed;
  state.obj.min_remaining = state.getOneNameInstrument.min_remaining;
  state.obj.description = state.getOneNameInstrument.description;
  state.arrFileGet = state.getOneNameInstrument.documents;
  if (state.getOneNameInstrument.responsible_id) {
    state.loader = true;
    const user = await userStore.getUserById(
      state.getOneNameInstrument.responsible_id
    );
    state.responsible_user = user;
    state.loader = false;
  }
  state.arrFileGet.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );

  state.providers = state.getOneNameInstrument.providers;
  state.attention = state.getOneNameInstrument.attention;
  state.providers.forEach(provider => {
    state.providersId.push({ id: provider.id });
  });
};
const selectUser = () => {
  state.keyModalUser = random(1, 999);
};
const clickTInstrument = instrument => {
  state.TInstrument = instrument;
  instrumentStore.filterAllpInstrument(instrument);
};

const clickPTInstrument = PTInstrument => {
  state.PTInstrument = PTInstrument;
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

const exit = () => {
  router.push('/basetools');
  navigationStore.delitPathNavigate(route.path);
};

onUpdated(() => {
  if (isEmpty(state.getOneNameInstrument)) router.push('/basetools');
});
onMounted(async () => {
  state.loader = true;
  if (!route.params.id) return exit();
  await instrumentStore.fetchOneNameInstrument(route.params.id);
  await checkedUpdate();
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
.name_p input[type='text'] {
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
