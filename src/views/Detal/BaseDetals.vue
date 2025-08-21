<template>
  <Loader v-if="state.loader" data-testid="BaseDetals-Loader" />
  <BasePage class="detailsdb" data-testid="BaseDetals-Container-MainContainer">
    <template #title>База изделий, сборок и деталей</template>

    <template #default>
      <div class="detailsdb__header" data-testid="BaseDetals-Header-Container">
        <Filter
          @unmount="unmountFilterParams"
          disable-sort-by-own
          add-filter-by-discontinued
          data-testid="BaseDetals-Filter-Component"
        />
      </div>
      <section
        class="detailsdb__tables"
        data-testid="BaseDetals-Tables-Container"
      >
        <TableProduct
          data-testid="BaseDetals-Table-Product"
          @unmount-set="setProduct"
          @unmount-db-set="handleModalProduct"
          :status="state.status.product"
          :filter-params="state.filterParams"
        />
        <TableCbed
          data-testid="BaseDetals-Table-Cbed"
          @unmount-set="setCbed"
          @unmount-db-set="handleModalCbed"
          :status="state.status.cbed"
          :filter-params="state.filterParams"
          :list-cbed="state.oneProductListCbed"
        />
        <TableDetal
          data-testid="BaseDetals-Table-Detal"
          @unmount-set="setDetals"
          @unmount-db-set="handleModalDetal"
          :status="state.status.detal"
          :filter-params="state.filterParams"
          :list-detal="state.oneProductListDetal"
        />
      </section>
      <div class="detailsdb__editing" v-if="state.hasAcess">
        <YButton
          size="small"
          type="primary"
          data-testid="BaseDetals-Button-Create"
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
          data-testid="BaseDetals-Button-CreateCopy"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="plus" />
          </template>
          Создать копированием
        </YButton>
        <YButton
          data-testid="BaseDetals-Button-Edit"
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
          data-testid="BaseDetals-Button-Archive"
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
    data-testid="BaseDetals-Dialog-CreateOptions"
    class="detailsdb-dialog"
    v-show="state.dialogOpen"
    :open="state.dialogOpen"
    height="260px"
    @close="state.dialogOpen = false"
  >
    <template v-for="(element, inx) in createDialogElements" :key="inx">
      <RouterLink
        class="detailsdb-dialog__link"
        :to="element.href"
        :data-testid="`BaseDetals-CreateLink-${element.icon}`"
      >
        <YCard
          class="detailsdb-dialog__card"
          :data-testid="`BaseDetals-CreatLink-Card${element.icon}`"
        >
          <YIcon
            class="detailsdb-dialog__icon"
            :name="element.icon"
            color="#77A6FF"
            :data-testid="`BaseDetals-CreatLink-Card${element.icon}`"
          />
          <span :data-testid="`BaseDetals-CreatLink-Title${element.icon}`">
            {{ element.text }}
          </span>
        </YCard>
      </RouterLink>
    </template>
  </YDialog>
  <ModalDetal
    :open="state.showModal.detal"
    :id="state.parametrs.detal"
    data-testid="BaseDetals-Modal-Detal"
    @unmount="closeModal(EntityTypes.detal)"
  />
  <ModalCbed
    :open="state.showModal.cbed"
    :id="state.parametrs.cbed"
    data-testid="BaseDetals-Modal-Cbed"
    @unmount="closeModal(EntityTypes.cbed)"
  />
  <ModalProduct
    :open="state.showModal.product"
    :id="state.parametrs.product"
    data-testid="BaseDetals-Modal-Product"
    @unmount="closeModal(EntityTypes.product)"
  />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import {
  IzdType,
  ModuleInclude,
  ActionEntityTypes,
  EntityTypes,
  ModelDetal,
  ModelProduct,
  ModelCbed
} from '@sep-erp-server/zod-shared';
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

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const router = useRouter();

const createDialogElements = [
  {
    text: 'Изделие',
    icon: 'the-base-of-the-tool',
    href: '/createproduct'
  },
  {
    text: 'Сборочную единицу',
    icon: 'base-of-assembly-units',
    href: '/cbed/create'
  },
  {
    text: 'Деталь',
    icon: 'base-detail',
    href: '/detal/add'
  }
];

const state = reactive({
  loader: false,
  keyPromptMini: null,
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
  parametrs: {
    cbed: null,
    detal: null,
    product: null
  },
  status: {
    cbed: null,
    product: null,
    detal: null
  },
  showModal: {
    cbed: false,
    product: false,
    detal: false
  },
  detalModalKey: random(1, 999),
  cbedModalKey: random(1, 999),
  productModalKey: random(1, 999),
  selected: null,
  selectedItem: {
    id: null,
    name: null,
    type: null
  },
  selectEntityType: IzdType.product,
  getAuth: computed(() => authStore.getAuth),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  )
});

const unmountFilterParams = async (filter: IStateFilterDetal) =>
  (state.filterParams = filter);

const handleModalCbed = (cb: Pick<ModelCbed, 'id'>): false | void => {
  if (!cb) return false;
  state.parametrs.cbed = cb.id;
  state.showModal.cbed = true;
};

const handleModalProduct = (
  product: Pick<ModelProduct, 'id'>
): false | void => {
  if (!product) return false;
  state.parametrs.product = product.id;
  state.showModal.product = true;
};

const handleModalDetal = (detal: Pick<ModelDetal, 'id'>): false | void => {
  if (!detal) return false;
  state.parametrs.detal = detal.id;
  state.showModal.detal = true;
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

const setDetals = async (detal: ModelDetal): Promise<void> => {
  if (state.selected && state.selected?.id === detal.id) {
    if (state.status.product === 'passive' && state.status.cbed !== 'passive') {
      state.status.product = 'active';
    }
    if (state.status.cbed === 'passive') {
      state.status.cbed = 'active';
    }
    state.status.detal = null;
    state.selected = null;
    return;
  }
  const res = await detalStore.getOneDetal({
    id: detal.id,
    modelsInclude: [ModuleInclude.material, ModuleInclude.document]
  });
  detalStore.addOneSelectDetal(res);
  state.selected = {
    ...detal,
    type: EntityTypes.detal
  };

  if (state.status.cbed === 'active') {
    state.status.cbed = 'passive';
  }
  state.status.detal = 'active';
};

const setCbed = async (cbed: ModelCbed): Promise<void | false> => {
  if (state.status.cbed !== null) {
    state.status.cbed = 'passive';
  }

  if (
    (state.selected && state.selected?.id == cbed.id) ||
    state.status.cbed === 'active'
  ) {
    detalStore.clearFilterDetalByProduct();
    state.status.cbed = null;
    if (state.status.detal === 'active') {
      state.status.detal = null;
    }
    if (state.status.product === 'passive') {
      state.status.product = 'active';
    }
    state.oneProductListDetal = [];
    return (state.selected = null);
  }
  const res = await cbedStore.getOneCbEdById({
    id: cbed.id
  });
  if (!res) return false;

  state.oneProductListDetal = res.listDetal;
  state.selected = {
    ...res,
    type: EntityTypes.cbed
  };

  if (state.status.product === 'active') {
    state.status.product = 'passive';
  }

  if (state.status.detal === 'active') {
    state.status.detal = null;
  }
  state.status.cbed = 'active';
};

const setProduct = async (product: ModelProduct): Promise<void | false> => {
  if (state.status.product !== null) {
    state.status.product = 'passive';
  }
  if (state.selected?.id === product.id || state.status.product === 'active') {
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    if (state.status.detal === 'active') {
      state.status.detal = null;
    }
    if (state.status.cbed === 'active' || state.status.cbed === 'passive') {
      state.status.cbed = null;
    }
    state.status.product = null;
    state.oneProductListCbed = [];
    state.oneProductListDetal = [];
    state.selected = null;
    return;
  }

  const res = await productStore.getAllProductById({
    id: product.id
  });
  if (!res) return false;

  productStore.setOneProduct(res);
  state.oneProductListCbed = res.listCbed;
  state.oneProductListDetal = res.listDetal;

  if (state.status.detal === 'active') {
    state.status.detal = null;
  }
  if (state.status.cbed === 'active' || state.status.cbed === 'passive') {
    state.status.cbed = null;
  }
  state.status.product = 'active';

  state.selected = {
    ...res,
    type: EntityTypes.product
  };
};

const closeModal = (type: EntityTypes): void => {
  state.parametrs[type] = null;
  state.showModal[type] = null;
};

const createCopy = () => {
  Object.entries(state.selected).map(([type, category]) => {
    if (category != null && !category?.passive) {
      router.push({ path: `/${type}/edit/true/${category.id}` });
    }
  });
};

const edit = () => {
  Object.entries(state.selected).map(([type, category]) => {
    if (category != null && !category?.passive) {
      router.push({ path: `/${type}/edit/false/${category.id}` });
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
.detailsdb {
  display: grid;
  justify-content: start;
}

:deep(tr.table-yui-kit__tr.passive) {
  background: #f8f8f9;
}

.detailsdb__title {
  margin: 8px 0 15px;
  font-size: 18px;
}

.detailsdb__tables {
  display: grid;
  grid-template-columns: repeat(3, 0.8fr);
  justify-items: center;
  justify-content: center;
  gap: 10px;
}

.detailsdb__editing {
  display: flex;
  gap: 10px;
  margin-top: 10px;
  justify-content: flex-end;
}

.detailsdb-dialog__link {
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

.detailsdb-dialog__card {
  padding: 50px 30px !important;
  & span {
    max-width: 62px;
    margin-right: 30px;
  }
}

.detailsdb-dialog__icon {
  width: 2.85rem;
  height: 2.85rem;
  margin-right: 5px;
}
</style>
