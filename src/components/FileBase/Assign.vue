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
          :data-testid="`Assign-Button-${buttonItem?.testid}`"
          class="assign__section-button"
          @click="buttonItem.clickFn()"
        >
          {{ buttonItem.label }}
        </button>
      </template>
    </section>
    <ModalBaseDetal
      v-if="state.showBFM"
      :get_one="true"
      @unmount-response-detal="responsDetal"
      @unmount="state.showBFM = false"
      :data-testid="`Assign-ModalBaseDetal${state.generateKeyBFM}`"
    />
    <ModalBaseCbed
      v-if="state.showBFCbed"
      :get_one="true"
      @respons-cbed="responsCbed"
      @unmount="state.showBFCbed = false"
      :data-testid="`Assign-ModalBaseCbed${state.generateKeyBFCbed}`"
    />
    <ModalAllProduct
      v-if="state.showBFProduct"
      :key="state.generateKeyBFProduct"
      @unmount="responsProduct"
      :data-testid="`Assign-ModalAllProduct${state.generateKeyBFProduct}`"
    />
    <ModalBaseEquipment
      :key="state.generateKeyBFEquipment"
      v-if="state.showBFEquipment"
      @unmount_eq="responsEquipment"
      :get_one="true"
      :data-testid="`Assign-ModalBaseEquipment${state.generateKeyBFEquipment}`"
    />
    <BaseTools
      :key="state.generateKeyBFTools"
      v-if="state.showBFTools"
      @unmount_instrument="responsTools"
      :get_one="true"
      :data-testid="`Assign-BaseTools${state.generateKeyBFTools}`"
    />
    <ModalBaseMaterial
      v-if="state.showBFMaterial"
      @respons-material="responsMaterials"
      @unmount="state.showBFMaterial = false"
      :get-one-material="true"
      :data-testid="`Assign-ModalBaseMaterial${state.generateKeyBFMaterial}`"
    />
    <ModalListProvider
      @change="responsProvider"
      @unmount="state.showBFProvider = false"
      v-if="state.showBFProvider"
      :default-providers="state.providers"
      :data-testid="`Assign-ModalListProvider${state.generateKeyBFProvider}`"
    />
    <ModalBaseBuyer
      @unmount="responsBuyer"
      v-if="state.showBFBuyer"
      :data-testid="`Assign-ModalBaseBuyer${state.generateKeyBFBuyer}`"
    />
    <ModalBaseInventary
      :key="state.generateKeyBFInventary"
      v-if="state.showBFInventary"
      @unmount="responsInventary"
      :get_one="true"
      :data-testid="`Assign-ModalBaseInventary${state.generateKeyBFInventary}`"
    />
    <ModalUsersList
      v-if="state.showBFUser"
      :get_one="true"
      :open-modal="state.showBFUser"
      @unmount="responsUser"
      @close="state.showBFUser = false"
      :data-testid="`Assign-ModalUsersList${state.generateKeyBFUser}`"
    />
  </YDialog>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import { computed, onMounted, reactive } from 'vue';
import ModalBaseCbed from '@/components/CbEd/ModalBaseCbed';
import BaseTools from '@/components/Instrument/ModalBaseTool';
import ModalBaseBuyer from '@/components/BaseBuyer/ModalBaseBuyer';
import ModalUsersList from '@/components/Users/ModalListUser';
import ModalBaseDetal from '@/components/BaseDetal/ModalBaseDetal';
import ModalBaseInventary from '@/components/Inventary/ModalBaseInventary';
import ModalBaseEquipment from '@/components/Equipment/ModalBaseEquipment';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import ModalAllProduct from '@/components/BaseProduct/ModalAllProduct';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useEquipmentStore } from '@/stores/equipment';
import { useFilesStore } from '@/stores/files';
import { useInstrumentStore } from '@/stores/instrument';
import { useInventaryStore } from '@/stores/inventary';
import { useUsersStore } from '@/stores/users';
import { IAssignProps } from '@/components/FileBase/interfaces/interfaces';
import {
  ModelBuyer,
  ModelCbed,
  ModelDetal,
  ModelEquipment,
  ModelInstrument,
  ModelInventary,
  ModelProduct,
  ModelProviders,
  ModelUser,
  ModelDocuments
} from '@sep-erp-server/zod-shared';
import { useCompanyStore } from '@/stores/company';
import ModalListProvider from '@/components/BaseProvider/ModalListProvider';
import { useAssignButtons } from '@/extensions/items/use-assign';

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

const files = defineModel<ModelDocuments>();

const state = reactive({
  openDialog: false,
  generateKeyBFM: random(1, 999),
  showBFM: false,
  //Cbed
  generateKeyBFCbed: random(1, 999),
  showBFCbed: false,
  //Product
  generateKeyBFProduct: random(1, 999),
  showBFProduct: false,
  //Equipment
  generateKeyBFEquipment: random(1, 999),
  showBFEquipment: false,
  //Tools
  generateKeyBFTools: random(1, 999),
  showBFTools: false,
  //Material
  generateKeyBFMaterial: random(1, 999),
  showBFMaterial: false,
  //Provider
  generateKeyBFProvider: random(1, 999),
  showBFProvider: false,
  providers: [],
  //Buyer
  generateKeyBFBuyer: random(1, 999),
  showBFBuyer: false,
  //Inventary
  generateKeyBFInventary: random(1, 999),
  showBFInventary: false,
  //User
  generateKeyBFUser: random(1, 999),
  showBFUser: false,

  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseFile', 'changeEverything')
  )
});

const addingFileToDetal = () => {
  state.generateKeyBFM = random(5, 999);
  state.showBFM = true;
};

const addingFileToCbed = () => {
  state.generateKeyBFCbed = random(1, 999);
  state.showBFCbed = true;
};

const addingFileToProduct = () => {
  state.generateKeyBFProduct = random(1, 999);
  state.showBFProduct = true;
};

const addingFileToEquipment = () => {
  state.generateKeyBFEquipment = random(1, 999);
  state.showBFEquipment = true;
};
const addingFileToTools = () => {
  state.generateKeyBFTools = random(1, 999);
  state.showBFTools = true;
};
const addingFileToMaterial = () => {
  state.generateKeyBFMaterial = random(1, 999);
  state.showBFMaterial = true;
};
const addingFileToProvider = () => {
  state.generateKeyBFProvider = random(1, 999);
  state.showBFProvider = true;
};
const addingFileToBuyer = () => {
  state.generateKeyBFBuyer = random(1, 999);
  state.showBFBuyer = true;
};
const addingFileToInventary = () => {
  state.generateKeyBFInventary = random(1, 999);
  state.showBFInventary = true;
};
const addingFileToUser = (): void => {
  state.generateKeyBFUser = random(1, 999);
  state.showBFUser = true;
};

const buttons = useAssignButtons({
  functions: {
    addingFileToDetal,
    addingFileToCbed,
    addingFileToProduct,
    addingFileToEquipment,
    addingFileToTools,
    addingFileToMaterial,
    addingFileToProvider,
    addingFileToBuyer,
    addingFileToInventary,
    addingFileToUser
  }
});

const messageTest = 'Файл успешно прикреплен';

const isEqualItems = (arr1: any[], arr2: any[]): boolean => {
  const set = new Set(arr1.map(item => item.id));
  return arr2.some(item1 => set.has(item1.id));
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
      .setDetalForFile({
        id_detal: entity.id,
        id_document: files.value?.id
      })
      .then(() => showMessage('', messageTest, 's'));
  }
  exitModal();
};

const responsCbed = (cbed: ModelCbed[]): void => {
  if (!cbed || !files.value?.id) return;
  for (const entity of cbed) {
    cbedStore
      .attachFileToCbed({
        cbed_id: entity.id,
        file_id: files.value?.id
      })
      .then(() => showMessage('', messageTest, 's'));
  }
  exitModal();
};

const responsProduct = (product: ModelProduct): void => {
  if (!product || !files.value?.id) return;
  productStore
    .attachFileToProduct({
      product_id: product.id,
      file_id: files.value?.id
    })
    .then(() => showMessage('', messageTest, 's'));
  exitModal();
};

const responsEquipment = (eq: ModelEquipment): void => {
  if (!eq || !files.value?.id) return;
  equipmentStore
    .attachFileToEquipment({
      eq_id: eq.id,
      file_id: files.value?.id
    })
    .then(() => showMessage('', messageTest, 's'));
  exitModal();
};

const responsTools = (tools: ModelInstrument): void => {
  if (!tools || !files.value?.id) return;
  instrumentStore
    .attachFileToInstrument({
      instr_id: tools.id,
      file_id: files.value?.id
    })
    .then(() => showMessage('', messageTest, 's'));
  exitModal();
};

const responsMaterials = (mat): void => {
  if (!mat || !files.value?.id) return;
  for (const entity of mat) {
    materialStore
      .attachFileToMaterial({
        mat_id: entity.id,
        file_id: files.value?.id
      })
      .then(() => showMessage('', messageTest, 's'));
  }
  exitModal();
};

const responsProvider = (providers: ModelProviders[]): void => {
  if (!providers || !files.value?.id) return;
  state.providers = providers;
  for (const entity of providers) {
    companyStore
      .attachFileToCompany(entity.id, files.value?.id)
      .then(() => showMessage('', messageTest, 's'));
  }
  exitModal();
};

const responsBuyer = (buyer: ModelBuyer): void => {
  state.showBFBuyer = false;
  if (!buyer || !files.value?.id) return;
  companyStore
    .attachFileToCompany(buyer.id, files.value?.id)
    .then(() => showMessage('', messageTest, 's'));
  exitModal();
};

const responsInventary = (inventary: ModelInventary): void => {
  if (!inventary || !files.value?.id) return;
  inventaryStore
    .attachFileToInventary({
      inventary_id: inventary.id,
      file_id: files.value?.id
    })
    .then(() => showMessage('', messageTest, 's'));
  exitModal();
};

const responsUser = (users: ModelUser[]): void => {
  if (!users || !files.value?.id) return;
  for (const entity of users) {
    usersStore
      .attachFileToUser({
        user_id: entity.id,
        file_id: files.value?.id
      })
      .then(() => showMessage('', messageTest, 's'));
  }
  exitModal();
};

const exitModal = () => {
  state.openDialog = false;
  emits('close', false);
};

onMounted(async () => {
  if (!files.value) {
    exitModal();
    return false;
  }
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
  &:focus-visible {
    border-color: var(--border-blue);
  }
  &:focus-visible,
  &.active {
    border-width: 1px;
  }
}
</style>
