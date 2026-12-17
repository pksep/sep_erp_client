<template>
  <BasePage class="editor" :data-testid>
    <template #title>
      {{ props.title }}
    </template>

    <template #default>
      <div class="editor__layout" :data-testid="`${dataTestid}-Layout`">
        <div class="editor__left" :data-testid="`${dataTestid}-Layout-left`">
          <section
            class="editor__information"
            :data-testid="`${dataTestid}-Layout-Left-Information`"
          >
            <div
              class="editor__information-top"
              :data-testid="`${dataTestid}-Layout-Left-Information-Top`"
            >
              <div
                class="editor__information-inputs"
                :data-testid="`${dataTestid}-Layout-Left-Information-Inputs`"
              >
                <span
                  :data-testid="`${dataTestid}-Layout-Left-Information-Inputs-Name`"
                  >Наименование:
                </span>

                <YInput
                  v-model="state.entity.name"
                  class="secondary editor__information-input"
                  data-tour-id="CreatorEquipment-Field-VvediteNaimenovanie-1"
                  placeholder="Введите наименование"
                  :data-testid="`${dataTestid}-Layout-Left-Information-Inputs-InputName`"
                />

                <div
                  class="editor__information-attention"
                  :data-testid="`${dataTestid}-Layout-Left-Information-Attention`"
                >
                  <YButton
                    data-tour-id="CreatorEquipment-Button-IstoriyaIzmenenii-1"
                    type="outline"
                    :data-testid="`${dataTestid}-Layout-Left-Information-ButtonHistory`"
                    :disabled="props.action !== ActionsEnum.update"
                    @click="state.modals.historyModal = true"
                    >История изменений</YButton
                  >

                  <label
                    class="editor__information-attention__label"
                    for="attention"
                    :data-testid="`${dataTestid}-Layout-Left-Information-Attention-Label`"
                  >
                    Выделить в поиске
                  </label>

                  <YCheckbox
                    id="attention"
                    v-model="state.entity.attention"
                    data-tour-id="CreatorEquipment-Checkbox-VydelitVPoiske-1"
                    size="big"
                    :data-testid="`${dataTestid}-Layout-Left-Information-Attention-Checkbox`"
                  />
                </div>
              </div>
              <div class="editor__equipment-preview">
                <button
                  aria-label="Выбрать превью оборудования"
                  class="editor__equipment-preview-select"
                  data-testid="Equipment-SelectPreview"
                  title="Выбрать превью"
                  type="button"
                  @click="state.modals.previewModal = true"
                >
                  <svg
                    v-if="state.entity.previewKind !== null"
                    aria-hidden="true"
                    class="editor__equipment-preview-image"
                    preserveAspectRatio="xMidYMid meet"
                    viewBox="-65 -75 130 130"
                  >
                    <EquipmentMachine :kind="displayPreview" />
                  </svg>
                  <span
                    class="editor__equipment-preview-change"
                    :class="{ 'is-empty': state.entity.previewKind === null }"
                  >
                    <YIcon
                      aria-hidden="true"
                      height="24"
                      name="refresh"
                      width="24"
                    />
                  </span>
                </button>
                <button
                  v-if="state.entity.previewKind !== null"
                  aria-label="Удалить превью оборудования"
                  class="editor__equipment-preview-remove"
                  data-testid="Equipment-RemovePreview"
                  title="Удалить превью"
                  type="button"
                  @click.stop="selectPreview(null)"
                >
                  <YIcon
                    aria-hidden="true"
                    height="16"
                    name="cross-small"
                    width="16"
                  />
                </button>
              </div>
            </div>
          </section>

          <section
            class="editor__specification"
            :data-testid="`${dataTestid}-Layout-Left-Specification`"
          >
            <div
              class="editor__specification__header"
              :data-testid="`${dataTestid}-Layout-Left-Specification-Header`"
            >
              <h3
                class="editor__headings"
                :data-testid="`${dataTestid}-Layout-Left-Specification-Header-Headings`"
              >
                Выбор типа и подтипа
              </h3>

              <YButton
                data-tour-id="CreatorEquipment-Button-Izmenit-2"
                size="small"
                type="secondary"
                :data-testid="`${dataTestid}-Layout-Left-Specification-Header-Button`"
                :disabled="!state.entity.parentId && !state.editedParent"
                @click="handleChangeParent"
              >
                {{ !state.editedParent ? 'Изменить' : 'Сбросить' }}
              </YButton>
            </div>

            <div>
              <DynamicComponentTableNew
                class="creator-equipment__table"
                tour-id-prefix="CreatorEquipment-Type"
                :data-testid="`${dataTestid}-Layout-Left-Specification-DynamicComponentTableNewType`"
                :items="getRootParentItems"
                :selected-item-id="state.entity.rootParentId"
                :title="'Тип (инструмента или оснастки)'"
                @clickMat="clickType"
                @search="serhType"
              />

              <DynamicComponentTableNew
                class="creator-equipment__table"
                tour-id-prefix="CreatorEquipment-Subtype"
                :data-testid="`${dataTestid}-Layout-Left-Specification-DynamicComponentTableNewSubtype`"
                :items="getParentItems"
                :selected-item-id="state.entity.parentId"
                :title="'Подтип'"
                @clickMat="clickSubType"
                @search="serhPType"
              />
            </div>
          </section>

          <section
            class="editor__additional"
            :data-testid="`${dataTestid}-Layout-Left-Additional`"
          >
            <div
              class="editor__parameters"
              data-tour-id="CreatorEquipment-Parameters"
              :data-testid="`${dataTestid}-Layout-Left-Additional-Parameters`"
            >
              <h3
                class="editor__headings"
                :data-testid="`${dataTestid}-Layout-Left-Additional-Parameters-Headings`"
              >
                Параметры
              </h3>

              <div
                class="editor__information-responsible"
                :data-testid="`${dataTestid}-Layout-Left-Additional-Parameters-Responsible`"
              >
                <span
                  :data-testid="`${dataTestid}-Layout-Left-Additional-Parameters-Responsible-Label`"
                >
                  Ответственный:
                </span>

                <YBaseFilter
                  v-model="defaultOptionResponsible"
                  class="editor__information-responsible"
                  data-tour-id="CreatorEquipment-Filter-Otvetstvennyi-1"
                  default-option="Не выбран"
                  title="Ответственный:"
                  is-posible-to-clear
                  is-search
                  :data-testid="`${dataTestid}-Layout-Left-Additional-Parameters-Responsible-SelectFilter`"
                  :options="unwrapTitle(state.getUsers)"
                  @change="filterUsers"
                />
              </div>

              <div
                class="editor__information-responsible"
                :data-testid="`${dataTestid}-Layout-Left-Additional-Parameters-Operation`"
              >
                <span
                  :data-testid="`${dataTestid}-Layout-Left-Additional-Parameters-Operation-Label`"
                >
                  Тип операции:
                </span>

                <YBaseFilter
                  v-model="defaultOptionOperation"
                  class="editor__information-responsible"
                  data-tour-id="CreatorEquipment-Filter-TipOperacii-2"
                  default-option="Не выбран"
                  title="Тип операции:"
                  is-posible-to-clear
                  is-search
                  :data-testid="`${dataTestid}-Layout-Left-Additional-Parameters-Operation-SelectFilter`"
                  :options="unwrapTitleOperations(state.accessedTypeOperation)"
                  @change="handleSelect"
                />
              </div>

              <div>
                <label for="equipment-is-cnc">С ЧПУ</label>

                <YCheckbox
                  id="equipment-is-cnc"
                  v-model="state.entity.isCnc"
                  data-tour-id="CreatorEquipment-Checkbox-IsCnc"
                  data-testid="CreatorEquipment-IsCnc"
                  size="big"
                />
              </div>

              <div
                class="editor__parameters__input"
                :data-testid="`${dataTestid}-Layout-Left-Additional-Parameters-DeliveryTime`"
              >
                <span
                  :data-testid="`${dataTestid}-Layout-Left-Additional-Parameters-DeliveryTime-Label`"
                >
                  Срок поставки в днях:
                </span>

                <YInputNumber
                  v-model="state.entity.deliveryTime"
                  class="editor__parameter-number secondary"
                  data-tour-id="CreatorEquipment-Field-SrokPostavki-3"
                  :data-testid="`${dataTestid}-Layout-Left-Additional-Parameters-DeliveryTime-Input`"
                  :min="0"
                />
              </div>

              <div
                class="editor__parameters__input"
                :data-testid="`${dataTestid}-Layout-Left-Additional-Parameters-InvNymber`"
              >
                <span
                  :data-testid="`${dataTestid}-Layout-Left-Additional-Parameters-InvNymber-Label`"
                >
                  Инвентарный номер:
                </span>

                <YInputNumber
                  v-model="state.entity.invNymber"
                  class="editor__parameter-number secondary"
                  data-tour-id="CreatorEquipment-Field-InventarnyiNomer-4"
                  :data-testid="`${dataTestid}-Layout-Left-Additional-Parameters-InvNymber-Input`"
                  :min="0"
                />
              </div>
            </div>

            <div
              class="editor__providers"
              :data-testid="`${dataTestid}-Layout-Left-Additional-Providers`"
            >
              <h3
                class="editor__headings"
                :data-testid="`${dataTestid}-Layout-Left-Additional-Providers-Headings`"
              >
                Поставщики
              </h3>

              <AttachProvidersComponent
                v-model="state.entity.providers"
                editable
                :data-testid="`${dataTestid}-Layout-Left-Additional-Providers-AttachProviders`"
              />
            </div>

            <div
              class="editor__providers"
              :data-testid="`${dataTestid}-Layout-Left-Additional-Providers`"
            >
              <h3
                class="editor__headings"
                :data-testid="`${dataTestid}-Layout-Left-Additional-Providers-Headings`"
              >
                Привязанный инструмент или оснастка
              </h3>

              <AttachInstrumentComponent
                v-model="state.entity.nameInstrument"
                editable
                :data-testid="`${dataTestid}-Layout-Left-Additional-Providers-AttachInstrument`"
              />
            </div>
          </section>
        </div>

        <div class="editor__right" :data-testid="`${dataTestid}-Layout-Right`">
          <section
            class="editor__description"
            :data-testid="`${dataTestid}-Layout-Right-Description`"
          >
            <h3
              class="editor__description-headings"
              :data-testid="`${dataTestid}-Layout-Right-Description-Headings`"
            >
              Описание / Примечание
            </h3>

            <YTextarea
              v-model.trim="state.entity.description"
              class="initial editor__description-textarea"
              data-tour-id="CreatorEquipment-Field-VvediteOpisaniePrimechanie-2"
              maxlength="250"
              placeholder="Введите описание / примечание"
              :data-testid="`${dataTestid}-Layout-Right-Description-Textarea`"
            />
          </section>

          <section
            class="editor__media"
            data-tour-id="CreatorEquipment-Media"
            :data-testid="`${dataTestid}-Layout-Right-Media`"
          >
            <h3
              class="editor__description-headings"
              :data-testid="`${dataTestid}-Layout-Right-Media-Headings`"
            >
              Медиа файлы
            </h3>

            <AttachFileComponent
              v-model="state.entity.documents"
              permission-resource="files.attachments.equipment"
              editable
              :data-testid="`${dataTestid}-Layout-Right-Media-AttachFile`"
            />
          </section>
        </div>
      </div>

      <ButtonSaveAndCancel
        exit-path="baseequipment"
        route-name="equipment-edit"
        :action="props.action"
        :data-testid="`${dataTestid}-Buttons`"
        :name="state.entity.name"
        :type="props.is"
        @save="save"
      />

      <ModalBaseFiles
        v-if="state.modals.fileModal"
        permission-resource="files.attachments.equipment"
        :data-testid="`${dataTestid}-ModalBaseFiles`"
        :fileArrModal="state.entity.documents"
        :search="state.entity.designation"
        @close="closeFileModal"
        @unmount="unmountFileModal"
      />

      <Loader v-if="state.loader" />
      <ModalEquipmentPreview
        :open="state.modals.previewModal"
        :value="state.entity.previewKind ?? 'generic'"
        @close="state.modals.previewModal = false"
        @select="selectPreview"
      />
      <ModalHistoryAction
        :data-testid="`${dataTestid}-ModalHistoryAction`"
        :entity-id="state.entity.id"
        :name="state.historyActionName"
        :open="state.modals.historyModal"
        :type="props.is"
        @unmount-close="state.modals.historyModal = false"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { showMessage } from '@/utils';
import { getFileReadUrl } from '@/utils/file-source';
import { ModelEquipment, ModelUser, ModelOperation } from '@pksep/zod-shared';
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
import { IOption } from '@/components/interface';
import EquipmentMachine from '@/components/Equipment/EquipmentMachine.vue';
import ModalEquipmentPreview from '@/components/Equipment/ModalEquipmentPreview.vue';
import { resolveEquipmentPreview } from '@/components/Equipment/equipment-preview';
import type { EquipmentPreviewKind } from '@pksep/zod-shared/dist/equipment/schemas/equipment-preview.schema';

const usersStore = useUsersStore();
const operationStore = useOperationStore();

const props = withDefaults(defineProps<ICreatorProps>(), {
  dataTestid: 'CreatorEquipment'
});
const equipmentStore = useEquipmentStore();

const state = reactive({
  formData: null,
  entity: {
    id: 0,
    name: '',
    previewKind: 'generic' as EquipmentPreviewKind | null,
    parentId: 0,
    rootParentId: 0,
    deliveryTime: 0,
    invNymber: '',
    min_remaining: '',
    description: '',
    attention: false,
    isCnc: false,
    documents: [],
    designation: '',
    responsible: 0,
    providers: [],
    nameInstrument: [],
    parent: null,
    rootParent: null,
    typeOperationId: []
  },
  hashObjet: {},
  loader: false,
  idWithThisName: -1,
  allTypeEquipments: computed(() => equipmentStore.allEquipmentType),
  allSubtypeEquipments: computed(() => equipmentStore.allEquipmentSubtype),
  modals: {
    fileModal: false,
    showProvider: false,
    historyModal: false,
    previewModal: false
  },
  accessedTypeOperation: [],
  editedParent: false,
  getUsers: computed(() => usersStore.getUsers),
  getTypeOperations: computed(() => operationStore.getTypeOperations),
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
const defaultOptionOperation = ref([]);

const displayPreview = computed<EquipmentPreviewKind>(() =>
  resolveEquipmentPreview(
    state.entity.previewKind,
    state.getTypeOperations
      .filter(operation => state.entity.typeOperationId?.includes(operation.id))
      .map(operation => operation.name)
  )
);

/** Выбор меняет только форму; общую карточку записывает штатное сохранение оборудования. */
const selectPreview = (kind: EquipmentPreviewKind | null): void => {
  state.entity.previewKind = kind;
};

const entity = defineModel();

const unmountFileModal = (res): void => {
  if (res)
    state.entity.documents = res.map(file => ({
      ...file,
      path: getFileReadUrl(file.path)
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

const handleSelect = (selectedName: number): void => {
  const typeOperation = state.getTypeOperations.find(
    t => t.id === selectedName
  );

  if (typeOperation)
    defaultOptionOperation.value = defaultOptionOperation.value?.length
      ? [...defaultOptionOperation.value, typeOperation.id]
      : [typeOperation.id];

  state.entity.typeOperationId = JSON.parse(
    JSON.stringify(defaultOptionOperation.value)
  );
};

const unwrapTitle = (objectItems: ModelUser[]): OptionsObject[] =>
  objectItems.map(item => ({ key: item.login, value: item.initial }));

const unwrapTitleOperations = (
  objectItems: ModelOperation[]
): IOption<number>[] =>
  objectItems.map(item => ({ key: item.id, value: item.name }));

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
  state.formData.append(
    'previewKind',
    state.entity.previewKind === null ? 'null' : state.entity.previewKind
  );
  state.formData.append('deliveryTime', state.entity.deliveryTime);
  state.formData.append('invNymber', state.entity.invNymber);
  state.formData.append('min_remaining', state.entity.min_remaining);
  state.formData.append('description', state.entity.description);
  state.formData.append('attention', state.entity.attention);
  state.formData.append('isCnc', String(state.entity.isCnc));
  state.formData.append('parentId', state.entity.parentId);
  state.formData.append('rootParentId', state.entity.rootParentId);
  if (state.entity.typeOperationId && state.entity.typeOperationId.length) {
    state.formData.append(
      'typeOperationIds',
      JSON.stringify(state.entity.typeOperationId)
    );
  }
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

  await Promise.all([
    equipmentStore.fetchAllEquipmentType(),
    equipmentStore.getAllEquipmentPType(),
    operationStore.getAllTypeOperations()
  ]);

  if (state.entity.typeOperations?.length) {
    const typeOperationIds = state.entity.typeOperations.map(type => type.id);

    defaultOptionOperation.value = typeOperationIds;
    state.entity.typeOperationId = typeOperationIds;
  }

  state.accessedTypeOperation = JSON.parse(
    JSON.stringify(state.getTypeOperations)
  );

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
  background: var(--surface-overlay);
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

      & > :is(span, label) {
        font-size: 16px;
        font-weight: 400;
        line-height: 19.36px;
        color: var(--text-secondary);
      }

      & .editor__parameter-number {
        flex: 0 0 132px;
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

  background: var(--surface-overlay);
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
        margin-top: 10px;
        & :deep(.input-yui-kit__input) {
          border: inherit;
          border-radius: 0;
        }
      }
    }

    .editor__media {
      margin-top: 20px;
      display: grid;
      align-content: start;
      padding: 15px;
      background: var(--surface-overlay);
      min-height: 60vh;
    }
  }
}

.editor__information {
  grid-column: 1 / span 2;
  display: grid;
  row-gap: 15px;
  padding: 20px;
  background: var(--surface-overlay);
}

.editor__information-top {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: stretch;
  gap: 15px;
}
.editor__equipment-preview {
  position: relative;
  width: 144px;
  min-height: 132px;
  margin-left: auto;
}
.editor__equipment-preview-select {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  cursor: pointer;
}
.editor__equipment-preview-image {
  display: block;
  width: 100%;
  height: 100%;
}
.editor__equipment-preview-change {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  background: color-mix(in srgb, var(--surface-overlay) 45%, transparent);
  color: var(--primary-color);
  opacity: 0;
  transition: opacity 0.15s;
}
.editor__equipment-preview:hover .editor__equipment-preview-change,
.editor__equipment-preview:focus-within .editor__equipment-preview-change,
.editor__equipment-preview-change.is-empty {
  opacity: 1;
}
.editor__equipment-preview-remove {
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid var(--border-table);
  border-radius: 4px;
  background: var(--surface-overlay);
  color: var(--text-secondary);
  cursor: pointer;
}
.editor__equipment-preview-remove:hover {
  color: var(--primary-color);
  border-color: var(--primary-color);
}
.editor__equipment-preview-select:focus-visible,
.editor__equipment-preview-remove:focus-visible {
  outline: 2px solid var(--primary-color);
  outline-offset: 2px;
}

.editor__information-attention {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  min-height: 40px;
}

.editor__information-attention__label {
  font-size: 16px;
  color: var(--text-primary);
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
  width: 520px;
  max-width: 100%;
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

.editor__parameter-number {
  box-shadow: inset 0 0 0 1px var(--border-table);

  &:focus-within {
    box-shadow: inset 0 0 0 1px var(--border-hover);
  }

  & :deep(.input-yui-kit__input) {
    font-size: 16px;
  }
}

@media (width <= 1662px) {
  .editor__information-attention {
    padding-top: 0;
  }
}

.creator-equipment__table :deep(.table-yui-kit) {
  height: calc(100vh - 466px);
}
</style>
