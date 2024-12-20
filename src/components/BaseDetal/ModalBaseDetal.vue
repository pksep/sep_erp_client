<template>
  <BaseModal
    :openModal="state.openModal"
    title="База деталей"
    @response-detal="emits('responsDetal')"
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
    />
  </BaseModal>
  <ModalProduct
    :id="state.parametrs_product"
    :key="state.productModalKey"
    v-if="state.parametrs_product"
  />
  <ModalCbed
    :id="state.parametrs_cbed"
    :key="state.cbedModalKey"
    v-if="state.parametrs_cbed"
  />
  <ModalDetal
    :id="state.parametrs_product"
    :key="state.productModalKey"
    v-if="state.parametrs_product"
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
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProduct';
import TableCbed from '@/components/CbEd/TableCbed';
import TableDetal from '@/components/BaseDetal/TableDetal';
import { IModalBaseDetalProps } from '@/components/BaseDetal/interfaces/interfaces';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();

const props = withDefaults(defineProps<IModalBaseDetalProps>(), {});
const emits = defineEmits(['responsDetal']);

const state = reactive({
  tr_cb: null,
  tr_product: null,

  selectedProductId: null,
  oneProductListCbed: [],
  oneProductListDetal: [],
  selectedCbEdId: null,

  selectedDetal: null,
  tr: null,
  detalModalKey: random(1, 999),
  cbedModalKey: random(1, 999),
  parametrs_cbed: null,
  parametrs_detal: null,
  parametrs_product: null,
  productModalKey: random(1, 999),

  detalList: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  )
});

const setDetals = async ({ detal, e }) => {
  if (state.selectedDetal === detal.id) return;
  const res = await detalStore.getOneDetal({
    id: detal.id,
    modelsInclude: [ModuleInclude.material, ModuleInclude.document]
  });
  detalStore.addOneSelectDetal(res);

  state.tr = eSelectSpan(state.tr, e, 'active');
  if (state.tr_cb?.classList.contains('active')) {
    state.tr_cb.classList.replace('active', 'passive');
  }
};

const infoDetal = detal => {
  state.detalModalKey = random(1, 999);
  state.parametrs_detal = detal.id;
};

const infoModalCbed = ({ cb }) => {
  if (!cb) return false;
  state.parametrs_cbed = cb.id;
  state.cbedModalKey = random(1, 999);
};

const setProduct = async ({ product, e }) => {
  if (state.selectedProductId !== null) {
    state.tr_product.classList.remove('passive');
  }
  if (state.selectedProductId === product.id) {
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    e.classList.remove('active');
    state.oneProductListCbed = [];
    state.oneProductListDetal = [];
    state.selectedProductId = null;
    return;
  }

  const res = await productStore.getAllProductById({
    id: product.id
  });
  if (!res) return false;
  state.selectedProductId = product.id;
  productStore.setOneProduct(res);
  state.oneProductListCbed = res.listCbed;
  state.oneProductListDetal = res.listDetal;

  state.tr_product = eSelectSpan(state.tr_product, e, 'active');
};

const setCbed = async ({ cbed, e }) => {
  if (state.selectedCbEdId !== null) {
    state.tr_cb?.classList.remove('passive');
  }
  if (state.selectedCbEdId == cbed.id) {
    detalStore.clearFilterDetalByProduct();
    e.classList.remove('active');
    state.oneProductListDetal = [];
    return (state.selectedCbEdId = null);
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
  cbedStore.setOneCbed(res);

  if (state.tr_product && state.tr_product.classList.contains('active')) {
    state.tr_product.classList.replace('active', 'passive');
  }

  state.tr_cb = eSelectSpan(state.tr_cb, e, 'active');
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
};

/*
const responsDetal = () => {
  if (!state.selectedDetal) return 0;

  if (props.getListDetal) {
    let add = true;
    if (state.detalList.length > 0) {
      for (const det of state.detalList) {
        if (det.id == state.selectedDetal.id) add = false;
      }
    }
    if (add) {
      state.detalList.push({
        designation: state.selectedDetal.designation,
        name: state.selectedDetal.name,
        id: state.selectedDetal.id,
        quantity: 1,
        units: 1
      });
    }
    return 0;
  }
  emit('responsDetal', state.selectedDetal);
  state.openModal = false
};

const returnDetalList = () => {
  emit('responsDetal', state.detalList);
  state.openModal = false
};

const changeKolvo = (val, det) => {
  det.quantity = Number(val.value);
};

const changeDesignation = (val, det) => {
  det.designation = val.designation;
};

const selecter = (val, det) => {
  det.units = val.value;
};

const delDet = id => {
  state.detalList = state.detalList.filter(det => det.id != id);
};
*/

onMounted(async () => {
  if (props.listDetal) state.detalList = props.listDetal;
  state.openModal = true;
});
</script>

<style scoped>
.base-modal {
  width: 95%;
}
</style>
