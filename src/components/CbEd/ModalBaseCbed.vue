<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalBaseCbed-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalBaseCbed-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalBaseCbed-hiddens">
        <div>
          <h3 data-testid="ModalBaseCbed-h3-title">База сборочных единиц</h3>
          <div class="main_table_control">
            <TableProduct
              @unmount_set_product="setProduct"
              @unmount_db_set_product="infoModalProduct"
              data-testid="ModalBaseCbed-TableProduct"
            />

            <TableCbed
              :relative-id="state.relativeId"
              :ids-to-ignore="state.idsToIgnore"
              @unmount_set_cbed="setCbed"
              @unmount_db_set_cbed="infoModalCbed"
              :listCbed="state.oneProductListCbed"
              data-testid="ModalBaseCbed-TableCbed"
            />
          </div>
          <div class="btn-control">
            <p>
              <button
                class="btn-small btn-add"
                @click="responsCbed"
                data-testid="ModalBaseCbed-btn-add"
              >
                Выбрать
              </button>
            </p>
          </div>
          <!-- Cbed List -->
          <div v-if="state.cbedList.length > 0">
            <table data-testid="ModalBaseCbed-table">
              <thead data-testid="ModalBaseCbed-thead">
                <tr data-testid="ModalBaseCbed-thead-tr">
                  <th data-testid="ModalBaseCbed-thead-th-designation">
                    Обозначение
                  </th>
                  <th data-testid="ModalBaseCbed-thead-th-name">Выбранное</th>
                  <th data-testid="ModalBaseCbed-thead-th-units">ЕИ</th>
                  <th data-testid="ModalBaseCbed-thead-th-quantity">
                    Количество
                  </th>
                  <th data-testid="ModalBaseCbed-thead-th-action">Действие</th>
                </tr>
              </thead>
              <tbody data-testid="ModalBaseCbed-tbody">
                <tr
                  v-for="cb of state.cbedList"
                  :key="cb"
                  :data-testid="`ModalBaseCbed-tbody-tr${cb.id}`"
                >
                  <td
                    class="td_kolvo"
                    :data-testid="`ModalBaseCbed-Tbody-Designation${cb.id}`"
                  >
                    <input
                      class="inputs-small"
                      type="text"
                      :value="cb.designation"
                      @change="e => changeDesignation(e.target, cb)"
                      :data-testid="`ModalBaseCbed-tbodyTd-DesignationInput${cb.id}`"
                    />
                  </td>
                  <td :data-testid="`ModalBaseCbed-Tbody-TdName${cb.id}`">
                    {{ cb.name }}
                  </td>
                  <td :data-testid="`ModalBaseCbed-Tbody-Units${cb.id}`">
                    <select
                      class="select-small"
                      @change="e => selecter(e.target, cb)"
                      v-model="cb.units"
                      :data-testid="`ModalBaseCbed-Tbody-Select${cb.id}`"
                    >
                      <option
                        value="1"
                        v-if="cb.units == 1 || cb.units"
                        :data-testid="`ModalBaseCbed-Units1-SelectOption${cb.id}`"
                      >
                        шт
                      </option>
                      <option
                        value="2"
                        v-if="cb.units == 2 || cb.units"
                        :data-testid="`ModalBaseCbed-Units2-SelectOption${cb.id}`"
                      >
                        л
                      </option>
                      <option
                        value="3"
                        v-if="cb.units == 3 || cb.units"
                        :data-testid="`ModalBaseCbed-Units3-SelectOption${cb.id}`"
                      >
                        кг
                      </option>
                      <option
                        value="4"
                        v-if="cb.units == 4 || cb.units"
                        :data-testid="`ModalBaseCbed-Units4-SelectOption${cb.id}`"
                      >
                        м
                      </option>
                      <option
                        value="5"
                        v-if="cb.units == 5 || cb.units"
                        :data-testid="`ModalBaseCbed-Units5-SelectOption${cb.id}`"
                      >
                        м.куб
                      </option>
                    </select>
                  </td>
                  <td
                    class="td_kolvo"
                    :data-testid="`ModalBaseCbed-Tbody-TdQuantity${cb.id}`"
                  >
                    <input
                      class="inputs-small"
                      type="number"
                      :value="cb.quantity"
                      @input="event => changeKolvo(event, cb)"
                      :data-testid="`ModalBaseCbed-Tbody-QuantityInput${cb.id}`"
                    />
                  </td>
                  <td
                    class="delete_span"
                    @click="delCbed(cb.id)"
                    :data-testid="`ModalBaseCbed-Tbody-ActionSelete${cb.id}`"
                  >
                    удалить
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control wh_60p" v-if="!props.get_one">
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="returnCbedList"
              v-if="state.cbedList"
              data-testid="ModalBaseCbed-ButtonAdd-Selected"
            >
              Добавить выбранное
            </button>
          </div>
        </div>
      </div>
    </div>
    <ModalCbed
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      v-if="state.parametrs_cbed"
      :data-testid="`ModalBaseCbed-ModalCbed${state.parametrs_cbed}`"
    />
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
      :data-testid="`ModalBaseCbed-ModalProduct${state.parametrs_product}`"
    />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /cbed/create Создать сборочную единицу
 * [DiscoveryConditions]:
 * Кликнул на селект "Добавить" - "Сборочную единицу (тип СБ)"
 */
import { ModuleInclude } from '@sep-erp-server/zod-shared';
import { random } from 'lodash';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { onBeforeMount, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProduct';
import TableCbed from '@/components/CbEd/TableCbed';
import { IModalBaseCbedProps } from '@/components/CbEd/interfaces/interfaces';
import { showMessage } from '@/utils';

const productStore = useProductStore();
const cbedStore = useCbedStore();

const emits = defineEmits(['unmount', 'responsCbed']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalBaseCbedProps>(), {
  listCbed: () => [],
  get_one: false
});

const state = reactive({
  relativeId: null,
  selectedCbed: null,
  tr: null,
  tr_cb: null,
  tr_product: null,
  idsToIgnore: [],
  oneProductListCbed: [],
  parametrs_cbed: null,
  parametrs_product: null,
  productModalKey: random(1, 999),
  cbedModalKey: 0,
  selecteProductId: null,
  cbedList: []
});

const setCbed = async ({ cbed, e }) => {
  state.selectedCbed = cbed;

  const res = await cbedStore.getOneCbEdById({
    id: cbed.id
  });
  if (!res) return false;
  state.selectedCbed = res;
  cbedStore.setOneCbed(res);

  state.tr_cb = eSelectSpan(state.tr_cb, e);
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
    return;
  }

  const res = await productStore.getAllProductById({
    id: product.id,
    modelsInclude: [ModuleInclude.cbed]
  });

  if (!res) return false;
  state.selecteProductId = res.id;
  state.oneProductListCbed = res.listCbed;
  state.tr_product = eSelectSpan(state.tr_product, e);
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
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
        designation: state.selectedCbed.designation,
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

const changeKolvo = (event, cbed): void => {
  const newValue = Number(event.target.value);
  if (!newValue || newValue < 1 || !Number.isInteger(newValue)) {
    showMessage(
      '',
      'Запрещено вводить числа меньше единицы или не целые.',
      'w'
    );
    event.target.value = cbed.quantity;
  } else {
    cbed.quantity = newValue;
  }
};

const changeDesignation = (val, cb) => {
  cb.designation = val.value;
};

const selecter = (val, cb) => {
  cb.units = val.value;
};

const delCbed = id => {
  state.cbedList = state.cbedList.filter(cb => cb.id != id);
};

onBeforeMount(async () => {
  state.relativeId = Number(props?.relativeCbedId);
  state.idsToIgnore = []
    .concat(props.listCbed.map(currentCbed => currentCbed.id))
    .filter(Boolean);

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
