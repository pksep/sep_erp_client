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
          data-testid="BaseProducts-Table-Product"
          @unmount_set_product="setProduct"
          @unmount_db_set_product="infoModalProduct"
          :filter-params="state.filterParams"
        />
        <TableCbed
          data-testid="BaseProducts-Table-Cbed"
          @unmount_set_cbed="setCbed"
          @unmount_db_set_cbed="infoModalCbed"
          :filter-params="state.filterParams"
          :listCbed="state.oneProductListCbed"
        />
        <TableDetal
          data-testid="BaseProducts-Table-Detal"
          @unmount_set_detal="setDetals"
          @unmount_db_set_detal="infoDetal"
          :filter-params="state.filterParams"
          :listDetal="state.oneProductListDetal"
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
          :disabled="state.isDisabled"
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
          :disabled="state.isDisabled"
          @click="edit"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="editing" />
          </template>
          Редактировать
        </YButton>
        <YButton
          size="small"
          :disabled="state.isDisabled"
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
    :data-testid="`BaseProducts-Modal-Detal${state.detalModalKey}`"
    v-if="state.parametrs_detal"
    :id="state.parametrs_detal"
    @unmount="state.parametrs_detal = null"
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
import { random } from 'lodash';
import { eSelectSpan, IzdType } from '@sep-erp-server/zod-shared';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { computed, reactive, watch } from 'vue';
import Filter from '@/UI/Filter.vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import TableCbed from '@/components/CbEd/TableCbed.vue';
import TableDetal from '@/components/BaseDetal/TableDetal.vue';
import TableProduct from '@/components/BaseProduct/TableProduct.vue';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { IStateFilterDetal } from '@/components/BaseDetal/interfaces/interfaces';
import { ModuleInclude, ActionEntityTypes } from '@sep-erp-server/zod-shared';
import Loader from '@/UI/Loader.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import BasePage from '@/components/BasePage/BasePage.vue';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const router = useRouter();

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
  oneProductListCbed: [],
  oneProductListDetal: [],
  isDisabled: true,

  filterParams: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false,
    isDiscontinued: false
  },
  selected: {
    detal: null,
    product: null,
    cbed: null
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
    state.selected = {
      detal: null,
      cbed: null,
      product: null
    };
    state.oneProductListCbed = [];
    state.oneProductListDetal = [];
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    state.isDisabled = true;
  }
);

const unmountCloseConfirm = (): void => {
  state.banDialogOpen = false;
};

const setDetals = async ({ detal, e }) => {
  if (state.selected.detal?.id === detal.id) return;
  const res = await detalStore.getOneDetal({
    id: detal.id,
    modelsInclude: [ModuleInclude.material, ModuleInclude.document]
  });
  state.selected.detal = res;
  state.isDisabled = false;
  detalStore.addOneSelectDetal(res);

  state.tr = eSelectSpan(state.tr, e, 'active');
  if (state.tr_cb?.classList.contains('active')) {
    state.tr_cb.classList.replace('active', 'passive');
    state.selected.cbed.passive = true;
  }
};

const infoDetal = () => {
  if (!state.selected.detal) return false;

  state.detalModalKey = random(1, 999);
  state.parametrs_detal = state.selected.detal.id;
};

const setCbed = async ({ cbed, e }) => {
  if (state.selected.cbed !== null) {
    state.tr_cb?.classList.remove('passive');
  }
  if (state.selected.cbed && state.selected.cbed.id == cbed.id) {
    detalStore.clearFilterDetalByProduct();
    e.classList.remove('active');
    state.oneProductListDetal = [];
    state.isDisabled = true;
    return (state.selected.cbed = null);
  }
  const res = await cbedStore.getOneCbEdById({
    id: cbed.id
  });
  if (!res) return false;

  state.loader = true;

  const result = await cbedStore.getOneCbEdBelongs(res.id);
  if (!result) return false;
  res.detals = result.detals;
  res.products = result.products;
  state.oneProductListDetal = result.listDetal;
  state.selected.cbed = res;
  cbedStore.setOneCbed(res);
  state.loader = false;

  state.isDisabled = false;

  if (state.tr_product && state.tr_product.classList.contains('active')) {
    state.tr_product.classList.replace('active', 'passive');
    state.selected.product.passive = true;
  }

  state.tr_cb = eSelectSpan(state.tr_cb, e, 'active');
};

const setProduct = async ({ product, e }) => {
  state.selected.cbed = null;
  if (state.selected.product !== null) {
    state.tr_product.classList.remove('passive');
  }
  if (state.selected.product?.id === product.id) {
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    e.classList.remove('active');
    state.oneProductListCbed = [];
    state.oneProductListDetal = [];
    state.selected.product = null;
    state.isDisabled = true;
    return;
  }

  state.loader = true;
  const res = await productStore.getAllProductById({
    modelsInclude: [],
    id: product.id
  });
  state.loader = false;
  if (!res) return false;
  state.selected.product = res;

  productStore.setOneProduct(res);
  state.oneProductListCbed = res.listCbed;
  state.oneProductListDetal = res.listDetal;

  state.isDisabled = false;
  state.tr_product = eSelectSpan(state.tr_product, e, 'active');
};

const createCopy = () => {
  Object.entries(state.selected).map(([type, category]) => {
    if (category != null && !category?.passive) {
      router.push({
        name: editRouteName[type],
        params: { copy: 'true', id: category.id }
      });
    }
  });
};

const edit = () => {
  Object.entries(state.selected).map(([type, category]) => {
    if (category != null && !category?.passive) {
      router.push({
        name: editRouteName[type],
        params: { copy: 'false', id: category.id }
      });
    }
  });
};

const openBanDialog = () => {
  state.banDialogOpen = !state.banDialogOpen;
  Object.entries(state.selected).map(async ([type, category]) => {
    if (category != null && !category?.passive) {
      switch (type) {
        case ActionEntityTypes.product:
          state.selectedItem = {
            id: category.id,
            name: category.name,
            type: type
          };
          break;
        case ActionEntityTypes.cbed:
          state.selectedItem = {
            id: category.id,
            name: category.name,
            type: type
          };
          break;
        default:
          state.selectedItem = {
            id: category.id,
            name: category.name,
            type: type
          };
          break;
      }
    }
  });
};

const banned = async () => {
  const type = state.selectedItem.type;
  switch (type) {
    case ActionEntityTypes.product:
      await productStore.fetchDeleteProduct(state.selectedItem.id);
      await productStore.fetchAllProductOperation();
      break;
    case ActionEntityTypes.cbed:
      await cbedStore.deleteCbedById(state.selectedItem.id);
      await cbedStore.getCbEdOperations();
      break;
    default:
      await detalStore.deleteDetelyId(state.selectedItem.id);
      await detalStore.fetchAllDetalOperation();
      break;
  }
  state.isDisabled = true;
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
</style>
