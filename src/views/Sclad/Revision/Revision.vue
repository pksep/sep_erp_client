<template>
  <BasePage
    class="revision"
    data-testid="Revision"
    @unmount-support="startThisTour"
  >
    <template #title>{{ $tt('revision.title') }}</template>
    <section data-testid="Revision-Section">
      <div class="revision__switch">
        <YSwitch
          data-testid="Revision-Switch"
          data-tour-id="Revision-Switch"
          :default-value="$tt('revisionEntityTypes', state.typeObject)"
          :disabled="isDisabledSwitch"
          :items="state.arrData"
          @change="({ index }) => changeTypeObject(index)"
        />
      </div>
      <p
        class="revision__message"
        data-testid="Revision-Paragraph-Instructions"
      >
        <span class="revision__message__star">*</span
        >{{ $tt('revision.message') }}
      </p>
      <div class="revision__tables" data-testid="Revision-Div-MainContainer">
        <TableRevisionPagination
          v-if="state.typeObject === RevisionEntityTypes.product"
          ref="tableRevision"
          data-testid="Revision-TableRevisionPagination-Products"
          query-key="q"
          :initial-search-string="props.q"
          :is-type-changed="state.isTypeChanged"
          :items="state.allProduct"
          :search-string-placeholder="$tt('revision.table.search')"
          :title="$tt('entityNames.product')"
          :total-count="state.allProductsCount"
          :type-object="RevisionEntityTypes.product"
          @unmount="unmountTable"
          @unmount-clear-data="productStore.clearProduct"
          @unmount-click="unmountClickTable"
          @unmount-dbl-click="unmountProductTable"
        />
        <TableRevisionPagination
          v-if="state.typeObject === RevisionEntityTypes.cbed"
          ref="tableRevision"
          data-testid="Revision-TableRevisionPagination-Cbeds"
          query-key="q"
          :initial-search-string="props.q"
          :is-type-changed="state.isTypeChanged"
          :items="state.allCbed"
          :search-string-placeholder="$tt('revision.table.searchNotProduct')"
          :title="`${$tt('entityNames.cbed')} ${$tt('revision.cbedTableTitle')}`"
          :total-count="state.totalCbedCount"
          :type-object="RevisionEntityTypes.cbed"
          @unmount="unmountTable"
          @unmount-clear-data="cbedStore.clearAllCbed"
          @unmount-click="unmountClickTable"
          @unmount-dbl-click="unmountCbedTable"
        />
        <TableRevisionPagination
          v-if="state.typeObject === RevisionEntityTypes.detal"
          ref="tableRevision"
          data-testid="Revision-TableRevisionPagination-Detals"
          query-key="q"
          :initial-search-string="props.q"
          :is-type-changed="state.isTypeChanged"
          :items="state.allDetal"
          :search-string-placeholder="$tt('revision.table.searchNotProduct')"
          :title="`${$tt('entityNames.detal')} ${$tt('revision.detalTableTitle')}`"
          :total-count="state.allDetalCount"
          :type-object="RevisionEntityTypes.detal"
          @unmount="unmountTable"
          @unmount-clear-data="detalStore.clearDetal"
          @unmount-click="unmountClickTable"
          @unmount-dbl-click="unmountDetalTable"
        />
        <TableRevisionPagination
          v-if="state.typeObject === RevisionEntityTypes.material"
          ref="tableRevision"
          data-testid="Revision-TableRevisionPagination-Materials"
          query-key="q"
          :initial-search-string="props.q"
          :is-type-changed="state.isTypeChanged"
          :items="state.getAllMaterials"
          :search-string-placeholder="$tt('revision.table.searchMaterial')"
          :title="$tt('entityNames.material')"
          :total-count="state.getMaterialCount"
          :type-object="RevisionEntityTypes.material"
          @unmount="unmountTable"
          @unmount-clear-data="materialStore.clearMaterial"
          @unmount-click="unmountClickTable"
          @unmount-dbl-click="unmountMaterialTable"
        />
        <TableRevisionPagination
          v-if="state.typeObject === RevisionEntityTypes.instrument"
          ref="tableRevision"
          data-testid="Revision-TableRevisionPagination-Instruments"
          query-key="q"
          :initial-search-string="props.q"
          :is-type-changed="state.isTypeChanged"
          :items="state.getAllInstruments"
          :search-string-placeholder="$tt('revision.table.searchMaterial')"
          :title="$tt('entityNames.instrument')"
          :total-count="state.getInstrumentCount"
          :type-object="RevisionEntityTypes.instrument"
          @unmount="unmountTable"
          @unmount-clear-data="instrumentStore.clearInstrument"
          @unmount-click="unmountClickTable"
          @unmount-dbl-click="unmountInstrumentTable"
        />

        <TableRevisionPagination
          v-if="state.typeObject === RevisionEntityTypes.equipment"
          ref="tableRevision"
          data-testid="Revision-TableRevisionPagination-equipments"
          query-key="q"
          :initial-search-string="props.q"
          :is-type-changed="state.isTypeChanged"
          :items="state.getAllEquipment"
          :search-string-placeholder="$tt('revision.table.searchMaterial')"
          :title="$tt('entityNames.equipment')"
          :total-count="state.getEquipmentCount"
          :type-object="RevisionEntityTypes.equipment"
          @unmount="unmountTable"
          @unmount-clear-data="equipmentStore.clearEquipment"
          @unmount-click="unmountClickTable"
          @unmount-dbl-click="unmountEquipmentTable"
        />

        <TableRevisionPagination
          v-if="state.typeObject === RevisionEntityTypes.inventary"
          ref="tableRevision"
          data-testid="Revision-TableRevisionPagination-inventaries"
          query-key="q"
          :initial-search-string="props.q"
          :is-type-changed="state.isTypeChanged"
          :items="state.getAllInventaries"
          :search-string-placeholder="$tt('revision.table.searchMaterial')"
          :title="$tt('entityNames.inventary')"
          :total-count="state.getInventaryCount"
          :type-object="RevisionEntityTypes.inventary"
          @unmount="unmountTable"
          @unmount-clear-data="inventaryStore.clearInventary"
          @unmount-click="unmountClickTable"
          @unmount-dbl-click="unmountInventaryTable"
        />
        <TableHistoryRevision
          ref="tableRevisionRef"
          data-testid="Revision-HistoryTable"
          query-key="historyQ"
          :entity-id="state.selectedObjectId"
          :initial-search-string="props.historyQ"
          :type-object="state.typeObject"
        />
      </div>
    </section>

    <ModalDetal
      v-if="state.openModal.detal"
      :id="state.parametrs.detal"
      :data-testid="`Revision-ModalDetal`"
      @unmount="state.openModal.detal = false"
    />

    <ModalCbed
      :id="state.parametrs.cbed"
      :data-testid="`Revision-ModalCbed`"
      :open="state.openModal.cbed"
      @unmount="state.openModal.cbed = false"
    />

    <ModalProduct
      :id="state.parametrs.product"
      :data-testid="`Revision-ModalProduct`"
      :open="state.openModal.product"
      @unmount="state.openModal.product = false"
    />
    <ModalMaterialInformation
      :id="state.parametrs.material"
      :open="state.openModal.material"
      @unmount-close="state.openModal.material = false"
    />
    <ModalInstrumentInformation
      :id="state.parametrs.instrument"
      :data-testid="`Revision-ModalInstrument`"
      :open="state.openModal.instrument"
      @unmount-close="state.openModal.instrument = false"
    />
    <ModalInventaryInformation
      :id="state.parametrs.inventary"
      :data-testid="`Revision-ModalInventary`"
      :open="state.openModal.inventary"
      @unmount-close="state.openModal.inventary = false"
    />
    <ModalEquipmentInformation
      :id="state.parametrs.equipment"
      :data-testid="`Revision-ModalEquipment`"
      :open="state.openModal.equipment"
      @unmount-close="state.openModal.equipment = false"
    />
  </BasePage>
</template>
<script setup lang="ts">
import { reactive, computed, onBeforeMount, defineAsyncComponent } from 'vue';
import { showMessage } from '@/utils/';
import { useScladStore } from '@/stores/sclad';
import { useDetalStore } from '@/stores/detal';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { $tt } from '@/utils/translate';
import { useMaterialStore } from '@/stores/material';
import { useRoute } from 'vue-router';
import { useTour } from '@/extensions/use-tour';
import { revisionTour } from './revision.tour';
import useFilters from '@/extensions/filters/use-filter';

import BasePage from '@/components/BasePage/BasePage.vue';
import TableRevisionPagination from '@/components/Sclad/Revision/TableRevisionPagination.vue';
import TableHistoryRevision from '@/components/Sclad/Revision/TableHistoryRevision.vue';

import {
  ModelCbed,
  ModelDetal,
  ModelEquipment,
  ModelInstrument,
  ModelMaterial,
  ModelNameInstrument,
  ModelProduct,
  RevisionEntityTypes
} from '@pksep/zod-shared';
import { useInstrumentStore } from '@/stores/instrument';
import { useEquipmentStore } from '@/stores/equipment';
import { useInventaryStore } from '@/stores/inventary';
import { useTemplateRef } from 'vue';

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct')
);
const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal')
);
const ModalMaterialInformation = defineAsyncComponent(
  () => import('@/components/Materials/ModalMaterialInformation.vue')
);
const ModalInstrumentInformation = defineAsyncComponent(
  () => import('@/components/Instrument/ModalInstrumentInformation.vue')
);
const ModalInventaryInformation = defineAsyncComponent(
  () => import('@/components/Inventary/ModalInformation.vue')
);
const ModalEquipmentInformation = defineAsyncComponent(
  () => import('@/components/Equipment/ModalInformation.vue')
);

const route = useRoute();
const { setQueries } = useFilters();

const props = defineProps<{
  q?: string;
  historyQ?: string;
  typeObject?: string;
}>();

/**
 * Возвращает тип сущности из query только если он соответствует enum ревизии.
 */
const getInitialTypeObject = (): RevisionEntityTypes => {
  const queryType = props.typeObject as RevisionEntityTypes | undefined;
  return Object.values(RevisionEntityTypes).includes(queryType)
    ? queryType
    : RevisionEntityTypes.product;
};

const getTypeIndex = (typeObject: RevisionEntityTypes): number => {
  switch (typeObject) {
    case RevisionEntityTypes.product:
      return 0;
    case RevisionEntityTypes.cbed:
      return 1;
    case RevisionEntityTypes.detal:
      return 2;
    case RevisionEntityTypes.material:
      return 3;
    case RevisionEntityTypes.instrument:
      return 4;
    case RevisionEntityTypes.equipment:
      return 5;
    case RevisionEntityTypes.inventary:
      return 6;
    default:
      return 0;
  }
};

const { startThisTour } = useTour('revision', revisionTour);

const scladStore = useScladStore();
const detalStore = useDetalStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const materialStore = useMaterialStore();
const instrumentStore = useInstrumentStore();
const equipmentStore = useEquipmentStore();
const inventaryStore = useInventaryStore();

const state = reactive({
  arrData: [
    $tt('revisionEntityTypes', RevisionEntityTypes.product),
    $tt('revisionEntityTypes', RevisionEntityTypes.cbed),
    $tt('revisionEntityTypes', RevisionEntityTypes.detal),
    $tt('revisionEntityTypes', RevisionEntityTypes.material),
    $tt('revisionEntityTypes', RevisionEntityTypes.instrument),
    $tt('revisionEntityTypes', RevisionEntityTypes.equipment),
    $tt('revisionEntityTypes', RevisionEntityTypes.inventary)
  ],
  isTypeChanged: false,
  selectItem: 1,
  sortRevision: [],
  openModal: {
    cbed: false,
    detal: false,
    product: false,
    material: false,
    instrument: false,
    equipment: false,
    inventary: false
  },
  parametrs: {
    product: null,
    cbed: null,
    detal: null,
    material: null,
    instrument: null,
    equipment: null,
    inventary: null
  },
  entity: null,
  typeObject: getInitialTypeObject(),
  selectedItemName: '',
  selectedObjectId: null,
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  getMaterialCount: computed(() => materialStore.getMaterialCount),
  allCbed: computed(() => cbedStore.allCbed),
  totalCbedCount: computed(() => cbedStore.totalCbedCount),
  allProduct: computed(() => productStore.allProduct),
  allProductsCount: computed(() => productStore.allProductsCount),
  allDetal: computed(() => detalStore.allDetal),
  allDetalCount: computed(() => detalStore.allDetalCount),
  getAllInstruments: computed(() => instrumentStore.allInstruments),
  getInstrumentCount: computed(() => instrumentStore.allInstrumentCount),
  getAllEquipment: computed(() => equipmentStore.allEquipment),
  getEquipmentCount: computed(() => equipmentStore.allEquipmentCount),
  getAllInventaries: computed(() => inventaryStore.getInventary),
  getInventaryCount: computed(() => inventaryStore.getInventaryCount)
});
const tableRevisionRef =
  useTemplateRef<InstanceType<typeof TableHistoryRevision>>('tableRevisionRef');
const tableRevision =
  useTemplateRef<InstanceType<typeof TableRevisionPagination>>('tableRevision');

const isDisabledSwitch = computed<boolean>(() => {
  if (!tableRevision.value || !tableRevisionRef.value) return false;

  return (
    tableRevision.value.state.loader ||
    tableRevision.value.state.isPaginating ||
    tableRevisionRef.value.state.loader ||
    tableRevisionRef.value.state.isPaginating
  );
});

const unmountDetalTable = async (data: ModelDetal): Promise<void> => {
  state.parametrs.detal = data.id;
  state.openModal.detal = true;
};

const unmountProductTable = async (data: ModelProduct): Promise<void> => {
  state.parametrs.product = data.id;
  state.openModal.product = true;
};

const unmountCbedTable = async (data: ModelCbed): Promise<void> => {
  state.parametrs.cbed = data.id;
  state.openModal.cbed = true;
};

const unmountMaterialTable = async (data: ModelMaterial): Promise<void> => {
  state.parametrs.material = data.id;
  state.openModal.material = true;
};

const unmountInstrumentTable = async (
  data: ModelNameInstrument
): Promise<void> => {
  state.parametrs.instrument = data.id;
  state.openModal.instrument = true;
};

const unmountEquipmentTable = async (data: ModelEquipment): Promise<void> => {
  state.parametrs.equipment = data.id;
  state.openModal.equipment = true;
};

const unmountInventaryTable = async (data: ModelInstrument): Promise<void> => {
  state.parametrs.instrument = data.id;
  state.openModal.instrument = true;
};

const unmountClickTable = async (data: any): Promise<void> => {
  if (state.selectedObjectId === data.id) {
    state.selectedObjectId = null;
    state.selectedItemName = '';
    await tableRevisionRef.value.clearAllData();
  } else {
    state.selectedObjectId = data?.id;
    state.selectedItemName = data?.name;
  }
};

const changeTypeObject = async (data: number): Promise<void> => {
  state.isTypeChanged = true;
  filterType(data);
  setQueries({
    typeObject: state.typeObject
  });
};

const unmountTable = async (data: any): Promise<void> => {
  const result = await scladStore.putRemains(data);

  if (result) {
    filterType(state.selectItem);
    return showMessage('', 'Количество изменено', 's');
  }

  showMessage('', 'Произошла ошибка при изменении количества', 'e');
};

const filterType = (inx: number): void | boolean => {
  state.selectItem = inx;

  switch (state.selectItem) {
    case 0:
      state.typeObject = RevisionEntityTypes.product;
      break;
    case 1:
      state.typeObject = RevisionEntityTypes.cbed;
      break;
    case 2:
      state.typeObject = RevisionEntityTypes.detal;
      break;
    case 3:
      state.typeObject = RevisionEntityTypes.material;
      break;
    case 4:
      state.typeObject = RevisionEntityTypes.instrument;
      break;
    case 5:
      state.typeObject = RevisionEntityTypes.equipment;
      break;
    case 6:
      state.typeObject = RevisionEntityTypes.inventary;
      break;
    default:
      return false;
  }
};

onBeforeMount(async () => {
  const entityId = Number(route.params.entityId);

  switch (route.params.entityType) {
    case RevisionEntityTypes.product:
      filterType(0);
      state.entity = await productStore.getAllProductById({
        id: entityId,
        isExtension: false,
        modelsInclude: []
      });
      break;
    case RevisionEntityTypes.cbed:
      filterType(1);
      state.entity = await cbedStore.getOneCbEdById({
        id: entityId,
        modelsInclude: []
      });
      break;
    case RevisionEntityTypes.detal:
      filterType(2);
      state.entity = await detalStore.getOneDetal({
        id: entityId,
        modelsInclude: []
      });
      break;
    case RevisionEntityTypes.material:
      filterType(3);
      state.entity = await materialStore.fetchGetOneMaterial({
        id: entityId,
        light: true
      });
      break;
    case RevisionEntityTypes.instrument:
      filterType(4);
      state.entity = await instrumentStore.fetchOneNameInstrument(entityId);
      break;
    case RevisionEntityTypes.equipment:
      filterType(5);
      state.entity = await equipmentStore.fetchOneEquipment(entityId);
      break;
    case RevisionEntityTypes.inventary:
      filterType(6);
      state.entity = await inventaryStore.fetchOneInventary(entityId);
      break;
    default:
      filterType(getTypeIndex(getInitialTypeObject()));
  }

  if (state.entity) {
    scladStore.clearRevision();
    await unmountClickTable({
      id: entityId,
      name: state.entity.name
    });
  }
});
</script>

<style scoped>
:global(body) {
  overflow-x: auto;
}
.revision {
  display: grid;
  gap: 10px;
}

.revision__tables {
  display: grid;
  grid-template-columns: 50% 1fr;
  gap: 10px;
}

.revision__message {
  font-size: 14px;
  & .revision__message__star {
    --red1: var(--error-dark-color);
    color: var(--red1);
  }
}

.revision__switch {
  display: flex;
  &:deep(.switch-yui-kit-list) {
    gap: 6px;
  }
}

:deep(li.switch-yui-kit-item) {
  width: initial;
}
</style>
