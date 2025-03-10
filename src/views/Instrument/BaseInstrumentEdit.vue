<template>
  <div>
    <div data-testid="BaseEquipmentAdd-EquipmentCreationForm-Container">
      <h3 data-testid="BaseEquipmentAdd-EquipmentCreationForm-Heading">
        Создать инструмент или оснастку
      </h3>
      <div
        class="block block_name"
        data-testid="BaseEquipmentAdd-EquipmentCreationForm-Block"
      >
        <p
          class="name_p"
          data-testid="BaseEquipmentAdd-EquipmentCreationForm-NameP"
        >
          <span data-testid="BaseEquipmentAdd-EquipmentCreationForm-NameLabel">
            Наименование (Марка/типоразмер):
          </span>
          <input
            type="text"
            v-model.trim="state.obj.name"
            @blur="checkNameUniq"
            data-testid="BaseEquipmentAdd-EquipmentCreationForm-NameInput"
          />
          <label
            class="label"
            style="margin: 3px"
            for="attention"
            data-testid="BaseEquipmentAdd-EquipmentCreationForm-AttentionLabel"
          >
            Выделить
          </label>
          <input
            style="width: 10px"
            type="checkbox"
            id="attention"
            v-model="state.attention"
            data-testid="BaseEquipmentAdd-EquipmentCreationForm-AttentionCheckbox"
          />
        </p>
      </div>
    </div>
    <div class="main_contents" data-testid="BaseEquipmentAdd-MainContent">
      <div
        class="left_content"
        data-testid="BaseEquipmentAdd-MainContent-LeftContent"
      >
        <div data-testid="BaseEquipmentAdd-MainContent-Root">
          <h3 data-testid="BaseEquipmentAdd-MainContent-Types">
            Выбор типа и подтипа
          </h3>
          <div>
            <DynamicComponentTable
              :title="'Тип (инструмента или оснастки)'"
              :items="state.typeInstrument"
              :width="'width-260'"
              @clickMat="clickTInstrument"
              data-testid="BaseEquipmentAdd-DynamicComponentTable-typeInstrument"
            />
            <DynamicComponentTable
              :title="'Подтип'"
              :items="state.subTypeInstrument"
              :width="'width-260'"
              data-testid="BaseEquipmentAdd-DynamicComponentTable-subTypeInstrument"
              @clickMat="clickPTInstrument"
            />
          </div>
        </div>
        <div data-testid="BaseEquipmentAdd-Description">
          <h3 data-testid="BaseEquipmentAdd-Description-Title">
            Описание / примечание
          </h3>
          <textarea
            maxlength="250"
            cols="30"
            rows="10"
            data-testid="BaseEquipmentAdd-Textarea"
            v-model.trim="state.obj.description"
          ></textarea>
        </div>
        <h3 data-testid="BaseEquipmentAdd-HistoryChange-Title">
          История изменений
        </h3>
        <h3 data-testid="BaseEquipmentAdd-HistoryChange-Accessory">
          Принадлежность
        </h3>
      </div>
      <div
        class="right_content"
        data-testid="BaseEquipmentAdd-HistoryChange-RightContent"
      >
        <div data-testid="BaseEquipmentAdd-Parameters-Block">
          <h3 data-testid="BaseEquipmentAdd-Parameters-Title">Параметры</h3>
          <div class="block inputs_block" data-testid="BaseEquipmentAdd-Block">
            <p data-testid="BaseEquipmentAdd-Block-Paragraph">
              <span data-testid="BaseEquipmentAdd-DeliveryDate"
                >Срок поставки в днях:
              </span>
              <input
                type="text"
                v-model.trim="state.obj.deliveryTime"
                data-testid="BaseEquipmentAdd-DeliveryDateTime"
              />
            </p>
            <p data-testid="BaseEquipmentAdd-MountUsed-Paragraph">
              <span data-testid="BaseEquipmentAdd-MountUsed-Title"
                >Среднестатистическое мес. потребление:
              </span>
              <input
                type="text"
                v-model.trim="state.obj.mountUsed"
                data-testid="BaseEquipmentAdd-MountUsed-Input"
              />
            </p>
            <p data-testid="BaseEquipmentAdd-MinRemainder-Paragraph">
              <span data-testid="BaseEquipmentAdd-MinRemainder-Title"
                >Мин. остаток на складе:
              </span>
              <input
                type="text"
                v-model.trim="state.obj.min_remaining"
                data-testid="BaseEquipmentAdd-MinRemainder-Input"
              />
            </p>
            <p data-testid="BaseEquipmentAdd-Rsponsible-Paragraph">
              <span data-testid="BaseEquipmentAdd-Rsponsible-Title"
                >Ответственный:
              </span>
              {{ state.responsible_user?.login }}

              <img
                src="@/assets/img/link.jpg"
                @click="selectUser"
                class="link_img"
                atl="Показать"
                data-testid="BaseEquipmentAdd-Rsponsible-Image"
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
            <thead data-testid="BaseEquipmentAdd-BuyersTable-Thead">
              <tr data-testid="BaseEquipmentAdd-BuyersTable-TableRow">
                <th data-testid="BaseEquipmentAdd-BuyersTable-Inn">ИНН</th>
                <th data-testid="BaseEquipmentAdd-BuyersTable-Name">
                  Наименование
                </th>
              </tr>
            </thead>
            <tbody data-testid="BaseEquipmentAdd-BuyersTable-Tbody">
              <tr
                v-for="prov in state.providers"
                :key="prov"
                :data-testid="`BaseEquipmentAdd-BuyersTable-TableRow${prov.inn}`"
              >
                <td data-testid="BaseEquipmentAdd-BuyersTable-Inn">
                  {{ prov.inn }}
                </td>
                <td data-testid="BaseEquipmentAdd-BuyersTable-Name">
                  {{ prov.name }}
                </td>
              </tr>
            </tbody>
          </table>
          <ModalListProvider
            @unmount="pushProvider"
            :key="state.keyWhenModalListProvider"
            v-if="state.showProvider"
            :data-testid="`BaseEquipmentAdd-ListProvider${state.keyWhenModalListProvider}`"
          />
          <div
            class="btn-control"
            v-if="state.hasAcess"
            data-testid="BaseEquipmentAdd-addProvider"
          >
            <button
              class="btn-small btn-add"
              @click="addProvider"
              data-testid="BaseEquipmentAdd-addProvider-Button"
            >
              Добавить из базы
            </button>
          </div>
        </div>
        <div data-testid="BaseEquipmentAdd-Documents">
          <div
            v-if="state.dataMedia"
            data-testid="BaseEquipmentAdd-Documents-DataMedia"
          >
            <h3 data-testid="BaseEquipmentAdd-DataMedia-Title">Медиа файлы</h3>
            <MediaSlider
              v-if="state.dataMedia"
              :static="true"
              :data="state.dataMedia"
              :key="state.dataMedia.length"
              :width="'width: 30%;'"
              :width_main="'width: 97%;'"
              data-testid="BaseEquipmentAdd-Documents-MediaSlider"
            />
          </div>
          <h3 data-testid="BaseEquipmentAdd-Documents-Title">Документы</h3>
          <MiniTableDocuments
            :arrFileGet="[...state.arrFileGet, ...state.documents]"
            @unmount="setDocs"
            :key="new Date().getTime()"
            data-testid="BaseEquipmentAdd-Documents-MiniTable"
          />
          <div
            style="height: 50px"
            data-testid="BaseEquipmentAdd-Documents-Block"
          >
            <FileLoader
              :typeGetFile="'getfile'"
              @unmount="file_unmount"
              data-testid="BaseEquipmentAdd-FileLoader"
            />
          </div>
          <div
            class="btn-control"
            v-if="state.hasAcess"
            data-testid="BaseEquipmentAdd-Button-Control"
          >
            <button
              class="btn-small"
              @click="addFileModal"
              data-testid="BaseEquipmentAdd-Button-AddFile"
            >
              Добавить файл из базы
            </button>
            <button
              class="btn-small"
              @click="removeFile"
              data-testid="BaseEquipmentAdd-Button-RemoveFile"
            >
              Удалить
            </button>
          </div>
        </div>
      </div>
    </div>
    <div
      class="edit-save-block block"
      v-if="state.hasAcess"
      data-testid="BaseEquipmentAdd-Buttons-HasAcess"
    >
      <button
        class="btn-status"
        @click="exit"
        data-testid="BaseEquipmentAdd-Exit-Status"
      >
        Отменить
      </button>
      <button
        class="btn-status btn-black"
        @click="addInstrument"
        data-testid="BaseEquipmentAdd-Exit-Save"
      >
        Сохранить
      </button>
    </div>
    <ModalUsersList
      v-if="state.keyModalUser"
      :key="state.keyModalUser"
      :get_one="true"
      @unmount="unmount_user"
      :data-testid="`BaseEquipmentAdd-ModalUsersList${state.keyModalUser}`"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.arrFileGet"
      @unmount="unmount_filemodal"
      :data-testid="`BaseEquipmentAdd-ModalBaseFiles${state.fileModalKey}`"
    />
    <Loader v-if="state.loader" data-testid="BaseEquipmentAdd-Loader" />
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
  typeInstrument: [],
  subTypeInstrument: [],
  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument),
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
    state.obj.id = state.getOneNameInstrument.id;
    state.obj.parentId = state.getOneNameInstrument.parent.id;
  }

  state.typeInstrument = [state.getOneNameInstrument.instrumentType];
  state.subTypeInstrument = [state.getOneNameInstrument.parent];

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

onUpdated(async () => {
  if (isEmpty(state.getOneNameInstrument)) await initFetch();
});

const initFetch = async () => {
  state.loader = true;
  if (!route.params.id) return exit();
  await instrumentStore.fetchOneNameInstrument(Number(route.params.id));
  await checkedUpdate();
  state.loader = false;
};

onMounted(async () => {
  await initFetch();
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
