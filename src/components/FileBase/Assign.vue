<template>
  <BaseModal
    class="assign"
    position="center"
    :data-testid="props.dataTestid"
    :open="state.openDialog"
    @unmount-close="exitModal()"
  >
    <div
      class="assign__content"
      :data-tour-id="state.openDialog ? 'FileAssign-Main' : undefined"
    >
      <BaseTitle
        class="assign__heading"
        data-testid="Assign-Cross-Span"
        @unmount-support="startThisTour"
      >
        Присвоить
      </BaseTitle>

      <section
        class="assign__section"
        :data-tour-id="state.openDialog ? 'FileAssign-ObjectTypes' : undefined"
      >
        <template v-for="buttonItem of buttons" :key="buttonItem?.testid">
          <button
            v-permission-disabled="{
              resource: buttonItem.permissionResource,
              action: 'attach'
            }"
            :data-testid="`Assign-Button-${buttonItem.testid}`"
            @click="addingFileTo(buttonItem?.testid)"
          >
            <YCard class="assign__card">
              {{ buttonItem.label }}
            </YCard>
          </button>
        </template>
      </section>
    </div>
    <ModalBaseDetal
      data-testid="Assign-ModalBaseDetal"
      :open="state.activePicker === 'addingFileToDetal'"
      @unmount-close="closeModalInformation('addingFileToDetal')"
      @unmount-response-detal="responsDetal"
    />
    <ModalBaseCbed
      data-testid="Assign-ModalBaseCbed"
      :get-one="true"
      :open="state.activePicker === 'addingFileToCbed'"
      @respons-cbed="responsCbed"
      @unmount-close="closeModalInformation('addingFileToCbed')"
    />
    <ModalAllProduct
      data-testid="Assign-ModalAllProduct"
      :open="state.activePicker === 'addingFileToProduct'"
      @close="closeModalInformation('addingFileToProduct')"
      @unmount="responsProduct"
    />
    <ModalBaseEquipment
      class="assign__catalog-modal"
      data-testid="Assign-ModalBaseEquipment"
      :get-one="true"
      :open="state.activePicker === 'addingFileToEquipment'"
      @unmount-close="closeModalInformation('addingFileToEquipment')"
      @unmount-response="responsEquipment"
    />
    <ModalBaseTools
      class="assign__catalog-modal"
      data-testid="Assign-ModalBaseTools"
      get-one
      :open="state.activePicker === 'addingFileToTools'"
      :type-instrument="1"
      @unmount-close="closeModalInformation('addingFileToTools')"
      @unmount-response="responsTools"
    />
    <ModalBaseMaterial
      data-testid="Assign-ModalBaseMaterial"
      :get-one-material="true"
      :open="state.activePicker === 'addingFileToMaterial'"
      @respons-material="responsMaterials"
      @unmount="closeModalInformation('addingFileToMaterial')"
    />
    <ModalListCompany
      data-testid="Assign-ModalListCompany"
      :default-companies="files?.companies"
      :open="state.activePicker === 'addingFileToCompany'"
      @change="responsCompany"
      @unmount="closeModalInformation('addingFileToCompany')"
    />
    <ModalBaseInventary
      class="assign__catalog-modal"
      data-testid="Assign-ModalBaseInventary"
      :get-one="true"
      :open="state.activePicker === 'addingFileToInventary'"
      @unmount-close="closeModalInformation('addingFileToInventary')"
      @unmount-response="responsInventary"
    />
    <ModalUsersList
      data-testid="Assign-ModalUsersList"
      :open-modal="state.activePicker === 'addingFileToUser'"
      :users-list="files?.users?.map(item => item.id)"
      @close="closeModalInformation('addingFileToUser')"
      @unmount="responsUser"
    />
  </BaseModal>
</template>
<script setup lang="ts">
import { defineAsyncComponent, reactive, watch } from 'vue';
import { showMessage } from '@/utils/';

import { useAssignButtons } from '@/extensions/items/use-assign';
import { useTour } from '@/extensions/use-tour';

import {
  type ModelCbed,
  type ModelDetal,
  type ModelEquipment,
  type ModelInstrument,
  type ModelInventary,
  type ModelProduct,
  type ModelCompany,
  type ModelUser,
  type ModelMaterial,
  type ModelDocuments,
  type AttachDocumentToEntityDtoType,
  ModuleIncludeForDocumentEnum
} from '@pksep/zod-shared';
import type {
  IAssignEmit,
  IAssignProps
} from '@/components/FileBase/interfaces/interfaces';
import useDocuments from '@/api/documents';
import { isClientError } from '@pksep/reqi';
import BaseModal from '@/UI/Modal/BaseModal.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import { fileAssignTour } from './assign.tour';

const ModalBaseDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalBaseDetal.vue')
);
const ModalBaseCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalBaseCbed.vue')
);
const ModalBaseTools = defineAsyncComponent(
  () => import('@/components/Instrument/ModalBaseTool.vue')
);
const ModalUsersList = defineAsyncComponent(
  () => import('@/components/Users/ModalListUser.vue')
);
const ModalBaseInventary = defineAsyncComponent(
  () => import('@/components/Inventary/ModalBaseInventary.vue')
);
const ModalBaseEquipment = defineAsyncComponent(
  () => import('@/components/Equipment/ModalBaseEquipment.vue')
);
const ModalBaseMaterial = defineAsyncComponent(
  () => import('@/components/Materials/ModalBaseMaterial.vue')
);
const ModalAllProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalAllProduct.vue')
);
const ModalListCompany = defineAsyncComponent(
  () => import('@/components/Company/ModalListCompany.vue')
);

const { attachFileByIdToEntity: attachFileRequest } = useDocuments();

const props = withDefaults(defineProps<IAssignProps>(), { open: false });

const emits = defineEmits<IAssignEmit>();
const { startThisTour } = useTour('file-assign', fileAssignTour);

/** Сообщает карточке о принадлежности только после успешного серверного присвоения. */
const attachFileByIdToEntity = async (
  data: AttachDocumentToEntityDtoType
): Promise<ModelDocuments[] | null> => {
  const documents = await attachFileRequest(data);

  // Сохраняем прежние сценарии выбора, порядок запросов и обработку их ошибок.
  for (const document of documents ?? []) {
    if (document.id != null) emits('attached', document.id);
  }

  return documents;
};

type AssignableDocument = ModelDocuments & {
  companies: ModelCompany[];
  users: ModelUser[];
};

const files = defineModel<AssignableDocument | null>();

const state = reactive({
  openDialog: false,
  activePicker: null as string | null
});

let opening = 0;

/** Открывает окно выбора нужного справочника для текущего файла. */
const addingFileTo = (key: string): void => {
  state.activePicker = key;
};

const buttons = useAssignButtons();

const messageTest = 'Файл успешно прикреплен';

const isEqualItems = (arr1: any[], arr2: any[]): boolean => {
  const set = new Set(arr1.map(item => item.id));
  return arr2.some(item1 => set.has(item1.id));
};

const isEqualItem = (arr1: any[], findItem): boolean => {
  if (Array.isArray(arr1)) return arr1.some(item => (item.id = findItem.id));
  return false;
};

const responsDetal = async (detals: ModelDetal[]): Promise<void> => {
  if (!detals || !files.value?.id) return;

  const currentOpening = opening;
  if (isEqualItems(detals, files.value.detals)) {
    showMessage('', 'Документ уже прикреплен к детали(-ям)', 'i');
    exitModal();
    return;
  }

  const promises = [];

  for (const entity of detals) {
    const func = async (): Promise<void> => {
      files.value.detals.push(entity);
      try {
        await attachFileByIdToEntity({
          idEntity: entity.id,
          idDocument: files.value?.id,
          typeEntity: ModuleIncludeForDocumentEnum.detal
        });

        showMessage('', messageTest, 's');
      } catch (error) {
        if (isClientError(error)) {
          showMessage('', error.message, 'e');
          return;
        }

        throw error;
      }
    };

    promises.push(func());
  }

  await Promise.all(promises);
  exitModal(currentOpening);
};

const responsCbed = async (cbeds: ModelCbed[]): Promise<void> => {
  if (!cbeds || !files.value?.id) return;

  const currentOpening = opening;
  if (isEqualItems(cbeds, files.value.cbeds)) {
    showMessage('', 'Документ уже прикреплен к сборке(-ам)', 'i');
    exitModal();
    return;
  }

  const promises = [];

  for (const entity of cbeds) {
    const promiseFuncGetUnit = async (): Promise<void> => {
      try {
        await attachFileByIdToEntity({
          idEntity: entity.id,
          idDocument: files.value?.id,
          typeEntity: ModuleIncludeForDocumentEnum.cbed
        });

        showMessage('', messageTest, 's');
      } catch (error) {
        if (isClientError(error)) {
          showMessage('', error.message, 'e');
          return;
        }

        throw error;
      }
    };

    promises.push(promiseFuncGetUnit());

    files.value.cbeds.push(entity);
  }

  await Promise.all(promises);
  exitModal(currentOpening);
};

const responsProduct = async (product: ModelProduct): Promise<void> => {
  closeModalInformation('addingFileToProduct');
  if (!product || !files.value?.id) return;

  const currentOpening = opening;
  if (isEqualItem(files.value.products, product)) {
    showMessage('', 'Документ уже прикреплен к изделию(-ям)', 'i');
    exitModal();
    return;
  }
  files.value.products.push(product);

  try {
    await attachFileByIdToEntity({
      idEntity: product.id,
      idDocument: files.value?.id,
      typeEntity: ModuleIncludeForDocumentEnum.product
    });

    showMessage('', messageTest, 's');
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  }

  exitModal(currentOpening);
};

const responsEquipment = async (eq: ModelEquipment[]): Promise<void> => {
  if (!eq || !files.value?.id) return;

  const currentOpening = opening;
  if (isEqualItem(files.value.equipments, eq[0])) {
    showMessage('', 'Документ уже прикреплен к оборудованию(-ям)', 'i');
    exitModal();
    return;
  }
  files.value.equipments.push(eq[0]);

  try {
    await attachFileByIdToEntity({
      idDocument: files.value?.id,
      idEntity: eq[0].id,
      typeEntity: ModuleIncludeForDocumentEnum.equipment
    });

    showMessage('', messageTest, 's');
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }

  exitModal(currentOpening);
};

const responsTools = async (instruments: ModelInstrument[]): Promise<void> => {
  if (!instruments || !files.value?.id) return;

  const currentOpening = opening;
  const document = files.value;

  if (isEqualItem(document.instrument, instruments[0])) {
    showMessage('', 'Документ уже прикреплен к интсрументу', 'i');
    exitModal();
    return;
  }

  try {
    const documentInsturment = await attachFileByIdToEntity({
      idDocument: files.value?.id,
      idEntity: instruments[0].id,
      typeEntity: ModuleIncludeForDocumentEnum.instrument
    });
    if (documentInsturment.length && documentInsturment[0]?.id) {
      document.instrument = [
        { ...documentInsturment[0].instrument, name: instruments[0].name }
      ];

      showMessage('', messageTest, 's');
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
  exitModal(currentOpening);
};

/** Дожидается сохранения связей с материалами перед закрытием формы. */
const responsMaterials = async (materials: ModelMaterial[]): Promise<void> => {
  if (!materials || !files.value?.id) return;

  const currentOpening = opening;
  if (isEqualItems(materials, files.value.materials)) {
    exitModal();
    return;
  }

  const promises = [];

  for (const entity of materials) {
    files.value.materials.push(entity);

    const func = async (): Promise<void> => {
      try {
        await attachFileByIdToEntity({
          idDocument: files.value?.id,
          idEntity: entity.id,
          typeEntity: ModuleIncludeForDocumentEnum.material
        });
        showMessage('', messageTest, 's');
      } catch (error) {
        if (isClientError(error)) {
          showMessage('', error.message, 'e');
          return;
        }

        throw error;
      }
    };

    promises.push(func());
  }

  await Promise.all(promises);

  exitModal(currentOpening);
};

const responsCompany = async (companies: ModelCompany[]): Promise<void> => {
  if (!companies || !files.value?.id) return;

  const currentOpening = opening;
  if (isEqualItems(companies, files.value.companies)) {
    showMessage('', 'Документ уже прикреплен к компании(-ям)', 'i');
    exitModal();
    return;
  }

  const promises = [];

  for (const entity of companies) {
    files.value.companies.push(entity);
    const func = async (): Promise<void> => {
      await attachFileByIdToEntity({
        idDocument: files.value?.id,
        idEntity: entity.id,
        typeEntity: ModuleIncludeForDocumentEnum.company
      });

      showMessage('', messageTest, 's');
    };

    promises.push(func());
  }

  await Promise.all(promises);
  exitModal(currentOpening);
};

const responsInventary = async (inventary: ModelInventary[]): Promise<void> => {
  if (!inventary || !files.value?.id) return;

  const currentOpening = opening;
  if (isEqualItem(files.value.inventary, inventary[0])) {
    showMessage('', 'Документ уже прикреплен к инвентарю(-ям)', 'i');
    exitModal();
    return;
  }
  files.value.inventary.push(inventary[0]);
  try {
    await attachFileByIdToEntity({
      idEntity: inventary[0].id,
      idDocument: files.value?.id,
      typeEntity: ModuleIncludeForDocumentEnum.inventary
    });

    showMessage('', messageTest, 's');
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
  exitModal(currentOpening);
};

/** Завершает форму после подтверждения всех связей с пользователями сервером. */
const responsUser = async (users: ModelUser[]): Promise<void> => {
  if (!users || !files.value?.id) return;

  const currentOpening = opening;
  if (isEqualItems(users, files.value.users)) {
    showMessage('', 'Документ уже прикреплен к пользователю(-ям)', 'i');
    exitModal();
    return;
  }

  const promises = [];

  for (const entity of users) {
    files.value.users.push(entity);

    const func = async (): Promise<void> => {
      try {
        await attachFileByIdToEntity({
          idEntity: entity.id,
          idDocument: files.value?.id,
          typeEntity: ModuleIncludeForDocumentEnum.user
        });

        showMessage('', messageTest, 's');
      } catch (error) {
        if (isClientError(error)) {
          showMessage('', error.message, 'e');
          return;
        }

        throw error;
      }
    };

    promises.push(func());
  }

  await Promise.all(promises);
  exitModal(currentOpening);
};

/** Закрывает только то открытие окна, из которого началось присвоение. */
const exitModal = (currentOpening = opening): void => {
  // Ответ на предыдущий запрос может прийти уже после повторного открытия.
  if (!state.openDialog || currentOpening !== opening) return;

  state.activePicker = null;
  state.openDialog = false;
  emits('close', false);
};

/** Возвращает пользователя к списку вариантов присвоения. */
const closeModalInformation = (key: string): void => {
  // События других окон не должны сбрасывать текущий выбор.
  if (state.activePicker === key) state.activePicker = null;
};

watch(
  [() => props.open, () => files.value?.id],
  ([isOpen, documentId]): void => {
    // Каждое открытие или смена файла начинает отдельный выбор.
    opening += 1;
    state.activePicker = null;
    state.openDialog = isOpen && Boolean(documentId);
  },
  { immediate: true }
);
</script>

<style scoped>
.assign__heading {
  --base-title-font-size: 20px;
  justify-content: center;
}

.assign {
  padding: 20px;
  background-color: var(--surface-main-modal);
}

/* Нижние панели окон выбора используют общий токен в сценарии присвоения. */
.assign :deep(.base-modal__section-button-return) {
  background-color: var(--surface-input-primary);
}

.assign__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.assign__catalog-modal {
  width: min(1540px, 100vw);
}

.assign__section {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  justify-content: center;
  align-items: center;
  column-gap: 40px;
  row-gap: 10px;
}

button.assign__section-button {
  color: var(--text-primary);
  background: var(--surface-overlay);
  font-size: 16px;
  padding: 1.3125em 1.875em;
  border: 0.5px solid;
  border-color: transparent;
  text-align: left;
  border-radius: 15px;
  height: 3.75rem;
  box-shadow: 0px 4px 9.8px 0px #0000000d;
  transition: all 0.3s ease;
  &:hover,
  &.active,
  &:focus-visible {
    border-color: var(--border-hover);
  }
  &:focus-visible,
  &.active {
    border-width: 1px;
  }
}

.assign .assign__card {
  height: 60px;
  width: 400px;
  text-align: left;
  justify-content: left;
  font-size: 16px;
}
</style>
