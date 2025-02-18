<template>
  <div
    class="right-menu-modal"
    data-testid="ModalBaseProductAll-right-menu-modal"
  >
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalBaseProductAll-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalBaseProductAll-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalBaseProductAll-hiddens">
        <div data-testid="ModalBaseProductAll-MainContainer">
          <h3 data-testid="ModalBaseProductAll-title">База Продукции</h3>
          <div
            class="main_table_control"
            data-testid="ModalBaseProductAll-main-table-control"
          >
            <div data-testid="ModalBaseProductAll-product-TableContainer">
              <TableProduct
                :width="'auto'"
                @unmount_set_product="setProduct"
                @unmount_db_set_product="infoModalProduct"
                data-testid="ModalBaseProductAll-TableProduct"
              />
              <p
                class="btn_align_p"
                v-if="props.enum == 'three'"
                data-testid="ModalBaseProductAll-select-product-btn"
              >
                <button
                  class="btn-small btn-add"
                  @click="selectElement(IzdType.product)"
                  data-testid="ModalBaseProductAll-select-product-button"
                >
                  Выбрать
                </button>
              </p>
            </div>
            <div data-testid="ModalBaseProductAll-cbed-TableContainer">
              <TableCbed
                :width="'auto'"
                @unmount_set_cbed="setCbed"
                @unmount_db_set_cbed="infoModalCbed"
                :listCbed="state.oneProductListCbed"
                data-testid="ModalBaseProductAll-TableCbed"
              />
              <p
                class="btn_align_p"
                v-if="props.enum === 'two' || props.enum === 'three'"
                data-testid="ModalBaseProductAll-select-cbed-btn"
              >
                <button
                  class="btn-small btn-add"
                  @click="selectElement(IzdType.cbed)"
                  data-testid="ModalBaseProductAll-select-cbed-button"
                >
                  Выбрать
                </button>
              </p>
            </div>
            <div data-testid="ModalBaseProductAll-detal-TableContainer">
              <TableDetal
                :width="'auto'"
                @unmount_set_detal="setDetals"
                @unmount_db_set_detal="infoDetal"
                :listDetal="state.oneProductListDetal"
                data-testid="ModalBaseProductAll-TableDetal"
              />
              <p
                v-if="props.isShowDetal"
                class="btn_align_p"
                data-testid="ModalBaseProductAll-select-detal-btn"
              >
                <button
                  class="btn-small btn-add"
                  @click="selectElement(IzdType.detal)"
                  data-testid="ModalBaseProductAll-select-detal-button"
                >
                  Выбрать
                </button>
              </p>
            </div>
          </div>
          <!-- selected elements lists -->
          <div
            v-if="isShowElementsTable()"
            data-testid="ModalBaseProductAll-selected-elements-table"
          >
            <table
              style="width: 700px; margin-bottom: 100px"
              data-testid="ModalBaseProductAll-selected-elements-table"
            >
              <thead
                data-testid="ModalBaseProductAll-selected-elements-table-head"
              >
                <tr
                  data-testid="ModalBaseProductAll-selected-elements-table-head-row"
                >
                  <th
                    data-testid="ModalBaseProductAll-selected-elements-table-head-designation"
                  >
                    Обозначение
                  </th>
                  <th
                    data-testid="ModalBaseProductAll-selected-elements-table-head-name"
                  >
                    Наименование
                  </th>
                  <th
                    data-testid="ModalBaseProductAll-selected-elements-table-head-action"
                  >
                    Действие
                  </th>
                </tr>
              </thead>

              <tbody
                data-testid="ModalBaseProductAll-selected-elements-table-body"
              >
                <tr
                  data-testid="ModalBaseProductAll-selected-elements-table-body-products-header"
                >
                  <td
                    class="center"
                    colspan="3"
                    data-testid="ModalBaseProductAll-selected-elements-table-body-products-header-text"
                  >
                    Изделия
                  </td>
                </tr>
                <tr
                  v-for="item of state.selectedElements.products"
                  :key="item.id"
                  data-testid="ModalBaseProductAll-selected-elements-table-body-products-row"
                >
                  <td
                    class="td_kolvo"
                    data-testid="ModalBaseProductAll-selected-elements-table-body-products-designation"
                  >
                    {{ item.designation }}
                  </td>
                  <td
                    data-testid="ModalBaseProductAll-selected-elements-table-body-products-name"
                  >
                    {{ item.name }}
                  </td>
                  <td
                    class="delete_span"
                    data-testid="ModalBaseProductAll-selected-elements-table-body-products-delete"
                    @click="delSelectedPos('products', item.id)"
                  >
                    удалить
                  </td>
                </tr>

                <tr
                  data-testid="ModalBaseProductAll-selected-elements-table-body-cbeds-header"
                >
                  <td
                    class="center"
                    colspan="3"
                    data-testid="ModalBaseProductAll-selected-elements-table-body-cbeds-header-text"
                  >
                    Сборки
                  </td>
                </tr>
                <tr
                  v-for="item of state.selectedElements.cbeds"
                  :key="item.id"
                  data-testid="ModalBaseProductAll-selected-elements-table-body-cbeds-row"
                >
                  <td
                    class="td_kolvo"
                    data-testid="ModalBaseProductAll-selected-elements-table-body-cbeds-designation"
                  >
                    {{ item.designation }}
                  </td>
                  <td
                    data-testid="ModalBaseProductAll-selected-elements-table-body-cbeds-name"
                  >
                    {{ item.name }}
                  </td>
                  <td
                    class="delete_span"
                    data-testid="ModalBaseProductAll-selected-elements-table-body-cbeds-delete"
                    @click="delSelectedPos('cbeds', item.id)"
                  >
                    удалить
                  </td>
                </tr>

                <tr
                  data-testid="ModalBaseProductAll-selected-elements-table-body-detals-header"
                >
                  <td
                    class="center"
                    colspan="3"
                    data-testid="ModalBaseProductAll-selected-elements-table-body-detals-header-text"
                  >
                    Детали
                  </td>
                </tr>
                <tr
                  v-for="item of state.selectedElements.detals"
                  :key="item.id"
                  data-testid="ModalBaseProductAll-selected-elements-table-body-detals-row"
                >
                  <td
                    class="td_kolvo"
                    data-testid="ModalBaseProductAll-selected-elements-table-body-detals-designation"
                  >
                    {{ item.designation }}
                  </td>
                  <td
                    data-testid="ModalBaseProductAll-selected-elements-table-body-detals-name"
                  >
                    {{ item.name }}
                  </td>
                  <td
                    class="delete_span"
                    data-testid="ModalBaseProductAll-selected-elements-table-body-detals-delete"
                    @click="delSelectedPos('detals', item.id)"
                  >
                    удалить
                  </td>
                </tr>
              </tbody>
            </table>

            <div
              class="container__out-btn-control"
              data-testid="ModalBaseProductAll-selected-elements-table-out-btn-control"
            >
              <div
                class="btn-control out-btn-control wh_30p"
                data-testid="ModalBaseProductAll-selected-elements-table-out-btn-control-btn"
              >
                <button
                  class="btn-status btn-black"
                  @click="emitToManyElements"
                  data-testid="ModalBaseProductAll-selected-elements-table-out-btn-control-btn-select"
                >
                  Выбрать
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <ModalDetal
    :key="state.detalModalKey"
    v-if="state.parametrs_detal"
    :id="state.parametrs_detal"
    data-testid="ModalBaseProductAll-ModalDetal"
  />
  <ModalCbed
    :id="state.parametrs_cbed"
    :key="state.cbedModalKey"
    v-if="state.parametrs_cbed"
    data-testid="ModalBaseProductAll-ModalCbed"
  />
  <ModalProduct
    :id="state.parametrs_product"
    :key="state.productModalKey"
    v-if="state.parametrs_product"
    data-testid="ModalBaseProductAll-ModalProduct"
  />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /addorder/false/1/0  Прикрепить к заказу
 * [DiscoveryConditions]:
 * Кликнул на ":Добавить СБ/деталь"
 */

import { random } from 'lodash';
import { eSelectSpan, IzdType } from '@sep-erp-server/zod-shared';
import { useModal } from '@/extensions/use-modal';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { onMounted, reactive } from 'vue';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProduct';
import TableCbed from '@/components/CbEd/TableCbed';
import TableDetal from '@/components/BaseDetal/TableDetal';
import { ModuleInclude } from '@sep-erp-server/zod-shared';
import { IModalBaseProductAllProps } from '@/components/BaseProduct/interfaces/interfaces';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalBaseProductAllProps>(), {
  selectIsMany: false,
  isShowDetal: true
});

const state = reactive({
  selectedCbEd: null,
  selecteProduct: null,
  tr_cb: null,
  tr_product: null,
  selectedDetal: null,
  tr: null,

  oneProductListCbed: [],
  oneProductListDetal: [],

  detalModalKey: random(1, 999),
  cbedModalKey: random(1, 999),
  parametrs_cbed: null,
  parametrs_detal: null,
  parametrs_product: null,
  productModalKey: random(1, 999),

  selectedElements: {
    products: [],
    cbeds: [],
    detals: []
  }
});

const isShowElementsTable = () => {
  const condition =
    state.selectedElements.products.length ||
    state.selectedElements.cbeds.length ||
    state.selectedElements.detals.length;
  return condition;
};

const setDetals = async ({ detal, e }) => {
  state.selectedDetal = detal;

  state.tr = eSelectSpan(state.tr, e);
};

const infoDetal = () => {
  if (!state.selectedDetal) return false;

  state.detalModalKey = random(1, 999);
  state.parametrs_detal = state.selectedDetal.id;
};

const setCbed = async ({ cbed, e }) => {
  if (state.selectedCbEd && state.selectedCbEd.id == cbed.id) {
    detalStore.clearFilterDetalByProduct();
    e.classList.remove('td-row-all');
    state.oneProductListDetal = [];
    return (state.selectedCbEd = null);
  }
  const res = await cbedStore.getOneCbEdById({
    id: cbed.id
  });
  if (!res) return false;

  state.oneProductListDetal = res.listDetal;
  state.selectedCbEd = res;

  state.tr_cb = eSelectSpan(state.tr_cb, e);
};

const infoModalCbed = cb => {
  if (!cb) return false;
  state.parametrs_cbed = cb.id;
  state.cbedModalKey = random(1, 999);
};

const setProduct = async ({ product, e }) => {
  if (state.selecteProduct?.id === product.id) {
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    state.oneProductListCbed = [];
    state.oneProductListDetal = [];
    e.classList.remove('td-row-all');
    state.selecteProduct = null;
    return;
  }

  const res = await productStore.getAllProductById({
    id: product.id
  });
  if (!res) return false;
  state.selecteProduct = res;
  productStore.setOneProduct(res);
  state.oneProductListCbed = res.listCbed;
  state.oneProductListDetal = res.listDetal;

  state.tr_product = eSelectSpan(state.tr_product, e);
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
};

/**
 * Возврашаем emit с объектом и типом
 * Если передан пропс с множественным выбором - складываем результат в массив
 */
const selectElement = async type => {
  let selectObj;

  if (type === IzdType.detal) {
    const isDetalAlreadySelected = isElementAlreadySelect(
      state.selectedDetal.id,
      'detals'
    );

    selectObj = await detalStore.getOneDetal({
      id: state.selectedDetal.id,
      modelsInclude: [ModuleInclude.cbed, ModuleInclude.product]
    });
    if (props.selectIsMany && !isDetalAlreadySelected)
      state.selectedElements.detals.push(selectObj);
  } else if (type === IzdType.cbed) {
    const isCbedAlreadySelected = isElementAlreadySelect(
      state.selectedCbEd.id,
      'cbeds'
    );
    selectObj = await cbedStore.getOneCbEdById({
      id: state.selectedCbEd.id,
      modelsInclude: [ModuleInclude.detal, ModuleInclude.product]
    });
    if (props.selectIsMany && !isCbedAlreadySelected)
      state.selectedElements.cbeds.push(selectObj);
  } else if (type === IzdType.product) {
    const isProductAlreadySelected = isElementAlreadySelect(
      state.selecteProduct.id,
      'products'
    );

    selectObj = await productStore.getAllProductById({
      id: state.selecteProduct.id,
      modelsInclude: [ModuleInclude.detal, ModuleInclude.cbed]
    });

    if (props.selectIsMany && !isProductAlreadySelected)
      state.selectedElements.products.push(selectObj);
  }
  if (!props.selectIsMany) {
    return emitElememt(selectObj, type);
  }
};

const isElementAlreadySelect = (id: number, key: string): boolean => {
  const findElementIndex = state.selectedElements[key].findIndex(
    entity => entity.id === id
  );

  return findElementIndex !== -1;
};

const emitElememt = (selectObj, type) => {
  emits('unmount', { obj: selectObj, type });
  destroyModalF();
};

const delSelectedPos = (arr, _id) => {
  state.selectedElements[arr] = state.selectedElements[arr].filter(
    el => el.id !== _id
  );
};

const emitToManyElements = () => {
  emits('unmount', state.selectedElements);
  return destroyModalF();
};

onMounted(async () => {
  productStore.getAllProduct({ light: true });
  cbedStore.getAllCbed({ light: true });
  detalStore.getAllDetals({ light: true });
});
</script>

<style scoped>
.main_table_control > div {
  width: 33.3%;
}
.btn_align_p {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}
.delete_span {
  padding-top: 2px;
}
td {
  height: 10px;
}
.scroll-table {
  height: 600px;
  width: 100%;
}
.tb-title {
  height: 50px;
  text-align: center;
}
.btn-control {
  width: 1260px;
  flex-direction: column;
  align-items: flex-end;
}
.btn-control button {
  margin: 2px;
}
table {
  font-size: 14px;
  width: 100%;
}
.main_table_control {
  display: flex;
}

.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  height: 100vh;
  width: 80%;
}
.left-block-modal {
  width: 20%;
  height: 10000px;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1%;
  }
  to {
    width: 80%;
  }
}
@keyframes width-right {
  from {
    width: 0%;
  }
  to {
    width: 20%;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 20vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 80vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
