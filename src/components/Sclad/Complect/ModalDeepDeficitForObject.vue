<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF()"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens" id="print_body_deep_deficit">
        <div v-if="state.izdel">
          <h3>
            Полный дефицит на комплектацию
            {{
              props.assembly?.type_izd === ActionObjectTypes.cbed
                ? 'Сборки'
                : 'Изделия'
            }}
          </h3>

          <div class="header-izd-block">
            <table class="fix_height">
              <thead>
                <tr>
                  <th class="th_black">Изображение</th>
                  <th class="th_black">Обозначение сборки</th>
                  <th class="th_black">Наименование сборки</th>
                  <th class="th_black">Дата отгрузки</th>
                  <th class="th_black">Необходимое кол-во <br /></th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="td_img">
                    <img v-if="state.ava" :src="state.ava" alt="Изображение" />
                    <img
                      v-else
                      src="@/assets/img/not_fount_img.jpg"
                      alt="Изображение отсутствует"
                    />
                  </td>
                  <td class="center" npo-copy npo-copy-content>
                    {{ state.izdel?.designation }}
                  </td>
                  <td class="center" npo-copy npo-copy-content>
                    {{ state.izdel?.name }}
                  </td>
                  <td class="center">
                    {{
                      returnFirstDate(state.izdel?.shipments) == '-'
                        ? returnFirstDate(state.izdel?.workings)
                        : returnFirstDate(state.izdel?.shipments)
                    }}
                  </td>
                  <td class="center">
                    {{ leftToDoIzd() }}
                  </td>
                </tr>
              </tbody>
            </table>

            <table>
              <thead>
                <tr>
                  <th class="th_black">№ Заказа</th>
                  <th class="th_black">Дата</th>
                  <th class="th_black" style="width: 200px">Заказчик</th>
                  <th class="th_black">Кол-во</th>
                </tr>
              </thead>

              <tr
                v-for="item of state.shipmentsList"
                :key="item.id"
                class="td-row"
              >
                <td class="center" @click="openShipments(item.id)">
                  {{ item.number_order }}
                </td>
                <td class="center" @click="openShipments(item.id)">
                  {{ item.date_order ? dateToFormat(item.date_order) : '-' }}
                </td>
                <td class="center" @click="openShipments(item.id)">
                  {{ getBuyer(item?.buyerId) }}
                </td>
                <td class="center">{{ item.kolvoIzd }}</td>
              </tr>

              <thead>
                <tr>
                  <th colspan="5">Всего: {{ state.allKolvo }}</th>
                </tr>

                <tr>
                  <th colspan="5">Заказы склада</th>
                </tr>
              </thead>

              <tr
                v-for="item of state.stockOrders"
                :key="item.id"
                class="td-row"
                @click="openScladShipments(item)"
              >
                <td class="center">№{{ item?.stock_order?.number_order }}</td>

                <td class="center">{{ 'Склад' }}</td>
                <td class="center">{{ item?.count_shipments }}</td>
              </tr>
              <thead>
                <tr>
                  <th colspan="5">Всего: {{ state.allKolvoSclad }}</th>
                </tr>
              </thead>
            </table>
          </div>

          <p style="font-size: 14px">
            <span style="color: red; font-size: 20px">*</span>
            Дефицит сборок = (Свободное кол-во + Собранные наборы) - Потребность
          </p>
          <p style="font-size: 14px">
            <span style="color: red; font-size: 20px">*</span>
            Дефицит деталей и материалов = (Свободное кол-во + Собранные
            наборы*кол-во на ед.) – Потребность
          </p>

          <h3>Комплектация</h3>

          <table v-if="!state.loader" style="width: 100%">
            <thead>
              <tr class="fixed_table">
                <th class="th_black" rowspan="2" v-if="state.isPrintProcess">
                  Выбрать для печати
                </th>
                <th class="th_black" colspan="2">Принадлежность</th>
                <th class="th_black" rowspan="2">Обозначение</th>
                <th class="th_black" rowspan="2">Наименование</th>
                <th class="th_black" rowspan="2">Ед.</th>
                <th class="th_black" rowspan="2">Кол-во на ед.</th>
                <th class="th_black" rowspan="2">Потребность</th>
                <th class="th_black" rowspan="2">Собрано наборов родителя</th>
                <th class="th_black" rowspan="2">Общая потребность на склад</th>
                <th class="th_black" colspan="5">На складе</th>
                <th class="th_black" rowspan="2">Статус</th>
                <th class="th_black" rowspan="2">Заказано</th>
                <th class="th_black" rowspan="2">Операции</th>
                <th class="th_black" rowspan="2">% Готовности</th>
              </tr>
              <tr class="fixed_table_30">
                <th>Наименование</th>
                <th>Артикул</th>

                <th>Свободное кол-во</th>
                <th>Кол-во</th>
                <th>Дефицит</th>
                <th>В наборах</th>
                <th>Место</th>
              </tr>
            </thead>
            <tr v-if="state.izdel.cbs.length">
              <td colspan="15" class="center">
                <h3>Сборки</h3>
              </td>
            </tr>
            <tr v-for="item of state.izdel.cbs" :key="item?.id" class="td-row">
              <td v-if="state.isPrintProcess">
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    :class="'checkbox_block checkbox_block_select'"
                    @click="e => isPrint(item, 'cbs')"
                  ></p>
                </div>
              </td>
              <td>{{ item.parent_name }}</td>
              <td>{{ item.parent_designation }}</td>
              <td class="hover">{{ item.designation }}</td>
              <td
                class="hover"
                @dblclick="setObject(item, ActionObjectTypes.cbed)"
              >
                {{ item.name }}
              </td>
              <td class="center">ШТ</td>
              <th class="center">{{ item.count_to_obj }}</th>
              <!-- Кол-во на ед. -->
              <td class="center">{{ item.count_to_needs }}</td>
              <!-- Потребность -->
              <td
                class="center"
                v-if="item?.KOLVO_COLLECTED_PARENT"
                @click="openComplectInTab(item)"
              >
                <strong class="href">{{ item?.KOLVO_COLLECTED_PARENT }}</strong>
              </td>
              <th class="center" v-else>{{ item?.KOLVO_COLLECTED_PARENT }}</th>
              <!-- Собрано наборов родителя -->
              <td
                class="center href"
                @click="openNeedsShipmentsToSclad(item, ActionObjectTypes.cbed)"
              >
                {{ commonNeeds(item) }}
              </td>
              <!-- Общая потребность на склад -->
              <td class="center">{{ freeQuantity(item) }}</td>
              <!-- Свободное Кол-во -->
              <td
                class="center href"
                @click="
                  () => {
                    openRevisionPage(item.id, ActionObjectTypes.cbed);
                  }
                "
              >
                {{ item.quantity }}
              </td>
              <!-- Кол-во -->
              <td class="center">
                {{ getDeficit(item, ActionObjectTypes.cbed) }}
              </td>
              <!-- Дефицит -->
              <td
                class="center"
                @click="openKitsModal(item.id, ActionObjectTypes.cbed)"
              >
                <span class="href"> {{ item?.in_kit }}</span>
              </td>
              <!-- В наборах -->
              <td class="center">-</td>
              <td
                :class="
                  item?.production_ordered
                    ? 'success_operation center'
                    : 'work_operation center'
                "
              >
                {{ item?.production_ordered ? trueStatus() : falseStatus() }}
              </td>
              <!-- Статус -->
              <td class="center">{{ item?.production_ordered }}</td>
              <!-- Заказано -->
              <td class="center" id="operation">
                <img
                  src="@/assets/img/link.jpg"
                  @click="openOperationPathAssembly(item)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Операции -->
              <td class="center">
                {{ getPrecentDone(item, ActionObjectTypes.cbed) }}
              </td>
              <!-- % Готовности -->
            </tr>

            <tr v-if="state.izdel.dets.length">
              <td colspan="15" class="center">
                <h3>Детали</h3>
              </td>
            </tr>
            <tr v-for="item of state.izdel.dets" :key="item?.id" class="td-row">
              <td v-if="state.isPrintProcess">
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    :class="'checkbox_block checkbox_block_select'"
                    @click="e => isPrint(item, 'dets')"
                  ></p>
                </div>
              </td>
              <td>{{ item.parent_name }}</td>
              <td>{{ item.parent_designation }}</td>

              <td>{{ item.designation }}</td>
              <td
                class="hover"
                @dblclick="setObject(item, ActionObjectTypes.detal)"
              >
                {{ item.name }}
              </td>
              <td class="center">ШТ</td>
              <th class="center">{{ item.count_to_obj }}</th>
              <!-- Кол-во на ед. -->
              <td class="center">{{ item.count_to_needs }}</td>
              <!-- Потребность -->
              <td
                class="center"
                v-if="item?.KOLVO_COLLECTED_PARENT"
                @click="openComplectInTab(item)"
              >
                <strong class="href">{{ item?.KOLVO_COLLECTED_PARENT }}</strong>
              </td>
              <th class="center" v-else>{{ item?.KOLVO_COLLECTED_PARENT }}</th>
              <!-- Собрано наборов родителя -->
              <td
                class="center href"
                @click="
                  openNeedsShipmentsToSclad(item, ActionObjectTypes.detal)
                "
              >
                {{ commonNeeds(item) }}
              </td>
              <!-- Общая потребность на склад -->
              <td class="center">{{ freeQuantity(item) }}</td>
              <!-- Свободное Кол-во -->
              <td
                class="center href"
                @click="
                  () => {
                    openRevisionPage(item.id, ActionObjectTypes.detal);
                  }
                "
              >
                {{ item.quantity }}
              </td>
              <!-- Кол-во -->
              <td class="center">
                {{ getDeficit(item, ActionObjectTypes.detal) }}
              </td>
              <!-- Дефицит -->
              <td
                class="center"
                @click="openKitsModal(item.id, ActionObjectTypes.detal)"
              >
                <span class="href"> {{ item?.in_kit }}</span>
              </td>
              <!-- В наборах -->
              <td class="center">-</td>
              <td
                :class="
                  item?.production_ordered
                    ? 'success_operation center'
                    : 'work_operation center'
                "
              >
                {{ item?.production_ordered ? trueStatus() : falseStatus() }}
              </td>
              <!-- Статус -->
              <td class="center">{{ item?.production_ordered }}</td>
              <!-- Заказано -->
              <td class="center" id="operation">
                <img
                  src="@/assets/img/link.jpg"
                  @click="openOperationPathMetall(item)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Операции -->
              <td class="center">
                {{ getPrecentDone(item, ActionObjectTypes.detal) }}
              </td>
              <!-- % Готовности -->
            </tr>

            <tr v-if="state.izdel.pds.length">
              <td colspan="15" class="center">
                <h3>Покупные Детали</h3>
              </td>
            </tr>
            <tr v-for="item of state.izdel.pds" :key="item?.id" class="td-row">
              <td v-if="state.isPrintProcess">
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    :class="'checkbox_block checkbox_block_select'"
                    @click="e => isPrint(item, 'pds')"
                  ></p>
                </div>
              </td>
              <td>{{ item.parent_name }}</td>
              <td>{{ item.parent_designation }}</td>

              <td>{{ item.designation }}</td>
              <td
                class="hover"
                @dblclick="setObject(item, ActionObjectTypes.material)"
              >
                {{ item.name }}
              </td>
              <td class="center">
                <span v-if="item.ez == 1"> шт</span>
                <span v-if="item.ez == 2"> л </span>
                <span v-if="item.ez == 3"> кг</span>
                <span v-if="item.ez == 4"> м </span>
                <span v-if="item.ez == 5"> м.куб</span>
              </td>
              <th class="center">{{ item.count_to_obj }}</th>
              <!-- Кол-во на ед. -->
              <td class="center">{{ item.count_to_needs }}</td>
              <!-- Потребность -->
              <td
                class="center"
                v-if="
                  item?.KOLVO_COLLECTED_PARENT &&
                  item.parent_type !== ActionObjectTypes.detal
                "
                @click="openComplectInTab(item)"
              >
                <strong class="href">{{ item?.KOLVO_COLLECTED_PARENT }}</strong>
              </td>
              <th class="center" v-else>{{ item?.KOLVO_COLLECTED_PARENT }}</th>
              <!-- Собрано наборов родителя -->
              <td class="center">{{ commonNeeds(item) }}</td>
              <!-- Общая потребность на склад -->
              <td class="center">{{ freeQuantity(item) }}</td>
              <!-- Свободное Кол-во -->
              <td
                class="center href"
                @click="
                  () => {
                    openRevisionPage(item.id, ActionObjectTypes.material);
                  }
                "
              >
                {{ item.quantity }}
              </td>
              <!-- Кол-во -->
              <td class="center">
                {{ getDeficit(item, ActionObjectTypes.material) }}
              </td>
              <!-- Дефицит -->
              <td class="center">{{ item?.in_kit }}</td>
              <!-- В наборах -->
              <td class="center">-</td>
              <td
                :class="
                  item?.deliveries_kolvo
                    ? 'success_operation center'
                    : 'work_operation center'
                "
              >
                {{ item?.deliveries_kolvo ? trueStatus() : falseStatus() }}
              </td>
              <td class="center">{{ item?.deliveries_kolvo }}</td>
              <!-- Заказано -->
              <td class="center" id="operation"></td>
              <!-- Операции -->
              <td class="center"></td>
              <!-- % Готовности -->
            </tr>

            <tr v-if="state.izdel.mats.length">
              <td colspan="15" class="center">
                <h3>Материалы</h3>
              </td>
            </tr>
            <tr v-for="item of state.izdel.mats" :key="item?.id" class="td-row">
              <td v-if="state.isPrintProcess">
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    :class="'checkbox_block checkbox_block_select'"
                    @click="e => isPrint(item, 'mats')"
                  ></p>
                </div>
              </td>
              <td>{{ item.parent_name }}</td>
              <td>{{ item.parent_designation }}</td>

              <td>{{ item.designation }}</td>
              <td
                class="hover"
                @dblclick="setObject(item, ActionObjectTypes.material)"
              >
                {{ item.name }}
              </td>
              <td class="center">
                <span v-if="item.ez == 1"> шт</span>
                <span v-if="item.ez == 2"> л </span>
                <span v-if="item.ez == 3"> кг</span>
                <span v-if="item.ez == 4"> м </span>
                <span v-if="item.ez == 5"> м.куб</span>
              </td>
              <th class="center">{{ item.count_to_obj }}</th>
              <!-- Кол-во на ед. -->
              <td class="center">{{ item.count_to_needs }}</td>
              <!-- Потребность -->
              <td
                class="center"
                v-if="
                  item?.KOLVO_COLLECTED_PARENT &&
                  item.parent_type !== ActionObjectTypes.detal
                "
                @click="openComplectInTab(item)"
              >
                <strong class="href">{{ item?.KOLVO_COLLECTED_PARENT }}</strong>
              </td>
              <th class="center" v-else>{{ item?.KOLVO_COLLECTED_PARENT }}</th>
              <!-- Собрано наборов родителя -->
              <td class="center">{{ commonNeeds(item) }}</td>
              <!-- Общая потребность на склад -->
              <td class="center">{{ freeQuantity(item) }}</td>
              <!-- Свободное Кол-во -->
              <td
                class="center href"
                @click="
                  () => {
                    openRevisionPage(item.id, ActionObjectTypes.material);
                  }
                "
              >
                {{ item.quantity }}
              </td>
              <!-- Кол-во -->
              <td class="center">
                {{ getDeficit(item, ActionObjectTypes.material) }}
              </td>
              <!-- Дефицит -->
              <td class="center">{{ item?.in_kit }}</td>
              <!-- В наборах -->
              <td class="center">-</td>
              <td
                :class="
                  item?.deliveries_kolvo > 0
                    ? 'success_operation center'
                    : 'work_operation center'
                "
              >
                {{ item?.deliveries_kolvo ? trueStatus() : falseStatus() }}
              </td>
              <td class="center">{{ item?.deliveries_kolvo }}</td>
              <!-- Заказано -->
              <td class="center" id="operation"></td>
              <!-- Операции -->
              <td class="center"></td>
              <!-- % Готовности -->
            </tr>
          </table>
        </div>

        <MiniLoader v-else />

        <div class="container__out-btn-control">
          <div id="btnelement" class="btn-control out-btn-control wh_70p">
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
            >
              Закрыть
            </button>
            <button class="btn-status" @click="initFetch">
              Актуализировать
            </button>
            <button
              class="btn-status btn-black"
              @click="printConfiguration()"
              v-if="!state.isPrintProcess"
            >
              Выбрать поля для печати
            </button>
            <button
              class="btn-status btn-black"
              @click="printConfiguration(true)"
              v-if="!state.isPrintProcess"
            >
              Печатать дефицитов
            </button>
            <button
              class="btn-status btn-black"
              v-if="state.isPrintProcess"
              @click="printInit()"
            >
              Печать
            </button>
          </div>
        </div>
      </div>
    </div>

    <ModalDetal
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
      :key="state.detalModalKey"
    />
    <ModalCbed
      v-if="state.parametrs_cbed"
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
    />
    <ModalNeedShipmentsToSclad
      :id="state.selectIzd?.id"
      :key="state.modalNeedShipKey"
      :type="state.typeSelectIzd"
      v-if="state.modalNeedShipKey && state.selectIzd"
    />
    <ModalOperationPathMetaloworking
      @unmount="unmountOperationPathMetal"
      :metaloworkingId="state.metal_props.id"
      v-if="state.metal_props"
      :key="state.keyOperationPathMetall"
    />

    <ModalOperationPath
      @unmount="unmountOperationPath"
      :assembleId="state.assembly_props.id"
      v-if="state.assembly_props"
      :key="state.keyOperationPathAssembly"
    />

    <ModalShipments
      :key="state.key_modal_shipments"
      v-if="state.shipments_id"
      :id_shipments="state.shipments_id"
    />

    <ModalWorker
      :select-stock-order-id="state.select_worker_id"
      v-if="state.select_worker_id"
      :key="state.key_worker"
      :acess="state.hasAcess"
    />
    <AssemblyKitByParent
      :entity-id="state.entityKitsModalId"
      :entity-type="state.entityKitsModalType"
      v-if="state.entityKitsModalId && state.entityKitsModalId"
      :key="state.kitsModalKey"
    />
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import {
  moreMinusNum,
  lessPlusNum,
  returnShipmentsDate,
  dateToFormat,
  precentWorksAsOperation,
  IzdType,
  ActionObjectTypes,
  InstansMaterial,
  openInNewTab
} from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalWorker from '@/components/Sclad/ModalWorker';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalShipments from '@/components/IssueShipment/ModalShipments';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking';
import { reactive, onMounted, computed } from 'vue';
import { useModal } from '@/extensions/use-modal';
import useShipmentsForIzd from '@/extensions/use-shipments-for-Izd';
import { useAuthStore } from '@/stores/auth';
import { useBuyerStore } from '@/stores/buyer';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useAssembleStore } from '@/stores/assemble';
import { useScladStore } from '@/stores/sclad';
import { useStockOrderStore } from '@/stores/stock-order';
import { IModalDeepDeficitForObjectProps } from '@/components/Sclad/Complect/interfaces/interfaces';
import AssemblyKitByParent from '@/components/Assembly/AssemblyKitByParent';

const stockOrderStore = useStockOrderStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const buyerStore = useBuyerStore();
const metalWorkingStore = useMetalworkingStore();
const assembleStore = useAssembleStore();
const scladStore = useScladStore();

const props = withDefaults(defineProps<IModalDeepDeficitForObjectProps>(), {});
const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  izdel: null,
  loader: false,

  parametrs_detal: null,
  detalModalKey: null,
  parametrs_cbed: null,
  cbedModalKey: null,

  material_arr: {
    one: [],
    two: [],
    free: []
  },
  izd_cbed_arr: [],
  /**
   *  izd_detal_arr = [{
   *  kol: Number,
   *  obj: {name: String, designation: String, type: String, id: Number, obj: {...}},
   *  type: String,
   *  ava_path: String,
   *  CB: {ava_path: String, designation: String}
   * }]
   */
  izd_detal_arr: [],
  detals: [],

  selectIzd: null,
  modalNeedShipKey: null,
  typeSelectIzd: '',

  isPrintProcess: false,

  assembly_props: null,
  metal_props: null,
  keyOperationPathMetall: null,
  keyOperationPathAssembly: null,

  key_modal_shipments: null,
  shipments_id: null,

  select_worker_id: null,
  key_worker: null,

  stockOrders: [],
  shipmentsList: [],

  allKolvo: 0,
  allKolvoSclad: 0,
  allKolvoLeftToDo: 0,
  allBuyer: computed(() => buyerStore.allBuyer),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  ),
  ava: computed(() => {
    if (!props.assembly?.cbed?.ava_path) return false;

    const reuslt = PATH_TO_FILE_CDN + props.assembly?.cbed?.ava_path;
    return reuslt;
  }),

  entityKitsModalId: null,
  entityKitsModalType: null,
  kitsModalKey: null
});

const { sortedShipmentsAndWorkings, counAllKolvoIzd, ReturnCountIzdType } =
  useShipmentsForIzd(state);

const unmountOperationPath = (assemble: any): void =>
  assemble?.id && assembleStore.updateProcessAssemble(assemble);

const unmountOperationPathMetal = (metall: any): void =>
  metall?.id && metalWorkingStore.updateProcessMetallworking(metall);

const appendCollectedCountParent = async (
  item: any,
  type: ActionObjectTypes
): Promise<any> => {
  if (
    props.assembly.type_izd === ActionObjectTypes.cbed &&
    item.parent_type === ActionObjectTypes.cbed
  ) {
    if (item.parent_id === state.izdel.id) {
      item.KOLVO_COLLECTED_PARENT = props.assembly.collected;
      if (type === ActionObjectTypes.cbed || type === ActionObjectTypes.detal) {
        const { needs_by_parent_scald_orders } =
          await scladStore.fetchNeedsByParent({
            type,
            id: item.id,
            parent_id: state.izdel.id,
            parent_type: props.assembly.type_izd
          });

        item.count_to_needs = needs_by_parent_scald_orders;
      }
      return item;
    }
  }

  if (item.parent_type === IzdType.product) {
    item.KOLVO_COLLECTED_PARENT = props.assembly.collected;
    const { needs_by_parent_scald_orders } =
      await scladStore.fetchNeedsByParent({
        type,
        id: item.id,
        parent_id: state.izdel.id,
        parent_type: props.assembly.type_izd
      });
    item.count_to_needs = needs_by_parent_scald_orders;
  } else if (item.parent_type === ActionObjectTypes.cbed) {
    const find = state.izdel.cbs.find(el => el.id === item.parent_id);
    if (find) {
      item.KOLVO_COLLECTED_PARENT = find.collected;

      const { needs_by_parent_scald_orders } =
        await scladStore.fetchNeedsByParent({
          type,
          id: item.id,
          parent_id: item.parent_id,
          parent_type: item.parent_type
        });
      item.count_to_needs = needs_by_parent_scald_orders;
    }
  } else if (item.parent_type === ActionObjectTypes.detal) {
    const find = state.izdel.dets.find(el => el.id === item.parent_id);
    if (find) {
      item.KOLVO_COLLECTED_PARENT = item.KOLVO_COLLECTED_PARENT
        ? item.KOLVO_COLLECTED_PARENT + find.KOLVO_COLLECTED_PARENT
        : find.KOLVO_COLLECTED_PARENT;
    }
  }

  return item;
};

const openRevisionPage = (
  entityId: number,
  entityType: ActionObjectTypes
): void => {
  openInNewTab(`/revision/${entityType}/${entityId}`);
};

const pushingComplect = async () => {
  state.izdel.cbs = [];
  state.izdel.dets = [];
  state.izdel.pds = [];
  state.izdel.mats = [];

  const attributes_cbeds = [
    'id',
    'name',
    'designation',
    'deficit',
    'quantity',
    'in_kit',
    'shipments_kolvo',
    'deficit_by_sclad',
    'production_ordered'
  ];
  const attributes_detals = [
    'id',
    'name',
    'designation',
    'deficit',
    'quantity',
    'in_kit',
    'shipments_kolvo',
    'deficit_by_sclad',
    'production_ordered'
  ];
  const attributes_materials = [
    'id',
    'name',
    'deficit',
    'quantity',
    'in_kit',
    'shipments_kolvo',
    'instance_type',
    'deliveries_kolvo'
  ];
  const includes_detals = ['materials'];

  const { detals, cbeds, materials } =
    props.assembly.type_izd === IzdType.product
      ? await productStore.getAllChildrensListProduct({
          product_id: state.izdel.id,
          is_appended_materials: true,
          is_appended_parent_attr: true,

          attributes_cbeds: attributes_cbeds,
          attributes_detals: attributes_detals,
          attributes_materials: attributes_materials,

          includes_detals: includes_detals
        })
      : await cbedStore.getAllChildrensListCbed({
          cbed_id: state.izdel.id,
          is_appended_materials: true,
          is_appended_parent_attr: true,

          attributes: attributes_cbeds,
          attributes_detals: attributes_detals,
          attributes_materials: attributes_materials,

          includes_detals: includes_detals
        });

  for (const part of cbeds) {
    const cbed = await appendCollectedCountParent(part, ActionObjectTypes.cbed);

    const { assemble } = await cbedStore.fetchIncludesCbed({
      includes: ['assemble'],
      id: cbed.id
    });

    cbed.assemble = assemble?.length
      ? await assembleStore.fetchAssembleById(assemble[0].id)
      : null;

    const item = {
      ...cbed,
      designation: cbed.designation,
      name: cbed.name,
      quantity: cbed.quantity
    };

    const { collected } = await assembleStore.countValueKitByObj({
      izd_id: cbed.id,
      izd_type: 'cbed'
    });
    item.collected = collected;

    state.izdel.cbs.push(item);
  }

  for (const part of detals) {
    const detal = await appendCollectedCountParent(
      part,
      ActionObjectTypes.detal
    );

    const { metaloworking } = await detalStore.fetchIncludesDetal({
      id: detal.id,
      includes: ['metaloworking']
    });

    detal.metaloworking = null;
    if (metaloworking?.length && metaloworking[0]?.id)
      metalWorkingStore.fetchMetaloworkingById(metaloworking[0].id);

    state.izdel.dets.push({
      designation: detal.designation,
      name: detal.name,
      quantity: detal.quantity,
      ...detal
    });
  }

  for (const part of materials) {
    const material = await appendCollectedCountParent(
      part,
      ActionObjectTypes.material
    );

    if (material.instance_type === InstansMaterial.purchased) {
      state.izdel.pds.push(material);
    } else state.izdel.mats.push(material);
  }
};

const setObject = (entity: any, type: ActionObjectTypes): void => {
  if (!entity.id) return;

  if (type === ActionObjectTypes.detal) {
    state.parametrs_detal = entity?.id;
    state.detalModalKey = random(1, 999);
  }
  if (type === ActionObjectTypes.cbed) {
    state.parametrs_cbed = entity?.id;
    state.cbedModalKey = random(1, 999);
  }
};

const returnFirstDate = (shipments, znach_return = 1) => {
  return returnShipmentsDate(shipments, znach_return);
};

const leftToDoIzd = (): number => {
  const leftToDesignation =
    props.assembly?.kolvo_shipments - props.assembly?.kolvo_create;
  const newCollected = props.assembly?.collected - props.assembly?.kolvo_create;
  return moreMinusNum(leftToDesignation - newCollected);
};

const freeQuantity = ({ quantity, in_kit }): number => {
  return moreMinusNum(quantity - in_kit);
};

const falseStatus = (): string => {
  return 'Не заказано';
};

const trueStatus = (): string => {
  return 'Заказано';
};

const commonNeeds = ({ deficit_by_sclad }): number => {
  if (deficit_by_sclad === undefined) return 0;
  return deficit_by_sclad > 0 ? deficit_by_sclad : -deficit_by_sclad;
};

const morePlusNums = (nums: number): number => {
  return lessPlusNum(nums);
};

const getDeficit = (item: any, type: ActionObjectTypes): number => {
  let part_count = freeQuantity(item) + (item?.KOLVO_COLLECTED_PARENT || 0);
  if (type !== ActionObjectTypes.cbed)
    part_count = part_count * item.count_to_obj;

  return morePlusNums(part_count - item.count_to_needs);
};

const printConfiguration = (onlyDeficits = false): void => {
  if (onlyDeficits) {
    state.izdel.cbs = state.izdel.cbs.filter(el =>
      getDeficit(el, ActionObjectTypes.cbed)
    );
    state.izdel.dets = state.izdel.dets.filter(el =>
      getDeficit(el, ActionObjectTypes.detal)
    );
    state.izdel.pds = state.izdel.pds.filter(el =>
      getDeficit(el, ActionObjectTypes.material)
    );
    state.izdel.mats = state.izdel.mats.filter(el =>
      getDeficit(el, ActionObjectTypes.material)
    );
  }

  state.isPrintProcess = true;
};

const printInit = async () => {
  print({
    printable: 'print_body_deep_deficit',
    style: 'td { color: red; }',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Полный дефицит на комплектацию',
    font_size: '10pt',
    maxWidth: '100%',
    ignoreElements: ['btnelement']
  } as any);

  state.isPrintProcess = false;

  state.loader = true;
  await pushingComplect();
  state.loader = false;
};

const isPrint = (entity: any, arrType: string): void => {
  state.izdel[arrType] = state.izdel[arrType].filter(el => el.id !== entity.id);
};

/**
 * @param izd Detal | Cbed | Material
 * @param type 'cbed' or 'detal'
 */
const openNeedsShipmentsToSclad = (izd, type) => {
  state.selectIzd = izd;
  state.typeSelectIzd = type;
  state.modalNeedShipKey = random(1, 999);
};

const openOperationPathAssembly = async cbed => {
  const { assemble } = cbed;

  if (!assemble) return showMessage('', 'СБ не отправлена на сборку', 'i');

  if (assemble?.cbed?.techProcesses)
    assemble.tech_process = assemble.cbed.techProcesses;

  state.assembly_props = assemble;
  state.keyOperationPathAssembly = random(1, 999);
};

const openOperationPathMetall = async detal => {
  const { metaloworking } = detal;

  if (metaloworking)
    return showMessage('', 'Деталь не отправлена на сборку', 'i');

  if (metaloworking?.detal?.techProcesses)
    metaloworking.tech_process = metaloworking.detal.techProcesses;

  state.metal_props = metaloworking;
  state.keyOperationPathMetall = random(1, 999);
};

const openComplectInTab = async ({ parent_id, parent_type }) => {
  if (parent_type != IzdType.cbed && parent_type != IzdType.product)
    return showMessage('', 'Можно открыть только сборку или изделие', 'i');

  state.loader = true;
  const { assemble } =
    parent_type === IzdType.cbed
      ? await cbedStore.fetchIncludesCbed({
          id: parent_id,
          includes: ['assemble']
        })
      : await productStore.fetchIncludesProduct({
          id: parent_id,
          includes: ['assemble']
        });

  if (assemble?.length) {
    const assemblyId = assemble[0].id;
    window.open(`${window.location.origin}/complect_kit/${assemblyId}`);
  } else {
    showMessage('', 'Изделие не отправлено на сборку', 'i');
  }

  state.loader = false;
};

/**
 * Получаем % готовности
 */
const getPrecentDone = (item, type) => {
  const sclad_issue = type == 'cbed' ? item.assemble : item.metaloworking;
  if (!sclad_issue) return `0%`;

  return precentWorksAsOperation(sclad_issue);
};

const openShipments = _id => {
  state.key_modal_shipments = random(1, 999);
  state.shipments_id = _id;
};

const getBuyer = buyerId => {
  for (const item of state.allBuyer) {
    if (item.id === buyerId) return item?.name;
  }
};

const openScladShipments = work => {
  if (work?.id) return false;

  state.select_worker_id = work.id;
  state.key_worker = random(1, 999);
};

const initFetch = async () => {
  if (!props.assembly?.cbed) return destroyModalF('unmount');

  state.izdel = props.assembly.cbed;

  try {
    state.loader = true;
    await pushingComplect();
    await buyerStore.fetchAllBuyers(true);
    await stockOrderStore.fetchAllStockOrders();

    const { shipments } =
      props.assembly.type_izd === ActionObjectTypes.cbed
        ? await cbedStore.fetchIncludesCbed({
            includes: ['shipments'],
            id: state.izdel.id
          })
        : await productStore.fetchIncludesProduct({
            includes: ['shipments'],
            id: state.izdel.id
          });

    if (shipments) {
      for (const item of shipments) {
        if (props.assembly.type_izd === ActionObjectTypes.cbed)
          item.kol = ReturnCountIzdType(
            item,
            state.izdel,
            ActionObjectTypes.cbed
          );

        state.shipmentsList.push(item);
      }
    }

    const wokring = await stockOrderStore.fetchStockOrderByObject({
      id_object: state.izdel.id,
      type_object: props.assembly.type_izd
    });

    state.loader = false;

    const izd = { izd: state.izdel, type: props.assembly.type_izd };
    counAllKolvoIzd(izd);
    sortedShipmentsAndWorkings(izd, wokring);
  } catch (err) {
    console.error(err);
  }

  state.loader = false;
};

const openKitsModal = (entityId: number, type: ActionObjectTypes): void => {
  state.entityKitsModalId = entityId;
  state.entityKitsModalType = type;
  state.kitsModalKey = random(1, 999);
};

onMounted(async () => {
  await initFetch();
});
</script>

<style scoped>
.td_img > img {
  width: 125px;
  height: 125px;
}

.header_block {
  display: flex;
  align-items: flex-start;
}

td > h3 {
  margin: 5px;
}

.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}

.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}

.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 80vw;
}

.left-block-modal {
  width: 20vw;
  animation: width-right 1s 1 ease;
}

.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}

.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}

.header-izd-block {
  display: flex;
}

@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 80vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 20vw;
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
    width: 20vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 80vw;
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
