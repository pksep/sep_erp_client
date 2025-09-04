<template>
  <Loader v-if="state.loader" data-testid="BaseProducts-Loader" />
  <BasePage
    class="productsdb"
    data-testid="BaseProducts-Container-MainContainer"
  >
    <template #title>База изделий, сборок и деталей</template>

    <template #default>
      <div
        class="productsdb__header"
        data-testid="BaseProducts-Header-Container"
      >
        <Filter
          @unmount="unmountFilterParams"
          disable-sort-by-own
          add-filter-by-discontinued
          data-testid="BaseProducts-Filter-Component"
        />
      </div>
      <section
        class="productsdb__tables"
        data-testid="BaseProducts-Tables-Container"
      >
        <TableProduct
          data-testid="BaseDetals-Table-Product"
          @unmount-set="setProduct"
          @unmount-db-set="handleModalProduct"
          :status="stateSelect.status.product"
          :filter-params="state.filterParams"
        />
        <TableCbed
          data-testid="BaseDetals-Table-Cbed"
          @unmount-set="setCbed"
          @unmount-db-set="handleModalCbed"
          :status="stateSelect.status.cbed"
          :filter-params="state.filterParams"
          :list-cbed="stateSelect.oneProductListCbed"
        />
        <TableDetal
          data-testid="BaseDetals-Table-Detal"
          @unmount-set="setDetals"
          @unmount-db-set="handleModalDetal"
          :status="stateSelect.status.detal"
          :filter-params="state.filterParams"
          :list-detal="stateSelect.oneProductListDetal"
        />
      </section>
      <div class="productsdb__editing" v-if="state.hasAcess">
        <YButton
          size="small"
          type="primary"
          data-testid="BaseProducts-Button-Create"
          @click="state.dialogOpen = true"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="plus" />
          </template>
          Создать
        </YButton>
        <YButton
          size="small"
          :disabled="stateSelect.isDisabled"
          @click="createCopy"
          data-testid="BaseProducts-Button-CreateCopy"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="plus" />
          </template>
          Создать копированием
        </YButton>
        <YButton
          data-testid="BaseProducts-Button-Edit"
          size="small"
          :disabled="stateSelect.isDisabled"
          @click="edit"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="editing" />
          </template>
          Редактировать
        </YButton>
        <YButton
          size="small"
          :disabled="stateSelect.isDisabled"
          @click="openBanDialog"
          data-testid="BaseProducts-Button-Archive"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="archive" />
          </template>
          Архив
        </YButton>
      </div>
    </template>
  </BasePage>

  <ModalConfirm
    v-if="state.banDialogOpen"
    :open="state.banDialogOpen"
    @unmount-confirm="banned"
    @unmount-close="unmountCloseConfirm"
  >
    <template #title>Архив</template>

    <template #default>
      Вы уверены, что хотите перенести в архив “{{ state.selectedItem.name }}”?
      Все, связанные с этой сущностью, наборы будут деактивированы.
    </template>
  </ModalConfirm>
  <YDialog
    data-testid="BaseProducts-Dialog-CreateOptions"
    class="productsdb-dialog"
    v-show="state.dialogOpen"
    :open="state.dialogOpen"
    height="260px"
    @close="state.dialogOpen = false"
  >
    <template v-for="(element, inx) in createDialogElements" :key="inx">
      <RouterLink
        class="productsdb-dialog__link"
        :to="{ name: element.name }"
        :data-testid="`BaseProducts-CreateLink-${element.icon}`"
      >
        <YCard
          class="productsdb-dialog__card"
          :data-testid="`BaseProducts-CreatLink-Card${element.icon}`"
        >
          <YIcon
            class="productsdb-dialog__icon"
            :name="element.icon"
            color="#77A6FF"
            :data-testid="`BaseProducts-CreatLink-Card${element.icon}`"
          />
          <span :data-testid="`BaseProducts-CreatLink-Title${element.icon}`">
            {{ element.text }}
          </span>
        </YCard>
      </RouterLink>
    </template>
  </YDialog>
  <ModalDetal
    :open="stateSelect.showModal.detal"
    :id="stateSelect.parametrs.detal"
    data-testid="BaseDetals-Modal-Detal"
    @unmount="closeModal(EntityTypes.detal)"
  />
  <ModalCbed
    :id="state.parametrs_cbed"
    :open="state.isShowCbedModal"
    :data-testid="`BaseProducts-Modal-Cbed`"
    @unmount="unmountCloseModal"
  />
  <ModalProduct
    :open="state.isShowProductModal"
    :id="state.parametrs_product"
    :data-testid="`BaseProducts-Modal-Product`"
    @unmount="unmountCloseModal"
  />
</template>
<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { useRouter } from 'vue-router';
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
import Loader from '@/UI/Loader.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { EntityTypes } from '@sep-erp-server/zod-shared';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const router = useRouter();

const {
  state: stateSelect,
  setDetals,
  setCbed,
  setProduct,
  handleModalProduct,
  handleModalCbed,
  handleModalDetal,
  closeModal
} = useDetalsSelection();

const createDialogElements = [
  {
    text: 'Изделие',
    icon: 'the-base-of-the-tool',
    name: 'product-add'
  },
  {
    text: 'Сборочную единицу',
    icon: 'base-of-assembly-units',
    name: 'cbed-add'
  },
  {
    text: 'Деталь',
    icon: 'base-detail',
    name: 'detal-add'
  }
];

const editRouteName = {
  detal: 'detal-edit',
  cbed: 'cbed-edit',
  product: 'product-edit'
};

const state = reactive({
  loader: false,
  tr_cb: null,
  keyPromptMini: null,
  selectEntityType: IzdType.product,
  tr_product: null,
  tr: null,
  detalModalKey: random(1, 999),
  cbedModalKey: random(1, 999),
  parametrs_cbed: null,
  parametrs_detal: null,
  parametrs_product: null,
  isShowProductModal: false,
  isShowCbedModal: false,
  dialogOpen: false,
  banDialogOpen: false,

  productOperation: [],
  cbedOperation: [],
  detalOperation: [],
  isDisabled: true,

  filterParams: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false,
    isDiscontinued: false
  },
  selectedItem: {
    id: null,
    name: null,
    type: null
  },
  getAuth: computed(() => authStore.getAuth),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseProduct', 'changeEverything')
  )
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.parametrs_product = null;
  state.parametrs_cbed = null;
};

const unmountFilterParams = async (filter: IStateFilterDetal) =>
  (state.filterParams = filter);

const infoModalCbed = ({ cb }) => {
  if (!cb) return false;
  state.parametrs_cbed = cb.id;
  state.cbedModalKey = random(1, 999);
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.isShowProductModal = true;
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
  stateSelect.isDisabled = true;
  state.banDialogOpen = false;
};
</script>

<style scoped>
:global(.container) {
  margin-left: 240px;
}
.productsdb {
  display: grid;
  justify-content: start;
}

:deep(tr.table-yui-kit__tr.passive) {
  background: #f8f8f9;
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
  padding: 50px 30px !important;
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
