<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div>
          <h3>База Продукции</h3>
          <div class="main_table_control">
            <div>
              <div class="scroll-table">
                <table class="table-base-detal">
                  <tr>
                    <th colspan="3" scope="col">Изделие</th>
                  </tr>
                  <tr>
                    <th>Заводской номер</th>
                    <th>Артикул</th>
                    <th>Наименование</th>
                  </tr>
                  <tr>
                    <td class="tb-title" colspan="3" scope="col">
                      Без назначенного изделия
                    </td>
                  </tr>
                  <tr>
                    <td colspan="3">
                      <Search
                        :placeholder="'Поиск по Артиклу'"
                        @unmount="keySearchProduct"
                      />
                    </td>
                  </tr>
                  <tr
                    v-for="product in state.allProduct"
                    :key="product"
                    class="td-row"
                    @click="e => setProduct(product, e.target.parentElement)"
                    @dblclick="infoModalProduct(product)"
                  >
                    <td>{{ product.fabricNumber }}</td>
                    <td>{{ product.articl }}</td>
                    <td>{{ product.name }}</td>
                  </tr>
                </table>
              </div>
              <p class="btn_align_p" v-if="props.enum == 'three'">
                <button
                  class="btn-small btn-add"
                  @click="selectElement('prod')"
                >
                  Выбрать
                </button>
              </p>
            </div>
            <div>
              <div class="scroll-table">
                <table class="table-base-detal">
                  <tr>
                    <th colspan="2" scope="col">Сборочная единица (Тип СБ)</th>
                  </tr>
                  <tr>
                    <th>Артикул</th>
                    <th>Наименование</th>
                  </tr>
                  <tr>
                    <td class="tb-title" colspan="2" scope="col">
                      Баз назначенного СБ
                    </td>
                  </tr>
                  <tr>
                    <td colspan="2">
                      <Search
                        :placeholder="'Поиск по Артиклу'"
                        @unmount="keySearchCb"
                      />
                    </td>
                  </tr>
                  <tr
                    v-for="cb in state.allCbed"
                    :key="cb"
                    class="td-row"
                    @click="e => setCbed(cb, e.target.parentElement)"
                    @dblclick="infoModalCbed(cb)"
                  >
                    <td>{{ cb.articl }}</td>
                    <td>{{ cb.name }}</td>
                  </tr>
                </table>
              </div>
              <p
                class="btn_align_p"
                v-if="props.enum === 'two' || props.enum === 'three'"
              >
                <button
                  class="btn-small btn-add"
                  @click="selectElement('cbed')"
                >
                  Выбрать
                </button>
              </p>
            </div>
            <div>
              <div class="scroll-table">
                <table class="table-base-detal">
                  <tr>
                    <th colspan="2" scope="col">Деталь (Тип Д)</th>
                  </tr>
                  <tr>
                    <th>Артикул</th>
                    <th>Наименование</th>
                  </tr>
                  <tr>
                    <td colspan="2">
                      <Search @unmount="keySearch" />
                    </td>
                  </tr>
                  <tr
                    v-for="detal in state.allDetal"
                    :key="detal"
                    class="td-row"
                    @click="e => setDetals(detal, e.target.parentElement)"
                    @dblclick="infoDetal"
                  >
                    <td>{{ detal.articl }}</td>
                    <td>{{ detal.name }}</td>
                  </tr>
                </table>
              </div>
              <p class="btn_align_p">
                <button
                  class="btn-small btn-add"
                  @click="selectElement('detal')"
                >
                  Выбрать
                </button>
              </p>
            </div>
          </div>
          <!-- selected elements lists -->
          <div v-if="isShowElementsTable()">
            <table style="width: 700px; margin-bottom: 100px">
              <tr>
                <th>Артикул</th>
                <th>Наименование</th>
                <th>Действие</th>
              </tr>

              <tr>
                <td class="center" colspan="3">Изделия</td>
              </tr>
              <tr
                v-for="item of state.selectedElements.products"
                :key="item.id"
              >
                <td class="td_kolvo">{{ item.articl }}</td>
                <td>{{ item.name }}</td>
                <td
                  class="delete_span"
                  @click="delSelectedPos('products', item.id)"
                >
                  удалить
                </td>
              </tr>

              <tr>
                <td class="center" colspan="3">Сборки</td>
              </tr>
              <tr v-for="item of state.selectedElements.cbeds" :key="item.id">
                <td class="td_kolvo">{{ item.articl }}</td>
                <td>{{ item.name }}</td>
                <td
                  class="delete_span"
                  @click="delSelectedPos('cbeds', item.id)"
                >
                  удалить
                </td>
              </tr>

              <tr>
                <td class="center" colspan="3">Детали</td>
              </tr>
              <tr v-for="item of state.selectedElements.detals" :key="item.id">
                <td class="td_kolvo">{{ item.articl }}</td>
                <td>{{ item.name }}</td>
                <td
                  class="delete_span"
                  @click="delSelectedPos('detals', item.id)"
                >
                  удалить
                </td>
              </tr>
            </table>

            <div class="container__out-btn-control">
              <div class="btn-control out-btn-control wh_30p">
                <button
                  class="btn-status btn-black"
                  @click="emitToManyElements"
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
</template>
<script setup>
/**
 * [TemplateDiscovery]:
 * /addorder/false/1/0  Прикрепить к заказу
 * [DiscoveryConditions]:
 * Кликнул на ":Добавить СБ/деталь"
 */

import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import { useModal } from '@/extensions/use-modal';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { computed, onMounted, reactive } from 'vue';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = defineProps({
  enum: {
    type: String,
    default: null
  },
  selectIsMany: {
    type: Boolean,
    default: false
  }
});

const state = reactive({
  selectedCbEd: null,
  selecteProduct: null,
  tr_cb: null,
  tr_product: null,
  selectedDetal: null,
  tr: null,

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
  },

  allDetal: computed(() => detalStore.allDetal),
  allCbed: computed(() => cbedStore.allCbed),
  allProduct: computed(() => productStore.allProduct)
});

const isShowElementsTable = () => {
  const condition =
    state.selectedElements.products.length ||
    state.selectedElements.cbeds.length ||
    state.selectedElements.detals.length;
  return condition;
};

const setDetals = async (detal, e) => {
  const res = await detalStore.getOneDetal({
    id: detal.id,
    modelsInclude: JSON.stringify([])
  });
  state.selectedDetal = res;

  state.tr = eSelectSpan(state.tr, e);
};

const infoDetal = () => {
  if (!state.selectedDetal) return false;

  state.detalModalKey = random(1, 999);
  state.parametrs_detal = state.selectedDetal.id;
};

const setCbed = async (cbed, e) => {
  if (state.selectedCbEd && state.selectedCbEd.id == cbed.id) {
    detalStore.clearFilterDetalByProduct();
    e.classList.remove('td-row-all');
    return (state.selectedCbEd = null);
  }
  state.selectedCbEd = cbed;

  const res = await cbedStore.getOneCbEdById(cbed.id);
  if (!res) return false;
  state.selectedCbEd = res;
  detalStore.getAllDetalByProduct(res);

  state.tr_cb = eSelectSpan(state.tr_cb, e);
};

const infoModalCbed = cb => {
  if (!cb) return false;
  state.parametrs_cbed = cb.id;
  state.cbedModalKey = random(1, 999);
};

const setProduct = async (product, e) => {
  if (state.selecteProduct && state.selecteProduct.id == product.id) {
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    e.classList.remove('td-row-all');
    state.selecteProduct = null;
    return;
  }

  state.selecteProduct = product;

  const res = await productStore.getAllProductById({
    id: product.id,
    modelsInclude: JSON.stringify(['cbed', 'detal'])
  });
  if (!res) return false;
  state.selecteProduct = res;
  cbedStore.getAllCbEdByProduct(res);
  detalStore.getAllDetalByProduct(res);

  state.tr_product = eSelectSpan(state.tr_product, e);
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
};

const keySearch = v => {
  detalStore.filterDetalToArticle(String(v));
};

const keySearchCb = v => {
  cbedStore.searchCbed(String(v));
};

const keySearchProduct = v => {
  productStore.searchProduct(String(v));
};

/**
 * Возврашаем emit с объектом и типом
 * Если передан пропс с множественным выбором - складываем результат в массив
 */
const selectElement = type => {
  let selectObj;

  if (type === 'detal') {
    selectObj = state.selectedDetal;
    if (props.selectIsMany) state.selectedElements.detals.push(selectObj);
  } else if (type === 'cbed') {
    selectObj = state.selectedCbEd;
    if (props.selectIsMany) state.selectedElements.cbeds.push(selectObj);
  } else if (type === 'prod') {
    selectObj = state.selecteProduct;
    if (props.selectIsMany) state.selectedElements.products.push(selectObj);
  }
  if (!props.selectIsMany) {
    return emitElememt(selectObj, type);
  }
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
