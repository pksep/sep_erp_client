<template>
  <div id="tablebody2" v-if="props.shipments">
    <div class="block" v-if="state.getOneShipments">
      <p class="p_flex">
        <span>Дата заказа:</span>
        <DatePicterCustom
          :dateStart="dateToFormat(state.getOneShipments?.date_order)"
        />
        <span>Выбранное изделие: </span>
        <span
          v-if="state.select_product && !state.is_not_product"
          class="select_span_href"
          @click="openIzd(state.select_product)"
          >{{ sliceName(state.select_product.name, 32) }}</span
        >
        <label for="is_not_product">Заказ без изделия:</label>
        <input
          id="is_not_product"
          type="checkbox"
          v-model="state.is_not_product"
          disabled
        />
        <span>Количество: {{ state.getOneShipments?.kol }}</span>
      </p>
      <p class="p_flex">
        <span>Дата план. отгрузки:</span>
        <DatePicterCustom
          :key="state.getOneShipments?.date_shipments"
          :dateStart="dateToFormat(state.getOneShipments?.date_shipments)"
        />
        <label for="bran">Бронь:</label>
        <input
          id="bran"
          type="checkbox"
          v-model="state.getOneShipments.bron"
          disabled
        />
        <label for="file_folder" class="hover">Основание:</label>
        <input
          id="file_folder"
          type="file"
          hidden
          @change="e => addDock(e.target, true)"
          disabled
        />
        <span class="active" style="margin-left: 20px; margin-right: 20px">{{
          state.getOneShipments?.base
        }}</span>

        <span class="hover"
          >Покупатель: {{ state.getOneShipments?.buyerId }}
        </span>
        <span v-if="state.getOneShipments?.buyer?.name">{{
          state.getOneShipments?.buyer?.name
        }}</span>
        <span class="tooltip" v-else>
          <select
            class="select-small buyer_select"
            v-model="state.getOneShipments.buyerId"
            disabled
          >
            <option
              v-for="buyer in state.allBuyer"
              :key="buyer"
              :value="buyer.id"
            >
              {{ buyer.name }}
            </option>
          </select>
          <span class="tooltiptext"> {{ returnObj() }}</span>
        </span>
      </p>
    </div>

    <div v-if="state.childrens && state.childrens.length">
      <h4>Позиции по Счету:</h4>
      <TableShipments
        v-if="state.childrens.length"
        :fixed_table="'fixed_table_10'"
        :shipmentsArr="state.childrens"
        :cheked_show="true"
        :select_sh="state.getOneShipments?.id"
        :return_dbclick="true"
        :no_set="true"
      />
    </div>

    <h4>
      Комплектация для заказа
      {{ shipmentsNullOneHandle(state.getOneShipments?.number_order) }}
    </h4>
    <table>
      <thead>
        <tr>
          <th class="center">№</th>
          <th class="center">Обозначение</th>
          <th class="center">Наименование СБ или Детали</th>
          <th class="center">Кол-во</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(ko, inx) of state.list_cbed_detal" :key="inx">
          <td class="center">{{ inx + 1 }}</td>
          <td class="center">{{ ko.obj.designation }}</td>
          <td class="center">{{ ko.obj.name }}</td>
          <td class="center">{{ ko.kol }}</td>
        </tr>
      </tbody>
    </table>
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { differencesShipments } from '@/utils/';
import print from 'print-js';
import { shipmentsNullOne } from '@/utils/';
import TableShipments from '@/components/IssueShipment/TableKomplect';
import { computed, onMounted, reactive } from 'vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { useModal } from '@/extensions/use-modal';
import { useBuyerStore } from '@/stores/buyer';
import { useProductStore } from '@/stores/product';
import { useShipmentStore } from '@/stores/shipments';
import { dateToFormat } from '@/utils';
import { IPrintComplectProps } from '@/components/IssueShipment/interfaces/interfaces';
import { sliceName } from '@sep-erp-server/zod-shared';

const shipmentsStore = useShipmentStore();
const productStore = useProductStore();
const buyerStore = useBuyerStore();

const props = withDefaults(defineProps<IPrintComplectProps>(), {});
const emit = defineEmits(['unmount_print']);

const { destroyModalF } = useModal(emit);

const state = reactive({
  parametrs_product: false,
  productModalKey: random(1, 999),
  is_not_product: false,
  select_product: null,
  list_cbed_detal: [],
  childrens: [],
  buyer: null,
  getOneShipments: computed(() => shipmentsStore.getOneShipments),
  allBuyer: computed(() => buyerStore.allBuyer)
});

const shipmentsNullOneHandle = str => {
  return shipmentsNullOne(str);
};

/**
 * @TODO не реализована функция.
 * @date 22.07.2024
 */
const addDock = (...data) => {
  console.log(data);
};

/**
 * @TODO не реализована функция.
 * @date 22.07.2024
 */
const returnObj = () => {
  console.log('reaiize me');
};

const openIzd = izd => {
  if (!izd || !izd.id) return false;
  state.parametrs_product = izd.id;
  state.productModalKey = random(1, 999);
};

const printInit = () => {
  setTimeout(() => {
    print({
      printable: 'tablebody2',
      type: 'html',
      targetStyles: ['*'],
      documentTitle: 'Комплектация заказа',
      ignoreElements: ['complect', 'check', 'description'],
      font_size: '10pt',
      maxWidth: '100%',
      onLoadingEnd() {
        emit('unmount_print');
      }
    });
  });
};
const childrenSord = async id => {
  try {
    state.list_cbed_detal = [];

    const result = await shipmentsStore.fetchAllShipmentsById({
      id,
      light: true
    });

    if (!result) return destroyModalF();
    shipmentsStore.setOneShipment(result);
    if (result.list_cbed_detal)
      state.list_cbed_detal = JSON.parse(result.list_cbed_detal);

    const ship_id_for_children = result.parent_id || result.id;

    const childrens = await shipmentsStore.fetchIncludesFolderSh({
      id: ship_id_for_children,
      includes: ['childrens']
    });
    if (childrens) {
      const child = childrens.childrens.filter(el => el.id != result.id);
      state.childrens = differencesShipments(child);
    }
    const res = differencesShipments([result]);
    state.childrens.push(res[0]);
  } catch (err) {
    console.error(err, 'shipments modal beforeCreateF');
  }
};
onMounted(async () => {
  if (props.shipments && props.shipments?.id)
    await childrenSord(props.shipments.id);

  if (state.getOneShipments?.productId) {
    const res = await productStore.getAllProductByIdLight(
      state.getOneShipments.productId
    );
    if (res) state.select_product = res;
  } else state.is_not_product = true;

  printInit();
});
</script>
