<template>
  <main class="editor">
    <h3 class="editor__headings">{{ props.title }}</h3>
    <div class="editor__left">
      <section class="editor__information">
        <div class="editor__information-top">
          <div class="editor__information-inputs">
            <span>Обозначение: </span>
            <YInput
              class="initial editor__information-input"
              v-model="state.obj.designation"
              placeholder="Введите обозначение"
            />
          </div>
          <div class="editor__information-inputs">
            <span>Наименование: </span>
            <YInput
              class="initial editor__information-input"
              v-model="state.obj.name"
              placeholder="Введите наименование"
            />
          </div>
          <div class="editor__information-search__block">
            <YSelectFilter
              class="editor__information-responsible"
              :options="state.getUsersTitle"
              default-option="Не выбран"
              title="Отвественный:"
              @change="filterUsers"
            />
            <div class="editor__information-attention">
              <label
                class="editor__information-attention__label"
                for="attention"
                >Выделить в поиске
              </label>
              <YCheckbox size="big" @change="state.attention" />
            </div>
          </div>
        </div>
        <div class="editor__information-btns">
          <template v-for="item in state.informationButtons" :key="item.text">
            <YButton disabled type="outline">
              {{ item.text }}
            </YButton>
          </template>
        </div>
      </section>
      <section class="editor__information-description">
        <h3 class="editor__specification-headings">Описание / Примечание</h3>
        <YTextarea
          class="initial editor__specification-textarea"
          placeholder="Введите описание / примечание"
          maxlength="250"
          v-model.trim="state.obj.description"
        />
      </section>
    </div>
    <section class="editor__specification">
      <Specification
        :table-specification="tableSpecification"
        type-izd="cbed"
      />
      <!-- Покупные Детали -->
      <!-- @unmount_material="unmount_material" -->
      <ModalBaseMaterial
        :key="state.modalMaterialKey"
        v-if="state.modalMaterialIsShow"
        :instanMaterial="state.instanMaterial"
        :getOneMaterial="false"
        :allMaterial="state.listMaterials"
      />
      <ModalBaseDetal
        v-if="state.showBFM"
        :key="state.generateKeyBFM"
        @responsDetal="responsDetal"
        :getListDetal="true"
        :listDetal="state.listDetal"
      />
      <div class="editor__characteristic">
        <CharacteristicTable
          title="Характеристики"
          v-model="state.obj.characteristic"
        />
        <CharacteristicTable title="Параметры" v-model="state.obj.parametrs" />
      </div>
      <div class="editor__specification-media">
        <h3 class="editor__specification-headings">Медиа файлы</h3>
        <div class="editor__specification-media__dnd">
          <DragAndDrop
            title="Прикрепить документ"
            type-get-file="getfile"
            @unmount="file_unmount"
          />
        </div>
        <YButton
          @click="addFileModal"
          class="editor__specification-media__btn"
          size="small"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="plus" />
          </template>
          Добавить из базы
        </YButton>
      </div>
    </section>
    <ButtonSaveAndCancel @save="saveCbed" exit-path="/basedetals" />
    <ModalBaseCbed
      v-if="state.showCbed"
      :key="state.generateKeyCbed"
      @responsCbed="responsCbed"
      :getListCbed="true"
      :listCbed="state.listCbed"
    />
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.documentsData"
      @unmount="unmount_filemodal"
      :search="state.obj.designation"
    />
    <Loader v-if="state.loader" />
  </main>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import Specification from '@/components/Specification/Specification';
import ModalBaseCbed from '@/components/CbEd/ModalBaseCbed';
import ModalBaseDetal from '@/components/BaseDetal/ModalBaseDetal';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { onMounted, reactive, computed, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useCbedStore } from '@/stores/cbed';
import { useUsersStore } from '@/stores/users';
import { sha256 } from 'js-sha256';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import { isThisExclusionDesignation } from '@sep-erp-server/zod-shared';
import ButtonSaveAndCancel from '@/components/Editor/ButtonSaveAndCancel';
import CharacteristicTable from '@/components/Editor/CharacteristicTable';
import DragAndDrop from '@/UI/DragDropFile';
import type { ICreatorProps } from './interfaces/interfaces';

const usersStore = useUsersStore();
const cbedStore = useCbedStore();
const authStore = useAuthStore();
const router = useRouter();

const props = withDefaults(defineProps<ICreatorProps>(), {});

const state = reactive({
  obj: {
    designation: '',
    name: '',
    responsible: '',
    description: '',
    parametrs: [
      { name: 'Норма времени на сборку', ez: 'ч', znach: 0, disabled: true }
    ],
    characteristic: [
      { name: 'Масса детали', ez: 'кг', znach: 0, disabled: true }
    ]
  },
  attention: false,
  docFiles: [],
  formData: null,
  modalMaterialKey: random(10, 999),
  modalMaterialIsShow: false,
  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],
  informationButtons: [
    {
      text: 'Технологический процесс'
    },
    {
      text: 'Себестоимость'
    },
    {
      text: 'Принадлежность'
    },
    {
      text: 'История изменений'
    }
  ],

  listMaterials: [],

  selectHaracteristic: null,
  selectParametrs: null,
  idWithThisDesignation: -1,
  techProcessIsShow: false,
  techProcessKey: random(10, 999),
  variableDensity: 0,
  documentsData: [],

  select_model: 1,

  showBFM: false,
  generateKeyBFM: random(1, 999),
  hashObjet: {},
  showCbed: false,
  generateKeyCbed: random(1, 999),

  showModalFile: false,
  fileModalKey: random(1, 999),
  loader: false,
  dataMedia: [],
  getUsers: computed(() => usersStore.getUsers),
  getUsersTitle: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseCbed', 'changeEverything')
  ),

  instanMaterial: 1
});

const tableSpecification = useSpecificationItems({
  entity: {
    cbed: state.listCbed,
    detal: state.listDetal,
    pokDet: state.listPokDet,
    material: state.materialList
  }
});

const unmount_filemodal = res => {
  if (res) state.documentsData = res;
  state.documentsData.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );
};

const file_unmount = e => {
  if (!e) return 0;
  state.formData = e.formData;
  for (const file of state.formData.getAll('document')) {
    state.documentsData.push(file);
    const sliderData = {
      path: file.url,
      type: file.typefile,
      name: file.name
    };
    state.dataMedia.push(sliderData);
  }
};

const unwrapTitle = (objectItems): Array =>
  objectItems.map(item => ({ key: item.login, value: item.initial }));

/*
const unmount_material = mat => {
  if (state.instanMaterial == 2) state.listPokDet = mat.materialList;
  if (state.instanMaterial == 3) state.materialList = mat.materialList;
};
*/

const checkDesignationUniq = async () => {
  if (isThisExclusionDesignation(state.obj.designation)) {
    state.idWithThisDesignation = 0;
    return;
  }
  const hash = sha256(state.obj.designation);
  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    state.idWithThisDesignation = state.hashObjet[hash];
  } else {
    state.loader = true;
    const result = await cbedStore.checkDesignationUniq(state.obj.designation);
    state.idWithThisDesignation = result;
    state.hashObjet[hash] = result;
    state.loader = false;
  }
  if (state.idWithThisDesignation) {
    return showMessage('', 'Объект с таким обозначением уже существует', 'w');
  }
};

watchEffect(() => {
  if (!(state.getUsers && state.getUsers?.length > 0)) return;
  state.getUsersTitle = unwrapTitle(state.getUsers);
});

const filterUsers = (val: string): void => {
  state.obj.responsible = val;
};

const saveCbed = async () => {
  await checkDesignationUniq();
  if (state.obj.name.length < 3)
    return showMessage(
      '',
      'Наименование должно быть длинее или равно 3-м символам',
      'w'
    );
  if (state.idWithThisDesignation) {
    return showMessage('', 'Объект с таким обозначением уже существует', 'w');
  }
  if (!state.formData) state.formData = new FormData();

  state.formData.append('techProcessID', null);
  state.formData.append('name', state.obj.name);
  state.formData.append('designation', state.obj.designation);
  state.formData.append('responsible', state.obj.responsible);
  state.formData.append('description', state.obj.description);
  state.formData.append('parametrs', JSON.stringify(state.obj.parametrs));
  state.formData.append(
    'characteristic',
    JSON.stringify(state.obj.characteristic)
  );
  state.formData.append('attention', state.attention);

  if (state.listDetal.length)
    state.formData.append('listDetal', JSON.stringify(state.listDetal));
  if (state.listCbed.length)
    state.formData.append('listCbed', JSON.stringify(state.listCbed));

  if (state.listPokDet.length) {
    state.formData.append('listPokDet', JSON.stringify(state.listPokDet));
  }

  if (state.materialList.length) {
    state.formData.append('materialList', JSON.stringify(state.materialList));
  }

  const files = state.documentsData.map(file => file.id);
  state.formData.append('file_base', JSON.stringify(files));

  showMessage('', 'Сборочная единица успешно создана', 's');

  const res = await cbedStore.createNewCbEd(state.formData);
  setTimeout(() => {
    router.push({
      path: `/cbed/edit/false/${res.id}`
    });
  }, 3000);
};

const responsCbed = res => {
  state.listCbed = res;
};

const responsDetal = detal => {
  state.listDetal = detal;
};

const addFileModal = () => {
  state.fileModalKey = random(1, 999);
  state.showModalFile = true;
};

onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
  state.loader = false;

  state.getUsersTitle = unwrapTitle(state.getUsers);
});
</script>

<style scoped>
:global(.container) {
  margin-bottom: 0;
}

.complectaion {
  display: grid;
  grid-template-columns: 1fr 0.5fr;
  column-gap: 10px;
}

.complectaion__block {
  display: grid;
  justify-content: center;
  border: 1px solid #9cbeff;
  padding: 11.5px;
  border-radius: 5px;

  & .complectaion__block-text {
    font-size: 14px;
  }
}

.editor__characteristic {
  background: var(--white);
  padding: 15px;
  display: grid;
  align-content: start;
  gap: 15px;
}

.editor {
  display: grid;
  align-content: start;
  gap: 20px;
}

.editor__specification {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  & > div {
    min-height: 60vh;
  }
}

.editor__specification-headings {
  margin: 0;
  font-size: 18px;
}

.editor__specification-media {
  display: grid;
  align-content: start;
  padding: 15px;
  gap: 10px;
  background: var(--white);
}

.editor__specification-media__btn {
  justify-self: end;
}
.editor__specification-media__dnd {
  height: 64px;
  background: #f8f9fd !important;
  border-radius: 5px;
}

.editor__left {
  display: grid;
  grid-template-columns: 2.4fr 1fr;
  column-gap: 20px;
  min-height: 15vh;
}

.editor__information {
  display: grid;
  row-gap: 15px;
  padding: 20px;
  background: var(--white);
}

.editor__information-top {
  display: inline-grid;
  grid-auto-flow: column;
  gap: 20px;
}

.editor__information-btns {
  display: grid;
  grid-auto-flow: column;
  justify-content: start;
  gap: 15px;

  & button.button-yui-kit {
    padding: 11.5px 13px;
    text-align: center;
    justify-content: center;
  }
}

.editor__information-attention {
  display: inline-grid;
  grid-auto-flow: column;
  align-items: center;
  align-self: center;
  gap: 5px;
  grid-area: b;
}

.editor__information-attention__label {
  font-size: 16px;
  color: var(--text-black);
  margin: 0;
  font-weight: normal;
}

.editor__information-inputs {
  display: grid;
  gap: 12px;
}

:deep(.specification-dialog__card) {
  width: 220px;
  margin-right: 0;
}

.editor__information-description {
  .editor__specification-headings {
    align-self: center;
    margin-bottom: 10px;
  }
}

.editor__information-responsible {
  --width: 225px;
  grid-area: a;
  & :deep(.filter__options) {
    max-height: 250px;
  }
  & :deep(.filter__options) {
    width: initial;
  }
}

.editor__information-search__block {
  display: grid;
  align-items: end;
  gap: 10px;
  grid-template-areas:
    'c c'
    'a b';
}

.editor__information-input {
  --background: #f8f9fd !important;
}

.editor__headings {
  margin: 0;
  margin-top: 10px;
  margin-bottom: -5px;
  font-size: 18px;
}

.editor__information-description {
  display: grid;
}

:global(.dnd-yui-kit__label) {
  margin: 0;
}

:global(.dnd-yui-kit) {
  --background: #f8f9fd !important;
}
</style>
