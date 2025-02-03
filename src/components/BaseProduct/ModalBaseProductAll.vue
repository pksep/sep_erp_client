<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div>
          <h3>База Продукции</h3>
          <div class="main_table_control">
            <div>
              <TableProduct
                :width="'auto'"
                @unmount_set_product="setProduct"
                @unmount_db_set_product="infoModalProduct"
              />
              <p class="btn_align_p" v-if="props.enum == 'three'">
                <button
                  class="btn-small btn-add"
                  @click="selectElement(IzdType.product)"
                >
                  Выбрать
                </button>
              </p>
            </div>
            <div>
              <TableCbed
                :width="'auto'"
                @unmount_set_cbed="setCbed"
                @unmount_db_set_cbed="infoModalCbed"
                :listCbed="state.oneProductListCbed"
              />
              <p
                class="btn_align_p"
                v-if="props.enum === 'two' || props.enum === 'three'"
              >
                <button
                  class="btn-small btn-add"
                  @click="selectElement(IzdType.cbed)"
                >
                  Выбрать
                </button>
              </p>
            </div>
            <div>
              <TableDetal
                :width="'auto'"
                @unmount_set_detal="setDetals"
                @unmount_db_set_detal="infoDetal"
                :listDetal="state.oneProductListDetal"
              />
              <p v-if="props.isShowDetal" class="btn_align_p">
                <button
                  class="btn-small btn-add"
                  @click="selectElement(IzdType.detal)"
                >
                  Выбрать
                </button>
              </p>
            </div>
          </div>
          <!-- selected elements lists -->
          <div v-if="isShowElementsTable()">
            <table style="width: 700px; margin-bottom: 100px">
              <thead>
                <tr>
                  <th>Обозначение</th>
                  <th>Наименование</th>
                  <th>Действие</th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td class="center" colspan="3">Изделия</td>
                </tr>
                <tr
                  v-for="item of state.selectedElements.products"
                  :key="item.id"
                >
                  <td class="td_kolvo">{{ item.designation }}</td>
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
                  <td class="td_kolvo">{{ item.designation }}</td>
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
                <tr
                  v-for="item of state.selectedElements.detals"
                  :key="item.id"
                >
                  <td class="td_kolvo">{{ item.designation }}</td>
                  <td>{{ item.name }}</td>
                  <td
                    class="delete_span"
                    @click="delSelectedPos('detals', item.id)"
                  >
                    удалить
                  </td>
                </tr>
              </tbody>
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
    selectObj = await detalStore.getOneDetal({
      id: state.selectedDetal.id,
      modelsInclude: [ModuleInclude.cbed, ModuleInclude.product]
    });
    if (props.selectIsMany) state.selectedElements.detals.push(selectObj);
  } else if (type === IzdType.cbed) {
    selectObj = await cbedStore.getOneCbEdById({
      id: state.selectedCbEd.id,
      modelsInclude: [ModuleInclude.detal, ModuleInclude.product]
    });
    if (props.selectIsMany) state.selectedElements.cbeds.push(selectObj);
  } else if (type === IzdType.product) {
    selectObj = await productStore.getAllProductById({
      id: state.selecteProduct.id,
      modelsInclude: [ModuleInclude.detal, ModuleInclude.cbed]
    });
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
