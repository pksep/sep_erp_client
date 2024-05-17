<template>
  <div>
    <div>
      <h3>Создать инструмент или оснастку</h3>
      <div class="block block_name">
        <p class="name_p">
          <span> Наименование (Марка/типоразмер): </span>
          <input type="text" v-model.trim="state.obj.name" />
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
              :items="state.allTInstrument"
              :width="'width-260'"
              @search="serhType"
              @clickMat="clickTInstrument"
            />
            <DynamicComponentTable
              :title="'Подтип'"
              :items="state.allPTInstrument"
              :width="'width-260'"
              @search="serhPType"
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
          <h3>Параметра</h3>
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
          </div>
        </div>
        <div>
          <h3>Поставщики</h3>
          <table class="table_provider">
            <tr>
              <th>ИНН</th>
              <th>Наименование</th>
            </tr>
            <tr v-for="prov in state.providers" :key="prov">
              <td>{{ prov.inn }}</td>
              <td>{{ prov.name }}</td>
            </tr>
          </table>
          <div class="btn-control" v-if="state.hasAcess">
            <button class="btn-small btn-add" @click="addProvider">
              Добавить из базы
            </button>
          </div>
        </div>
        <!-- Добавить файл из базы файлов -->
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
          <MiniTableDocuments
            :arrFileGet="[...state.arrFileGet, ...state.documents]"
            @unmount="setDocs"
            :key="new Date().getTime()"
          />

          <div
            class="btn-control"
            style="margin-top: 50px"
            v-if="state.hasAcess"
          >
            <button class="btn-small" @click="addFileModal">
              Добавить файл из базы
            </button>
          </div>
        </div>
        <div style="height: 50px">
          <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
        </div>
      </div>
    </div>
    <div class="edit-save-block block" v-if="state.hasAcess">
      <button class="btn-status" @click="exit">Отменить</button>
      <button class="btn-status btn-black" @click="addInstrument">
        Сохранить
      </button>
    </div>
    <ListProvider
      @unmount="pushProvider"
      :key="state.keyWhenModalListProvider"
      v-if="state.showProvider"
    />
    <BaseFileModal
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.arrFileGet"
      @unmount="unmount_filemodal"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import { random } from 'lodash';
import { showMessage } from '@/js/';
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import MiniTableDocuments from '@/components/FileBase/MiniTable';
import BaseFileModal from '@/components/FileBase/BaseFilesModal';
import ListProvider from '@/components/BaseProvider/ListProvider';
import { PATH_TO_FILE_CDN } from '@/js/path';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { computed, onMounted, reactive } from 'vue';
import { useStore } from 'vuex';
import { useRouter, useRoute } from 'vue-router';
import { useInstrumentStore } from '@/stores/instrument.ts';
import { useAuthStore } from '@/stores/auth.ts';
import { useNavigationStore } from '@/stores/navigation';

const route = useRoute();
const router = useRouter();
const store = useStore();
const authStore = useAuthStore();
const instrumentStore = useInstrumentStore();
const navigationStore = useNavigationStore();
const state = reactive({
  TInstrument: null,
  PTInstrument: null,

  formData: null,
  showProvider: false,
  keyWhenModalListProvider: random(10, 999),
  providers: [],
  providersId: [],
  documents: [],
  obj: {
    name: '',
    parentId: null,
    deliveryTime: '',
    mountUsed: '',
    min_remaining: '',
    description: ''
  },
  fileModalKey: random(1, 999),
  showModalFile: false,
  arrFileGet: [],
  dataMedia: [],

  loader: false,
  attention: false,

  allTInstrument: computed(() => instrumentStore.allTInstrument),
  allPTInstrument: computed(() => instrumentStore.allPTInstrument),
  getLinkIdInstrument: computed(() => instrumentStore.getLinkIdInstrument),

  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  )
});

const unmount_filemodal = res => {
  if (res) state.arrFileGet = res;
  state.arrFileGet.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );
};
const addProvider = () => {
  state.showProvider = true;
  state.keyWhenModalListProvider = random(10, 999);
};
const pushProvider = provider => {
  if (!provider) return 0;
  state.providers.push(provider);
  state.providersId.push({ id: provider.id });
};
const addFileModal = () => {
  state.fileModalKey = random(1, 999);
  state.showModalFile = true;
};
const addInstrument = async () => {
  if (!state.PTInstrument) return showMessage('', 'Выберите Подтип', 'w');
  if (!state.TInstrument) return showMessage('', 'Выберите тип', 'w');
  if (state.obj.name.length < 3)
    if (!state.PTInstrument) return showMessage('', 'Выберите Подтип', 'w');
  if (!state.TInstrument) return showMessage('', 'Выберите тип', 'w');
  if (state.obj.name.length < 3)
    return showMessage('', 'Наименование должно быть длинее 3-символов', 'w');

  if (!state.formData) state.formData = new FormData();

  if (state.providersId) state.providersId = JSON.stringify(state.providersId);

  state.formData.append('rootParentId', state.TInstrument.id);
  state.formData.append('name', state.obj.name);
  state.formData.append('deliveryTime', state.obj.deliveryTime);
  state.formData.append('mountUsed', state.obj.mountUsed);
  state.formData.append('min_remaining', state.obj.min_remaining);
  state.formData.append('description', state.obj.description);
  state.formData.append('parentId', state.PTInstrument.id);
  state.formData.append('providers', state.providersId);
  state.formData.append('attention', state.attention);

  const file_arr = state.arrFileGet.map(file => file.id);
  state.formData.append('documents_base', JSON.stringify(file_arr));

  await instrumentStore.addNameInstrument(state.formData);

  exit();
};
// ADD FILE and SET INSTRUMENT TO TABLE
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
const serhType = inst => {
  instrumentStore.searchTypeInst(inst);
};
const serhPType = inst => {
  instrumentStore.searchPTInst(inst);
};
const exit = () => {
  router.push('/basetools');
  navigationStore.delitPathNavigate(route.path);
};

onMounted(async () => {
  state.loader = true;
  await instrumentStore.fetchAllInstruments();
  store.commit('getInstansTools', state.getLinkIdInstrument || 0);
  if (!state.getLinkIdInstrument) {
    await instrumentStore.fetchAllInstruments();
    await instrumentStore.getPTInstrumentList();
  }
  state.loader = false;
});
</script>
<style>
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
