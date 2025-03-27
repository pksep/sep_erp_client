<template>
  <main class="editor">
    <h3 class="editor__headings">{{ props.title }}</h3>
    <div class="editor__layout">
      <div class="editor__left">
        <section class="editor__information">
          <div class="editor__information-top">
            <div class="editor__information-inputs">
              <span>Наименование: </span>
              <YInput
                class="initial editor__information-input"
                v-model="state.obj.name"
                placeholder="Введите наименование"
              />
            </div>
            <YButton
              type="outline"
              :disabled="props.action !== ActionsEnum.update"
              @click="state.modals.accessoryModal = true"
            >
              Принадлежность
            </YButton>
            <YButton
              :disabled="props.action !== ActionsEnum.update"
              type="outline"
              @click="state.modals.historyModal = true"
            >
              История изменений
            </YButton>
            <div class="editor__information-attention">
              <label
                class="editor__information-attention__label"
                for="attention"
                >Выделить в поиске
              </label>
              <YCheckbox size="big" v-model="state.obj.attention" />
            </div>
          </div>
        </section>
        <section class="editor__specification">
          <div class="editor__specification__header">
            <h3 class="editor__headings">Выбор типа и подтипа</h3>
            <YButton
              size="small"
              type="ghost"
              :disabled="props.action === ActionsEnum.create"
              @click="handleChangeParent"
            >
              {{ !state.editedParent ? 'Изменить' : 'Сбросить' }}
            </YButton>
          </div>
          <div>
            <DynamicComponentTableNew
              :title="'Тип (инструмента или оснастки)'"
              :items="
                !state.editedParent && props.action !== ActionsEnum.create
                  ? [state.obj.rootParent]
                  : state.allTypeInstrument
              "
              @search="serhType"
              @clickMat="clickTInstrument"
              :selected-item-id="state.obj.rootParentId"
            />
            <DynamicComponentTableNew
              :title="'Подтип'"
              :items="
                !state.editedParent && props.action !== ActionsEnum.create
                  ? [state.obj.parent]
                  : state.allSubtypeInstrument
              "
              @search="serhPType"
              @clickMat="clickPTInstrument"
              :selected-item-id="state.obj.parentId"
            />
          </div>
        </section>
        <section class="editor__additional">
          <div class="editor__parameters">
            <h3 class="editor__headings">Параметры</h3>
            <div>
              <span>Ответственный:</span>
              <YSelectFilter
                class="editor__information-responsible"
                :options="unwrapTitle(state.getUsers)"
                :default-option="defaultOptionResponsible"
                title="Ответственный:"
                @change="filterUsers"
              />
            </div>
            <div>
              <span>Срок поставки в днях:</span>
              <YInputNumber
                class="editor__parameters__input initial"
                v-model="state.obj.deliveryTime"
                :min="0"
              />
            </div>
            <div>
              <span>Среднестатистическое мес. потребление: </span>
              <YInputNumber
                class="editor__parameters__input initial"
                v-model="state.obj.mountUsed"
                :min="0"
              />
            </div>
            <div>
              <span>Минимальный остаток на складе: </span>
              <YInputNumber
                class="editor__parameters__input initial"
                v-model="state.obj.min_remaining"
                :min="0"
              />
            </div>
          </div>

          <div class="editor__providers">
            <h3 class="editor__headings">Поставщики</h3>
            <table class="table-yui-kit" v-if="state.obj.providers.length > 0">
              <thead class="table-yui-kit__thead">
                <tr class="table-yui-kit__tr">
                  <th class="table-yui-kit__th colored" width="193">ИНН</th>
                  <th class="table-yui-kit__th colored" width="275">
                    Наименование
                  </th>
                  <th class="table-yui-kit__th colored" width="50"></th>
                </tr>
              </thead>
              <tbody class="table-yui-kit__tbody">
                <tr
                  class="table-yui-kit__tr"
                  v-for="provider of state.obj.providers"
                  :key="provider.id"
                >
                  <td class="table-yui-kit__td">{{ provider.inn }}</td>
                  <td class="table-yui-kit__td">{{ provider.name }}</td>
                  <td class="table-yui-kit__td small center">
                    <YButton
                      type="ghost"
                      size="small"
                      @click="unselectProvider(provider.id)"
                    >
                      <YIcon name="delete-small" />
                    </YButton>
                  </td>
                </tr>
              </tbody>
            </table>
            <div
              v-if="state.hasAccess"
              :class="{ 'justify-end': state.obj.providers.length > 0 }"
            >
              <YButton @click="addProvider" size="small">
                <template v-slot:left-icon>
                  <YIcon width="16" height="16" name="plus" />
                </template>
                Добавить из базы
              </YButton>
            </div>
          </div>
        </section>
      </div>

      <div class="editor__right">
        <section class="editor__description">
          <h3 class="editor__description-headings">Описание / Примечание</h3>
          <YTextarea
            class="initial editor__description-textarea"
            placeholder="Введите описание / примечание"
            maxlength="250"
            v-model.trim="state.obj.description"
          />
        </section>
        <section class="editor__media">
          <h3 class="editor__description-headings">Медиа файлы</h3>
          <template v-if="state.obj.documents?.length">
            <MediaSlider :data="state.obj.documents" ref="mediaSliderRef" />
            <div class="editor__table-document">
              <TableDocument
                :documents="state.obj.documents"
                :key="state.obj.id"
                :change-slide="changeSlide"
                show-all
                enable-change
                @unmount="unmountFileModal"
              />
            </div>
          </template>

          <div class="editor__media__dnd">
            <DragAndDrop title="Прикрепить документ" @unmount="fileUnmount" />
          </div>
          <YButton
            @click="addFileModal"
            class="editor__media__btn"
            size="small"
          >
            <template v-slot:left-icon>
              <YIcon width="16" height="16" name="plus" />
            </template>
            Добавить из базы
          </YButton>
        </section>
      </div>
    </div>
    <ButtonSaveAndCancel
      @save="save"
      exit-path="/basetools"
      :type="props.is"
      :action="props.action"
      :name="state.obj.name"
    />
    <ModalBaseFiles
      v-if="state.modals.fileModal"
      :fileArrModal="state.obj.documents"
      @unmount="unmountFileModal"
      @close="closeFileModal"
      :search="state.obj.designation"
    />

    <ModalListProvider
      v-if="state.modals.showProvider"
      @unmount="state.modals.showProvider = false"
      :default-providers="state.obj.providers"
      @change="unmountProviderModal"
    />
    <Loader v-if="state.loader" />
    <ModalHistoryAction
      v-if="state.modals.historyModal"
      @close="state.modals.historyModal = false"
      :type="props.is"
      :object-id="state.obj.id"
      :name="state.historyActionName"
    />
    <YDialog
      width="655px"
      height="649px"
      class="editor__information-accessory"
      :open="state.modals.accessoryModal"
      @close="state.modals.accessoryModal"
    >
      <NodeTable :file="state.obj" />
    </YDialog>
  </main>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { showMessage } from '@/utils';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { ModelDocuments, ModelInstrument } from '@sep-erp-server/zod-shared';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import ButtonSaveAndCancel from '@/components/Editor/ButtonSaveAndCancel';
import DragAndDrop from '@/UI/DragDropFile';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import { ActionsEnum } from '@/layouts/enums/enums';
import { ICreatorProps } from '@/layouts/interfaces/interfaces';
import { useInstrumentStore } from '@/stores/instrument';
import { ModelUser } from '@sep-erp-server/zod-shared/dist/user/schemas/user.schema';
import { OptionsObject } from '@/utils/types/types';
import { sha256 } from 'js-sha256';
import ModalListProvider from '@/components/BaseProvider/ModalListProvider.vue';
import DynamicComponentTableNew from '@/UI/DynamicComponentTableNew.vue';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import NodeTable from '@/components/FileBase/NodeTable.vue';

const usersStore = useUsersStore();
const authStore = useAuthStore();

const props = withDefaults(defineProps<ICreatorProps>(), {});
const instrumentStore = useInstrumentStore();

const state = reactive({
  formData: null,
  obj: {
    id: 0,
    name: '',
    parentId: 0,
    rootParentId: 0,
    deliveryTime: 0,
    mountUsed: '',
    min_remaining: '',
    description: '',
    attention: false,
    documents: [],
    designation: '',
    responsible: 0,
    providers: [],
    parent: null,
    rootParent: null,
    equipments: []
  },
  hashObjet: {},
  loader: false,
  idWithThisName: -1,
  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  getLinkIdInstrument: computed(() => instrumentStore.getLinkIdInstrument),
  modals: {
    fileModal: false,
    showProvider: false,
    historyModal: false,
    accessoryModal: false
  },
  editedParent: false,
  getUsers: computed(() => usersStore.getUsers),
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  ),
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Интрумент'
    }
  ])
});

const emits = defineEmits(['save']);

const defaultOptionResponsible = ref(null);

const obj = defineModel();
const mediaSliderRef = ref(null);

const unmountFileModal = (res): void => {
  if (res)
    state.obj.documents = res.map(file => ({
      ...file,
      path: file.path.includes(PATH_TO_FILE_CDN)
        ? file.path
        : PATH_TO_FILE_CDN + file.path
    }));

  closeFileModal();
};

const closeFileModal = () => {
  state.modals.fileModal = false;
};

const unselectProvider = (id: number) => {
  state.obj.providers = state.obj.providers.filter(p => p.id !== id);
};

const unmountProviderModal = (res): void => {
  state.obj.providers = res;
};

const fileUnmount = (res: ModelDocuments): Promise<void> =>
  res?.files.map(file => state.obj.documents.push(file));

const serhType = inst => {
  instrumentStore.searchTypeInst(inst);
};
const serhPType = inst => {
  instrumentStore.searchPTInst(inst);
};

const filterUsers = (val: string): void => {
  state.obj.responsible =
    state.getUsers.find(item => item.initial === val)?.id || 0;
};

const unwrapTitle = (objectItems: ModelUser[]): OptionsObject[] =>
  objectItems.map(item => ({ key: item.login, value: item.initial }));

const clickTInstrument = (instrument: ModelInstrument) => {
  state.obj.parentId = 0;
  if (state.obj.rootParentId === instrument.id) {
    state.obj.rootParentId = 0;
    instrumentStore.fetchAllInstrumentsSubtype();
  } else {
    state.obj.rootParentId = instrument.id;
    instrumentStore.filterAllpInstrument(instrument);
  }
};
const clickPTInstrument = PTInstrument => {
  state.obj.parentId = PTInstrument.id;
  if (PTInstrument.NodePtTInstrument) {
    state.obj.rootParentId = PTInstrument.NodePtTInstrument.instrumentId;
  } else {
    state.obj.rootParentId =
      PTInstrument.instruments[0].NodePtTInstrument.instrumentId;
  }
};
const handleChangeParent = () => {
  state.obj.parentId = !state.editedParent ? 0 : state.obj.parent.id;

  state.obj.rootParentId = !state.editedParent ? 0 : state.obj.rootParent.id;

  state.editedParent = !state.editedParent;
  if (!state.editedParent) {
    instrumentStore.fetchAllInstrumentsSubtype();
  }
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
};
const save = async (): Promise<void> => {
  if (!state.obj.parentId) return showMessage('', 'Выберите Подтип', 'w');
  if (state.obj.name.length < 3)
    return showMessage('', 'Наименование должно быть длинее 3-символов', 'w');
  await checkNameUniq();
  if (
    state.idWithThisName &&
    (Number(state.obj.id) !== state.idWithThisName ||
      props.action !== ActionsEnum.update)
  )
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');
  if (!state.formData) state.formData = new FormData();

  if (props.action === ActionsEnum.update) {
    state.formData.append('id', state.obj.id);
  }
  state.formData.append('name', state.obj.name);
  state.formData.append('deliveryTime', state.obj.deliveryTime);
  state.formData.append('mountUsed', state.obj.mountUsed);
  state.formData.append('min_remaining', state.obj.min_remaining);
  state.formData.append('description', state.obj.description);
  state.formData.append('attention', state.obj.attention);
  state.formData.append('parentId', state.obj.parentId);
  state.formData.append('rootParentId', state.obj.rootParentId);
  state.formData.append(
    'companyIds',
    JSON.stringify(state.obj.providers.map(p => p.id))
  );
  state.formData.append('responsible_user_id', state.obj.responsible);

  const files = state.obj.documents.map(file => file.id);
  state.formData.append('documents_base', JSON.stringify(files));

  emits('save', state.formData);

  state.formData = null;
};

const addFileModal = (): void => {
  state.modals.fileModal = true;
};

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};

const addProvider = () => {
  state.modals.showProvider = true;
};

watch(
  () => obj.value,
  () => {
    state.obj = obj.value;
  }
);

onMounted(async () => {
  if (props.action !== ActionsEnum.create) {
    state.obj = obj.value;
  }

  state.loader = true;
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
  defaultOptionResponsible.value = state.getUsers.find(
    val => val.id === state.obj.responsible
  )?.login;

  await instrumentStore.fetchAllInstrumentsType();
  instrumentStore.getInstansTools(state.getLinkIdInstrument || 0);
  if (!state.getLinkIdInstrument) {
    await instrumentStore.fetchAllInstrumentsType();
    await instrumentStore.fetchAllInstrumentsSubtype();
  }

  state.loader = false;
});
</script>

<style scoped>
:global(.container) {
  margin-bottom: 0;
  padding-right: 0;
  margin-right: 24px;
}

.editor {
  display: grid;
  align-content: start;
  gap: 10px;
}

.editor__additional {
  background: var(--white);
  padding: 15px;
  min-height: calc(60vh + 54px);

  & h3 {
    margin: 0;
  }

  & .editor__parameters {
    display: grid;
    align-content: start;
    gap: 15px;

    & > div {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;

      & > span {
        font-size: 16px;
        font-weight: 400;
        line-height: 19.36px;
        color: var(--grey6);
      }

      & .editor__parameters__input {
        --background: var(--blue9);
        width: 132px;
      }
    }
  }

  & .editor__providers {
    margin-top: 15px;
    display: grid;
    gap: 10px;

    & > table.table-yui-kit {
      overflow: hidden;
      & .table-yui-kit__tr {
        height: 40px;

        & .table-yui-kit__th {
          padding-block: 10px;
        }

        & td.table-yui-kit__td {
          padding: 3px 8px;
          text-align: left;

          &.small {
            padding-block: 0;
          }

          &.center {
            display: flex;
            justify-content: center;
          }

          & button.button-yui-kit {
            padding: 2px;
            margin: 0;

            & .icon-yui-kit {
              color: var(--color, var(--red5));
            }
          }
        }
      }
    }

    & > div {
      display: flex;
    }
  }
}

.justify-end {
  justify-content: end;
}

.editor__table-document {
  margin-block: 5px;
}

.editor__specification {
  & .editor__specification__header {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
  }

  h3 {
    margin: 0;
  }

  background: var(--white);
  padding: 15px;
  min-height: calc(60vh + 54px);

  & > div {
    display: flex;
    justify-content: space-between;
    gap: 6px;
  }
}

:deep(.editor__specification__header button.button-yui-kit) {
  min-height: 30px;
  padding: 6.5px 13px;
  line-height: 16.94px;
}

.editor__description-headings {
  margin: 0;
  font-size: 18px;
}

.editor__media__btn {
  justify-self: end;
}

.editor__media__dnd {
  height: 64px;
  background: #f8f9fd !important;
  border-radius: 5px;
}

.editor__layout {
  display: grid;
  align-items: start;
  grid-template-columns: 2fr 0.9fr;
  gap: 20px;
  margin-bottom: 100px;

  & .editor__left {
    display: grid;
    gap: 20px;
    grid-template-columns: 1fr 1fr;

    & .editor__information-inputs {
      display: grid;
      gap: 15px;
      margin-right: 5px;

      & span {
        height: 18px;
      }
    }
  }

  & .editor__right {
    .editor__description {
      .editor__description-textarea {
        height: 137px;
        margin-top: 10px;
        & :deep(.input-yui-kit__input) {
          border: inherit;
          border-radius: 0;
          height: 100%;
        }
      }
    }

    .editor__media {
      margin-top: 20px;
      display: grid;
      align-content: start;
      padding: 15px;
      gap: 10px;
      background: var(--white);
      min-height: 60vh;
    }
  }
}

.editor__information {
  grid-column: 1 / span 2;
  display: grid;
  row-gap: 15px;
  padding: 20px;
  background: var(--white);
}

.editor__information-top {
  display: flex;
  align-items: end;
  flex-wrap: wrap;
  gap: 15px;
}

.editor__information-attention {
  display: inline-grid;
  grid-auto-flow: column;
  align-items: center;
  gap: 5px;
  height: 40px;
  margin-left: 5px;
}

.editor__information-attention__label {
  font-size: 16px;
  color: var(--text-black);
  margin: 0;
  font-weight: normal;
}

:deep(.specification-dialog__card) {
  width: 220px;
  margin-right: 0;
}

.editor__information-responsible {
  display: flex;
  justify-content: right;

  & :deep(.filter__header) {
    max-height: 44px;
  }

  & :deep(.filter__options) {
    width: initial;
  }
}

.editor__information-input {
  margin: 0;
  --background: #f8f9fd !important;
  width: 520px;
}

.editor__headings {
  margin: 10px 0 0 0;
  font-size: 18px;
}

&:deep(.dialog-yui-kit__dialog-content) {
  display: block !important;
  padding: 0 !important;
}

:deep(.editor__information-top button.button-yui-kit) {
  height: 40px;
  padding: 11.5px 13px;
  text-align: center;
  justify-content: center;
  letter-spacing: 0.08px;
  margin-bottom: 2px;
}

:global(.dnd-yui-kit__label) {
  margin: 0;
}

:global(.dnd-yui-kit) {
  --background: #f8f9fd !important;
}

.editor__information-accessory {
  --background: var(--white);

  &:deep(.dialog-yui-kit__dialog-content) {
    display: block !important;
    padding: 0 !important;
  }
}
</style>
