<template>
  <div v-if="state.typeComing !== 'Поставщики'">
    <div>
      <div @scroll="callPagination" class="table-scroll">
        <table>
          <tbody class="fixed_table_10">
            <tr>
              <th style="cursor: pointer" @click="allItemsAdd(props.items)">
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
                  :placeholder="'Поиск по Артиклу и Наименованию'"
                  @unmount="keySearch"
                />
              </th>
            </tr>
          </tbody>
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
            <td contenteditable="true">
              {{ prod.designation }}
            </td>
            <!-- Обозначение -->
            <td class="td-row" @click="showInformIzdel(prod, prod.type)">
              {{ prod.name }}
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
                prod.type == 'cbed'
                  ? 'СБ'
                  : prod.type == 'prod'
                    ? 'Изд.'
                    : prod.type == 'detal'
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
                returnAStatus(prod?.status, prod?.precentCreated) +
                ' tooltip center'
              "
            >
              {{ prod?.precentCreated || 0 }} %
            </td>
            <td class="center">{{ compareShipmentWorkingDate(prod) }}</td>
          </tr>
        </table>
      </div>
    </div>
    <ModalAddFile
      :parametrs="state.docFiles"
      v-if="state.isChangeFolderFile"
      @unmount="unmount"
      :typeGetFile="'getfile'"
      :key="state.keyWhenModalGenerate"
    />

    <ModalProvider
      :key="state.key_provider_modal"
      v-if="state.key_provider_modal"
      :allProvider="state.allProvider"
      :getProvider="true"
      @unmount="unmount_provider"
    />

    <ModalNewPosition
      :key="state.key_position"
      v-if="state.show_position"
      @unmount="unmount_position"
    />
    <ModalBaseDetal
      :key="state.detalModalKey"
      v-if="state.detalModalIs"
      :getListDetal="state.scladArr"
      @responsDetal="unmount_product"
    />
    <ModalBaseCbed
      :key="state.cbedModalKey"
      v-if="state.cbedModalIs"
      :getListCbed="state.scladArr"
      @responsCbed="unmount_product"
    />
    <ModalAllProduct
      :key="state.izdModalKey"
      v-if="state.izdModalIs"
      :getListCbed="state.scladArr"
      @unmount="prod => unmount_product([prod], 'prod')"
    />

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

    <ModalKitsList
      v-if="state.selectAssembly?.worker_id && state.kitsListKey"
      :assemblyId="state.selectAssembly?.worker_id"
      :key="state.kitsListKey"
      @unmount="unmount_kits_list"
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

import ModalKitsList from '@/components/Sclad/ComingToSclad/ModalKitsList';
import { showMessage } from '@/utils/';
import ModalNewPosition from '@/components/Sclad/ComingToSclad/ModalNewPosition';
import { random, toNumber } from 'lodash';
import { compareShipmentWorkingDate, moreMinusNum } from '@/utils/methods';
import { returnStatus } from '@/utils/operation';
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalBaseCbed from '@/components/CbEd/ModalBaseCbed';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalBaseDetal from '@/components/BaseDetal/ModalBaseDetal';
import { posToDeliveries } from '@/utils/methods';
import ModalProvider from '@/components/BaseProvider/ModalProvider';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalAllProduct from '@/components/BaseProduct/ModalAllProduct';
import { useAssembleStore } from '@/stores/assemble';
import { useProvidersStore } from '@/stores/providers';
import { onMounted, reactive, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useMaterialStore } from '@/stores/material';
import { IModalComingTableProps } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { EntityTypes } from '@/utils/enums/common';
import { handleScroll } from '@/utils/pagination';

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const assembleStore = useAssembleStore();
const providerStore = useProvidersStore();
const metalWorkingStore = useMetalworkingStore();

const emit = defineEmits([
  'unmountReturnObject',
  'unmountClearItems',
  'unmountFetchItems'
]);
const props = withDefaults(defineProps<IModalComingTableProps>(), {
  items: () => []
});

const state = reactive({
  docFiles: [],
  keyWhenModalGenerate: random(1, 999),
  isChangeFolderFile: false,
  document: '',
  formData: new FormData(),

  key_position: random(1, 999),
  show_position: false,

  key_provider_modal: null,
  allProvider: [],
  provider: null,
  sclad: false,

  product: [],
  selected_products: [],

  scladArr: [],
  scladArrSelected: [],
  description: '',

  select_m: null,

  loader: false,
  description_loader: '',

  isScrolling: false,
  page: 0,
  searchString: '',

  typeComing: '',
  detalModalKey: random(1, 999),
  detalModalIs: false,
  cbedModalKey: random(1, 999),
  cbedModalIs: false,
  middleware_sclad: [],

  izdModalKey: random(1, 999),
  izdModalIs: false,

  parametrs_product: null,
  parametrs_cbed: null,
  parametrs_detal: null,
  productModalKey: random(1, 999),

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,

  kitsListKey: null,
  selectAssembly: null,
  getAllDeliveries: computed(() => providerStore.getAllDeliveries),
  getMetaloworkings: computed(() => metalWorkingStore.getMetaloworkings),
  getAssembles: computed(() => assembleStore.getAssembles),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'receiptsWarehouseForSuppliersAndProduction',
      true
    )
  )
});

const unmount_kits_list = data => {
  if (!data?.length) {
    return showMessage(
      '',
      'Нельзя отгрузить сборку не указав комплектации',
      'i'
    );
  }

  let count = 0;
  state.selectAssembly.kitsSelected = data.map(el => {
    count += Number(el?.count_to_received) || 0;
    return {
      id: el.id,
      count_to_received: el.count_to_received
    };
  });

  for (const inx in state.scladArr) {
    const isFind =
      state.scladArr[inx].id == state.selectAssembly.id &&
      state.scladArr[inx].designation == state.selectAssembly.designation;

    if (isFind) {
      state.selectAssembly.kol = count;
      state.scladArrSelected.push(state.selectAssembly);
      state.scladArr.splice(Number(inx), 1);
    }
  }

  state.selectAssembly = 0;
};

const unmount = e => {
  if (!e) return 0;
  state.formData = e.formData;
  if (state.formData.get('document'))
    state.document = state.formData.get('document').name;
};

const unmount_provider = async provider => {
  if (provider && provider.product) {
    state.provider = provider;
    const { product } = provider;
    state.product = [];
    if (!product || !product.length) return false;

    for (const item of product) {
      if (item.type == 'mat') {
        const material = await materialStore.fetchGetOneMaterial({
          id: item.id,
          light: true
        });
        material.type = item.type;
        const new_item = posToDeliveries(material, state.product);
        if (new_item) state.product.push(new_item);
      }
    }
  }
};

const unmount_position = position_list => {
  if (!position_list) return false;

  for (const item of position_list) {
    const position = item.obj;
    position.type = item.type;

    const result = posToDeliveries(position, state.product);
    if (!result) continue;

    state.product.push(result);
  }
};

const unmount_product = (arr, typeProd = '') => {
  if (!arr || !arr.length) return false;
  for (const item of arr) {
    const obj = state.typeComing == 'Металлообработка' ? item.det : item.cb;
    const type = state.typeComing == 'Металлообработка' ? 'met' : 'cbed';

    state.scladArr.push({
      designation: item?.designation,
      name: obj?.name || item.name,
      id: obj?.id || item.id,
      kol: item?.kol || 1,
      units_type: 1,
      description: '',
      sum: 0,
      date: '-',
      number_order: '-',
      type: typeProd || type,
      ban: obj.ban
    });
  }
};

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
  if (state.typeComing === 'Сборка') return;
  for (const prod of arr) {
    emit('unmountReturnObject', prod);
  }
};

const editKol = (inx, val, arr) => {
  const check = toNumber(val);
  if (!check) return (arr[inx].kol = 0);

  arr[inx].kol = toNumber(val);
};

const showInformIzdel = (item, type) => {
  if (type == 'cbed') {
    if (item) {
      state.parametrs_cbed = item.cbed_id;
      state.cbedModalKey = random(1, 999);
    }
  }
  if (type == 'prod') {
    if (item) {
      state.parametrs_product = item.product_id;
      state.productModalKey = random(1, 999);
    }
  }
  if (type == 'met' || type == 'detal') {
    if (item) {
      state.parametrs_detal = item.detal_id;
      state.detalModalKey = random(1, 999);
    }
  }
};

const returnShipmentsDateModal = async prod => {
  state.loader = true;
  const { type } = prod;
  const { id } = prod;
  if (!id || !type)
    return showMessage('', 'Не удалось получить заказы #1', 'i');

  if (type == 'cbed') state.typeForShipment = EntityTypes.cbed;
  if (type == 'prod') state.typeForShipment = EntityTypes.product;

  if (type == 'met' || type == 'detal') {
    state.typeForShipment = EntityTypes.detal;
  }

  state.typeForShipment = type;
  state.idForSchipment = id;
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
  if (type == 'cbed' || type == 'prod') {
    return moreMinusNum(collected - kolvo_create);
  }

  return kolvo_shipments || kol || 0;
};

const updateData = async () => {
  state.loader = true;
  await emit('unmountFetchItems', {
    page: state.page,
    searchString: state.searchString
  });
  state.loader = false;
};

const paginationFetch = async () => {
  if (props.items.length) {
    state.loader = true;
    state.page += 1;
    await updateData();
    state.loader = false;
  }
};

const changeScroll = parametr => {
  state.isScrolling = parametr;
};

const callPagination = async event => {
  state.loader = true;
  await handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: props.count,
    allFilesLength: props.items.length,
    changeIsScrol: changeScroll,
    isScrolling: state.isScrolling,
    scrollElement: '.table-scroll',
    el: document
  });
  state.loader = false;
};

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
