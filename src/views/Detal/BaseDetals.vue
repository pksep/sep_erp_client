<template>
  <main class="detailsdb">
    <div class="detailsdb__header">
      <h3 class="detailsdb__title">База изделий, сборок и деталей</h3>
      <FilterDetal @unmount="unmountFilterParams" />
    </div>
    <section class="detailsdb__tables">
      <TableProduct
        @unmount_set_product="setProduct"
        @unmount_db_set_product="infoModalProduct"
        :filter-params="state.filterParams"
      />
      <TableCbed
        @unmount_set_cbed="setCbed"
        @unmount_db_set_cbed="infoModalCbed"
        :filter-params="state.filterParams"
        :listCbed="state.oneProductListCbed"
      />
      <TableDetal
        @unmount_set_detal="setDetals"
        @unmount_db_set_detal="infoDetal"
        :filter-params="state.filterParams"
        :listDetal="state.oneProductListDetal"
      />
    </section>
    <div class="detailsdb__editing" v-if="state.hasAcess">
      <YButton size="small" @click="openBanDialog">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="plus" />
        </template>
        Создать
      </YButton>
      <YButton size="small" :disabled="state.isDisabled" @click="createCopy">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="plus" />
        </template>

        Создать копированием
      </YButton>
      <YButton size="small" :disabled="state.isDisabled" @click="edit">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="editing" />
        </template>
        Редактировать
      </YButton>
      <YButton size="small" :disabled="state.isDisabled" @click="openBanDialog">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="archive" />
        </template>
        Архив
      </YButton>
    </div>
  </main>

  <YDialog
    :open="state.banDialogOpen"
    width="492px"
    class="detailsdb-ban"
    @close="state.banDialogOpen = false"
  >
    <h3 class="detailsdb-ban__title">Архив</h3>
    <span class="detailsdb-ban__text">
      Вы уверены, что хотите перенести в архив "{{ state.selectedItem.name }}"?
    </span>
    <div class="detailsdb-ban__buttons">
      <YButton type="secondary" @click="state.banDialogOpen = false">
        Нет
      </YButton>
      <YButton type="primary" @click="ban"> Да </YButton>
    </div>
  </YDialog>

  <YDialog
    class="detailsdb-dialog"
    :open="state.dialogOpen"
    width="606px"
    height="260px"
    @close="state.dialogOpen = false"
  >
    <template v-for="element in createDialogElements" :key="element.text">
      <RouterLink :to="element.href">
        <YCard class="detailsdb-dialog__card">
          <YIcon
            class="detailsdb-dialog__icon"
            :class="{ assembly: element.icon === 'base-of-assembly-units' }"
            :name="element.icon"
            color="#77A6FF"
          />
          {{ element.text }}
        </YCard>
      </RouterLink>
    </template>
  </YDialog>
  <ModalDetal
    :key="state.detalModalKey"
    v-if="state.parametrs_detal"
    :id="state.parametrs_detal"
  />
  <ModalCbed
    :id="state.parametrs_cbed"
    :key="state.cbedModalKey"
    v-if="state.parametrs_cbed"
  />
  <ModalProduct
    :id="state.parametrs_product"
    :key="state.productModalKey"
    v-if="state.parametrs_product"
  />
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { eSelectSpan } from '@/utils/methods';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { computed, reactive } from 'vue';
import FilterDetal from '@/components/BaseDetal/FilterDetal';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import TableCbed from '@/components/CbEd/TableCbed';
import TableDetal from '@/components/BaseDetal/TableDetal';
import TableProduct from '@/components/BaseProduct/TableProduct';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { ModuleInclude } from '@/utils/enums/common';
import { IStateFilterDetal } from '@/components/BaseDetal/interfaces/interfaces';
import { ActionObjectTypes } from "@sep-erp-server/zod-shared";

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const router = useRouter();

const createDialogElements = [
  {
    text: 'Изделие',
    icon: 'baseDetail',
    href: '/createproduct'
  },
  {
    text: 'Сборочную единицу',
    icon: 'baseOfAssemblyUnits',
    href: '/cbed/create'
  },
  {
    text: 'Деталь',
    icon: 'baseDetail',
    href: '/detal/add'
  }
];

const state = reactive({
  tr_cb: null,
  tr_product: null,
  tr: null,
  detalModalKey: random(1, 999),
  cbedModalKey: random(1, 999),
  parametrs_cbed: null,
  parametrs_detal: null,
  parametrs_product: null,
  productModalKey: random(1, 999),
  dialogOpen: false,
  banDialogOpen: false,

  productOperation: [],
  cbedOperation: [],
  detalOperation: [],
  oneProductListCbed: [],
  oneProductListDetal: [],
  loader: false,
  isDisabled: true,

  filterParams: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false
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
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  )
});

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
  state.productModalKey = random(1, 999);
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

  const result = await cbedStore.getOneCbEdBelongs(res.id);
  if (!result) return false;

  res.detals = result.detals;
  res.products = result.products;
  state.oneProductListDetal = result.listDetal;
  state.selected.cbed = res;
  cbedStore.setOneCbed(res);
  state.isDisabled = false;

  if (state.tr_product && state.tr_product.classList.contains('active')) {
    state.tr_product.classList.replace('active', 'passive');
  }

  state.tr_cb = eSelectSpan(state.tr_cb, e, 'active');
};

const setProduct = async ({ product, e }) => {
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

  const res = await productStore.getAllProductById({
    id: product.id
  });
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
    if (category != null) {
      router.push({ path: `/${type}/edit/true/${category.id}` });
    }
  });
};

const edit = () => {
  Object.entries(state.selected).map(([type, category]) => {
    if (category != null) {
      router.push({ path: `/${type}/edit/false/${category.id}` });
    }
  });
};

const openBanDialog = () => {
  state.banDialogOpen = true;
  Object.entries(state.selected).map(async ([type, category]) => {
    if (category != null) {
      switch (type) {
        case ActionObjectTypes.product:
          state.selectedItem = {
            id: category.id,
            name: category.name,
            type: type
          };
          break;
       case ActionObjectTypes.cbed:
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

const ban = async () => {
  state.banDialogOpen = !state.banDialogOpen;
  const type = state.selectedItem.type;
  switch (type) {
    case ActionObjectTypes.product:
      await productStore.fetchDeleteProduct(state.selectedItem.id);
      break;
    case ActionObjectTypes.cbed:
      await cbedStore.deleteCbedById(state.selectedItem.id);
      break;
    default:
      await detalStore.deleteDetelyId(state.selectedItem.id);
      break;
  }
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

:global(tr.table-yui-kit__tr.passive) {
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
  flex-direction: row;
  column-gap: 10px;
  margin-top: 10px;
  justify-content: flex-end;
}

.detailsdb-dialog__card {
  width: 162px;
  height: 140px;
  margin-right: 20px;
}

.detailsdb-dialog__icon {
  width: 40px;
  height: 40px;
  margin-right: 5px;
  &.assembly {
    width: 58px;
  }
}

.detailsdb-ban {
  background: var(--white) !important;
}

:global(.detailsdb-ban > .dialog-yui-kit__dialog-content) {
  flex-direction: column;
  gap: 20px;
}

.detailsdb-ban__buttons {
  display: grid;
  grid-auto-flow: column;
  margin-top: 5px;
  gap: 10px;
}

.detailsdb-ban__buttons .button-yui-kit {
  display: grid;
  justify-items: center;
  width: 170px;
}

.detailsdb-ban__title {
  font-weight: bold;
  font-size: 20px;
  margin: 0;
}

.detailsdb-ban__text {
  color: var(--text-grey);
  text-align: center;
  font-weight: bold;
  font-size: 14px;
}
</style>
