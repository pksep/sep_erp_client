<template>
  <div
    v-if="state.typeComing !== WaybilTypeComingEnums.provider"
    data-testid="ModalComingTable-Container-TypeComing"
  >
    <div>
      <div
        @scroll="callPagination"
        class="table-scroll"
        data-testid="ModalComingTable-TableScroll"
      >
        <table data-testid="ModalComingTable-Table">
          <tbody class="fixed_table" data-testid="ModalComingTable-FixedTable">
            <tr data-testid="ModalComingTable-HeaderRow">
              <th
                style="cursor: pointer"
                @click="allItemsAdd()"
                data-testid="ModalComingTable-Header-AllItemsAdd"
              >
                <unicon name="check" fill="royalblue" width="20" />
              </th>
              <th data-testid="ModalComingTable-Header-Designation">
                Обозначение
              </th>
              <th data-testid="ModalComingTable-Header-Name">Наименование</th>
              <th data-testid="ModalComingTable-Header-OrderMadeLeft">
                Заказано/Сделано/Осталось
              </th>
              <th data-testid="ModalComingTable-Header-Type">Тип</th>
              <th data-testid="ModalComingTable-Header-QuantityPlan">
                Кол-во/План приход
              </th>
              <th data-testid="ModalComingTable-Header-MaxAvailable">
                {{
                  props.typeComing === WaybilTypeComingEnums.cbed
                    ? 'Макс. доступное к оприходыванию'
                    : 'Макс. доступное по отметкам'
                }}
              </th>
              <th data-testid="ModalComingTable-Header-Orders">Заказы</th>
              <th data-testid="ModalComingTable-Header-ReadinessPercentage">
                Процент готовности
              </th>
              <th data-testid="ModalComingTable-Header-PlannedArrivalDate">
                План. дата прихода
              </th>
            </tr>
            <tr id="search" data-testid="ModalComingTable-SearchRow">
              <th colspan="10" data-testid="ModalComingTable-SearchInput">
                <Search
                  :placeholder="'Поиск по артиклу и наименованию'"
                  @unmount="keySearch"
                />
              </th>
            </tr>
          </tbody>
          <tbody>
            <tr
              v-for="(prod, inx) of props.items"
              :key="prod.id"
              :class="`td-row ${prod.ban ? 'delete_operation' : ''}`"
              :data-testid="`ModalComingTable-ProductRow${prod.id}`"
            >
              <td
                class="center_block checkbox_parent"
                style="border: none; border-bottom: 1px solid #e4e4e4ce"
                :data-testid="`ModalComingTable-Product-Checkbox${prod.id}`"
              >
                <p
                  class="checkbox_block"
                  @click="
                    () => {
                      returnEntity(prod);
                    }
                  "
                  :data-testid="`ModalComingTable-Product-CheckboxBlock${prod.id}`"
                ></p>
              </td>
              <td
                :data-testid="`ModalComingTable-Product-Designation${prod.id}`"
              >
                {{ prod.designation || '-' }}
              </td>
              <!-- Обозначение -->
              <td
                class="td-row"
                @click="showInformIzdel(prod, prod.type)"
                :data-testid="`ModalComingTable-Product-Name${prod.id}`"
              >
                {{ prod.name || '-' }}
                <DiscontinuedIcon
                  v-if="
                    prod.detal?.discontinued ||
                    prod.cbed?.discontinued ||
                    prod.product?.discontinued
                  "
                />
              </td>
              <td
                class="center"
                :data-testid="`ModalComingTable-Product-OrderMadeLeft${prod.id}`"
              >
                {{ prod.kolvo_shipments }} | {{ prod.maxCreateKol }} |
                {{ moreMinNull(prod.kolvo_shipments - prod.maxCreateKol || 0) }}
              </td>
              <!-- Заказано/Сделано/Осталось -->

              <td
                class="center"
                :data-testid="`ModalComingTable-Product-Type${prod.id}`"
              >
                {{
                  prod.type == PositionItemType.cbed
                    ? 'СБ'
                    : prod.type == PositionItemType.product
                      ? 'Изд.'
                      : prod.type == PositionItemType.detal
                        ? 'Д'
                        : '-'
                }}
              </td>
              <td
                :data-testid="`ModalComingTable-Product-QuantityInput${prod.id}`"
              >
                <input
                  type="number"
                  @input="e => editKol(e, inx, prod.maxCreateKol)"
                  :value="prod.kol"
                  :disabled="props.typeComing === WaybilTypeComingEnums.cbed"
                />
              </td>
              <!-- Кол-во/План приход -->
              <td
                class="center"
                :data-testid="`ModalComingTable-Product-MaxAvailable${prod.id}`"
              >
                {{ prod.maxCreateKol }}
              </td>
              <!-- Макс. Доступное по отметкам -->
              <td
                class="center"
                :data-testid="`ModalComingTable-Product-OrdersLink${prod.id}`"
              >
                <img
                  src="@/assets/img/link.jpg"
                  @click="returnShipmentsDateModal(prod)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Заказы -->
              <td
                :class="
                  returnAStatus(
                    Number(precentWorksAsOperation(prod)) < 100
                      ? StatusWorkingsEnum.process
                      : prod?.status,
                    precentWorksAsOperation(prod)
                  ) + ' center'
                "
                :data-testid="`ModalComingTable-Product-ReadinessPercentage${prod.id}`"
              >
                {{ precentWorksAsOperation(prod) }}%
              </td>
              <!-- процент готовности -->
              <td
                class="center"
                :data-testid="`ModalComingTable-Product-PlannedArrivalDate${prod.id}`"
              >
                {{ compareShipmentWorkingDate(prod) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
      :data-testid="`ModalComingTable-ModalDetal${state.parametrs_detal}`"
    />
    <ModalCbed
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      v-if="state.parametrs_cbed"
      :data-testid="`ModalComingTable-ModalCbed${state.parametrs_cbed}`"
    />
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
      :data-testid="`ModalComingTable-ModalProduct${state.parametrs_product}`"
    />
    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :data-testid="`ModalComingTable-ModalShipmentsToIzed${state.idForSchipment}`"
    />

    <Loader
      v-if="state.loader"
      :key="state.description_loader"
      :description="state.description_loader"
      data-testid="ModalComingTable-Loader"
    />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Приход на склад от поставщика и производства
 * [DiscoveryConditions]:
 * Кликнул на "создать приход"
 */

import { showMessage } from '@/utils/';
import { random, debounce } from 'lodash';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { onMounted, reactive } from 'vue';
import { IModalComingTableProps } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import {
  EntityTypes,
  StatusWorkingsEnum,
  compareShipmentWorkingDate,
  moreMinusNum,
  returnStatus,
  precentWorksAsOperation
} from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import {
  PositionItemType,
  WaybilTypeComingEnums
} from '@/stores/dto/waybill/create-waybill.dto';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';

const emit = defineEmits([
  'unmountReturnObject',
  'unmountClearItems',
  'unmountFetchItems',
  'unmountEditKolObject'
]);
const props = withDefaults(defineProps<IModalComingTableProps>(), {
  items: () => [],
  kolNeed: () => []
});

const state = reactive({
  formData: new FormData(),

  key_position: random(1, 999),

  sclad: false,

  scladArr: [],
  scladArrSelected: [],
  description: '',

  select_m: null,

  loader: true,
  description_loader: '',

  isScrolling: false,
  page: 0,
  searchString: '',

  typeComing: '',
  detalModalKey: random(1, 999),
  detalModalIs: false,
  cbedModalKey: random(1, 999),
  middleware_sclad: [],

  izdModalIs: false,

  parametrs_product: null,
  parametrs_cbed: null,
  parametrs_detal: null,
  productModalKey: random(1, 999),

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,
  selectAssembly: null
});

const moreMinNull = num => {
  return moreMinusNum(num);
};

const returnAStatus = (status, precent) => {
  return returnStatus(status, precent);
};

const keySearch = async str => {
  state.loader = true;
  clearPaginationData();
  emit('unmountClearItems');
  state.searchString = str;
  await updateData();
  state.loader = false;
};

const clearPaginationData = () => {
  state.page = 0;
  state.searchString = '';
};

const returnEntity = (entity: any): void => {
  if (entity.maxCreateKol) emit('unmountReturnObject', entity);
  else showMessage('', 'Нельзя оприходовать данную сущность', 'w');
};

const allItemsAdd = async (): Promise<void> => {
  if (state.typeComing === WaybilTypeComingEnums.cbed) return;

  const arr = [];

  for (const entity of props.items) {
    if (arr.length >= 30) break;

    if (entity.maxCreateKol) arr.push(entity);
  }

  for (const prod of arr) {
    const findKol = props.kolNeed.find(
      currentProd => currentProd.id === prod.entityId
    );

    const findKolForIzd = findKol?.kolForIzd ? findKol.kolForIzd : prod.kol;
    emit('unmountReturnObject', {
      ...prod,
      kol: findKolForIzd > prod.maxCreateKol ? prod.maxCreateKol : findKolForIzd
    });
  }

  if (props.items.length < 40 && props.count) {
    await paginationFetch();
  }
};

const editKol = (event, index, maxValue) => {
  emit('unmountEditKolObject', { event, index, maxValue });
};

const showInformIzdel = (item, type) => {
  if (type == PositionItemType.cbed) {
    if (item) {
      state.parametrs_cbed = item.cbed_id;
      state.cbedModalKey = random(1, 999);
    }
  }
  if (type == PositionItemType.product) {
    if (item) {
      state.parametrs_product = item.product_id;
      state.productModalKey = random(1, 999);
    }
  }
  if (type == PositionItemType.detal) {
    if (item) {
      state.parametrs_detal = item.detal_id;
      state.detalModalKey = random(1, 999);
    }
  }
};

const returnShipmentsDateModal = async prod => {
  state.loader = true;
  const { type } = prod;

  if (!type) return showMessage('', 'Не удалось получить заказы #1', 'i');

  if (type === PositionItemType.cbed) {
    state.typeForShipment = EntityTypes.cbed;
    state.idForSchipment = prod.entityId;
  }
  if (type === PositionItemType.product) {
    state.idForSchipment = prod.entityId;
    state.typeForShipment = EntityTypes.product;
  }

  if (type == 'met' || type === PositionItemType.detal) {
    state.idForSchipment = prod.entityId;
    state.typeForShipment = EntityTypes.detal;
  }

  state.shipmentKey = random(1, 999);

  state.loader = false;
};

const updateData = async () => {
  state.loader = true;

  await props.fetchFunction({
    page: state.page,
    searchString: state.searchString,
    parentData: {
      parentType: props.parentData?.parentType || null,
      parentId: props.parentData?.parentId || null
    }
  });
  state.loader = false;
};

const paginationFetch = async () => {
  if (props.items.length) {
    state.page += 1;
    await updateData();
  }
};

const callPagination = debounce(async event => {
  await handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: props.count,
    allFilesLength: props.items.length,
    state: state,
    scrollElement: '.table-scroll'
  });
}, 300);

onMounted(async () => {
  state.loader = true;
  await emit('unmountClearItems');
  await updateData();
  state.loader = false;
});
</script>

<style scoped>
.table-scroll {
  height: 450px;
  overflow: auto;
}
input[type='number'] {
  width: 50px;
}
.textarea {
  margin: 10px;
  width: 48%;
  height: 120px;
}
.header_block * {
  margin-left: 5px;
}
label {
  margin: 0px;
  padding: 0px;
  user-select: none;
}
.header_block input[type='checkbox'] {
  width: max-content;
}
.btn-file {
  color: black;
  background: #d3d3d3;
  padding: 6px;
  font-weight: normal;
  font-size: 16px;
  cursor: pointer;
}
.header_block > div > p > input {
  width: 80%;
}
.header_block > div > p {
  width: 74%;
}
.header_block > div {
  display: flex;
  width: 74%;
  align-items: center;
  margin: 0px;
}
.block {
  margin-bottom: 10px;
}
table {
  width: 100%;
}
.two_header * {
  margin: 4px;
}
.two_header input {
  width: 23%;
}
.two_header p {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 50vw;
}
.left-block-modal {
  width: 50vw;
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
    width: 1vw;
  }
  to {
    width: 50vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 50vw;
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
    width: 50vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 50vw;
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
