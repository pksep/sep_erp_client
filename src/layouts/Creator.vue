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
              :options="unwrapTitle(state.getUsers)"
              :default-option="defaultOptionResponsible"
              title="Ответственный:"
              @change="filterUsers"
            />
            <div class="editor__information-attention">
              <label
                class="editor__information-attention__label"
                for="attention"
                >Выделить в поиске
              </label>
              <YCheckbox size="medium" v-model="state.obj.attention" />
            </div>
          </div>
        </div>
        <div class="editor__information-btns">
          <template v-for="item in state.informationButtons" :key="item.text">
            <YButton
              :disabled="item.isDisabled"
              type="outline"
              @click="item.clickFn"
            >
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
        :table-specification="state.tableSpecification"
        type-izd="cbed"
        @unmount-response-list="responseList"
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
        <template v-if="state.obj.documents?.length">
          <MediaSlider :data="state.obj.documents" ref="mediaSliderRef" />
          <TableDocument
            :documents="state.obj.documents"
            :key="state.obj.id"
            :change-slide="changeSlide"
            show-all
          />
        </template>

        <div class="editor__specification-media__dnd">
          <DragAndDrop
            title="Прикрепить документ"
            type-get-file="getfile"
            @unmount="fileUnmount"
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
    <YDialog
      v-if="accessoryObject()"
      width="655px"
      height="649px"
      class="editor__information-accessory"
      :open="state.parametrs.accessoryModal"
      :key="state.parametrs.accessoryKey"
    >
      <NodeTable :file="accessoryObject()" />
    </YDialog>
    <ModalBaseFiles
      v-if="state.parametrs.fileModal"
      :key="state.parametrs.fileKey"
      :fileArrModal="state.obj.documents"
      @unmount="unmountFileModal"
      :search="state.obj.designation"
    />
    <ModalTechProcess
      v-if="state.parametrs.techProcessesModal"
      :key="state.parametrs.techProcessesKey"
      :tech-process-id="state.obj.techProcesses.id"
    />
    <ModalHistoryAction
      v-if="state.parametrs.historyModal"
      :key="state.parametrs.historyKey"
      :type="props.is"
      :object-id="state.obj.id"
      :name="state.parametrs.historyActionName"
    />
    <Loader v-if="state.loader" />
  </main>
</template>
<script setup lang="ts">
import { onMounted, ref, reactive, computed, watch } from 'vue';
import { random } from 'lodash';
import { showMessage } from '@/utils';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { useRoute, useRouter } from 'vue-router';
import { sha256 } from 'js-sha256';
import {
  ActionObjectTypes,
  isThisExclusionDesignation,
  ModelDocuments
} from '@sep-erp-server/zod-shared';
import { useAuthStore } from '@/stores/auth';
import { useCbedStore } from '@/stores/cbed';
import { useUsersStore } from '@/stores/users';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import ButtonSaveAndCancel from '@/components/Editor/ButtonSaveAndCancel';
import CharacteristicTable from '@/components/Editor/CharacteristicTable';
import DragAndDrop from '@/UI/DragDropFile';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import TableDocument from '@/components/FileBase/TableDocument';
import Specification from '@/components/Specification/Specification';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import type { ICreatorProps } from './interfaces/interfaces';
import { ActionsEnum } from '@/layouts/enums/enums';
import { UserType } from '@sep-erp-server/zod-shared/dist/user/schemas/user.schema';
import { OptionsObject } from 'sep-yui/dist/components/Select/interface/interface';
import NodeTable from '@/components/FileBase/NodeTable';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction';

const usersStore = useUsersStore();
const cbedStore = useCbedStore();
const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

const props = withDefaults(defineProps<ICreatorProps>(), {
  state: {}
});

const state = reactive({
  obj: {
    attention: false,
    designation: '',
    name: '',
    responsible: 0,
    description: '',
    parametrs: [
      { name: 'Норма времени на сборку', ez: 'ч', znach: 0, disabled: true }
    ],
    characteristic: [
      { name: 'Масса детали', ez: 'кг', znach: 0, disabled: true }
    ],
    list: {
      material: [],
      detal: [],
      pokDet: [],
      cbed: []
    },
    documents: []
  },
  formData: null,
  informationButtons: [
    {
      text: 'Технологический процесс',
      isDisabled: props.action != ActionsEnum.update,
      clickFn: () => openTechnologyProcess()
    },
    {
      text: 'Себестоимость',
      isDisabled: true
    },
    {
      text: 'Принадлежность',
      isDisabled: props.action != ActionsEnum.update,
      clickFn: () => openAccessoryDialog()
    },
    {
      text: 'История изменений',
      isDisabled: props.action != ActionsEnum.update,
      clickFn: () => openHistoryChanges()
    }
  ],
  parametrs: {
    accessoryModal: false,
    accessoryKey: random(1, 9999),
    fileModal: false,
    fileKey: random(1, 999),
    historyModal: false,
    historyKey: random(1, 999),
    historyActionName: computed(() => [
      {
        key: 'Тип обьекта:',
        value: getTypeObject(props.is)
      },
      { key: 'Обозначение:', value: state.obj.designation }
    ])
  },
  idWithThisDesignation: -1,
  hashObjet: {},
  tableSpecification: null,

  loader: false,
  dataMedia: [],
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseCbed', 'changeEverything')
  ),
  ...props.state
});

const defaultOptionResponsible = ref(null);

const obj = defineModel();
const mediaSliderRef = ref(null);

const unmountFileModal = (res): void => {
  if (res) state.obj.documents = res;
  state.obj.documents.forEach(file =>
    state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
  );
};

const fileUnmount = (res: ModelDocuments): void =>
  res?.files.map(file => state.obj.documents.push(file));

const unwrapTitle = (objectItems: UserType[]): OptionsObject[] =>
  objectItems.map(item => ({ key: item.login, value: item.initial }));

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
  if (
    (state.idWithThisDesignation !== Number(route.params.id) ||
      state.isEditAndCopt) &&
    state.idWithThisDesignation
  ) {
    return showMessage('', 'Объект с таким обозначением уже существует', 'w');
  }
};

const openTechnologyProcess = (): any => {
  state.parametrs.techProcessesModal = true;
  state.parametrs.techProcessesKey = random(1, 100);
};

const accessoryObject = (): any =>
  ({
    cbeds: state.obj.list?.cbed || [],
    detals: state.obj.list?.detal || [],
    materials: state.obj.list?.material || [],
    products: state.obj.list?.products || [],
    users: state.getAllUsers || [],
    equipments: [],
    providers: [],
    instrument: [],
    inventary: [],
    shipments: [],
    deliveries: [],
    issues: [],
    waybills: [],
    buyers: []
  }) || undefined;

const responseList = (responseObj): void => {
  switch (responseObj.type) {
    case ActionObjectTypes.cbed:
      state.obj.list.cbed = responseObj.data;
      break;
    case ActionObjectTypes.detal:
      state.obj.list.detal = responseObj.data;
      break;
    case 'pokDetal':
      state.obj.list.pokDet = responseObj.data;
      break;
    case ActionObjectTypes.material:
      state.obj.list.material = responseObj.data;
      break;
    default:
      break;
  }

  state.tableSpecification = useSpecificationItems({
    entity: {
      cbed: state.obj.list.cbed,
      detal: state.obj.list.detal,
      pokDet: state.obj.list.pokDet,
      material: state.obj.list.material
    }
  });
};

const getTypeObject = (is: string): string => {
  switch (is) {
    case ActionObjectTypes.product:
      return 'Продукт';
    case ActionObjectTypes.cbed:
      return 'Сборочная единица';
    case ActionObjectTypes.detal:
      return 'Деталь';
  }
};

const openAccessoryDialog = (): void => {
  state.parametrs.accessoryModal = true;
  state.parametrs.accessoryKey = random(1, 100);
};

const filterUsers = (val: string): void => {
  state.obj.responsible =
    state.getUsers.find(item => item.initial === val)?.id || 0;
};

const openHistoryChanges = (): void => {
  state.parametrs.historyModal = true;
  state.parametrs.historyKey = random(1, 100);
};

const saveCbed = async (): Promise<void> => {
  await checkDesignationUniq();
  if (state.obj.name.length < 3)
    return showMessage(
      '',
      'Наименование должно быть длинее или равно 3-м символам',
      'w'
    );
  if (
    state.idWithThisDesignation &&
    (Number(route.params.id) !== state.idWithThisDesignation ||
      props.action === ActionsEnum.copy)
  ) {
    return showMessage('', 'Объект с таким обозначением уже существует', 'w');
  }

  state.formData = new FormData();
  state.formData.append('techProcessID', state.techProcesses?.id || null);
  state.formData.append('name', state.obj.name);
  state.formData.append('designation', state.obj.designation);
  state.formData.append('responsible', state.obj.responsible);
  state.formData.append('description', state.obj.description);
  state.formData.append('parametrs', JSON.stringify(state.obj.parametrs));
  state.formData.append(
    'characteristic',
    JSON.stringify(state.obj.characteristic)
  );
  state.formData.append('attention', state.obj.attention);

  state.formData.append('listDetal', JSON.stringify(state.obj.list.detal));
  state.formData.append('listCbed', JSON.stringify(state.obj.list.cbed));
  state.formData.append('listPokDet', JSON.stringify(state.obj.list.pokDet));
  state.formData.append(
    'materialList',
    JSON.stringify(state.obj.list.material)
  );

  const files = state.dataMedia.map(file => file.id);
  state.formData.append('file_base', JSON.stringify(files));

  if (props.action === ActionsEnum.update) {
    state.formData.append('id', route.params.id);
    await cbedStore.updateCbed(state.formData);
    showMessage('', 'Сборочная единица усешно Обновлена.', 's');
  } else {
    showMessage('', 'Сборочная единица усешно Создана.', 's');
    const res = await cbedStore.createNewCbEd(state.formData);

    setTimeout(() => {
      router.push({
        path: `/cbed/edit/false/${res.id}`
      });
    }, 1000);
  }
  state.formData = null;
};

const addFileModal = (): void => {
  state.parametrs.fileModal = true;
  state.parametrs.fileKey = random(1, 999);
};

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};

watch(
  () => obj.value,
  () => {
    state.obj = obj.value;
    state.tableSpecification = useSpecificationItems({
      entity: {
        cbed: state.obj.list.cbed,
        detal: state.obj.list.detal,
        pokDet: state.obj.list.pokDet,
        material: state.obj.list.material
      }
    });
  }
);

onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
  defaultOptionResponsible.value = state.getUsers.find(
    val => val.id === state.obj.responsible
  )?.login;
  state.loader = false;

  state.tableSpecification = useSpecificationItems({
    entity: {
      cbed: state.obj.list?.cbed,
      detal: state.obj.list?.detal,
      pokDet: state.obj.list?.pokDet,
      material: state.obj.list?.material
    }
  });
});
</script>

<style scoped>
:global(.container) {
  margin-bottom: 0;
  padding-right: 0;
  margin-right: 24px;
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
  grid-template-columns: repeat(2, 1fr) 0.9fr;
  gap: 20px;

  & > div {
    min-height: 60vh;
    padding-bottom: 10vh;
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
  grid-template-columns: 2.53fr 1fr;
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
  margin-top: 10px;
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
    margin-bottom: 4px;
  }
  .editor__specification-textarea :deep(.input-yui-kit__input) {
    border: inherit;
    border-radius: 0;
    height: 102px;
  }
}

.editor__information-responsible {
  --width: 215px;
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

.editor__information-accessory {
  --background: var(--white);

  &:deep(.dialog-yui-kit__dialog-content) {
    display: block !important;
    padding: 0 !important;
  }
}

:global(.dnd-yui-kit__label) {
  margin: 0;
}

:global(.dnd-yui-kit) {
  --background: #f8f9fd !important;
}
</style>
