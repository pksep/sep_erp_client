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
      v-if="state.show['addingFileToProduct']"
      :key="state.key['addingFileToProduct']"
      @unmount="responsProduct"
      :data-testid="`Assign-ModalAllProduct${state.key['addingFileToProduct']}`"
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
    <ModalListProvider
      @change="responsProvider"
      @unmount="state.show['addingFileToProvider'] = false"
      v-if="state.show['addingFileToProvider']"
      :default-providers="files.value?.providers"
      :data-testid="`Assign-ModalListProvider${state.key['addingFileToProvider']}`"
    />
    <ModalBaseBuyer
      @unmount="responsBuyer"
      v-if="state.show['addingFileToBuyer']"
      :data-testid="`Assign-ModalBaseBuyer${state.key['addingFileToBuyer']}`"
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
      :get_one="true"
      :open-modal="state.show['addingFileToUser']"
      @unmount="responsUser"
      @close="state.show['addingFileToUser'] = false"
      :data-testid="`Assign-ModalUsersList${state.key['addingFileToUser']}`"
    />
  </YDialog>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import { computed, onBeforeMount, onMounted, reactive } from 'vue';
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
import type {
  ModelBuyer,
  ModelCbed,
  ModelDetal,
  ModelEquipment,
  ModelInstrument,
  ModelInventary,
  ModelProduct,
  ModelProviders,
  ModelUser,
  ModelMaterial,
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
  show: {},
  key: {},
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
      .setDetalForFile({
        id_detal: entity.id,
        id_document: files.value?.id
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
  state.show['addingFileToProduct'] = false;
  if (!product || !files.value?.id) return;
  if (isEqualItem(files.value.products, product)) {
    exitModal();
    return;
  }
  files.value.products.push(product);
  productStore
    .attachFileToProduct({
      product_id: product.id,
      file_id: files.value?.id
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
  equipmentStore
    .attachFileToEquipment({
      eq_id: eq.id,
      file_id: files.value?.id
    })
    .then(() => showMessage('', messageTest, 's'));
  exitModal();
};

const responsTools = async (instruments: ModelInstrument): Promise<void> => {
  state.show['addingFileToTools'] = false;
  if (!instruments || !files.value?.id) return;
  const documentInsturment = await instrumentStore.attachFileToInstrument({
    instr_id: instruments.id,
    file_id: files.value?.id
  });
  if (documentInsturment?.id) {
    filesStore.setOneSelectedFile(documentInsturment);
    console.log('file-instrument-before', files.value.instrument);
    files.value.instrument = documentInsturment.instrument;
    console.log(
      'file-instrument-after',
      files.value.instrument,
      documentInsturment.instrument
    );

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
  if (isEqualItems(providers, files.value.providers)) {
    exitModal();
    return;
  }
  for (const entity of providers) {
    companyStore
      .attachFileToCompany(entity.id, files.value?.id)
      .then(() => showMessage('', messageTest, 's'));
  }
  exitModal();
};

const responsBuyer = (buyer: ModelBuyer): void => {
  state.show['addingFileToBuyer'] = false;
  if (isEqualItem(files.value.buyers, buyer)) {
    exitModal();
    return;
  }
  if (!buyer || !files.value?.id) return;
  files.value.buyers.push(buyer);
  companyStore
    .attachFileToCompany(buyer.id, files.value?.id)
    .then(() => showMessage('', messageTest, 's'));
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
  if (isEqualItems(users, files.value.users)) {
    exitModal();
    return;
  }
  for (const entity of users) {
    files.value.users.push(entity);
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
