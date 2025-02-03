<template>
  <div
    id="tablebody2"
    v-if="props.shipments"
    data-testid="PrintComplect-tablebody2"
  >
    <div
      class="block"
      v-if="state.getOneShipments"
      data-testid="PrintComplect-block"
    >
      <p class="p_flex">
        <span data-testid="PrintComplect-date-order-label">Дата заказа:</span>
        <DatePicterCustom
          :dateStart="dateToFormat(state.getOneShipments?.date_order)"
          data-testid="PrintComplect-date-order-picker"
        />
        <span data-testid="PrintComplect-selected-product-label"
          >Выбранное изделие:
        </span>
        <span
          v-if="state.select_product && !state.is_not_product"
          class="select_span_href"
          npo-copy
          @click="openIzd(state.select_product)"
          data-testid="PrintComplect-selected-product-name"
          >{{ sliceName(state.select_product.name, 32) }}</span
        >
        <label
          for="is_not_product"
          data-testid="PrintComplect-order-without-product-label"
          >Заказ без изделия:</label
        >
        <input
          id="is_not_product"
          type="checkbox"
          v-model="state.is_not_product"
          disabled
          data-testid="PrintComplect-order-without-product-checkbox"
        />
        <span data-testid="PrintComplect-quantity">{{
          state.getOneShipments?.kol
        }}</span>
      </p>
      <p class="p_flex">
        <span data-testid="PrintComplect-planned-shipping-date-label"
          >Дата план. отгрузки:</span
        >
        <DatePicterCustom
          :key="state.getOneShipments?.date_shipments"
          :dateStart="dateToFormat(state.getOneShipments?.date_shipments)"
          data-testid="PrintComplect-planned-shipping-date-picker"
        />
        <label for="bran" data-testid="PrintComplect-reservation-label"
          >Бронь:</label
        >
        <input
          id="bran"
          type="checkbox"
          v-model="state.getOneShipments.bron"
          disabled
          data-testid="PrintComplect-reservation-checkbox"
        />
        <label
          for="file_folder"
          class="hover"
          data-testid="PrintComplect-basis-label"
          >Основание:</label
        >
        <input
          id="file_folder"
          type="file"
          hidden
          @change="e => addDock(e.target, true)"
          disabled
          data-testid="PrintComplect-basis-file-input"
        />
        <span
          class="active"
          style="margin-left: 20px; margin-right: 20px"
          data-testid="PrintComplect-basis-value"
          >{{ state.getOneShipments?.base }}</span
        >

        <span class="hover" data-testid="PrintComplect-buyer-id">
          Покупатель: {{ state.getOneShipments?.buyerId }}
        </span>
        <span
          npo-copy
          v-if="state.getOneShipments?.buyer?.name"
          data-testid="PrintComplect-buyer-name"
          >{{ state.getOneShipments?.buyer?.name }}</span
        >
        <span class="tooltip" v-else data-testid="PrintComplect-buyer-select">
          <select
            class="select-small buyer_select"
            v-model="state.getOneShipments.buyerId"
            disabled
            data-testid="PrintComplect-buyer-select-dropdown"
          >
            <option
              v-for="buyer in state.allBuyer"
              :key="buyer"
              :value="buyer.id"
              data-testid="PrintComplect-buyer-option"
            >
              {{ buyer.name }}
            </option>
          </select>
          <span class="tooltiptext" data-testid="PrintComplect-buyer-tooltip">{{
            returnObj()
          }}</span>
        </span>
      </p>
    </div>

    <div v-if="state.childrens && state.childrens.length">
      <h4 data-testid="PrintComplect-invoice-positions-heading">
        Позиции по Счету:
      </h4>
      <TableShipments
        v-if="state.childrens.length"
        :fixed_table="'fixed_table_10'"
        :shipmentsArr="state.childrens"
        :cheked_show="true"
        :select_sh="state.getOneShipments?.id"
        :return_dbclick="true"
        :no_set="true"
        data-testid="PrintComplect-invoice-positions-table"
      />
    </div>

    <h4 data-testid="PrintComplect-order-complectation-heading">
      Комплектация для заказа
      {{ shipmentsNullOneHandle(state.getOneShipments?.number_order) }}
    </h4>
    <table data-testid="PrintComplect-order-complectation-table">
      <thead data-testid="PrintComplect-order-complectation-table-header">
        <tr>
          <th
            class="center"
            data-testid="PrintComplect-order-complectation-table-header-number"
          >
            №
          </th>
          <th
            class="center"
            data-testid="PrintComplect-order-complectation-table-header-designation"
          >
            Обозначение
          </th>
          <th
            class="center"
            data-testid="PrintComplect-order-complectation-table-header-name"
          >
            Наименование СБ или Детали
          </th>
          <th
            class="center"
            data-testid="PrintComplect-order-complectation-table-header-quantity"
          >
            Кол-во
          </th>
        </tr>
      </thead>
      <tbody data-testid="PrintComplect-order-complectation-table-body">
        <tr
          v-for="(ko, inx) of state.specificationList"
          :key="inx"
          data-testid="PrintComplect-order-complectation-table-body-row"
        >
          <td
            class="center"
            data-testid="PrintComplect-order-complectation-table-body-row-number"
          >
            {{ inx + 1 }}
          </td>
          <td
            class="center"
            data-testid="PrintComplect-order-complectation-table-body-row-designation"
          >
            {{ ko.designation }}
          </td>
          <td
            class="center"
            data-testid="PrintComplect-order-complectation-table-body-row-name"
          >
            {{ ko.name }}
          </td>
          <td
            class="center"
            data-testid="PrintComplect-order-complectation-table-body-row-quantity"
          >
            {{ ko.quantity }}
          </td>
        </tr>
      </tbody>
    </table>
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
      data-testid="PrintComplect-modal-product"
    />
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /addorder/true/false/:id Добавить заказ
 * [DiscoveryConditions]:
 * Кликнул на кнопку "Печать"
 */
import { random } from 'lodash';
import print from 'print-js';
import TableShipments from '@/components/IssueShipment/TableKomplect';
import { computed, onMounted, reactive } from 'vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { useModal } from '@/extensions/use-modal';
import { useBuyerStore } from '@/stores/buyer';
import { useProductStore } from '@/stores/product';
import { useShipmentStore } from '@/stores/shipments';
import { IPrintComplectProps } from '@/components/IssueShipment/interfaces/interfaces';
import {
  sliceName,
  shipmentsNullOne,
  dateToFormat,
  ActionObjectTypes
} from '@sep-erp-server/zod-shared';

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
  specificationList: [],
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
    state.specificationList = [];

    const result: any = await shipmentsStore.fetchAllShipmentsById({
      id,
      light: true
    });

    if (!result) return destroyModalF();
    shipmentsStore.setOneShipment(result);

    state.specificationList = result.product.listCbed
      .map(cbed => {
        return {
          ...cbed,
          quantity: cbed.quantity * result.kol,
          type: ActionObjectTypes.cbed
        };
      })
      .concat(
        result.product.listCbed.map(detal => {
          return {
            ...detal,
            quantity: detal.quantity * result.kol,
            type: ActionObjectTypes.detal
          };
        })
      );

    const ship_id_for_children = result.parent_id || result.id;

    const childrens = await shipmentsStore.fetchIncludesFolderSh({
      id: ship_id_for_children,
      includes: ['childrens']
    });
    if (childrens) {
      const child = childrens.childrens.filter(el => el.id != result.id);
      state.childrens = child;
    }
    const res = [result];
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
