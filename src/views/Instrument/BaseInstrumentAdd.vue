<template>
  <div data-testid="BaseInstrumentAdd-Div-Container">
    <div>
      <h3 data-testid="BaseInstrumentAdd-Title-CreateInstrument">
        Создать инструмент или оснастку
      </h3>
      <div
        class="block block_name"
        data-testid="BaseInstrumentAdd-Div-BlockName"
      >
        <p class="name_p" data-testid="BaseInstrumentAdd-Paragraph-Name">
          <span data-testid="BaseInstrumentAdd-Span-NameLabel">
            Наименование (Марка/типоразмер):
          </span>
          <input
            type="text"
            v-model.trim="state.obj.name"
            @blur="checkNameUniq"
            data-testid="BaseInstrumentAdd-Input-Name"
          />
          <label
            class="label"
            style="margin: 3px"
            for="attention"
            data-testid="BaseInstrumentAdd-Label-Attention"
          >
            Выделить
          </label>
          <input
            style="width: 10px"
            type="checkbox"
            id="attention"
            v-model="state.attention"
            data-testid="BaseInstrumentAdd-Checkbox-Attention"
          />
        </p>
      </div>
    </div>
    <div class="main_contents" data-testid="BaseInstrumentAdd-Div-MainContents">
      <div class="left_content" data-testid="BaseInstrumentAdd-Div-LeftContent">
        <div>
          <h3 data-testid="BaseInstrumentAdd-Title-TypeSubtype">
            Выбор типа и подтипа
          </h3>
          <div data-testid="BaseInstrumentAdd-Div-TypeSubtype">
            <DynamicComponentTable
              :title="'Тип (инструмента или оснастки)'"
              :items="state.allTypeInstrument"
              :width="'width-260'"
              @search="serhType"
              @clickMat="clickTInstrument"
              data-testid="BaseInstrumentAdd-DynamicComponentTable-Type"
            />
            <DynamicComponentTable
              :title="'Подтип'"
              :items="state.allSubtypeInstrument"
              :width="'width-260'"
              @search="serhPType"
              @clickMat="clickPTInstrument"
              data-testid="BaseInstrumentAdd-DynamicComponentTable-Subtype"
            />
          </div>
        </div>
        <div>
          <h3 data-testid="BaseInstrumentAdd-Title-Description">
            Описание / примечание
          </h3>
          <textarea
            maxlength="250"
            cols="30"
            rows="10"
            v-model.trim="state.obj.description"
            data-testid="BaseInstrumentAdd-Textarea-Description"
          ></textarea>
        </div>
        <h3 data-testid="BaseInstrumentAdd-Title-History">История изменений</h3>
        <h3 data-testid="BaseInstrumentAdd-Title-Ownership">Принадлежность</h3>
      </div>
      <div
        class="right_content"
        data-testid="BaseInstrumentAdd-Div-RightContent"
      >
        <div>
          <h3 data-testid="BaseInstrumentAdd-Title-Parameters">Параметра</h3>
          <div
            class="block inputs_block"
            data-testid="BaseInstrumentAdd-Div-InputsBlock"
          >
            <p data-testid="BaseInstrumentAdd-Paragraph-DeliveryTime">
              <span data-testid="BaseInstrumentAdd-Span-DeliveryTimeLabel"
                >Срок поставки в днях:
              </span>
              <input
                type="text"
                v-model.trim="state.obj.deliveryTime"
                data-testid="BaseInstrumentAdd-Input-DeliveryTime"
              />
            </p>
            <p data-testid="BaseInstrumentAdd-Paragraph-MountUsed">
              <span data-testid="BaseInstrumentAdd-Span-MountUsedLabel"
                >Среднестатистическое мес. потребление:
              </span>
              <input
                type="text"
                v-model.trim="state.obj.mountUsed"
                data-testid="BaseInstrumentAdd-Input-MountUsed"
              />
            </p>
            <p data-testid="BaseInstrumentAdd-Paragraph-MinRemaining">
              <span data-testid="BaseInstrumentAdd-Span-MinRemainingLabel"
                >Мин. остаток на складе:
              </span>
              <input
                type="text"
                v-model.trim="state.obj.min_remaining"
                data-testid="BaseInstrumentAdd-Input-MinRemaining"
              />
            </p>
            <p data-testid="BaseInstrumentAdd-Paragraph-Responsible">
              <span data-testid="BaseInstrumentAdd-Span-ResponsibleLabel"
                >Ответственный:
              </span>
              {{ state.responsible_user?.login }}

              <img
                src="@/assets/img/link.jpg"
                @click="selectUser()"
                class="link_img"
                atl="Показать"
                data-testid="BaseInstrumentAdd-Image-SelectUser"
              />
            </p>
          </div>
        </div>
        <div>
          <h3 data-testid="BaseInstrumentAdd-Title-Suppliers">Поставщики</h3>
          <table
            class="table_provider"
            data-testid="BaseInstrumentAdd-Table-Suppliers"
          >
            <thead data-testid="BaseInstrumentAdd-Thead-Suppliers">
              <tr data-testid="BaseInstrumentAdd-Tr-SuppliersHeader">
                <th data-testid="BaseInstrumentAdd-Th-INN">ИНН</th>
                <th data-testid="BaseInstrumentAdd-Th-Name">Наименование</th>
              </tr>
            </thead>
            <tbody data-testid="BaseInstrumentAdd-Tbody-Suppliers">
              <tr
                v-for="prov in state.providers"
                :key="prov"
                :data-testid="`BaseInstrumentAdd-Tr-Supplier${prov.inn}`"
              >
                <td data-testid="BaseInstrumentAdd-Td-INN">{{ prov.inn }}</td>
                <td data-testid="BaseInstrumentAdd-Td-Name">{{ prov.name }}</td>
              </tr>
            </tbody>
          </table>
          <div
            class="btn-control"
            v-if="state.hasAcess"
            data-testid="BaseInstrumentAdd-Div-BtnControlAddProvider"
          >
            <button
              class="btn-small btn-add"
              @click="addProvider"
              data-testid="BaseInstrumentAdd-Button-AddProvider"
            >
              Добавить из базы
            </button>
          </div>
        </div>
        <!-- Добавить файл из базы файлов -->
        <div>
          <div
            v-if="state.dataMedia"
            data-testid="BaseInstrumentAdd-Div-MediaFiles"
          >
            <h3 data-testid="BaseInstrumentAdd-Title-MediaFiles">
              Медиа файлы
            </h3>
            <MediaSlider
              v-if="state.dataMedia"
              :static="true"
              :data="state.dataMedia"
              :key="state.dataMedia.length"
              :width="'width: 30%;'"
              :width_main="'width: 97%;'"
              data-testid="BaseInstrumentAdd-MediaSlider"
            />
          </div>
          <MiniTableDocuments
            :arrFileGet="[...state.arrFileGet, ...state.documents]"
            @unmount="setDocs"
            :key="new Date().getTime()"
            data-testid="BaseInstrumentAdd-MiniTableDocuments"
          />

          <div
            class="btn-control"
            style="margin-top: 50px"
            v-if="state.hasAcess"
            data-testid="BaseInstrumentAdd-Div-BtnControlAddFile"
          >
            <button
              class="btn-small"
              @click="addFileModal"
              data-testid="BaseInstrumentAdd-Button-AddFile"
            >
              Добавить файл из базы
            </button>
          </div>
        </div>
        <div
          style="height: 50px"
          data-testid="BaseInstrumentAdd-Div-FileLoaderContainer"
        >
          <FileLoader
            :typeGetFile="'getfile'"
            @unmount="file_unmount"
            data-testid="BaseInstrumentAdd-FileLoader"
          />
        </div>
      </div>
    </div>
    <div
      class="edit-save-block block"
      v-if="state.hasAcess"
      data-testid="BaseInstrumentAdd-Div-EditSaveBlock"
    >
      <button
        class="btn-status"
        @click="exit"
        data-testid="BaseInstrumentAdd-Button-Cancel"
      >
        Отменить
      </button>
      <button
        class="btn-status btn-black"
        @click="addInstrument"
        data-testid="BaseInstrumentAdd-Button-Save"
      >
        Сохранить
      </button>
    </div>
    <ModalListProvider
      @unmount="pushProvider"
      :key="state.keyWhenModalListProvider"
      v-if="state.showProvider"
      :data-testid="`BaseInstrumentAdd-ModalListProvider${state.keyWhenModalListProvider}`"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.arrFileGet"
      @unmount="unmount_filemodal"
      :data-testid="`BaseInstrumentAdd-ModalBaseFiles${state.fileModalKey}`"
    />
    <ModalUsersList
      v-if="state.keyModalUser"
      :key="state.keyModalUser"
      :get_one="true"
      @unmount="unmount_user"
      :data-testid="`BaseInstrumentAdd-ModalUsersList${state.keyModalUser}`"
    />
    <Loader v-if="state.loader" data-testid="BaseInstrumentAdd-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalUsersList from '@/components/Users/ModalListUser';
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import MiniTableDocuments from '@/components/FileBase/MiniTable';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalListProvider from '@/components/BaseProvider/ModalListProvider';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { computed, onMounted, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';
import { useInstrumentStore } from '@/stores/instrument';
import { sha256 } from 'js-sha256';

const instrumentStore = useInstrumentStore();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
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
  responsible_user: null,
  keyModalUser: 0,
  fileModalKey: random(1, 999),
  showModalFile: false,
  arrFileGet: [],
  dataMedia: [],
  hashObjet: {},
  loader: false,
  attention: false,
  idWithThisName: -1,
  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  getLinkIdInstrument: computed(() => instrumentStore.getLinkIdInstrument),

  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  )
});

/**
 * @TODO функция не реализована.
 * @date 23.07.2024
 */
const setDocs = data => {
  console.log(data);
};

const unmount_filemodal = res => {
  if (res) state.arrFileGet = res;
  state.arrFileGet.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );
};
const unmount_user = async user => {
  state.responsible_user = user;
};
const selectUser = () => {
  state.keyModalUser = random(1, 999);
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

const checkNameUniq = async () => {
  const hash = sha256(state.obj.name);
  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    state.idWithThisName = state.hashObjet[hash];
  } else {
    const result = await instrumentStore.checkNameUniq(state.obj.name);
    state.idWithThisName = result;
    state.hashObjet[hash] = result;
  }
  if (state.idWithThisName)
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');
};

const addInstrument = async () => {
  if (!state.PTInstrument) return showMessage('', 'Выберите Подтип', 'w');
  if (!state.TInstrument) return showMessage('', 'Выберите тип', 'w');
  if (state.obj.name.length < 3)
    if (!state.PTInstrument) return showMessage('', 'Выберите Подтип', 'w');
  if (!state.TInstrument) return showMessage('', 'Выберите тип', 'w');
  if (state.obj.name.length < 3)
    return showMessage('', 'Наименование должно быть длинее 3-символов', 'w');
  if (state.idWithThisName)
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');
  if (!state.formData) state.formData = new FormData();

  state.formData.append('rootParentId', state.TInstrument.id);
  state.formData.append('name', state.obj.name);
  state.formData.append('deliveryTime', state.obj.deliveryTime);
  state.formData.append('mountUsed', state.obj.mountUsed);
  state.formData.append('min_remaining', state.obj.min_remaining);
  state.formData.append('description', state.obj.description);
  state.formData.append('parentId', state.PTInstrument.id);
  state.formData.append('providers', JSON.stringify(state.providersId));
  state.formData.append('attention', state.attention);
  state.formData.append(
    'responsible_user_id',
    state.responsible_user?.id || null
  );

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
  await instrumentStore.fetchAllInstrumentsType();
  instrumentStore.getInstansTools(state.getLinkIdInstrument || 0);
  if (!state.getLinkIdInstrument) {
    await instrumentStore.fetchAllInstrumentsType();
    await instrumentStore.fetchAllInstrumentsSubtype();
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
