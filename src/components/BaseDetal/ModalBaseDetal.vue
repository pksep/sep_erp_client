<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalBaseDetails-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalBaseDetails-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalBaseDetails-hiddenContent">
        <div>
          <h3 data-testid="ModalBaseDetails-h3-DetailBase">База деталей</h3>
          <div
            class="main_table_control"
            data-testid="ModalBaseDetails-mainTableControl"
          >
            <TableProduct
              @unmount_set_product="setProduct"
              @unmount_db_set_product="infoModalProduct"
              data-testid="ModalBaseDetails-TableProduct"
            />
            <TableCbed
              @unmount_set_cbed="setCbed"
              @unmount_db_set_cbed="infoModalCbed"
              :listCbed="state.oneProductListCbed"
              data-testid="ModalBaseDetails-TableCbed"
            />
            <TableDetal
              @unmount_set_detal="setDetals"
              @unmount_db_set_detal="infoDetal"
              :listDetal="state.oneProductListDetal"
              data-testid="ModalBaseDetails-TableDetal"
            />
          </div>
          <div class="btn-control">
            <p>
              <button
                class="btn-small btn-add"
                @click="responsDetal"
                data-testid="ModalBaseDetails-btn-Select"
              >
                Выбрать
              </button>
            </p>
          </div>
          <!-- Detail List -->
          <div
            v-if="state.detalList.length > 0"
            data-testid="ModalBaseDetails-detailListContainer"
          >
            <table data-testid="ModalBaseDetails-table">
              <thead data-testid="ModalBaseDetails-thead">
                <tr data-testid="ModalBaseDetails-tr">
                  <th data-testid="ModalBaseDetails-th-Designation">
                    Обозначение
                  </th>
                  <th data-testid="ModalBaseDetails-th-Selected">Выбранное</th>
                  <th data-testid="ModalBaseDetails-th-Unit">ЕИ</th>
                  <th data-testid="ModalBaseDetails-th-Quantity">Количество</th>
                  <th data-testid="ModalBaseDetails-th-Action">Действие</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="det of state.detalList"
                  :key="det"
                  :data-testid="`ModalBaseDetails-tr-det${det.id}`"
                >
                  <td
                    class="td_kolvo"
                    :data-testid="`ModalBaseDetails-designation${det.id}`"
                  >
                    <input
                      class="inputs-small"
                      type="text"
                      :value="det.designation"
                      @change="e => changeDesignation(e.target, det)"
                      :data-testid="`ModalBaseDetails-input-designation${det.id}`"
                    />
                  </td>
                  <td :data-testid="`ModalBaseDetails-Td-Name${det.id}`">
                    {{ det.name }}
                  </td>
                  <td :data-testid="`ModalBaseDetails-Td-Units${det.id}`">
                    <select
                      class="select-small"
                      @change="e => selecter(e.target, det)"
                      v-model="det.units"
                      :data-testid="`ModalBaseDetails-selectUnits${det.id}`"
                    >
                      <option
                        value="1"
                        v-if="det.units == 1 || det.units"
                        :data-testid="`ModalBaseDetails-option-Piece${det.id}`"
                      >
                        шт
                      </option>
                      <option
                        value="2"
                        v-if="det.units == 2 || det.units"
                        :data-testid="`ModalBaseDetails-option-liter${det.id}`"
                      >
                        л
                      </option>
                      <option
                        value="3"
                        v-if="det.units == 3 || det.units"
                        :data-testid="`ModalBaseDetails-option-kilogram${det.id}`"
                      >
                        кг
                      </option>
                      <option
                        value="4"
                        v-if="det.units == 4 || det.units"
                        :data-testid="`ModalBaseDetails-option-meter${det.id}`"
                      >
                        м
                      </option>
                      <option
                        value="5"
                        v-if="det.units == 5 || det.units"
                        :data-testid="`ModalBaseDetails-option-cubicMeter${det.id}`"
                      >
                        м.куб
                      </option>
                    </select>
                  </td>
                  <td
                    class="td_kolvo"
                    :data-testid="`ModalBaseDetails-td-quantity${det.id}`"
                  >
                    <input
                      class="inputs-small"
                      type="number"
                      :value="det.quantity"
                      @input="event => changeKolvo(event, det)"
                      :data-testid="`ModalBaseDetails-input-quantity${det.id}`"
                    />
                  </td>
                  <td
                    class="delete_span"
                    @click="delDet(det.id)"
                    :data-testid="`ModalBaseDetails-td-delete${det.id}`"
                  >
                    удалить
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div
          class="container__out-btn-control"
          v-if="state.hasAcess"
          data-testid="ModalBaseDetails-outBtnControlContainer"
        >
          <div
            class="btn-control out-btn-control wh_60p"
            v-if="!props.get_one"
            data-testid="ModalBaseDetails-btnControl"
          >
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="returnDetalList"
              v-if="state.detalList"
              data-testid="ModalBaseDetails-btn-AddSelected"
            >
              Добавить выбранное
            </button>
          </div>
        </div>
      </div>
    </div>
    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
      :data-testid="`ModalBaseDetails-ModalDetail${state.parametrs_detal}`"
    />
    <ModalCbed
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      v-if="state.parametrs_cbed"
      :data-testid="`ModalBaseDetails-ModalCbed${state.parametrs_cbed}`"
    />
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
      :data-testid="`ModalBaseDetails-ModalProduct${state.parametrs_product}`"
    />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /product/edit/false/17 Обновление Изделия
 * [DiscoveryConditions]:
 * Кликнул на селект "Добавить" 3 пункт - деталь (тип Д)
 */
import { ModuleInclude } from '@sep-erp-server/zod-shared';
import { random } from 'lodash';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { useModal } from '@/extensions/use-modal';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProduct';
import TableCbed from '@/components/CbEd/TableCbed';
import TableDetal from '@/components/BaseDetal/TableDetal';
import { IModalBaseDetalProps } from '@/components/BaseDetal/interfaces/interfaces';
import { showMessage } from '@/utils';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const emit = defineEmits(['responsDetal']);
const props = withDefaults(defineProps<IModalBaseDetalProps>(), {});

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  tr_cb: null,
  tr_product: null,

  selecteProductId: null,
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
  const res = await detalStore.getOneDetal({
    id: detal.id
  });
  state.selectedDetal = res;

  state.tr = eSelectSpan(state.tr, e);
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
  if (state.selecteProductId === product.id) {
    cbedStore.clearFilterCbedByProduct();
    e.classList.remove('td-row-all');
    state.oneProductListCbed = [];
    return (state.selecteProductId = null);
  }

  const res = await productStore.getAllProductById({
    id: product.id,
    modelsInclude: [ModuleInclude.detal, ModuleInclude.cbed]
  });
  if (!res) return false;
  state.selecteProductId = res.id;
  state.oneProductListCbed = res.listCbed;
  state.tr_product = eSelectSpan(state.tr_product, e);
};

const setCbed = async ({ cbed, e }) => {
  if (state.selectedCbEdId === cbed.id) {
    detalStore.clearFilterDetalByProduct();
    e.classList.remove('td-row-all');
    state.oneProductListDetal = [];
    return (state.selectedCbEdId = null);
  }
  const res = await cbedStore.getOneCbEdById({
    id: cbed.id,
    modelsInclude: [ModuleInclude.detal, ModuleInclude.product]
  });
  if (!res) return false;

  const result = await cbedStore.getOneCbEdBelongs(res.id);
  if (!result) return false;
  state.selectedCbEdId = res.id;
  res.detals = result.detals;
  res.products = result.products;
  state.oneProductListDetal = result.listDetal;
  cbedStore.setOneCbed(res);

  state.tr_cb = eSelectSpan(state.tr_cb, e);
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
};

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
  destroyModalF();
};

const returnDetalList = () => {
  emit('responsDetal', state.detalList);
  destroyModalF();
};

const changeKolvo = (event, detal): void => {
  const newValue = Number(event.target.value);
  if (!newValue || newValue < 1 || !Number.isInteger(newValue)) {
    showMessage(
      '',
      'Запрещено вводить числа меньше единицы или не целые.',
      'w'
    );
    event.target.value = detal.quantity;
  } else {
    detal.quantity = newValue;
  }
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

onMounted(async () => {
  if (props.listDetal) state.detalList = props.listDetal;
});
</script>

<style scoped>
.main_table_control > div {
  width: 32%;
}
.delete_span {
  padding-top: 2px;
}
.out-btn-control {
  margin-top: 20px;
}
.table-base-detal {
  float: left;
  width: 100%;
}
.scroll-table {
  height: 600px;
}
td {
  height: 10px;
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
