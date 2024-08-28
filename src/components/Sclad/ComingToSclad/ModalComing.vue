<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>
          Создать приход. Накладная № {{ props.parametrs + 1 }} от
          {{ new Date().toLocaleString('ru-RU').split(',')[0] }}
        </h3>

        <SelectTypeComing
          :typeComing="state.typeComing"
          :key="state.typeComing"
          @unmount="e => (state.typeComing = e)"
        />

        <div class="block header_block">
          <div>
            <span>Поставщик:</span>
            <p v-if="!state.sclad">
              <input
                type="text"
                :value="state.provider ? state.provider.name : ''"
              />
              <button class="btn-small" @click="addProvider">Выбрать</button>
            </p>
            <p v-else style="font-weight: bold">{{ state.typeComing }}</p>
          </div>

          <button class="btn" @click="state.typeComing = ''">
            Изменить выбор
          </button>
        </div>

        <div>
          <h3>Потенциальные от {{ state.typeComing }}</h3>
          <div v-if="state.typeComing === 'Поставщики'">
            <div class="table-scroll">
              <table>
                <tr>
                  <th
                    style="cursor: pointer"
                    @click="allItemsAdd('provider', state.product)"
                  >
                    <unicon name="check" fill="royalblue" width="20" />
                  </th>
                  <th>Артикул</th>
                  <th>Тип</th>
                  <th>Наименование</th>
                  <th>ЕИ</th>
                  <th>Кол-во</th>
                  <th>Стоимость за ед., руб</th>
                  <th>Сумма, руб</th>
                </tr>
                <tr
                  v-for="(prod, inx) of state.product"
                  :key="prod"
                  class="td-row"
                >
                  <td
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  >
                    <p
                      class="checkbox_block"
                      @click="
                        toggleSelect(
                          prod,
                          state.selected_products,
                          state.product
                        )
                      "
                    ></p>
                  </td>
                  <td
                    contenteditable="true"
                    @keyup="
                      e =>
                        editDesignation(
                          inx,
                          (e.target as HTMLElement).innerText,
                          state.product
                        )
                    "
                  >
                    {{ prod.designation }}
                  </td>
                  <td>{{ returnTypePositions(prod.type) }}</td>
                  <td>{{ prod.name }}</td>
                  <td class="center">
                    <select
                      class="select-small"
                      v-model="prod.units_type"
                      v-if="prod?.units_measurement"
                    >
                      <option
                        v-for="item of prod.units_measurement"
                        :key="item"
                        :value="item.units_type"
                      >
                        {{ returnEzNames(item.units_type) }}
                      </option>
                    </select>
                    <span
                      v-else
                      :value="prod.units_type"
                      v-text="returnEzNames(prod.units_type)"
                    ></span>
                  </td>
                  <!-- ЕИ -->
                  <td>
                    <input
                      type="number"
                      @change="
                        e =>
                          editKol(
                            inx,
                            (e.target as HTMLInputElement).value,
                            state.product
                          )
                      "
                      min="1"
                      :value="prod.kol"
                    />
                  </td>
                  <td class="tooltip">
                    <input
                      type="number"
                      @change="
                        e => editSum(inx, (e.target as HTMLInputElement).value)
                      "
                      min="1"
                      :value="prod.sum"
                    />
                    <span class="tooltiptext" contenteditable="false">{{
                      Number(prod.kol) * Number(prod.sum)
                    }}</span>
                  </td>
                  <!-- Стоимость за ед., руб -->
                  <td class="center">{{ prod.kol * prod.sum }}</td>
                  <!-- Сумма, руб -->
                </tr>
              </table>
            </div>
            <div class="btn-control" v-if="state.hasAcess">
              <button class="btn-small" @click="newPosition">
                Создать новый
              </button>
            </div>
          </div>

          <!-- Металл и Сборка -->
          <div v-if="state.typeComing !== 'Поставщики'">
            <div class="table-scroll">
              <table>
                <tbody class="fixed_table_10">
                  <tr>
                    <th
                      style="cursor: pointer"
                      @click="allItemsAdd('sclad', state.scladArr)"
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
                        :placeholder="'Поиск по Артиклу и Наименованию'"
                        @unmount="keySearch"
                      />
                    </th>
                  </tr>
                </tbody>
                <tr
                  v-for="(prod, inx) of state.scladArr"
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
                        toggleSelect(
                          prod,
                          state.scladArrSelected,
                          state.scladArr
                        )
                      "
                    ></p>
                  </td>
                  <td contenteditable="true">
                    {{ prod.designation }}
                  </td>
                  <!-- Обозначение -->
                  <td
                    class="td-row"
                    @click="showInformIzdel(prod.id, prod.type)"
                  >
                    {{ prod.name }}
                  </td>
                  <td class="center">
                    {{ prod.kolvo_shipments }} | {{ prod.kolvo_create }} |
                    {{
                      moreMinNull(prod.kolvo_shipments - prod.kolvo_create || 0)
                    }}
                  </td>
                  <td class="center">шт</td>
                  <!-- ЕИ -->
                  <td class="center">
                    {{
                      prod.type == 'cbed'
                        ? 'СБ'
                        : prod.type == 'prod'
                          ? 'Изд.'
                          : prod.type == 'met' || prod.type == 'detal'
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
                            state.scladArr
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
                    {{ prod?.precent || 0 }} %
                  </td>
                  <td class="center">{{ prod.date }}</td>
                </tr>
              </table>
            </div>
            <div
              class="btn-control"
              v-if="state.hasAcess && state.typeComing === 'Сборка'"
            >
              <button class="btn-small" @click="openIzdModal">
                Добавить Изделие
              </button>
              <button class="btn-small" @click="openCbedModal">
                Добавить Сборку
              </button>
            </div>
            <div
              class="btn-control"
              v-else-if="state.typeComing === 'Металлообработка'"
            >
              <button class="btn-small" @click="openModalDetal">
                Добавить Деталь из базы
              </button>
            </div>
          </div>
        </div>

        <!-- Выбранные позиции -->
        <div>
          <h3>Выбранные позиции</h3>
          <div class="table-scroll">
            <table v-if="state.typeComing === 'Поставщики'">
              <tr>
                <th
                  style="cursor: pointer"
                  @click="allItemsDel('provider', state.selected_products)"
                >
                  <unicon name="glass-tea" fill="#ee0942d0" width="20" />
                </th>
                <th>Артикул</th>
                <th>Тип</th>
                <th>Наименование</th>
                <th>ЕИ</th>
                <th>Кол-во</th>
                <th>Стоимость за ед., руб</th>
                <th>Сумма, руб</th>
              </tr>
              <tr
                v-for="prod of state.selected_products"
                :key="prod"
                class="td-row"
              >
                <td
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    class="checkbox_block_del"
                    @click="
                      toggleSelect(prod, state.product, state.selected_products)
                    "
                  ></p>
                </td>
                <td>{{ prod.designation }}</td>
                <td>{{ returnTypePositions(prod.type) }}</td>
                <td>{{ prod.name }}</td>
                <td class="center">
                  <span
                    :value="prod.units_type"
                    v-text="returnEzNames(prod.units_type)"
                  ></span>
                </td>
                <td class="center">{{ prod.kol }}</td>
                <td class="center">{{ prod.sum }}</td>
                <td class="center">{{ prod.kol * prod.sum }}</td>
              </tr>
            </table>

            <table v-else>
              <tr>
                <th
                  style="cursor: pointer"
                  @click="allItemsDel('sclad', state.scladArrSelected)"
                >
                  <unicon name="glass-tea" fill="#ee0942d0" width="20" />
                </th>
                <th>Артикул</th>
                <th>Наименование</th>
                <th>ЕИ</th>
                <th>Кол-во</th>
                <th>План. дата прихода</th>
              </tr>
              <tr
                v-for="prod of state.scladArrSelected"
                :key="prod"
                class="td-row"
              >
                <td
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    class="checkbox_block_del"
                    @click="
                      toggleSelect(prod, state.scladArr, state.scladArrSelected)
                    "
                  ></p>
                </td>
                <td>{{ prod.designation }}</td>
                <td>{{ prod.name }}</td>
                <td class="center">шт</td>
                <td class="center">{{ prod.kol }}</td>
                <td class="center">{{ prod.date }}</td>
              </tr>
            </table>
          </div>
          <h3>Примечание</h3>
          <textarea
            maxlength="250"
            class="textarea"
            v-model="state.description"
          ></textarea>
        </div>

        <div class="block" style="padding: 5px">
          <p style="margin: 5px">
            <label for="docsFileSelected" class="btn-small btn-file"
              >Прикрепить документ</label
            >
            <input
              id="docsFileSelected"
              @change="e => addDock(e)"
              type="file"
              style="display: none"
              required
              multiple
            />
            <span class="active" style="margin-left: 5px">
              {{ state.document }}</span
            >
          </p>
        </div>

        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control">
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
            >
              Отменить
            </button>
            <button class="btn-status">Печать</button>
            <button
              class="btn-status btn-black"
              v-if="state.hasAcess"
              @click="pushToServer"
            >
              Создать приход
            </button>
          </div>
        </div>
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
      :izd="state.izdForSchipment"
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
import { returnEzName } from '@/utils/edizm';
import { moreMinusNum } from '@/utils/methods';
import { returnStatus } from '@/utils/operation';
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import { returnShipmentsDate } from '@/utils/operation';
import SelectTypeComing from '@/components/Sclad/SelectTypeComing';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalBaseCbed from '@/components/CbEd/ModalBaseCbed';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalBaseDetal from '@/components/BaseDetal/ModalBaseDetal';
import { returnTypePosition, posToDeliveries } from '@/utils/methods';
import ModalProvider from '@/components/BaseProvider/ModalProvider';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalAllProduct from '@/components/BaseProduct/ModalAllProduct';
import { useAssembleStore } from '@/stores/assemble';
import { useProvidersStore } from '@/stores/providers';
import { onMounted, reactive, computed, watch } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useWorkingStore } from '@/stores/working';
import { IModalComingProps } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';

const workingsStore = useWorkingStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();
const authStore = useAuthStore();
const assembleStore = useAssembleStore();
const providerStore = useProvidersStore();
const metalWorkingStore = useMetalworkingStore();

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalComingProps>(), {
  parametrs: 0,
  serch_in_array_cbeds: () => [],
  serch_in_array_detals: () => [],
  serch_in_array_materials: () => []
});

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  date_shipments: null,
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

  izdForSchipment: null,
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

watch(
  () => state.typeComing,
  async news => {
    if (news !== 'Поставщики') state.sclad = true;
    else state.sclad = false;
    state.scladArr = [];
    state.middleware_sclad = [];
    state.scladArrSelected = [];
    state.selected_products = [];
    state.product = [];

    if (news == 'Металлообработка') {
      state.loader = true;
      metalWorkingStore.clearAllMetallworkingData();
      await metalWorkingStore.fetchMetaloworking();
      formingMetatall();
      state.loader = false;
    } else if (news === 'Сборка') {
      state.loader = true;
      assembleStore.clearAssemble();
      await assembleStore.fetchAssemble();
      formingAss();
      state.loader = false;
    } else editVariable();
  }
);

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

const formingMetatall = () => {
  metalWorkingStore.sortMetalloworkignByPrecent();

  for (const item of state.getMetaloworkings) {
    if (!item?.detal?.designation || !item?.detal?.name || !item?.detal?.id)
      continue;

    if (props.serch_in_array_detals.length) {
      let find = false;

      for (const det of props.serch_in_array_detals) {
        if (det.id == item.detal.id) find = true;
      }
      if (!find) continue;
    }

    state.scladArr.push({
      designation: item?.detal?.designation,
      name: item?.detal?.name,
      id: item?.detal?.id,
      kol: item.kolvo_shipments - item.kolvo_create || 1,
      ez: 1,
      description: '',
      sum: 0,
      date: returnShipmentsDate(item?.detal?.shipments, 1),
      number_order: item.number_order || '-',
      worker_id: item.id,
      type: 'met',
      ban: item.detal.ban,
      precent: item.precentCreated,
      status: item.status,
      kolvo_shipments: item.kolvo_shipments,
      kolvo_create: item.kolvo_create
    });
  }
};

const formingAss = () => {
  for (const item of state.getAssembles) {
    if (props.serch_in_array_cbeds.length) {
      let find = false;

      for (const det of props.serch_in_array_cbeds) {
        if (det.id == item.cbed?.id) find = true;
      }
      if (!find) continue;
    }

    const KOLVO_SUBMITTED = item?.KOLVO_SUBMITTED || 0; // 1
    const remain = item.kolvo_shipments - item.kolvo_create; // 4
    const diff = KOLVO_SUBMITTED - item.kolvo_create;

    let kol;
    if (diff < 0) kol = 0;
    else if (KOLVO_SUBMITTED > remain) kol = remain;
    else kol = diff;

    state.scladArr.push({
      designation: item?.cbed.designation,
      name: item?.cbed?.name,
      id: item?.cbed.id,
      kol: kol,
      ez: 1,
      description: '',
      sum: 0,
      date: returnShipmentsDate(item?.cbed?.shipments, 1),
      number_order: item.number_order || '-',
      worker_id: item.id,
      type: item.type_izd == 'cbed' ? 'cbed' : 'prod',
      ban: item?.cbed?.ban,
      precent: 0,
      status: item.status,
      kolvo_shipments: item.kolvo_shipments,
      kolvo_create: item.kolvo_create,
      KOLVO_COLLECTED: item.KOLVO_COLLECTED,
      KOLVO_SUBMITTED: item.KOLVO_SUBMITTED
    });
  }
};

const moreMinNull = num => {
  return moreMinusNum(num);
};

const returnAStatus = (status, precent) => {
  return returnStatus(status, precent);
};

const keySearch = str => {
  if (!state.middleware_sclad.length) state.middleware_sclad = state.scladArr;

  state.scladArr = state.middleware_sclad.filter(
    el =>
      String(el.designation).slice(0, String(str).length) == String(str) ||
      el.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
  );
};

const openModalDetal = () => {
  state.scladArr = [];
  state.middleware_sclad = [];
  state.detalModalKey = random(1, 999);
  state.detalModalIs = true;
};

const openCbedModal = () => {
  state.scladArr = [];
  state.middleware_sclad = [];
  state.cbedModalKey = random(1, 999);
  state.cbedModalIs = true;
};

const openIzdModal = () => {
  state.scladArr = [];
  state.middleware_sclad = [];
  state.izdModalKey = random(1, 999);
  state.izdModalIs = true;
};

const returnEzNames = ez => {
  return returnEzName(ez);
};

const addDock = val => {
  if (!val?.target?.files) return (state.docFiles = []);

  [...val.target.files].forEach(el => (state.docFiles = [el]));
  state.keyWhenModalGenerate = random(10, 999);
  state.isChangeFolderFile = true;
};

const addProvider = () => {
  state.key_provider_modal = random(1, 999);
};

/**
 * Сортирует список поставщиков по тем от кого ожидаем доставки.
 */
const editVariable = () => {
  let is_find = false;

  for (const dev of state.getAllDeliveries) {
    for (const prov of state.allProvider) {
      if (prov.id != dev.provider.id) continue;
      if (!prov.product?.length) continue;

      prov.product = prov.product.concat(dev.delivery_position_list);
      is_find = true;

      break;
    }

    if (is_find) continue;

    state.allProvider.push({
      ...dev.provider,
      product: dev.delivery_position_list
    });
  }
};

const returnTypePositions = type => {
  return returnTypePosition(type)[0];
};

const pushToServer = async () => {
  if (!state.provider && !state.sclad)
    return showMessage('', 'Выберите поставщика!', 'w');
  if (!state.selected_products.length && !state.scladArrSelected.length)
    return showMessage('', 'Выберите позиции для прихода', 'w');

  state.formData.append('provider_id', state.provider?.id || null);
  state.formData.append('sclad', state.sclad);
  state.formData.append('description', state.description);
  state.formData.append(
    'product_list',
    state.sclad
      ? JSON.stringify(state.scladArrSelected)
      : JSON.stringify(state.selected_products)
  );
  state.formData.append('typeComing', state.typeComing);

  state.loader = true;
  await providerStore.fetchPushWaybillCreate(state.formData);
  state.loader = false;

  destroyModalF();
  emits('unmount', {
    selected_works: state.scladArrSelected,
    selected_products: state.selected_products,
    type_coming: state.typeComing
  });
};

const toggleSelect = (prod, arr, select_arr) => {
  const isAssembly = ['cbed', 'prod'].includes(prod?.type) && prod.worker_id;
  if (isAssembly) {
    state.selectAssembly = prod;
    state.kitsListKey = random(1, 999);
    return;
  }

  arr.push(prod);
  const index = select_arr.findIndex(
    item => item.id === prod.id && item.designation === prod.designation
  );
  if (index !== -1) {
    select_arr.splice(index, 1);
  }
};

const allItemsAdd = async (type, arr) => {
  if (state.typeComing === 'Сборка') return;
  for (const prod of arr) {
    if (type === 'provider') {
      state.selected_products.push(prod);
      continue;
    }
    state.scladArrSelected.push(prod);
  }
  type == 'provider' ? (state.product = []) : (state.scladArr = []);
};

const allItemsDel = (type, arr) => {
  for (const prod of arr) {
    type == 'provider' ? state.product.push(prod) : state.scladArr.push(prod);
  }
  type == 'provider'
    ? (state.selected_products = [])
    : (state.scladArrSelected = []);
};

const newPosition = () => {
  state.key_position = random(1, 999);
  state.show_position = true;
};

const editDesignation = (inx, val, arr) => {
  arr[inx].designation = val;
};

const editKol = (inx, val, arr) => {
  const check = toNumber(val);
  if (!check) return (arr[inx].kol = 0);

  arr[inx].kol = toNumber(val);
};

const editSum = (inx, val) => {
  state.product[inx].sum = val;
};

const showInformIzdel = (id, type) => {
  if (type == 'cbed') {
    if (id) {
      state.parametrs_cbed = id;
      state.cbedModalKey = random(1, 999);
    }
  }
  if (type == 'prod') {
    if (id) {
      state.parametrs_product = id;
      state.productModalKey = random(1, 999);
    }
  }
  if (type == 'met' || type == 'detal') {
    if (id) {
      state.parametrs_detal = id;
      state.detalModalKey = random(1, 999);
    }
  }
};

const returnShipmentsDateModal = async prod => {
  state.loader = true;
  let { type } = prod;
  const { id } = prod;
  let res = null;
  if (!id || !type)
    return showMessage('', 'Не удалось получить заказы #1', 'i');

  if (type == 'cbed')
    res = await cbedStore.getOneCbEdField({ fields: 'shipments', id });
  if (type == 'prod')
    res = await productStore.fetchIncludesProduct({
      includes: ['shipments'],
      id
    });
  if (type == 'met' || type == 'detal') {
    res = await detalStore.fetchIncludesDetal({
      includes: ['shipments'],
      id
    });
    if (type == 'met') type = 'detal';
  }

  const izd = { izd: prod, ...res };
  state.izdForSchipment = { izd, type: type };
  state.shipmentKey = random(1, 999);

  state.loader = false;
};

const getMaxValue = ({
  type,
  kolvo_create,
  KOLVO_COLLECTED,
  kolvo_shipments,
  kol
}) => {
  if (type == 'cbed' || type == 'prod') {
    return moreMinusNum(KOLVO_COLLECTED - kolvo_create);
  }

  return kolvo_shipments || kol || 0;
};

onMounted(async () => {
  state.loader = true;
  await providerStore.fetchGetDeliveriesComing();
  editVariable();
  await workingsStore.fetchAllWorkings();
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
