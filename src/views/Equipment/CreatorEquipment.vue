<template>
  <BasePage class="editor">
    <template #title>
      {{ props.title }}
    </template>
    <template #default>
      <div class="editor__layout">
        <div class="editor__left">
          <section class="editor__information">
            <div class="editor__information-top">
              <div class="editor__information-inputs">
                <span>Наименование: </span>
                <YInput
                  class="initial editor__information-input"
                  v-model="state.entity.name"
                  placeholder="Введите наименование"
                />
              </div>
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
                <YCheckbox
                  size="big"
                  v-model="state.entity.attention"
                  id="attention"
                />
              </div>
            </div>
          </section>
          <section class="editor__specification">
            <div class="editor__specification__header">
              <h3 class="editor__headings">Выбор типа и подтипа</h3>
              <YButton
                size="small"
                type="ghost"
                :disabled="!state.entity.parentId && !state.editedParent"
                @click="handleChangeParent"
              >
                {{ !state.editedParent ? 'Изменить' : 'Сбросить' }}
              </YButton>
            </div>
            <div>
              <DynamicComponentTableNew
                :title="'Тип (инструмента или оснастки)'"
                :items="getRootParentItems"
                @search="serhType"
                @clickMat="clickType"
                :selected-item-id="state.entity.rootParentId"
              />
              <DynamicComponentTableNew
                :title="'Подтип'"
                :items="getParentItems"
                @search="serhPType"
                @clickMat="clickSubType"
                :selected-item-id="state.entity.parentId"
              />
            </div>
          </section>
          <section class="editor__additional">
            <div class="editor__parameters">
              <h3 class="editor__headings">Параметры</h3>
              <div>
                <span>Ответственный:</span>
                <YBaseFilter
                  v-model="defaultOptionResponsible"
                  class="editor__information-responsible"
                  default-option="Не выбран"
                  title="Ответственный:"
                  is-search
                  is-posible-to-clear
                  :options="unwrapTitle(state.getUsers)"
                  @change="filterUsers"
                />
              </div>
              <div>
                <span>Тип операции:</span>
                <YBaseFilter
                  v-model="defaultOptionOperation"
                  class="editor__information-responsible"
                  default-option="Все"
                  title="Тип операции:"
                  is-search
                  is-posible-to-clear
                  :options="unwrapTitleOperations(state.getTypeOperations)"
                  @change="handleSelect"
                />
              </div>
              <div>
                <span>Срок поставки в днях:</span>
                <YInputNumber
                  class="editor__parameters__input initial"
                  v-model="state.entity.deliveryTime"
                  :min="0"
                />
              </div>
              <div>
                <span>Инвентарный номер: </span>
                <YInputNumber
                  class="editor__parameters__input initial"
                  v-model="state.entity.invNymber"
                  :min="0"
                />
              </div>
            </div>

            <div class="editor__providers">
              <h3 class="editor__headings">Поставщики</h3>
              <AttachProvidersComponent
                editable
                v-model="state.entity.providers"
              />
            </div>

            <div class="editor__providers">
              <h3 class="editor__headings">
                Привязанный инструмент или оснастка
              </h3>
              <AttachInstrumentComponent
                editable
                v-model="state.entity.nameInstrument"
              />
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
              v-model.trim="state.entity.description"
            />
          </section>
          <section class="editor__media">
            <h3 class="editor__description-headings">Медиа файлы</h3>
            <AttachFileComponent v-model="state.entity.documents" editable />
          </section>
        </div>
      </div>
      <ButtonSaveAndCancel
        @save="save"
        exit-path="baseequipment"
        route-name="equipment-edit"
        :type="props.is"
        :action="props.action"
        :name="state.entity.name"
      />
      <ModalBaseFiles
        v-if="state.modals.fileModal"
        :fileArrModal="state.entity.documents"
        @unmount="unmountFileModal"
        @close="closeFileModal"
        :search="state.entity.designation"
      />

      <Loader v-if="state.loader" />
      <ModalHistoryAction
        :open="state.modals.historyModal"
        :type="props.is"
        :entity-id="state.entity.id"
        :name="state.historyActionName"
        @unmount-close="state.modals.historyModal = false"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { showMessage } from '@/utils';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import {
  ModelEquipment,
  ModelUser,
  ModelOperation
} from '@sep-erp-server/zod-shared';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import ButtonSaveAndCancel from '@/components/Editor/ButtonSaveAndCancel.vue';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import { ActionsEnum } from '@/layouts/enums/enums';
import { ICreatorProps } from '@/layouts/interfaces/interfaces';
import { OptionsObject } from '@/utils/types/types';
import { sha256 } from 'js-sha256';
import DynamicComponentTableNew from '@/UI/DynamicComponentTableNew.vue';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import { useEquipmentStore } from '@/stores/equipment';
import AttachProvidersComponent from '@/components/BaseProvider/AttachProvidersComponent.vue';
import AttachInstrumentComponent from '@/components/Instrument/AttachInstrumentComponent.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useOperationStore } from '@/stores/operation';

const usersStore = useUsersStore();
const operationStore = useOperationStore();
const authStore = useAuthStore();

const props = withDefaults(defineProps<ICreatorProps>(), {});
const equipmentStore = useEquipmentStore();

const state = reactive({
  formData: null,
  entity: {
    id: 0,
    name: '',
    parentId: 0,
    rootParentId: 0,
    deliveryTime: 0,
    invNymber: '',
    min_remaining: '',
    description: '',
    attention: false,
    documents: [],
    designation: '',
    responsible: 0,
    providers: [],
    nameInstrument: [],
    parent: null,
    rootParent: null,
    typeOperationId: 0
  },
  hashObjet: {},
  loader: false,
  idWithThisName: -1,
  allTypeEquipments: computed(() => equipmentStore.allEquipmentType),
  allSubtypeEquipments: computed(() => equipmentStore.allEquipmentSubtype),
  modals: {
    fileModal: false,
    showProvider: false,
    historyModal: false
  },
  editedParent: false,
  getUsers: computed(() => usersStore.getUsers),
  getTypeOperations: computed(() => operationStore.getTypeOperations),
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  ),
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: 'Оборудования'
    },
    {
      key: 'Наименование:',
      value: state.entity.name
    }
  ])
});

const emits = defineEmits(['save']);

const defaultOptionResponsible = ref(null);
const defaultOptionOperation = ref(null);

const entity = defineModel();

const unmountFileModal = (res): void => {
  if (res)
    state.entity.documents = res.map(file => ({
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

const serhType = eq => {
  equipmentStore.searchTypeEq(eq);
};
const serhPType = eq => {
  equipmentStore.searchPTypeEq(eq);
};

const filterUsers = (val: string): void => {
  state.entity.responsible =
    state.getUsers.find(item => item.login === val)?.id || 0;

  defaultOptionResponsible.value = val;
};

const handleSelect = (selectedName: string): void => {
  const typeOperation = state.getTypeOperations.find(
    t => t.name === selectedName
  );
  defaultOptionOperation.value = selectedName;
  state.entity.typeOperationId = typeOperation?.id || null;
};

const unwrapTitle = (objectItems: ModelUser[]): OptionsObject[] =>
  objectItems.map(item => ({ key: item.login, value: item.initial }));

const unwrapTitleOperations = (
  objectItems: ModelOperation[]
): OptionsObject[] =>
  objectItems.map(item => ({ key: item.name + '', value: item.name + '' }));

const clickType = (equipment: ModelEquipment) => {
  if (!state.editedParent && props.action !== ActionsEnum.create) return;
  state.entity.parentId = 0;
  if (state.entity.rootParentId === equipment.id) {
    state.entity.rootParentId = 0;
    equipmentStore.getAllEquipmentPType();
  } else {
    state.entity.rootParentId = equipment.id;
    equipmentStore.filterAllPTEquipment(equipment);
  }
};
const clickSubType = equipmentType => {
  state.entity.parentId = equipmentType.id;
  if (equipmentType.NodePTPEquipment) {
    state.entity.rootParentId = equipmentType.NodePTPEquipment.equipmentTId;
  } else {
    if (equipmentType.equipmentTypes)
      state.entity.rootParentId =
        equipmentType.equipmentTypes[0].NodePTPEquipment.equipmentTId;
  }
};

const getParentItems = computed(() => {
  if (state.entity.parentId) {
    return (state.allSubtypeEquipments || []).filter(
      s => s.id === state.entity.parentId
    );
  }

  return !state.editedParent && props.action !== ActionsEnum.create
    ? [state.entity.parent]
    : state.allSubtypeEquipments;
});

const getRootParentItems = computed(() => {
  if (state.entity.parentId) {
    return state.allTypeEquipments.filter(
      s => s.id === state.entity.rootParentId
    );
  }

  return !state.editedParent && props.action !== ActionsEnum.create
    ? [state.entity.rootParent]
    : state.allTypeEquipments;
});

const handleChangeParent = () => {
  state.entity.parentId = !state.editedParent ? 0 : state.entity.parent.id;

  state.entity.rootParentId = !state.editedParent
    ? 0
    : state.entity.rootParent.id;

  if (props.action !== ActionsEnum.create) {
    state.editedParent = !state.editedParent;
  }
  if (!state.editedParent) {
    equipmentStore.getAllEquipmentPType();
  }
};
const checkNameUniq = async () => {
  const hash = sha256(state.entity.name);
  if (
    state.hashObjet[hash] &&
    Object.prototype.hasOwnProperty.call(state.hashObjet, hash)
  ) {
    state.idWithThisName = state.hashObjet[hash];
  } else {
    const result = await equipmentStore.checkNameUniq(state.entity.name);
    state.idWithThisName = Number(result);
    state.hashObjet[hash] = Number(result);
  }
};
const save = async (): Promise<void> => {
  if (!state.entity.parentId) return showMessage('', 'Выберите Подтип', 'w');

  if (state.entity.name.length < 3)
    return showMessage('', 'Наименование должно быть длинее 3-символов', 'w');
  await checkNameUniq();

  console.log('props.action', props.action, state.idWithThisName);

  if (
    state.idWithThisName &&
    (Number(state.entity.id) !== state.idWithThisName ||
      props.action !== ActionsEnum.update)
  )
    return showMessage('', 'Объект с таким наименованием уже существует', 'w');

  if (!state.formData) state.formData = new FormData();

  if (props.action === ActionsEnum.update) {
    state.formData.append('id', state.entity.id);
  }
  state.formData.append('name', state.entity.name);
  state.formData.append('deliveryTime', state.entity.deliveryTime);
  state.formData.append('invNymber', state.entity.invNymber);
  state.formData.append('min_remaining', state.entity.min_remaining);
  state.formData.append('description', state.entity.description);
  state.formData.append('attention', state.entity.attention);
  state.formData.append('parentId', state.entity.parentId);
  state.formData.append('rootParentId', state.entity.rootParentId);
  state.formData.append('typeOperationId', state.entity.typeOperationId);
  state.formData.append(
    'companyIds',
    JSON.stringify(state.entity.providers.map(p => p.id))
  );
  state.formData.append(
    'instrumentIdList',
    JSON.stringify(state.entity.nameInstrument.map(p => p.id))
  );
  state.formData.append('responsible', state.entity.responsible);

  const files = state.entity.documents.map(file => file.id);
  state.formData.append('fileBase', JSON.stringify(files));

  emits('save', state.formData);

  state.formData = null;
};

watch(
  () => entity.value,
  () => {
    state.entity = entity.value;
  }
);

onMounted(async () => {
  if (props.action !== ActionsEnum.create) {
    state.entity = entity.value;
  }

  state.loader = true;
  await usersStore.getAllUsers({ light: true, checkedCache: false });
  defaultOptionResponsible.value = state.getUsers.find(
    val => val.id === state.entity.responsible
  )?.login;

  await equipmentStore.fetchAllEquipmentType();
  await equipmentStore.getAllEquipmentPType();
  await operationStore.getAllTypeOperations();

  defaultOptionOperation.value = state.getTypeOperations.find(
    val => val.id === state.entity.typeOperationId
  )?.name;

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
        width: 100%;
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
    margin-top: 20px;
  }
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

  & button {
    min-height: 40px;
  }
}

.editor__information-attention {
  display: grid;
  grid-auto-flow: column;
  align-items: center;
  align-self: center;
  gap: 10px;
  height: 40px;
  margin: auto 5px 2px;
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

:deep(fieldset.editor__parameters__input .input-yui-kit__input) {
  font-size: 16px;
}

@media (width <= 1662px) {
  .editor__information-attention {
    padding-top: 0;
  }
}
</style>
