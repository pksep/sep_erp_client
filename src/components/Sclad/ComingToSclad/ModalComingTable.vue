<template>
  <div v-if="state.typeComing !== WaybilTypeComingEnums.provider">
    <div>
      <div @scroll="callPagination" class="table-scroll">
        <table>
          <tbody class="fixed_table_10">
            <tr>
              <th
                style="cursor: pointer"
                @click="allItemsAdd(props.items.slice(0, 29))"
              >
                <unicon name="check" fill="royalblue" width="20" />
              </th>
              <th>Обозначение</th>
              <th>Наименование</th>
              <th>Заказано/Сделано/Осталось</th>
              <th>ЕИ</th>
              <th>Тип</th>
              <th>Кол-во/План приход</th>
              <th>Заказы</th>
              <th>Процент готовности</th>
              <th>План. дата прихода</th>
            </tr>
            <tr id="search">
              <th colspan="10">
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
              :key="prod"
              :class="`td-row ${prod.ban ? 'delete_operation' : ''}`"
            >
              <td
                class="center_block checkbox_parent"
                style="border: none; border-bottom: 1px solid #e4e4e4ce"
              >
                <p
                  class="checkbox_block"
                  @click="
                    () => {
                      emit('unmountReturnObject', prod);
                    }
                  "
                ></p>
              </td>
              <td>
                {{ prod.designation || '-' }}
              </td>
              <!-- Обозначение -->
              <td class="td-row" @click="showInformIzdel(prod, prod.type)">
                {{ prod.name || '-' }}
              </td>
              <td class="center">
                {{ prod.kolvo_shipments }} | {{ prod.kolvo_create }} |
                {{ moreMinNull(prod.kolvo_shipments - prod.kolvo_create || 0) }}
              </td>
              <!-- Заказано/Сделано/Осталось -->
              <td class="center">шт</td>
              <!-- ЕИ -->
              <td class="center">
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
              <td>
                <input
                  type="number"
                  @change="
                    e =>
                      editKol(
                        inx,
                        (e.target as HTMLInputElement).value,
                        props.items
                      )
                  "
                  min="0"
                  :value="prod.kol"
                  :max="getMaxValue(prod)"
                />
              </td>
              <!-- Кол-во/План приход -->
              <td class="center">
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
                  ) + ' tooltip center'
                "
              >
                {{ precentWorksAsOperation(prod) }}%
              </td>
              <!-- процент готовности -->
              <td class="center">{{ compareShipmentWorkingDate(prod) }}</td>
            </tr>
          </tbody>
        </table>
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
    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
    />

    <Loader
      v-if="state.loader"
      :key="state.description_loader"
      :description="state.description_loader"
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
import { random, toNumber, debounce } from 'lodash';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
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

const emit = defineEmits([
  'unmountReturnObject',
  'unmountClearItems',
  'unmountFetchItems'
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

const allItemsAdd = async arr => {
  if (state.typeComing === WaybilTypeComingEnums.cbed) return;

  for (const prod of arr) {
    const findKol = props.kolNeed.find(
      currentProd => currentProd.id === prod.entityId
    );
    emit('unmountReturnObject', {
      ...prod,
      kol: findKol?.kolForIzd ? findKol.kolForIzd : prod.kol
    });
  }

  if (props.items.length < 40 && props.count) {
    await paginationFetch();
  }
};

const editKol = (inx, val, arr) => {
  const check = toNumber(val);
  if (!check) return (arr[inx].kol = 0);

  arr[inx].kol = toNumber(val);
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

const getMaxValue = ({
  type,
  kolvo_create,
  collected,
  kolvo_shipments,
  kol
}) => {
  if (type == PositionItemType.cbed || type == PositionItemType.product) {
    return moreMinusNum(collected - kolvo_create);
  }

  return kolvo_shipments || kol || 0;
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
    scrollElement: '.table-scroll',
    el: document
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
