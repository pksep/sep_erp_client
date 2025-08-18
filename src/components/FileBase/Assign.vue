<template>
  <YDialog
    v-if="state.hasAcess"
    class="assign"
    :open="state.openDialog"
    :data-testid="props.dataTestid"
    @close="exitModal"
  >
    <h3 class="assign__heading" data-testid="Assign-Cross-Span">Присвоить</h3>
    <section class="assign__section">
      <template v-for="buttonItem of buttons" :key="buttonItem?.testid">
        <button
          :data-testid="`Assign-Button-${buttonItem.testid}`"
          :class="[
            'assign__section-button',
            {
              active: state.show[buttonItem?.testid]
            }
          ]"
          @click="addingFileTo(buttonItem?.testid)"
        >
          {{ buttonItem.label }}
        </button>
      </template>
    </section>
    <ModalBaseDetal
      v-if="state.show['addingFileToDetal']"
      @unmount-response-detal="responsDetal"
      @unmount="state.show['addingFileToDetal'] = false"
      :data-testid="`Assign-ModalBaseDetal${state.key['addingFileToDetal']}`"
    />
    <ModalBaseCbed
      v-if="state.show['addingFileToCbed']"
      :get_one="true"
      @respons-cbed="responsCbed"
      @unmount="state.show['addingFileToCbed'] = false"
      :data-testid="`Assign-ModalBaseCbed${state.key['addingFileToCbed']}`"
    />
    <ModalAllProduct
      :open="state.show['addingFileToProduct']"
      :data-testid="`Assign-ModalAllProduct${state.key['addingFileToProduct']}`"
      @unmount="responsProduct"
      @close="state.show['addingFileToProduct'] = false"
    />
    <ModalBaseEquipment
      :key="state.key['addingFileToEquipment']"
      v-if="state.show['addingFileToEquipment']"
      @unmount="responsEquipment"
      :get_one="true"
      :data-testid="`Assign-ModalBaseEquipment${state.key['addingFileToEquipment']}`"
    />
    <BaseTools
      :key="state.key['addingFileToTools']"
      v-if="state.show['addingFileToTools']"
      @unmount="responsTools"
      :get_one="true"
      :listInstrument="[]"
      :type-instrument="1"
      :data-testid="`Assign-BaseTools${state.key['addingFileToTools']}`"
    />
    <ModalBaseMaterial
      v-if="state.show['addingFileToMaterial']"
      @respons-material="responsMaterials"
      @unmount="state.show['addingFileToMaterial'] = false"
      :get-one-material="true"
      :data-testid="`Assign-ModalBaseMaterial${state.key['addingFileToMaterial']}`"
    />
    <ModalListCompany
      v-if="state.show['addingFileToCompany']"
      @change="responsCompany"
      @unmount="state.show['addingFileToCompany'] = false"
      :default-companies="state.files['companies']"
      :data-testid="`Assign-ModalListCompany${state.key['addingFileToCompany']}`"
    />
    <ModalBaseInventary
      :key="state.key['addingFileToInventary']"
      v-if="state.show['addingFileToInventary']"
      @unmount="responsInventary"
      :get_one="true"
      :data-testid="`Assign-ModalBaseInventary${state.key['addingFileToInventary']}`"
    />
    <ModalUsersList
      v-if="state.show['addingFileToUser']"
      :open-modal="state.show['addingFileToUser']"
      :users-list="state.files['users']?.map(item => item.id)"
      @unmount="responsUser"
      @close="state.show['addingFileToUser'] = false"
      :data-testid="`Assign-ModalUsersList${state.key['addingFileToUser']}`"
    />
  </YDialog>
</template>
<script setup lang="ts">
import { computed, onBeforeMount, onMounted, reactive, watch } from 'vue';
import { random } from 'lodash';
import { showMessage } from '@/utils/';

import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useEquipmentStore } from '@/stores/equipment';
import { useFilesStore } from '@/stores/files';
import { useInstrumentStore } from '@/stores/instrument';
import { useInventaryStore } from '@/stores/inventary';
import { useUsersStore } from '@/stores/users';
import { useCompanyStore } from '@/stores/company';
import { useAssignButtons } from '@/extensions/items/use-assign';

import ModalBaseCbed from '@/components/CbEd/ModalBaseCbed.vue';
import BaseTools from '@/components/Instrument/ModalBaseTool.vue';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import ModalBaseDetal from '@/components/BaseDetal/ModalBaseDetal.vue';
import ModalBaseInventary from '@/components/Inventary/ModalBaseInventary.vue';
import ModalBaseEquipment from '@/components/Equipment/ModalBaseEquipment.vue';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial.vue';
import ModalAllProduct from '@/components/BaseProduct/ModalAllProduct.vue';
import ModalListCompany from '@/components/Company/ModalListCompany.vue';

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
  ModuleIncludeForDocumentEnum
} from '@sep-erp-server/zod-shared';
import type { IAssignProps } from '@/components/FileBase/interfaces/interfaces';

const usersStore = useUsersStore();
const inventaryStore = useInventaryStore();
const instrumentStore = useInstrumentStore();
const filesStore = useFilesStore();
const equipmentStore = useEquipmentStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const materialStore = useMaterialStore();
const authStore = useAuthStore();
const companyStore = useCompanyStore();

const props = withDefaults(defineProps<IAssignProps>(), {});

const emits = defineEmits(['close']);

const files = defineModel<ModelDocuments & { companies: ModelCompany[] }>();

const state = reactive({
  openDialog: false,
  show: {},
  key: {},
  files: [],
  getOneSelectedFile: computed(() => filesStore.getOneSelectedFile),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseFile', 'changeEverything')
  )
});

const addingFileTo = (key: string) => {
  state.show[key] = true;
  state.key[key] = random(1, 999);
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

const responsDetal = (detals: ModelDetal[]): void => {
  if (!detals || !files.value?.id) return;
  if (isEqualItems(detals, files.value.detals)) {
    exitModal();
    return;
  }
  for (const entity of detals) {
    files.value.detals.push(entity);
    filesStore
      .attachFileByIdToEntity({
        idEntity: entity.id,
        idDocument: files.value?.id,
        typeEntity: ModuleIncludeForDocumentEnum.detal
      })
      .then(() => showMessage('', messageTest, 's'));
  }
  exitModal();
};

const responsCbed = (cbeds: ModelCbed[]): void => {
  if (!cbeds || !files.value?.id) return;
  if (isEqualItems(cbeds, files.value.cbeds)) {
    exitModal();
    return;
  }
  for (const entity of cbeds) {
    files.value.cbeds.push(entity);
    filesStore
      .attachFileByIdToEntity({
        idEntity: entity.id,
        idDocument: files.value?.id,
        typeEntity: ModuleIncludeForDocumentEnum.cbed
      })
      .then(() => showMessage('', messageTest, 's'));
  }
  exitModal();
};

const responsProduct = (product: ModelProduct): void => {
  state.show['addingFileToProduct'] = false;
  if (!product || !files.value?.id) return;
  if (isEqualItem(files.value.products, product)) {
    exitModal();
    return;
  }
  files.value.products.push(product);
  filesStore
    .attachFileByIdToEntity({
      idEntity: product.id,
      idDocument: files.value?.id,
      typeEntity: ModuleIncludeForDocumentEnum.product
    })
    .then(() => showMessage('', messageTest, 's'));
  exitModal();
};

const responsEquipment = (eq: ModelEquipment): void => {
  state.show['addingFileToEquipment'] = false;
  if (!eq || !files.value?.id) return;
  if (isEqualItem(files.value.equipments, eq)) {
    exitModal();
    return;
  }
  files.value.equipments.push(eq);
  filesStore
    .attachFileByIdToEntity({
      idDocument: files.value?.id,
      idEntity: eq.id,
      typeEntity: ModuleIncludeForDocumentEnum.equipment
    })
    .then(() => showMessage('', messageTest, 's'));
  exitModal();
};

const responsTools = async (instruments: ModelInstrument): Promise<void> => {
  state.show['addingFileToTools'] = false;
  if (!instruments || !files.value?.id) return;
  const documentInsturment = await filesStore.attachFileByIdToEntity({
    idDocument: files.value?.id,
    idEntity: instruments.id,
    typeEntity: ModuleIncludeForDocumentEnum.instrument
  });
  if (documentInsturment.length && documentInsturment[0]?.id) {
    filesStore.setOneSelectedFile(documentInsturment[0]);
    files.value.instrument = documentInsturment[0].instrument;

    showMessage('', messageTest, 's');
  }
  exitModal();
};

const responsMaterials = (materials: ModelMaterial[]): void => {
  if (!materials || !files.value?.id) return;
  if (isEqualItems(materials, files.value.materials)) {
    exitModal();
    return;
  }
  for (const entity of materials) {
    files.value.materials.push(entity);
    filesStore
      .attachFileByIdToEntity({
        idDocument: files.value?.id,
        idEntity: entity.id,
        typeEntity: ModuleIncludeForDocumentEnum.material
      })
      .then(() => showMessage('', messageTest, 's'));
  }
  exitModal();
};

const responsCompany = async (companies: ModelCompany[]): Promise<void> => {
  if (!companies || !files.value?.id) return;
  if (isEqualItems(companies, files.value.companies)) {
    exitModal();
    return;
  }
  for (const entity of companies) {
    files.value.companies.push(entity);
    const fileFromCompany = await filesStore.attachFileByIdToEntity({
      idDocument: files.value?.id,
      idEntity: entity.id,
      typeEntity: ModuleIncludeForDocumentEnum.company
    });
    if (fileFromCompany[0]) filesStore.setOneSelectedFile(fileFromCompany[0]);
  }
  showMessage('', messageTest, 's');
  exitModal();
};

const responsInventary = (inventary: ModelInventary): void => {
  state.show['addingFileToInventary'] = false;
  if (!inventary || !files.value?.id) return;
  if (isEqualItem(files.value.inventary, inventary)) {
    exitModal();
    return;
  }
  files.value.inventary.push(inventary);
  filesStore
    .attachFileByIdToEntity({
      idEntity: inventary.id,
      idDocument: files.value?.id,
      typeEntity: ModuleIncludeForDocumentEnum.inventary
    })
    .then(() => showMessage('', messageTest, 's'));
  exitModal();
};

const responsUser = (users: ModelUser[]): void => {
  if (!users || !files.value?.id) return;
  if (isEqualItems(users, files.value.users)) {
    exitModal();
    return;
  }
  for (const entity of users) {
    files.value.users.push(entity);
    filesStore
      .attachFileByIdToEntity({
        idEntity: entity.id,
        idDocument: files.value?.id,
        typeEntity: ModuleIncludeForDocumentEnum.user
      })
      .then(() => showMessage('', messageTest, 's'));
  }
  exitModal();
};

const exitModal = () => {
  state.openDialog = false;
  emits('close', false);
};

watch(
  () => files.value,
  () => {
    state.files = files.value;
  }
);

onBeforeMount(() => {
  buttons.map(button => {
    state.show[button.testid] = false;
    state.key[button.testid] = false;
  });
});

onMounted(async () => {
  if (!files.value) {
    exitModal();
    return false;
  }
  state.files = files.value;
  state.openDialog = true;
});
</script>

<style scoped>
.assign__heading {
  font-size: 20px;
  text-align: center;
  color: var(--text-black);
  margin: 1em;
}

dialog.assign {
  & :deep(.dialog-yui-kit__dialog-content) {
    display: grid;
    align-items: start;
    align-content: start;
    padding: 40px;
    padding-top: 0;
  }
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
  background: var(--white);
  font-size: 16px;
  padding: 1.3125em 1.875em;
  border: 0.5px solid;
  border-color: transparent;
  text-align: left;
  border-radius: 15px;
  height: 3.75rem;
  box-shadow: 0px 4px 9.8px 0px #0000000d;
  &:hover,
  &.active,
  &:focus-visible {
    border-color: var(--border-blue);
  }
  &:focus-visible,
  &.active {
    border-width: 1px;
  }
}
</style>
