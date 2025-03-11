<template>
  <div data-testid="ShipmentsHeader-MainContainer">
    <h3 data-testid="ShipmentsHeader-OrderNumber">
      Заказ {{ state.pretterNumberOrder }}
    </h3>
    <div class="block" data-testid="ShipmentsHeader-Block">
      <p class="p_flex" data-testid="ShipmentsHeader-Paragraph">
        <span data-testid="ShipmentsHeader-OrderDate-Label">Дата заказа:</span>
        <DatePicterCustom
          :key="state.getOneShipments?.date_order"
          :dateStart="dateToFormat(state.getOneShipments?.date_order)"
          data-testid="ShipmentsHeader-OrderDate-Picker"
        />
        <span data-testid="ShipmentsHeader-SelectedProduct-Label"
          >Выбранное изделие:
        </span>
        <span
          v-if="state.select_product && !state.is_not_product"
          class="select_span_href"
          @click="openIzd(state.select_product)"
          npo-copy
          data-testid="ShipmentsHeader-SelectedProduct-Name"
          >{{ sliceNameHandle(state.select_product.name) }}</span
        >
        <label
          v-else
          for="is_not_product"
          data-testid="ShipmentsHeader-OrderWithout-ProductLabel"
          >Заказ без изделия:</label
        >
        <input
          id="is_not_product"
          type="checkbox"
          v-model="state.is_not_product"
          disabled
          data-testid="ShipmentsHeader-OrderWithout-ProductCheckbox"
        />
        <span data-testid="ShipmentsHeader-Quantity-Label">Количество:</span>
        <input
          v-if="state.getOneShipments?.kol"
          type="number"
          min="1"
          v-model="state.getOneShipments.kol"
          disabled
          data-testid="ShipmentsHeader-Quantity-Input"
        />
      </p>
      <p class="p_flex" data-testid="ShipmentsHeader-PlannedShipping-Paragraph">
        <span data-testid="ShipmentsHeader-PlannedShipping-DateLabel"
          >Дата план. отгрузки:</span
        >
        <DatePicterCustom
          :key="state.getOneShipments?.date_shipments"
          :dateStart="dateToFormat(state.getOneShipments?.date_shipments)"
          data-testid="ShipmentsHeader-PlannedShipping-DatePicker"
        />
        <label for="bran" data-testid="ShipmentsHeader-Reservation-Label"
          >Бронь:</label
        >
        <input
          v-if="state.getOneShipments?.bron"
          id="bran"
          type="checkbox"
          v-model="state.getOneShipments.bron"
          disabled
          data-testid="ShipmentsHeader-Reservation-Checkbox"
        />
        <label
          for="file_folder"
          class="hover"
          data-testid="ShipmentsHeader-Basis-Label"
          >Основание:</label
        >
        <span
          class="active"
          style="margin-left: 20px; margin-right: 20px"
          data-testid="ShipmentsHeader-Basis-Value"
          >{{ state.getOneShipments?.base }}</span
        >

        <span class="hover" data-testid="ShipmentsHeader-Buyer-Label"
          >Покупатель:</span
        >
        <span
          class="tooltip"
          v-if="state.buyer"
          data-testid="ShipmentsHeader-Buyer-Select"
        >
          <select
            class="select-small buyer_select"
            v-model="state.buyer"
            disabled
            data-testid="ShipmentsHeader-Buyer-SelectDropdown"
          >
            <option
              v-for="buyer in state.allBuyer"
              :key="buyer.id"
              :value="buyer.id"
              :data-testid="`ShipmentsHeader-Buyer-Option${buyer.id}`"
            >
              {{ buyer.name }}
            </option>
          </select>
          <span class="tooltiptext" data-testid="ShipmentsHeader-Buyer-Tooltip">
            {{ returnObj() }}</span
          >
        </span>
      </p>
    </div>
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
      :data-testid="`ShipmentsHeader-Modal-Product${state.parametrs_product}`"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { sliceName, dateToFormat } from '@sep-erp-server/zod-shared';
import DatePicterCustom from '@/UI/DatePicter';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { computed, onMounted, reactive, watch } from 'vue';
import { useBuyerStore } from '@/stores/buyer';
import { useProductStore } from '@/stores/product';
import { useShipmentStore } from '@/stores/shipments';

const shipmentsStore = useShipmentStore();
const productStore = useProductStore();
const buyerStore = useBuyerStore();
const state = reactive({
  select_product: null,
  is_not_product: false,
  buyer: null,

  productModalKey: random(1, 999),
  parametrs_product: null,
  getOneShipments: computed(() => shipmentsStore.getOneShipments),
  allBuyer: computed(() => buyerStore.allBuyer),
  pretterNumberOrder: computed(() => {
    if (!state.getOneShipments || !state.getOneShipments?.number_order)
      return '';
    let str = state.getOneShipments.number_order.split('/');
    if (str.length == 2) str = str[0].concat([str[1].substring(2)]);
    else str = str[0];

    return str;
  })
});
watch(
  () => state.getOneShipments,
  async () => {
    if (state.getOneShipments) {
      await initFetch();
    }
  }
);

const openIzd = izd => {
  if (!izd || !izd.id) return false;

  state.parametrs_product = izd.id;
  state.productModalKey = random(1, 999);
};

const sliceNameHandle = str => {
  return sliceName(str, 32);
};

const returnObj = () => {
  if (!state.buyer) return 'нет';
  const buyer = state.allBuyer.filter(e => e.id == state.buyer);
  if (!buyer || !buyer.length) return 'нет';
  return buyer[0]?.name || 'нет';
};

const initFetch = async () => {
  if (state.getOneShipments?.productId) {
    const res = await productStore.getAllProductByIdLight(
      state.getOneShipments?.productId
    );
    state.is_not_product = false;
    state.select_product = res;
  } else state.is_not_product = true;

  if (state.getOneShipments?.buyer?.id)
    state.buyer = state.getOneShipments.buyer.id;
};

onMounted(async () => {
  await initFetch();
});
</script>

<style scoped>
.buyer_select {
  width: fit-content;
}
.flex_direction {
  display: flex;
}
.file_content {
  width: 500px;
  padding: 40px;
}
table {
  width: 100%;
}
select {
  width: 100px;
}
label {
  margin: 0px;
  padding: 0px;
  color: black;
  font-weight: bold;
  margin-left: 5px;
  font-size: 15px;
  cursor: pointer;
  user-select: none;
}
.input_kol {
  width: 20px;
}
.block p * {
  margin-left: 5px;
}
.block p input[type='text'],
.block p input[type='number'] {
  width: 60px;
}
.table_block {
  display: flex;
  flex-direction: column;
}
textarea {
  height: 140px;
}
.p_flex {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
}

.p_flex > * {
  margin-top: 5px;
}
</style>
