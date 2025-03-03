<template>
  <div :data-testid="props.dataTestid">
    <div
      class="mini_modal_background"
      data-testid="Assign-MiniModalBackground"
    ></div>
    <div
      class="mini-modal"
      v-if="state.hasAcess"
      data-testid="Assign-mini-modal"
    >
      <div data-testid="Assign-Cross" class="cross" @click="exitModal">
        <span data-testid="Assign-Cross-Span">Присвоить</span>
        <unicon name="times" fill="gray" data-testid="Assign-CrossUnicon" />
      </div>
      <button
        class="btn-small"
        @click="addingFileToDetal"
        data-testid="Assign-ButtonSmall-addingFileToDetal"
      >
        Присвоить к детали
      </button>
      <button
        class="btn-small"
        @click="addingFileToCbed"
        data-testid="Assign-ButtonSmall-addingFileToCbed"
      >
        Присвоить к Сборочной единице
      </button>
      <button
        class="btn-small"
        @click="addingFileToProduct"
        data-testid="Assign-ButtonSmall-addingFileToProduct"
      >
        Присвоить к Изделию
      </button>
      <button
        class="btn-small"
        @click="addingFileToEquipment"
        data-testid="Assign-ButtonSmall-addingFileToEquipment"
      >
        Присвоить к Оборудованию
      </button>
      <button
        class="btn-small"
        @click="addingFileToTools"
        data-testid="Assign-ButtonSmall-addingFileToTools"
      >
        Присвоить к Инструменту или оснастки
      </button>
      <button
        class="btn-small"
        @click="addingFileToMaterial"
        data-testid="Assign-ButtonSmall-addingFileToMaterial"
      >
        Присвоить к Материалу
      </button>
      <button
        class="btn-small"
        @click="addingFileToProvider"
        data-testid="Assign-ButtonSmall-addingFileToProvider"
      >
        Присвоить к Поставщику
      </button>
      <button
        class="btn-small"
        @click="addingFileToBuyer"
        data-testid="Assign-ButtonSmall-addingFileToBuyer"
      >
        Присвоить к Покупателю
      </button>
      <button
        class="btn-small"
        @click="addingFileToInventary"
        data-testid="Assign-ButtonSmall-addingFileToInventary"
      >
        Присвоить к Техники или инвентарю
      </button>
      <button
        class="btn-small"
        @click="addingFileToUser"
        data-testid="Assign-ButtonSmall-addingFileToUser"
      >
        Присвоить к Пользователю
      </button>
    </div>
    <ModalBaseDetal
      v-if="state.showBFM"
      :key="state.generateKeyBFM"
      :get_one="true"
      @responsDetal="responsDetal"
      :data-testid="`Assign-ModalBaseDetal${state.generateKeyBFM}`"
    />
    <ModalBaseCbed
      v-if="state.showBFCbed"
      :key="state.generateKeyBFCbed"
      :get_one="true"
      @responsCbed="responsCbed"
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
      :key="state.generateKeyBFMaterial"
      v-if="state.showBFMaterial"
      @unmount_material="responsMaterials"
      :getOneMaterial="true"
      :data-testid="`Assign-ModalBaseMaterial${state.generateKeyBFMaterial}`"
    />
    <ModalListProvider
      @unmount="responsProvider"
      :key="state.generateKeyBFProvider"
      v-if="state.showBFProvider"
      :data-testid="`Assign-ModalListProvider${state.generateKeyBFProvider}`"
    />
    <ModalBaseBuyer
      @unmount="responsBuyer"
      :key="state.generateKeyBFBuyer"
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
      :key="state.generateKeyBFUser"
      :get_one="true"
      @unmount="responsUser"
      :data-testid="`Assign-ModalUsersList${state.generateKeyBFUser}`"
    />
  </div>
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
import ModalListProvider from '@/components/BaseProvider/ModalListProvider';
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
import { useProvidersStore } from '@/stores/providers';
import { useBuyerStore } from '@/stores/buyer';
import { IAssignProps } from '@/components/FileBase/interfaces/interfaces';

const providerStore = useProvidersStore();
const usersStore = useUsersStore();
const inventaryStore = useInventaryStore();
const instrumentStore = useInstrumentStore();
const filesStore = useFilesStore();
const equipmentStore = useEquipmentStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const materialStore = useMaterialStore();
const buyerStore = useBuyerStore();
const authStore = useAuthStore();

const props = withDefaults(defineProps<IAssignProps>(), {});
const emit = defineEmits(['unmount']);

const state = reactive({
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
const addingFileToUser = () => {
  state.generateKeyBFUser = random(1, 999);
  state.showBFUser = true;
};

const responsDetal = detal => {
  if (!detal || !props.itemFiles.id) return 0;
  filesStore
    .setDetalForFile({
      id_detal: detal.id,
      id_document: props.itemFiles.id
    })
    .then(() => showMessage('', 'Файл успешно прекреплен', 's'));
};

const responsCbed = cbed => {
  if (!cbed || !props.itemFiles.id) return 0;
  cbedStore
    .attachFileToCbed({
      cbed_id: cbed.id,
      file_id: props.itemFiles.id
    })
    .then(() => showMessage('', 'Файл успешно прекреплен', 's'));
};

const responsProduct = product => {
  if (!product || !props.itemFiles.id) return 0;
  productStore
    .attachFileToProduct({
      product_id: product.id,
      file_id: props.itemFiles.id
    })
    .then(() => showMessage('', 'Файл успешно прекреплен', 's'));
};

const responsEquipment = eq => {
  if (!eq || !props.itemFiles.id) return 0;
  equipmentStore
    .attachFileToEquipment({
      eq_id: eq.id,
      file_id: props.itemFiles.id
    })
    .then(() => showMessage('', 'Файл успешно прекреплен', 's'));
};

const responsTools = tools => {
  if (!tools || !props.itemFiles.id) return 0;
  instrumentStore
    .attachFileToInstrument({
      instr_id: tools.id,
      file_id: props.itemFiles.id
    })
    .then(() => showMessage('', 'Файл успешно прекреплен', 's'));
};

const responsMaterials = mat => {
  if (!mat.material || !props.itemFiles.id) return 0;
  materialStore
    .attachFileToMaterial({
      mat_id: mat.material.id,
      file_id: props.itemFiles.id
    })
    .then(() => showMessage('', 'Файл успешно прекреплен', 's'));
};

const responsProvider = provider => {
  if (!provider || !props.itemFiles.id) return 0;
  providerStore
    .attachFileToProvider({
      provider_id: provider.id,
      file_id: props.itemFiles.id
    })
    .then(() => showMessage('', 'Файл успешно прекреплен', 's'));
};

const responsBuyer = buyer => {
  if (!buyer || !props.itemFiles.id) return 0;
  buyerStore
    .attachFileToBuyer({
      buyer_id: buyer.id,
      file_id: props.itemFiles.id
    })
    .then(() => showMessage('', 'Файл успешно прекреплен', 's'));
};

const responsInventary = inventary => {
  if (!inventary || !props.itemFiles.id) return 0;
  inventaryStore
    .attachFileToInventary({
      inventary_id: inventary.id,
      file_id: props.itemFiles.id
    })
    .then(() => showMessage('', 'Файл успешно прекреплен', 's'));
};

const responsUser = user => {
  if (!user || !props.itemFiles.id) return 0;
  usersStore
    .attachFileToUser({
      user_id: user.id,
      file_id: props.itemFiles.id
    })
    .then(() => showMessage('', 'Файл успешно прекреплен', 's'));
};

const exitModal = () => {
  emit('unmount', false);
};

onMounted(async () => {
  if (!props.itemFiles) return false;
});
</script>
