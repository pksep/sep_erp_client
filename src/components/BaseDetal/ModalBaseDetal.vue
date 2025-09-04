<template>
  <BaseModal
    :openModal="state.openModal"
    title="База деталей"
    :is-disabled="state.isDisabled"
    :is-disabled-add="state.isDisabledAdd"
    :list="props.listDetal"
    :data-testid="props.dataTestid"
    v-model="state.selected.detal"
    @response="response"
    @response-add="responseAdd"
    @setIgnoreIds="setIgnoreIds"
    @unmount="closeModal"
  >
    <TableProduct
      @unmount_set_product="setProduct"
      @unmount_db_set_product="infoModalProduct"
    />
    <TableCbed
      @unmount_set_cbed="setCbed"
      @unmount_db_set_cbed="infoModalCbed"
      :list-cbed="state.oneProductListCbed"
    />
    <TableDetal
      @unmount_set_detal="setDetals"
      @unmount_db_set_detal="infoDetal"
      :list-detal="state.oneProductListDetal"
      :ids-to-ignore="state.idsToIgnore"
    />
  </BaseModal>
  <ModalProduct
    :open="state.isShowProductModal"
    :id="state.parametrs.product"
    @unmount="unmountCloseModal"
  />
  <ModalCbed
    :open="state.isShowCbedModal"
    :id="state.parametrs.cbed"
    @unmount="unmountCloseModal"
  />
  <ModalDetal
    :id="state.parametrs.detal"
    :key="state.parametrs.detalKey"
    v-if="state.parametrs.detal"
  />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /product/edit/false/17 Обновление Изделия
 * [DiscoveryConditions]:
 * Кликнул на селект "Добавить" 3 пункт - деталь (тип Д)
 */
import { random } from 'lodash';
import { eSelectSpan, ModuleInclude } from '@sep-erp-server/zod-shared';
import BaseModal from '@/layouts/BaseModal';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProduct';
import TableCbed from '@/components/CbEd/TableCbed';
import TableDetal from '@/components/BaseDetal/TableDetal';
import { IModalBaseDetalProps } from '@/components/BaseDetal/interfaces/interfaces';
import { IListType } from '@/layouts/interfaces/interfaces';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();

const props = withDefaults(defineProps<IModalBaseDetalProps>(), {
  dataTestid: 'ModalBaseDetal',
  listDetal: () => []
});
const emits = defineEmits(['unmount-response-detal', 'unmount']);

const state = reactive({
  oneProductListCbed: [],
  oneProductListDetal: [],
  isDisabledAdd: false,
  selected: {
    product: null,
    cbed: null,
    detal: null
  },
  tr: {
    product: null,
    cbed: null,
    detal: null
  },
  parametrs: {
    product: null,
    detal: null,
    cbed: null,
    detalKey: random(1, 999)
  },
  isShowProductModal: false,
  isShowCbedModal: false,
  isDisabled: true,
  detalList: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  ),
  openModal: false,
  idsToIgnore: []
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.parametrs.detal = null;
  state.parametrs.product = null;
  state.parametrs.cbed = null;
};

const setIgnoreIds = (newIdsToIgnore: number[]): void => {
  state.idsToIgnore = [...newIdsToIgnore].filter(id => id);
};

const infoDetal = detal => {
  state.parametrs.detal = detal.id;
  state.parametrs.detalKey = random(1, 999);
};

const infoModalCbed = ({ cb }) => {
  if (!cb) return false;
  state.parametrs.cbed = cb.id;
  state.isShowCbedModal = true;
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs.product = product.id;
  state.isShowProductModal = true;
};

const response = (list: IListType[]): void => {
  emits('unmount-response-detal', list);
};

const responseAdd = (): void => {
  if (props.get_one) {
    state.isDisabledAdd = true;
  } else {
    state.isDisabled = true;
    state.isDisabledAdd = true;
  }
};

const setProduct = async ({ product, e }) => {
  state.selected.cbed = null;
  state.isDisabled = true;
  if (state.selected.product !== null) {
    state.tr.product.classList.remove('passive');
  }
  if (state.selected.product?.id === product.id) {
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    e.classList.remove('active');
    state.oneProductListCbed = [];
    state.oneProductListDetal = [];
    state.selected.product = null;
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

  state.tr.product = eSelectSpan(state.tr.product, e, 'active');
};

const setCbed = async ({ cbed, e }) => {
  if (state.selected.cbed !== null) {
    state.tr.cbed?.classList.remove('passive');
  }
  state.isDisabled = true;
  if (state.selected.cbed && state.selected.cbed.id == cbed.id) {
    e.classList.remove('active');
    state.oneProductListDetal = [];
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

  if (state.tr.product && state.tr.product.classList.contains('active')) {
    state.tr.product.classList.replace('active', 'passive');
    state.selected.product.passive = true;
  }

  state.tr.cbed = eSelectSpan(state.tr.cbed, e, 'active');
};

const setDetals = async ({ detal, e }) => {
  if (state.selected.detal?.id === detal.id) return;
  const res = await detalStore.getOneDetal({
    id: detal.id,
    modelsInclude: [ModuleInclude.material, ModuleInclude.document]
  });
  state.selected.detal = res;
  detalStore.addOneSelectDetal(res);

  state.tr.detal = eSelectSpan(state.tr.detal, e, 'active');
  state.isDisabled = false;
  if (state.tr.cbed?.classList.contains('active')) {
    state.tr.cbed.classList.replace('active', 'passive');
    state.selected.cbed.passive = true;
  }
};

onMounted(async () => {
  if (props.listDetal) state.detalList = props.listDetal;
  state.openModal = true;
  const selectedIds = props.listDetal.map(item => item.id);
  state.idsToIgnore = [...selectedIds].filter(id => id);
});

const closeModal = (): void => {
  state.openModal = false;

  emits('unmount');
};
</script>

<style scoped>
.base-modal {
  width: 95%;
  max-width: min-content;
  --offset-height: 20px;
}
</style>
