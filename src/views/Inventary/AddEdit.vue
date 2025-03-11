<template>
  <div data-testid="AddEdit-Root">
    <div data-testid="AddEdit-Title-EditOrAdd">
      <h3 data-testid="AddEdit-Title">
        {{
          route.params.edit === 'edit'
            ? 'Редактировать технику/инвентарь'
            : 'Добавить технику/инвентарь'
        }}
      </h3>
      <div class="block block_name" data-testid="AddEdit-Block-Name">
        <p class="name_p" data-testid="AddEdit-Paragraph">
          <span data-testid="AddEdit-Label-Name"> Наименование: </span>
          <input
            data-testid="AddEdit-Input-Name"
            type="text"
            v-model.trim="state.obj.name"
            @blur="checkNameUniq"
          />
          <label
            data-testid="AddEdit-Label-Attention"
            class="label"
            style="margin: 3px"
            for="attention"
            >Выделить</label
          >
          <input
            data-testid="AddEdit-Checkbox-Attention"
            style="width: 10px"
            type="checkbox"
            id="attention"
            v-model="state.attention"
          />
        </p>
      </div>
    </div>
    <div class="main_contents" data-testid="AddEdit-MainContents">
      <div class="left_content" data-testid="AddEdit-MainContents-LeftContent">
        <div>
          <h3 data-testid="AddEdit-Title-TypeAndSubtype">
            Выбор типа и подтипа
            <span
              data-testid="AddEdit-Button-ChangeType"
              class="btn-change-type"
              v-if="route.params.edit != 'create'"
              @click="changeTypeForEdit"
              >Изменить тип и подтип</span
            >
          </h3>
          <div class="table_main">
            <DynamicComponentTable
              data-testid="AddEdit-Table-Type"
              :title="'Тип'"
              :width="'width-300'"
              :items="state.getTypeInventary"
              @search="searchT"
              @clickMat="clickTInventary"
            />
            <DynamicComponentTable
              data-testid="AddEdit-Table-Subtype"
              :title="'Подтип'"
              :width="'width-300'"
              :items="state.getSubtypeInventary"
              @search="searchTP"
              @clickMat="clickPTInventary"
            />
          </div>
        </div>
        <div data-testid="AddEdit-MainContents-Root">
          <h3 data-testid="AddEdit-Title-Description">Описание / примечание</h3>
          <textarea
            data-testid="AddEdit-Textarea-Description"
            maxlength="250"
            cols="30"
            rows="10"
            v-model.trim="state.obj.description"
          ></textarea>
        </div>
        <h3 data-testid="AddEdit-Title-History">История изменений</h3>
        <h3 data-testid="AddEdit-Title-Ownership">Принадлежность</h3>
      </div>
      <div
        class="right_content"
        data-testid="AddEdit-MainContents-RightContent"
      >
        <div>
          <h3 data-testid="AddEdit-Title-Parameters">Параметры</h3>
          <div class="block inputs_block">
            <p>
              <span data-testid="AddEdit-Label-DeliveryTime"
                >Срок поставки в днях:
              </span>
              <input
                data-testid="AddEdit-Input-DeliveryTime"
                type="text"
                v-model.trim="state.obj.deliveryTime"
              />
            </p>
            <p data-testid="AddEdit-AverageConsumption-Paragraph">
              <span data-testid="AddEdit-Label-MonthlyUsage"
                >Среднестатистическое мес. потребление:
              </span>
              <input
                data-testid="AddEdit-Input-MonthlyUsage"
                type="text"
                v-model.trim="state.obj.mountUsed"
              />
            </p>
            <p data-testid="AddEdit-MinRevision-Paragraph">
              <span data-testid="AddEdit-Label-MinRemaining"
                >Мин. остаток на складе:
              </span>
              <input
                data-testid="AddEdit-Input-MinRemaining"
                type="text"
                v-model.trim="state.obj.min_remaining"
              />
            </p>
            <p data-testid="AddEdit-Responsible-Paragraph">
              <span data-testid="AddEdit-Label-Responsible"
                >Ответственный:
              </span>
              {{ state.responsible_user?.login }}

              <img
                data-testid="AddEdit-Button-SelectUser"
                src="@/assets/img/link.jpg"
                @click="selectUser"
                class="link_img"
                atl="Показать"
              />
            </p>
          </div>
        </div>
        <div data-testid="AddEdit-Block-Suppliers">
          <h3 data-testid="AddEdit-Title-Suppliers">Поставщики</h3>
          <table data-testid="AddEdit-Table-Suppliers" class="table_provider">
            <thead data-testid="AddEdit-Table-Suppliers">
              <tr data-testid="AddEdit-TableSuppliers-Header">
                <th data-testid="AddEdit-TableSuppliersHeader-Inn">ИНН</th>
                <th data-testid="AddEdit-TableSuppliersHeader-Name">
                  Наименование
                </th>
              </tr>
            </thead>
            <tbody data-testid="AddEdit-TableSuppliersHeader-Tbody">
              <tr
                v-for="prov in state.providers"
                :key="prov"
                :data-testid="`AddEdit-TableRow-Tbody${prov.inn}`"
              >
                <td data-testid="AddEdit-TableSuppliersHeader-Inn">
                  {{ prov.inn }}
                </td>
                <td data-testid="AddEdit-TableSuppliersHeader-Name">
                  {{ prov.name }}
                </td>
              </tr>
            </tbody>
          </table>
          <div
            class="btn-control"
            v-if="state.hasAcess"
            data-testid="AddEdit-Button-AddProvider"
          >
            <button class="btn-small btn-add" @click="addProvider">
              Добавить из базы
            </button>
          </div>
        </div>
        <div v-if="state.docFiles.length">
          <h3 data-testid="AddEdit-Title-Files">Файлы</h3>
          <table data-testid="AddEdit-Table-Files" style="width: 100%">
            <thead data-testid="AddEdit-Files-TableHeader">
              <tr data-testid="AddEdit-TableHeader-Files">
                <th data-testid="AddEdit-FilesTableHeader-Name">
                  Наименование
                </th>
              </tr>
            </thead>
            <tbody data-testid="AddEdit-FilesTableHeader-Tbody">
              <tr
                class="td-row"
                v-for="doc of state.docFiles"
                :key="doc"
                @click="openDock(doc)"
                :data-testid="`AddEdit-FilesTableHeader-File${doc.id}`"
              >
                <td data-testid="AddEdit-Data-DocName">{{ doc.name }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="state.dataMedia" data-testid="AddEdit-Section-MediaFiles">
          <h3>Медиа файлы</h3>
          <MediaSlider
            data-testid="AddEdit-MediaSlider"
            v-if="state.dataMedia"
            :static="true"
            :data="state.dataMedia"
            :key="state.dataMedia.length"
            :width="'width: 30%;'"
            :width_main="'width: 97%;'"
          />
        </div>
        <MiniTableDocuments
          data-testid="AddEdit-MiniTableDocuments"
          :arrFileGet="state.docFiles"
          @unmount="setDocs"
          :key="state.docFiles.length"
        />
        <div style="height: 50px" data-testid="AddEdit-Section-FileLoader">
          <FileLoader
            :typeGetFile="'getfile'"
            @unmount="file_unmount"
            data-testid="AddEdit-Section-FileLoader"
          />
          <div
            class="btn-control"
            style="margin-top: 50px"
            data-testid="AddEdit-Button-AddFile"
          >
            <button
              class="btn-small"
              @click="addFileModal"
              data-testid="AddEdit-Button-AddFile"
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
      data-testid="AddEdit-Section-SaveButtons"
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
        @click="create"
        data-testid="AddEdit-Button-Save"
      >
        Сохранить
      </button>
    </div>
    <ModalListProvider
      @unmount="pushProvider"
      :key="state.keyWhenModalListProvider"
      v-if="state.showProvider"
      :data-testid="`AddEdit-ModalListProvider${state.keyWhenModalListProvider}`"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`AddEdit-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <BaseFileModal
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.docFiles"
      @unmount="unmount_filemodal"
      :data-testid="`AddEdit-BaseFileModal${state.fileModalKey}`"
    />
    <Loader data-testid="AddEdit-Loader" v-if="state.loader" />
    <ModalUsersList
      :data-testid="`AddEdit-ModalUsersList${state.keyModalUser}`"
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
