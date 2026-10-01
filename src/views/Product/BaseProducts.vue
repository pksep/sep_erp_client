<template>
  <Loader v-if="state.loader" data-testid="BaseProducts-Loader" />
  <BasePage
    class="productsdb"
    data-testid="BaseProducts-Container-MainContainer"
    data-tour-id="BaseProducts-Main"
    @unmount-support="startTour"
  >
    <template #title>База изделий, сборок и деталей</template>

    <template #default>
      <div
        class="productsdb__header"
        data-testid="BaseProducts-Header-Container"
      >
        <Filter
          data-testid="BaseProducts-Filter-Component"
          data-tour-id="BaseProducts-Filter"
          add-filter-by-discontinued
          disable-sort-by-own
          :initial-filter-params="state.filterParams"
          @unmount="unmountFilterParams"
        />
      </div>
      <section
        class="productsdb__tables"
        data-testid="BaseProducts-Tables-Container"
      >
        <TableProduct
          ref="tableProduct"
          data-testid="BaseDetals-Table-Product"
          data-tour-id="BaseProducts-Table-Product"
          :filter-params="state.filterParams"
          :search-string="state.search.product"
          :status="stateSelect.status.product"
          @unmount-dbl-set="openProductInformation"
          @unmount-search="search => saveSearchQuery('product', search)"
          @unmount-select-id="selectProduct"
        />
        <TableCbed
          ref="tableCbed"
          data-testid="BaseDetals-Table-Cbed"
          data-tour-id="BaseProducts-Table-Cbed"
          :filter-params="state.filterParams"
          :is-parent-filter-active="stateSelect.status.product === 'active'"
          :list-cbed="stateSelect.oneProductListCbed"
          :search-string="state.search.cbed"
          :status="stateSelect.status.cbed"
          @unmount-dbl-set="openCbedInformation"
          @unmount-search="search => saveSearchQuery('cbed', search)"
          @unmount-select-id="selectCbed"
        />
        <TableDetal
          ref="tableDetal"
          data-testid="BaseDetals-Table-Detal"
          data-tour-id="BaseProducts-Table-Detal"
          :filter-params="state.filterParams"
          :is-parent-filter-active="
            stateSelect.status.product === 'active' ||
            stateSelect.status.cbed === 'active'
          "
          :list-detal="stateSelect.oneProductListDetal"
          :search-string="state.search.detal"
          :status="stateSelect.status.detal"
          @unmount-dbl-set="openDetalInformation"
          @unmount-search="search => saveSearchQuery('detal', search)"
          @unmount-select-id="selectDetal"
        />
      </section>
      <div class="productsdb__editing" data-tour-id="BaseProducts-Actions">
        <YButton
          data-testid="BaseProducts-Button-Create"
          data-tour-id="BaseProducts-Button-Create"
          size="small"
          type="primary"
          @click="state.dialogOpen = true"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Создать
        </YButton>
        <YButton
          v-permission-disabled="{
            resource: selectedPermissionResource,
            action: 'create'
          }"
          data-testid="BaseProducts-Button-CreateCopy"
          data-tour-id="BaseProducts-Button-CreateCopy"
          size="small"
          :disabled="stateSelect.isDisabled"
          @click="createCopy"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Создать копированием
        </YButton>
        <YButton
          v-permission-disabled="{
            resource: selectedPermissionResource,
            action: 'update'
          }"
          data-testid="BaseProducts-Button-Edit"
          data-tour-id="BaseProducts-Button-Edit"
          size="small"
          :disabled="stateSelect.isDisabled"
          @click="edit"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="editing" width="16" />
          </template>
          Редактировать
        </YButton>
        <YButton
          v-permission-disabled="{
            resource: selectedPermissionResource,
            action: 'archive'
          }"
          data-testid="BaseProducts-Button-Archive"
          data-tour-id="BaseProducts-Button-Archive"
          size="small"
          :disabled="stateSelect.isDisabled"
          @click="openBanDialog"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="archive" width="16" />
          </template>
          Архив
        </YButton>
      </div>
    </template>
  </BasePage>

  <ModalConfirm
    v-if="state.banDialogOpen"
    :open="state.banDialogOpen"
    @unmount-close="unmountCloseConfirm"
    @unmount-confirm="banned"
  >
    <template #title>Архив</template>

    <template #default>
      Вы уверены, что хотите перенести в архив “{{ state.selectedItem.name }}”?
      Все, связанные с этой сущностью, наборы будут деактивированы.
    </template>
  </ModalConfirm>

  <BaseModal
    v-show="state.dialogOpen"
    class="productsdb-dialog"
    data-testid="BaseProducts-Dialog-CreateOptions"
    :open="state.dialogOpen"
    @close="state.dialogOpen = false"
  >
    <div class="productsdb-dialog__content">
      <template v-for="(element, inx) in createDialogElements" :key="inx">
        <RouterLink
          v-permission-disabled="{
            resource: element.resource,
            action: 'create'
          }"
          class="productsdb-dialog__link"
          :data-testid="`BaseProducts-CreateLink-${element.icon}`"
          :to="{ name: element.name }"
        >
          <YCard
            class="productsdb-dialog__card"
            :data-testid="`BaseProducts-CreatLink-Card${element.icon}`"
          >
            <YIcon
              class="productsdb-dialog__icon"
              color="var(--text-brand)"
              :data-testid="`BaseProducts-CreatLink-Card${element.icon}`"
              :name="element.icon"
            />
            <span :data-testid="`BaseProducts-CreatLink-Title${element.icon}`">
              {{ element.text }}
            </span>
          </YCard>
        </RouterLink>
      </template>
    </div>
  </BaseModal>

  <ModalDetal
    :id="stateSelect.parametrs.detal"
    data-testid="BaseDetals-Modal-Detal"
    :open="stateSelect.showModal.detal"
    @unmount-close="closeModal(EntityTypes.detal)"
  />
  <ModalCbed
    :id="stateSelect.parametrs.cbed"
    data-testid="BaseDetals-Modal-Cbed"
    :open="stateSelect.showModal.cbed"
    @unmount-close="closeModal(EntityTypes.cbed)"
  />
  <ModalProduct
    :id="stateSelect.parametrs.product"
    data-testid="BaseDetals-Modal-Product"
    :open="stateSelect.showModal.product"
    @unmount-close="closeModal(EntityTypes.product)"
  />
</template>
<script setup lang="ts">
import {
  computed,
  reactive,
  watch,
  onMounted,
  defineAsyncComponent,
  ref
} from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { LocationQueryValue } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useDetalsSelection } from '@/extensions/use-detals-selection';
import { IStateFilterDetal } from '@/components/BaseDetal/interfaces/interfaces';

import Filter from '@/UI/Filter.vue';
import TableCbed from '@/components/CbEd/TableCbedNew.vue';
import TableDetal from '@/components/BaseDetal/TableDetalNew.vue';
import TableProduct from '@/components/BaseProduct/TableProductNew.vue';
import type { ITableProductNewRef } from '@/components/BaseProduct/interfaces/interfaces';
import type { ITableCbedNewRef } from '@/components/CbEd/interfaces/interfaces';
import type { ITableDetalNewRef } from '@/components/BaseDetal/interfaces/interfaces';
import Loader from '@/UI/Loader.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { EntityTypes } from '@pksep/zod-shared';
import type { ModelCbed, ModelDetal, ModelProduct } from '@pksep/zod-shared';
import { useOnboardingStore } from '@/stores/onboarding';
import { baseProductsTour } from '@/views/Product/baseproducts.tour';

import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryBoolean,
  getQueryString,
  setQueryBoolean,
  setQueryString
} from '@/extensions/filters/query-filter-utils';
import BaseModal from '@/UI/Modal/BaseModal.vue';

const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);

type QueryProp = LocationQueryValue | LocationQueryValue[];

defineProps<{
  productAttention?: QueryProp;
  productDate?: QueryProp;
  productOwn?: QueryProp;
  productDiscontinued?: QueryProp;
  productQ?: QueryProp;
  cbedQ?: QueryProp;
  detalQ?: QueryProp;
}>();

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();
const onboardingStore = useOnboardingStore();
const { setQueries } = useFilters();
const tableProduct = ref<ITableProductNewRef | null>(null);
const tableCbed = ref<ITableCbedNewRef | null>(null);
const tableDetal = ref<ITableDetalNewRef | null>(null);

const {
  state: stateSelect,
  setDetals,
  setCbed,
  setProduct,
  handleModalProduct,
  handleModalCbed,
  handleModalDetal,
  closeModal
} = useDetalsSelection(undefined, { useLoadedRows: true });

/** Выбирает изделие по id из уже загруженной таблицы. */
const selectProduct = async (id: number): Promise<void> => {
  // Используем канонический сценарий выбора с моделью из таблицы.
  const product = tableProduct.value?.getProductById(id);
  if (product) await setProduct(product);
};

/** Выбирает сборку по id из уже загруженной таблицы. */
const selectCbed = async (id: number): Promise<void> => {
  // Связи сборки берутся из той же строки, которую видит пользователь.
  const cbed = tableCbed.value?.getCbedById(id);
  if (cbed) await setCbed(cbed);
};

/** Выбирает деталь по id из уже загруженной таблицы. */
const selectDetal = async (id: number): Promise<void> => {
  // Действия страницы получают выбранную деталь без отдельного запроса.
  const detal = tableDetal.value?.getDetalById(id);
  if (detal) await setDetals(detal);
};

/** Восстанавливает выбор изделия после двух click и открывает его карточку. */
const openProductInformation = async (
  product: Pick<ModelProduct, 'id'>
): Promise<void> => {
  // Без id открывать карточку изделия нельзя.
  if (product.id === null || product.id === undefined) return;

  // Два click могли снять выбор: возвращаем выделение без запроса записи.
  if (
    stateSelect.status.product !== 'active' ||
    stateSelect.selected?.id !== product.id
  ) {
    await selectProduct(product.id);
  }

  // Подробная карточка сохраняет существующую загрузку по id.
  handleModalProduct(product);
};

/** Восстанавливает выбор сборки после двух click и открывает её карточку. */
const openCbedInformation = async (
  cbed: Pick<ModelCbed, 'id'>
): Promise<void> => {
  // Два click могли снять выбор: возвращаем выделение без запроса записи.
  if (
    stateSelect.status.cbed !== 'active' ||
    stateSelect.selected?.id !== cbed.id
  ) {
    await selectCbed(cbed.id);
  }

  // Подробная карточка сохраняет существующую загрузку по id.
  handleModalCbed(cbed);
};

/** Восстанавливает выбор детали после двух click и открывает её карточку. */
const openDetalInformation = async (
  detal: Pick<ModelDetal, 'id'>
): Promise<void> => {
  // Два click могли снять выбор: возвращаем выделение без запроса записи.
  if (
    stateSelect.status.detal !== 'active' ||
    stateSelect.selected?.id !== detal.id
  ) {
    await selectDetal(detal.id);
  }

  // Подробная карточка сохраняет существующую загрузку по id.
  handleModalDetal(detal);
};

const createDialogElements = [
  {
    text: 'Изделие',
    icon: 'the-base-of-the-tool',
    name: 'product-add',
    resource: 'catalog.products'
  },
  {
    text: 'Сборочную единицу',
    icon: 'base-of-assembly-units',
    name: 'cbed-add',
    resource: 'catalog.cbeds'
  },
  {
    text: 'Деталь',
    icon: 'base-detail',
    name: 'detal-add',
    resource: 'catalog.detals'
  }
];

const editRouteName = {
  detal: 'detal-edit',
  cbed: 'cbed-edit',
  product: 'product-edit'
};

const permissionResourceByEntity = {
  detal: 'catalog.detals',
  cbed: 'catalog.cbeds',
  product: 'catalog.products'
};

const selectedPermissionResource = computed(
  () =>
    permissionResourceByEntity[stateSelect.selected?.type] || 'catalog.products'
);

const state = reactive({
  loader: false,
  dialogOpen: false,
  banDialogOpen: false,

  productOperation: [],
  cbedOperation: [],
  detalOperation: [],
  isDisabled: true,

  filterParams: {
    isSortedByAttention: getQueryBoolean(route.query.productAttention),
    isSortedByDate: getQueryBoolean(route.query.productDate),
    isSortedByOwn: getQueryBoolean(route.query.productOwn),
    isDiscontinued: getQueryBoolean(route.query.productDiscontinued)
  },
  search: {
    product: getQueryString(route.query.productQ),
    cbed: getQueryString(route.query.cbedQ),
    detal: getQueryString(route.query.detalQ)
  },
  selectedItem: {
    id: null,
    name: null,
    type: null
  },
  getAuth: computed(() => authStore.getAuth)
});

/**
 * Обновляет chip-фильтры базы продукции и сохраняет их в query.
 * @param filter Новое состояние фильтра по отметке, дате, владельцу и архивности.
 */
const unmountFilterParams = async (
  filter: IStateFilterDetal
): Promise<void> => {
  // Передаем новые фильтры в таблицы.
  state.filterParams = filter;

  // Синхронизируем активные chip-фильтры с адресной строкой.
  setQueries({
    productAttention: setQueryBoolean(filter.isSortedByAttention),
    productDate: setQueryBoolean(filter.isSortedByDate),
    productOwn: setQueryBoolean(filter.isSortedByOwn),
    productDiscontinued: setQueryBoolean(filter.isDiscontinued)
  });
};

/**
 * Сохраняет поисковую строку конкретной таблицы базы продукции.
 * @param type Тип таблицы, для которой изменился поиск.
 * @param searchString Новая поисковая строка.
 */
const saveSearchQuery = (
  type: keyof typeof state.search,
  searchString: string
): void => {
  // Обновляем локальное состояние, чтобы значение не потерялось при перерисовке.
  state.search[type] = searchString;

  // Сохраняем только заполненные строки, пустые значения удаляем из query.
  setQueries({
    [`${type}Q`]: setQueryString(searchString)
  });
};

watch(
  () => state.filterParams,
  () => {
    stateSelect.selected = null;
    stateSelect.oneProductListCbed = [];
    stateSelect.oneProductListDetal = [];
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    stateSelect.isDisabled = true;
  }
);

const unmountCloseConfirm = (): void => {
  state.banDialogOpen = false;
};

const createCopy = () => {
  const type = stateSelect.selected.type;
  if (stateSelect.status[type] !== 'passive') {
    router.push({
      name: editRouteName[type],
      params: { copy: 'true', id: stateSelect.selected.id }
    });
  }
};

const edit = () => {
  const type = stateSelect.selected.type;
  if (stateSelect.status[type] !== 'passive') {
    router.push({
      name: editRouteName[type],
      params: { copy: 'false', id: stateSelect.selected.id }
    });
  }
};

const openBanDialog = () => {
  state.banDialogOpen = !state.banDialogOpen;
  const type = stateSelect.selected.type;
  if (stateSelect.status[type] === 'active') {
    state.selectedItem = {
      id: stateSelect.selected.id,
      name: stateSelect.selected.name,
      type
    };
  }
};

const banned = async () => {
  const type = state.selectedItem.type;
  switch (type) {
    case EntityTypes.product:
      await productStore.fetchDeleteProduct(state.selectedItem.id);
      await productStore.fetchAllProductOperation();
      break;
    case EntityTypes.cbed:
      await cbedStore.deleteCbedById(state.selectedItem.id);
      await cbedStore.getCbEdOperations();
      break;
    default:
      await detalStore.deleteDetelyId(state.selectedItem.id);
      await detalStore.fetchAllDetalOperation();
      break;
  }
  state.filterParams = { ...state.filterParams };
  stateSelect.isDisabled = true;
  state.banDialogOpen = false;
};

const startTour = () => {
  onboardingStore.runTour('baseproducts');
};

onMounted(() => {
  onboardingStore.registerTour('baseproducts', baseProductsTour);
});
</script>

<style scoped>
.productsdb {
  display: grid;
  justify-content: start;
}

.productsdb-dialog {
  max-width: 780px;

  width: 100%;
  height: 260px;
  background-color: var(--table-surface-header);
}

.productsdb-dialog__content {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
}

:deep(tr.table-yui-kit__tr.passive) {
  background: var(--action-secondary-pressed-bg);
}

.productsdb__title {
  margin: 8px 0 15px;
  font-size: 18px;
}

.productsdb__tables {
  display: grid;
  grid-template-columns: repeat(3, 0.8fr);
  justify-items: center;
  justify-content: center;
  gap: 10px;
}

.productsdb__editing {
  display: flex;
  gap: 10px;
  margin-top: 10px;
  justify-content: flex-end;
}

.productsdb-dialog__link {
  &:first-child {
    margin-left: 24px;
  }
  &:last-child {
    margin-right: 24px;
  }
}

:deep(.dialog-yui-kit__dialog-content) {
  gap: 20px;
}

.productsdb-dialog__card {
  height: 140px;
  width: 220px;
  border: 1px solid var(--border-table);
  & span {
    max-width: 62px;
    margin-right: 30px;
  }
}

.productsdb-dialog__icon {
  width: 2.85rem;
  height: 2.85rem;
  margin-right: 5px;
}

@media screen and (width<=1000px) {
  .detailsdb__tables {
    grid-template-columns: repeat(1, 0.8fr);
  }
}
</style>
