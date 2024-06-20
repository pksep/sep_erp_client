<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div>
          <h3>База сборных единиц</h3>
          <div class="main_table_control">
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
                <tr>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
              </table>
            </div>
            <div class="scroll-table">
              <table class="table-base-detal">
                <tr>
                  <th colspan="3" scope="col">Сборочная единица (Тип СБ)</th>
                </tr>
                <tr>
                  <th>Артикул</th>
                  <th>Наименование</th>
                  <th style="width: 40px">Кол-во СБ на Изделие</th>
                </tr>
                <tr>
                  <td colspan="3">
                    <Search
                      :placeholder="'Поиск по Артиклу'"
                      @unmount="keySearch"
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
                  <td class="center">
                    {{ cb.kolvo_for_product ? cb.kolvo_for_product : '' }}
                  </td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
              </table>
            </div>
          </div>
          <div class="btn-control">
            <p>
              <button class="btn-small btn-add" @click="responsCbed">
                Выбрать
              </button>
            </p>
          </div>
          <!-- Cbed List -->
          <div v-if="state.cbedList.length > 0">
            <table>
              <tr>
                <th>Артикул</th>
                <th>Выбранное</th>
                <th>ЕИ</th>
                <th>Количество</th>
                <th>Действие</th>
              </tr>
              <tr v-for="cb of state.cbedList" :key="cb">
                <td class="td_kolvo">
                  <input
                    class="inputs-small"
                    type="text"
                    :value="cb.articl"
                    @change="e => changeArt(e.target, cb)"
                  />
                </td>
                <td>{{ cb.name }}</td>
                <td>
                  <select
                    class="select-small"
                    @change="e => selecter(e.target, cb)"
                    v-model="cb.units"
                  >
                    <option value="1" v-if="cb.units == 1 || cb.units">
                      шт
                    </option>
                    <option value="2" v-if="cb.units == 2 || cb.units">
                      л
                    </option>
                    <option value="3" v-if="cb.units == 3 || cb.units">
                      кг
                    </option>
                    <option value="4" v-if="cb.units == 4 || cb.units">
                      м
                    </option>
                    <option value="5" v-if="cb.units == 5 || cb.units">
                      м.куб
                    </option>
                  </select>
                </td>
                <td class="td_kolvo">
                  <input
                    class="inputs-small"
                    type="number"
                    :value="cb.quantity"
                    @change="e => changeKolvo(e.target, cb)"
                  />
                </td>
                <td class="delete_span" @click="delCbed(cb.id)">удалить</td>
              </tr>
            </table>
          </div>
        </div>

        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control wh_60p" v-if="!get_one">
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="returnCbedList"
              v-if="state.cbedList"
            >
              Добавить выбранное
            </button>
          </div>
        </div>
      </div>
    </div>
    <ModalCbed :id="parametrs_cbed" :key="cbedModalKey" v-if="parametrs_cbed" />
    <ModalProduct
      :id="parametrs_product"
      :key="productModalKey"
      v-if="parametrs_product"
    />
  </div>
</template>
<script setup>
/**
 * [TemplateDiscovery]:
 * /cbed/create Создать сборочную единицу
 * [DiscoveryConditions]:
 * Кликнул на селект "Добавить" - "Сборочную единицу (тип СБ)"
 */

import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';

const productStore = useProductStore();
const cbedStore = useCbedStore();

const emits = defineEmits(['unmount', 'responsCbed']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = defineProps({
  getListCbed: {
    type: Boolean,
    default: false
  },
  listCbed: {
    type: Array,
    default: () => []
  },
  get_one: {
    type: Boolean,
    default: false
  },
  relativeCbedId: {
    type: Number,
    default: null
  }
});

const state = reactive({
  selectedCbed: null,
  selectedProduct: null,
  tr: null,
  tr_cb: null,
  tr_product: null,

  parametrs_cbed: null,
  parametrs_detal: null,
  parametrs_product: null,
  productModalKey: random(1, 999),

  cbedList: [],
  allCbed: computed(() => cbedStore.allCbed),
  allProduct: computed(() => productStore.allProduct)
});

const setCbed = async (cbed, e) => {
  state.selectedCbed = cbed;

  const res = await cbedStore.getOneCbEdById(cbed.id);
  if (!res) return false;
  state.selectedCbed = res;
  cbedStore.setOneCbed(res);

  state.tr_cb = eSelectSpan(state.tr_cb, e);
};

const infoModalCbed = cb => {
  if (!cb) return false;
  state.parametrs_cbed = cb.id;
  state.cbedModalKey = random(1, 999);
};

const setProduct = async (product, e) => {
  if (state.selectedProduct && state.selectedProduct.id == product.id) {
    cbedStore.clearFilterCbedByProduct();
    e.classList.remove('td-row-all');
    state.selectedProduct = null;
    return;
  }

  state.selectedProduct = product;

  const res = await productStore.getAllProductById({
    id: product.id,
    modelsInclude: JSON.stringify(['cbed'])
  });
  if (!res) return false;
  state.selectedProduct = res;
  cbedStore.getAllCbEdByProduct(res);

  state.tr_product = eSelectSpan(state.tr_product, e);
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
};

const keySearch = v => {
  cbedStore.searchCbed(String(v));
};

const keySearchProduct = v => {
  productStore.searchProduct(String(v));
};

const responsCbed = () => {
  if (!state.selectedCbed) return 0;

  if (props.getListCbed) {
    let add = true;
    if (state.cbedList.length > 0) {
      for (const cb of state.cbedList) {
        if (cb.id == state.selectedCbed.id) add = false;
      }
    }
    if (add) {
      state.cbedList.push({
        articl: state.selectedCbed.articl,
        name: state.selectedCbed.name,
        id: state.selectedCbed.id,
        quantity: 1,
        units: 1
      });
    }
    return 0;
  }
  emits('responsCbed', state.selectedCbed);
  destroyModalF();
};

const returnCbedList = () => {
  emits('responsCbed', state.cbedList);
  destroyModalF();
};

const changeKolvo = (val, cb) => {
  cb.quantity = Number(val.value);
};

const changeArt = (val, cb) => {
  cb.articl = val.value;
};

const selecter = (val, cb) => {
  cb.units = val.value;
};

const delCbed = id => {
  state.cbedList = state.cbedList.filter(cb => cb.id != id);
};

onMounted(async () => {
  await productStore.getAllProduct({ light: true });
  await cbedStore.getAllCbed({
    light: true,
    relativeId: props?.relativeCbedId || 0
  });
  if (props.listCbed) state.cbedList = props.listCbed;
});
</script>

<style scoped>
.delete_span {
  padding-top: 2px;
}
.out-btn-control {
  margin-top: 20px;
}
.table-base-detal {
  float: left;
  width: 600px;
}
td {
  height: 10px;
}
.scroll-table {
  height: 600px;
}
.tb-title {
  height: 50px;
  text-align: center;
}
.btn-control {
  flex-direction: column;
  align-items: flex-end;
}
.btn-control button {
  margin: 2px;
}
table {
  font-size: 14px;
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
  width: 70%;
}
.left-block-modal {
  width: 30%;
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
    width: 70%;
  }
}
@keyframes width-right {
  from {
    width: 0%;
  }
  to {
    width: 30%;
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
    width: 30vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 70vw;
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
