<template>
  <BasePage
    class="revision"
    data-testid="Revision"
    @unmount-support="startThisTour"
  >
    <template #title>{{ $tt('revision.title') }}</template>
    <section class="revision__section" data-testid="Revision-Section">
      <div class="revision__switch">
        <YSwitch
          data-testid="Revision-Switch"
          data-tour-id="Revision-Switch"
          :default-value="$tt('revisionEntityTypes', state.typeObject)"
          :disabled="isDisabledSwitch"
          :items="state.arrData"
          @change="({ index }) => changeTypeObject(index)"
        />
        <details class="revision__mobile">
          <summary>QR-код для телефона</summary>
          <a aria-label="Открыть мобильные приложения" :href="appsUrl">
            <QrcodeVue
              render-as="svg"
              :margin="4"
              :size="160"
              :value="appsUrl"
            />
          </a>
        </details>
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
          :is-loading="state.isLoading"
          :is-paginating="state.isPaginating"
          :is-type-changed="state.isTypeChanged"
          :items="state.items"
          :search-string-placeholder="$tt('revision.table.search')"
          :title="$tt('entityNames.product')"
          :total-count="state.itemsTotalCount"
          :type-object="RevisionEntityTypes.product"
          @unmount="unmountTable"
          @unmount-click="unmountClickTable"
          @unmount-dbl-click="unmountProductTable"
          @unmount-scroll="callPagination"
          @unmount-search="unmountSearchRevision"
        />
        <TableRevisionPagination
          v-if="state.typeObject === RevisionEntityTypes.cbed"
          ref="tableRevision"
          data-testid="Revision-TableRevisionPagination-Cbeds"
          query-key="q"
          :initial-search-string="props.q"
          :is-loading="state.isLoading"
          :is-paginating="state.isPaginating"
          :is-type-changed="state.isTypeChanged"
          :items="state.items"
          :search-string-placeholder="$tt('revision.table.searchNotProduct')"
          :title="`${$tt('entityNames.cbed')} ${$tt('revision.cbedTableTitle')}`"
          :total-count="state.itemsTotalCount"
          :type-object="RevisionEntityTypes.cbed"
          @unmount="unmountTable"
          @unmount-click="unmountClickTable"
          @unmount-dbl-click="unmountCbedTable"
          @unmount-scroll="callPagination"
          @unmount-search="unmountSearchRevision"
        />
        <TableRevisionPagination
          v-if="state.typeObject === RevisionEntityTypes.detal"
          ref="tableRevision"
          data-testid="Revision-TableRevisionPagination-Detals"
          query-key="q"
          :initial-search-string="props.q"
          :is-loading="state.isLoading"
          :is-paginating="state.isPaginating"
          :is-type-changed="state.isTypeChanged"
          :items="state.items"
          :search-string-placeholder="$tt('revision.table.searchNotProduct')"
          :title="`${$tt('entityNames.detal')} ${$tt('revision.detalTableTitle')}`"
          :total-count="state.itemsTotalCount"
          :type-object="RevisionEntityTypes.detal"
          @unmount="unmountTable"
          @unmount-click="unmountClickTable"
          @unmount-dbl-click="unmountDetalTable"
          @unmount-scroll="callPagination"
          @unmount-search="unmountSearchRevision"
        />
        <TableRevisionPagination
          v-if="state.typeObject === RevisionEntityTypes.material"
          ref="tableRevision"
          data-testid="Revision-TableRevisionPagination-Materials"
          query-key="q"
          :initial-search-string="props.q"
          :is-loading="state.isLoading"
          :is-paginating="state.isPaginating"
          :is-type-changed="state.isTypeChanged"
          :items="state.items"
          :search-string-placeholder="$tt('revision.table.searchMaterial')"
          :title="$tt('entityNames.material')"
          :total-count="state.itemsTotalCount"
          :type-object="RevisionEntityTypes.material"
          @unmount="unmountTable"
          @unmount-click="unmountClickTable"
          @unmount-dbl-click="unmountMaterialTable"
          @unmount-scroll="callPagination"
          @unmount-search="unmountSearchRevision"
        />
        <TableRevisionPagination
          v-if="state.typeObject === RevisionEntityTypes.instrument"
          ref="tableRevision"
          data-testid="Revision-TableRevisionPagination-Instruments"
          query-key="q"
          :initial-search-string="props.q"
          :is-loading="state.isLoading"
          :is-paginating="state.isPaginating"
          :is-type-changed="state.isTypeChanged"
          :items="state.items"
          :search-string-placeholder="$tt('revision.table.searchMaterial')"
          :title="$tt('entityNames.instrument')"
          :total-count="state.itemsTotalCount"
          :type-object="RevisionEntityTypes.instrument"
          @unmount="unmountTable"
          @unmount-click="unmountClickTable"
          @unmount-dbl-click="unmountInstrumentTable"
          @unmount-scroll="callPagination"
          @unmount-search="unmountSearchRevision"
        />

        <TableRevisionPagination
          v-if="state.typeObject === RevisionEntityTypes.equipment"
          ref="tableRevision"
          data-testid="Revision-TableRevisionPagination-equipments"
          query-key="q"
          :initial-search-string="props.q"
          :is-loading="state.isLoading"
          :is-paginating="state.isPaginating"
          :is-type-changed="state.isTypeChanged"
          :items="state.items"
          :search-string-placeholder="$tt('revision.table.searchMaterial')"
          :title="$tt('entityNames.equipment')"
          :total-count="state.itemsTotalCount"
          :type-object="RevisionEntityTypes.equipment"
          @unmount="unmountTable"
          @unmount-click="unmountClickTable"
          @unmount-dbl-click="unmountEquipmentTable"
          @unmount-scroll="callPagination"
          @unmount-search="unmountSearchRevision"
        />

        <TableRevisionPagination
          v-if="state.typeObject === RevisionEntityTypes.inventary"
          ref="tableRevision"
          data-testid="Revision-TableRevisionPagination-inventaries"
          query-key="q"
          :initial-search-string="props.q"
          :is-loading="state.isLoading"
          :is-paginating="state.isPaginating"
          :is-type-changed="state.isTypeChanged"
          :items="state.items"
          :search-string-placeholder="$tt('revision.table.searchMaterial')"
          :title="$tt('entityNames.inventary')"
          :total-count="state.itemsTotalCount"
          :type-object="RevisionEntityTypes.inventary"
          @unmount="unmountTable"
          @unmount-click="unmountClickTable"
          @unmount-dbl-click="unmountInventaryTable"
          @unmount-scroll="callPagination"
          @unmount-search="unmountSearchRevision"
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
      :id="state.parametrs.detal"
      :data-testid="`Revision-ModalDetal`"
      :open="state.openModal.detal"
      @unmount-close="unmountCloseModal"
    />

    <ModalCbed
      :id="state.parametrs.cbed"
      :data-testid="`Revision-ModalCbed`"
      :open="state.openModal.cbed"
      @unmount-close="unmountCloseModal"
    />

    <ModalProduct
      :id="state.parametrs.product"
      :data-testid="`Revision-ModalProduct`"
      :open="state.openModal.product"
      @unmount-close="unmountCloseModal"
    />
    <ModalMaterialInformation
      :id="state.parametrs.material"
      :open="state.openModal.material"
      @unmount-close="unmountCloseModal"
    />
    <ModalInstrumentInformation
      :id="state.parametrs.instrument"
      :data-testid="`Revision-ModalInstrument`"
      :open="state.openModal.instrument"
      @unmount-close="unmountCloseModal"
    />
    <ModalInventaryInformation
      :id="state.parametrs.inventary"
      :data-testid="`Revision-ModalInventary`"
      :open="state.openModal.inventary"
      @unmount-close="unmountCloseModal"
    />
    <ModalEquipmentInformation
      :id="state.parametrs.equipment"
      :data-testid="`Revision-ModalEquipment`"
      :open="state.openModal.equipment"
      @unmount-close="unmountCloseModal"
    />
  </BasePage>
</template>
<script setup lang="ts">
import QrcodeVue from 'qrcode.vue';
import {
  reactive,
  computed,
  onMounted,
  watch,
  defineAsyncComponent
} from 'vue';
import { showMessage } from '@/utils/';

import useScladApi from '@/api/sclad';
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
  GetRemainsDtoZodType,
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
import { isClientError } from '@pksep/reqi';
import { handleScroll } from '@/utils/pagination';

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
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

const appsUrl = new URL('/apps/', window.location.origin).href;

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

const scladApi = useScladApi();
const { putRemains } = useScladApi();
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
  selectItem: 0,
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
  searchString: props.q || '',
  page: 0,
  items: [],
  itemsTotalCount: 0,
  isLoading: false,
  isPaginating: false
});
const tableRevisionRef =
  useTemplateRef<InstanceType<typeof TableHistoryRevision>>('tableRevisionRef');
const tableRevision =
  useTemplateRef<InstanceType<typeof TableRevisionPagination>>('tableRevision');

const isDisabledSwitch = computed<boolean>(() => {
  if (!tableRevision.value || !tableRevisionRef.value) return false;

  return (
    state.isLoading ||
    state.isPaginating ||
    tableRevisionRef.value.state.loader ||
    tableRevisionRef.value.state.isPaginating
  );
});

const unmountCloseModal = (): void => {
  state.openModal.cbed = false;
  state.openModal.detal = false;
  state.openModal.product = false;
  state.openModal.material = false;
  state.openModal.instrument = false;
  state.openModal.equipment = false;
  state.openModal.inventary = false;
};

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

const unmountSearchRevision = async (data: string): Promise<void> => {
  clearPaginationData();
  state.searchString = data;

  await tableRevisionRef.value.clearAllData();
  state.isLoading = true;
  await updateData();
};

const changeTypeObject = async (data: number): Promise<void> => {
  state.isTypeChanged = true;
  filterType(data);
  setQueries({
    typeObject: state.typeObject
  });
};

/**
 * Обновляет остаток выбранной позиции и синхронизирует таблицу ревизии.
 * @param data параметры обновляемого остатка из таблицы ревизии
 */
const unmountTable = async (data: any): Promise<void> => {
  try {
    // Отправляем изменение остатка через API-слой склада.
    const result = await putRemains(data);

    if (result) {
      tableRevision.value?.closeConfirmModal();

      const item = state.items.find(item => item.id === data.entityId);

      item.quantity = data.quantity;

      return showMessage('', 'Количество изменено', 's');
    }

    // Показываем общее сообщение, если API не вернул данные ревизии.
    showMessage('', 'Произошла ошибка при изменении количества', 'e');
  } catch (error) {
    if (isClientError(error)) {
      // Показываем пользователю сообщение клиентской ошибки из API.
      showMessage('', error.message, 'e');
      return;
    }

    // Не скрываем неизвестные ошибки, чтобы глобальные обработчики получили их.
    throw error;
  }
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

const updateData = async (entityId: number = null): Promise<void> => {
  try {
    const paginationData: GetRemainsDtoZodType = {
      page: state.page,
      searchString: state.searchString,
      entityType: state.typeObject,
      entityId: null
    };

    if (entityId) paginationData.entityId = entityId;

    const result = await scladApi.fetchRemainsPagination(paginationData);

    state.itemsTotalCount = result.count;
    state.items = state.items.concat(
      result.rows.map(item => ({
        ...item,
        modalQuantity: Number(item.quantity)
      }))
    );
  } finally {
    state.isLoading = false;
  }
};

const clearPaginationData = (): void => {
  state.page = 0;
  state.searchString = '';
  state.items = [];
  state.itemsTotalCount = 0;
};

const paginationFetch = async (): Promise<void> => {
  try {
    state.page += 1;
    state.isPaginating = true;
    await updateData();
  } catch {
    state.page--;
  } finally {
    state.isPaginating = false;
  }
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.itemsTotalCount,
    itemsLength: state.items.length,
    state: state,
    scrollElement: '.revision__table-pagination'
  });
};

onMounted(async () => {
  state.isLoading = true;
  const entityId = Number(route.params.entityId);

  switch (route.params.entityType) {
    case RevisionEntityTypes.product:
      filterType(0);
      state.entity = await productStore.getAllProductById({
        id: entityId,
        modelsInclude: []
      });
      break;
    case RevisionEntityTypes.cbed:
      filterType(1);
      state.entity = await cbedStore.getOneCbEdById({
        id: entityId,
        modelsInclude: [],
        isExtension: false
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

  updateData(entityId);

  watch(
    () => state.typeObject,
    async () => {
      clearPaginationData();
      state.isLoading = true;
      await updateData();
    }
  );

  if (state.entity) {
    await unmountClickTable({
      id: entityId,
      name: state.entity.name
    });
  }
});
</script>

<style scoped>
.revision__mobile {
  position: relative;
  align-self: center;
  margin-left: auto;
}
.revision__mobile summary {
  cursor: pointer;
  color: var(--text-brand);
  padding: 8px;
}
.revision__mobile a {
  position: absolute;
  z-index: 3;
  right: 0;
  background: white;
  border: 1px solid var(--border-default);
}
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
    --red1: var(--status-errorDark);
    color: var(--red1);
  }
}

.revision__switch {
  display: flex;
  &:deep(.switch-yui-kit-list) {
    gap: 6px;
  }
}

.revision__section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

:deep(li.switch-yui-kit-item) {
  width: initial;
}
</style>
