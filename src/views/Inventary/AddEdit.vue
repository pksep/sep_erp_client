<template>
  <div>
    <div>
      <h3>
        {{
          route.params.edit === 'edit'
            ? 'Редактировать технику/инвентарь'
            : 'Добавить технику/инвентарь'
        }}
      </h3>
      <div class="block block_name">
        <p class="name_p">
          <span> Наименование: </span>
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
          <h3>
            Выбор типа и подтипа
            <span
              class="btn-change-type"
              v-if="route.params.edit != 'create'"
              @click="changeTypeForEdit"
              >Изменить тип и подтип</span
            >
          </h3>
          <div class="table_main">
            <DynamicComponentTable
              :title="'Тип'"
              :width="'width-300'"
              :items="state.getTypeInventary"
              @search="searchT"
              @clickMat="clickTInventary"
            />
            <DynamicComponentTable
              :title="'Подтип'"
              :width="'width-300'"
              :items="state.getSubtypeInventary"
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
          <div class="btn-control" v-if="state.hasAcess">
            <button class="btn-small btn-add" @click="addProvider">
              Добавить из базы
            </button>
          </div>
        </div>
        <div v-if="state.docFiles.length">
          <h3>Файлы</h3>
          <table style="width: 100%">
            <thead>
              <tr>
                <th>Наименование</th>
              </tr>
            </thead>
            <tbody>
              <tr
                class="td-row"
                v-for="doc of state.docFiles"
                :key="doc"
                @click="openDock(doc)"
              >
                <td>{{ doc.name }}</td>
              </tr>
            </tbody>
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
    <ModalListProvider
      @unmount="pushProvider"
      :key="state.keyWhenModalListProvider"
      v-if="state.showProvider"
    />
    <ModalOpenFile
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
    <ModalUsersList
      v-if="state.keyModalUser"
      :key="state.keyModalUser"
      :get_one="true"
      @unmount="unmount_user"
    />
  </div>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import { isEmpty, random } from 'lodash';
import ModalUsersList from '@/components/Users/ModalListUser';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import BaseFileModal from '@/components/FileBase/ModalAddFile';
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import ModalListProvider from '@/components/BaseProvider/ModalListProvider';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import MediaSlider from '@/components/FileBase/MediaSlider';
import MiniTableDocuments from '@/components/FileBase/MiniTable';
import { useInventaryStore } from '@/stores/inventary';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';
import { computed, onMounted, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUsersStore } from '@/stores/users';
import { sha256 } from 'js-sha256';

const route = useRoute();
const router = useRouter();
const userStore = useUsersStore();
const inventaryStore = useInventaryStore();
const authStore = useAuthStore();
const navigationStore = useNavigationStore();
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
    ModalBaseFiles
  },

  loader: false,
  hashObjet: {},
  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(1, 999),
  attention: false,
  showModalFile: false,
  fileModalKey: random(1, 999),
  dataMedia: [],
  responsible_user: null,
  keyModalUser: 0,
  idWithThisName: -1,
  getRoleAccesses: computed(() => authStore.getRoleAccesses),
  getTypeInventary: computed(() => inventaryStore.getTypeInventary),
  getSubtypeInventary: computed(() => inventaryStore.getSubtypeInventary),
  getOneInventary: computed(() => inventaryStore.getOneInventary),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'nonProductionEquipmentAndInventory',
      true
    )
  )
});
const unmount_user = async user => {
  state.responsible_user = user;
};
const create = async () => {
  if (state.obj.name.length < 1)
    return showMessage('', 'Укажите наименование', 'w');
  if (route.params.type != 'edit') {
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
  if (!state.inventaryT) return showMessage('', 'Выберите тип', 'w');
  if (!state.inventaryPT) return showMessage('', 'Выберите подтип', 'w');
  const fd = state.formData;

  fd.append('name', state.obj.name);
  fd.append('parent_t_id', state.inventaryT.id);
  fd.append('parent_pt_id', state.inventaryPT.id);
  fd.append('delivery_time', state.obj.deliveryTime.toString());
  fd.append('mount_used', state.obj.mountUsed.toString());
  fd.append('min_remaining', state.obj.min_remaining.toString());
  fd.append('description', state.obj.description);
  fd.append('providers', JSON.stringify(state.providersId));
  fd.append('attention', state.attention.toString());
  state.formData.append(
    'responsible_user_id',
    state.responsible_user?.id || null
  );

  const files = state.docFiles.map(file => file.id);
  fd.append('file_base', JSON.stringify(files));

  if (route.params.edit == 'edit') {
    fd.append('id', state.obj.id);

    await inventaryStore.fetchUpdateInventary(fd);
    setTimeout(() => window.location.reload(), 3000);
    return showMessage('', 'Успешно обновлено.', 's');
  }

  if (route.params.edit != 'edit') {
    const res = await inventaryStore.createNewInventary(fd);
    setTimeout(
      () =>
        router.push({
          path: `/inventary/edit/${res.id}`
        }),
      3000
    );
    return showMessage('', 'Успешно создан', 's');
  }
};

const checkNameUniq = async () => {
  const hash = sha256(state.obj.name);
  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    state.idWithThisName = state.hashObjet[hash];
  } else {
    const result = await inventaryStore.checkNameUniq(state.obj.name);
    state.idWithThisName = result;
    state.hashObjet[hash] = result;
  }
  if (route.params.type != 'edit') {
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
const selectUser = () => {
  state.keyModalUser = random(1, 999);
};
const updateVariable = async () => {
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
  if (state.getOneInventary.responsible_id) {
    state.loader = true;
    const user = await userStore.getUserById(
      state.getOneInventary.responsible_id
    );
    state.responsible_user = user;
    state.loader = false;
  }
  inventaryStore.filterByTypeInventary(state.inventaryT.id);
  inventaryStore.filterByPTypeInventary(state.inventaryPT.id);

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

const setDocs = doc => {
  state.itemFiles = doc;
  state.keyWhenModalGenerateFileOpen = random(1, 999);
};

const searchT = val => {
  inventaryStore.searchTInventary(val);
};
const searchTP = val => {
  inventaryStore.searchPTInventary(val);
};
const clickTInventary = inventary => {
  if (state.inventaryT && state.inventaryT.id == inventary.id)
    return inventaryStore.resetFilterTInventary();

  state.inventaryT = inventary;
  inventaryStore.filterPTByTInvetary(inventary);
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
  navigationStore.delitPathNavigate(route.path);
};
const openDock = files => {
  state.itemFiles = files;
  state.keyWhenModalGenerateFileOpen = random(10, 999);
};
const changeTypeForEdit = () => {
  inventaryStore.clearFilterTypeInventary();
  inventaryStore.clearFilterPTypeInventary();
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
  await inventaryStore.fetchAllInventary();
  await inventaryStore.fetchAllPInventary();

  if (
    route.params.edit &&
    (route.params.edit == 'copy' || route.params.edit == 'edit')
  ) {
    await inventaryStore.fetchOneInventary(route.params.id);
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
