<template>
  <div>
    <div>
      <h3>Добавить технику/инвентарь</h3>
      <div class="block block_name">
        <p class="name_p">
          <span> Наименование: </span>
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
          <h3>
            Выбор типа и подтипа
            <span
              class="btn-change-type"
              v-if="$route.params.edit != 'create'"
              @click="changeTypeForEdit"
              >Изменить тип и подтип</span
            >
          </h3>
          <div class="table_main">
            <TableMaterial
              :title="'Тип'"
              :width="'width-300'"
              :alltypeM="state.getTInventary"
              :type="'T'"
              @search="searchT"
              @clickMat="clickTInventary"
            />
            <TableMaterial
              :title="'Подтип'"
              :width="'width-300'"
              :alltypeM="state.getPTInventary"
              :type="'PT'"
              @search="searchTP"
              @clickMat="clickPTInventary"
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
        <div v-if="state.docFiles.length">
          <h3>Файлы</h3>
          <table style="width: 100%">
            <tr>
              <th>Наименование</th>
            </tr>
            <tr
              class="td-row"
              v-for="doc of state.docFiles"
              :key="doc"
              @click="openDock(doc)"
            >
              <td>{{ doc.name }}</td>
            </tr>
          </table>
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
        <MiniTableDocuments
          :arrFileGet="state.docFiles"
          @unmount="setDocs"
          :key="state.docFiles.length"
        />
        <div style="height: 50px">
          <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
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
      <button class="btn-status btn-black" @click="create">Сохранить</button>
    </div>
    <ListProvider
      @unmount="pushProvider"
      :key="state.keyWhenModalListProvider"
      v-if="state.showProvider"
    />
    <OpensFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <BaseFileModal
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.docFiles"
      @unmount="unmount_filemodal"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import { showMessage } from '@/js/';
import { isEmpty, random } from 'lodash';
import OpensFile from '@/components/FileBase/OpenFile';
import TableMaterial from '@/components/Materials/TableMaterial';
import ListProvider from '@/components/BaseProvider/ListProvider';
import BaseFileModal from '@/components/FileBase/BaseFilesModal';
import { PATH_TO_FILE_CDN } from '@/js/path';
import MediaSlider from '@/components/FileBase/MediaSlider';
import MiniTableDocuments from '@/components/FileBase/MiniTable';

import { computed, onMounted, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useStore } from 'vuex';

const route = useRoute();
const router = useRouter();
const store = useStore();

const state = reactive({
  inventaryT: null,
  inventaryPT: null,
  docFiles: [],
  formData: new FormData(),
  showProvider: false,
  keyWhenModalListProvider: random(10, 999),
  providers: [],
  providersId: [],
  obj: {
    name: '',
    deliveryTime: 0,
    mountUsed: 0,
    min_remaining: 0,
    description: '',
    id: null
  },
  components: {
    BaseFileModal
  },

  loader: false,

  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(1, 999),
  attention: false,
  showModalFile: false,
  fileModalKey: random(1, 999),
  dataMedia: [],
  getRoleAccesses: computed(() => store.getters.getRoleAccesses),
  getTInventary: computed(() => store.getters.getTInventary),
  getPTInventary: computed(() => store.getters.getPTInventary),
  getOneInventary: computed(() => store.getters.getOneInventary),
  hasAcess: computed(() =>
    store.getters.hasRoleAcess(
      'settings',
      'changeEverything',
      'nonProductionEquipmentAndInventory',
      true
    )
  )
});
const create = async () => {
  if (state.obj.name.length < 1)
    return showMessage('', 'Укажите наименование', 'w');
  if (!state.inventaryT) return showMessage('', 'Выберите тип', 'w');
  if (!state.inventaryPT) return showMessage('', 'Выберите подтип', 'w');
  const fd = state.formData;

  fd.append('name', state.obj.name);
  fd.append('parent_t_id', state.inventaryT.id);
  fd.append('parent_pt_id', state.inventaryPT.id);
  fd.append('delivery_time', state.obj.deliveryTime);
  fd.append('mount_used', state.obj.mountUsed);
  fd.append('min_remaining', state.obj.min_remaining);
  fd.append('description', state.obj.description);
  fd.append('providers', JSON.stringify(state.providersId));
  fd.append('attention', state.attention);

  const files = state.docFiles.map(file => file.id);
  fd.append('file_base', JSON.stringify(files));

  if (route.params.edit == 'edit') {
    fd.append('id', state.obj.id);

    await store.dispatch('fetchUpdateInventary', fd);
    setTimeout(() => exit(), 3000);
    return showMessage(
      '',
      'Успешно обновлено. Перенаправление на главную страницу...',
      's'
    );
  }

  if (route.params.edit != 'edit') {
    await store.dispatch('createNewInventary', fd);
    setTimeout(() => exit(), 3000);
    return showMessage(
      '',
      'Успешно создан. Перенаправление на главную страницу...',
      's'
    );
  }
};
const updateVariable = () => {
  const inv = state.getOneInventary;
  state.obj.name = inv.name;
  state.obj.deliveryTime = inv.delivery_time;
  state.obj.description = inv.description;
  state.obj.mountUsed = inv.mount_used;
  state.obj.min_remaining = inv.min_remaining;
  state.inventaryT = inv.parent_type;
  state.inventaryPT = inv.parent_pt;
  state.obj.id = inv.id;
  state.attention = inv.attention;

  store.commit('filterByTypeInventary', state.inventaryT.id);
  store.commit('filterByPTypeInventary', state.inventaryPT.id);

  state.providers = inv.providers;
  for (const prov of state.providers) {
    state.providersId.push({ id: prov.id });
  }
  if (route.params.edit == 'edit') state.docFiles = inv.documents;

  state.docFiles.forEach(file =>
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
const addInstrument = async () => {
  if (!state.inventaryT) return showMessage('', 'Выберите Подтип', 'w', state);
  if (!state.inventaryPT) return showMessage('', 'Выберите тип', 'w', state);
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
  await store.dispatch('addNameInstrument', state.formData);

  exit();
};
const setDocs = doc => {
  state.itemFiles = doc;
  state.keyWhenModalGenerateFileOpen = random(1, 999);
};
const searchT = val => {
  store.commit('searchTInventary', val);
};
const searchTP = val => {
  store.commit('searchPTInventary', val);
};
const clickTInventary = inventary => {
  if (state.inventaryT && state.inventaryT.id == inventary.id)
    return state.resetFilterTInventary();

  state.inventaryT = inventary;
  store.commit('filterPTByTInvetary', inventary);
};
const clickPTInventary = inventary => {
  state.inventaryPT = inventary;
};
const file_unmount = e => {
  if (!e) return 0;
  state.formData = e.formData;

  for (const file of state.formData.getAll('document')) {
    state.docFiles.push(file);
    const sliderData = {
      path: file.url,
      type: file.typefile,
      name: file.name
    };
    state.dataMedia.push(sliderData);
  }
};
const exit = () => {
  router.push('/inventary');
  store.commit('delitPathNavigate', route.path);
};
const openDock = files => {
  state.itemFiles = files;
  state.keyWhenModalGenerateFileOpen = random(10, 999);
};
const changeTypeForEdit = () => {
  store.commit('clearFilterTypeInventary');
  store.commit('clearFilterPTypeInventary');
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
  await store.dispatch('fetchAllInventary');
  await store.dispatch('fetchAllPInventary');

  if (
    route.params.edit &&
    (route.params.edit == 'copy' || route.params.edit == 'edit')
  ) {
    if (isEmpty(state.getOneInventary)) return exit();

    updateVariable();
  }
  state.loader = false;
});
</script>
<style>
.table_main {
  display: flex;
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
  margin-left: 100px;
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
