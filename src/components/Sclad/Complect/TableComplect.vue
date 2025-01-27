<template>
  <div>
    <div style="margin-top: 20px; display: flex; gap: 10px">
      <button
        style="width: 162px; font-size: 11px"
        @click="state.is_show_shipments = !state.is_show_shipments"
      >
        {{ state.is_show_shipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
      >
        Сбросить все фильтры
      </button>
    </div>
    <div class="table_block">
      <ShipmentList
        v-if="state.is_show_shipments"
        @unmount_set="toUnmountSetOrders"
        @unmount_set_work="toUnmountSetOrdersAss"
        @clear_sets="clearSets"
        @update_data="clearFetchAssemble"
        :modelsInclude="props.modelsInclude"
        ref="shipmentListRef"
      />

      <div
        class="table-scroll table-scroll__listener"
        ref="scrollRef"
        style="margin-left: 4px"
      >
        <table>
          <thead>
            <tr class="fixed_table_85">
              <th>№</th>
              <th>Изображение</th>
              <th>Обозначение</th>
              <th>Наименование</th>
              <th>Заказано</th>
              <th>Дата по срочности</th>
              <th>Дата план. отгрузки</th>
              <th>Заказы</th>
              <th>Операции</th>
              <th>Статус</th>
              <th>Дефициты</th>
              <th>Ур. готовности к комплектации</th>
              <th>Сделано, шт</th>
              <th>Осталось, шт</th>
              <th>Дата исполнения</th>
              <th>Кол-во собрано</th>
              <th>Исполнитель</th>
              <th>Примечание</th>
            </tr>
            <tr>
              <th colspan="4">
                <Search
                  :placeholder="'Поиск по Обозначению и Наименованию'"
                  @unmount="keySearch"
                />
              </th>
              <th colspan="14"></th>
            </tr>
          </thead>
          <tbody v-for="(ass, inx) of state.getAssembles" :key="ass">
            <tr
              @click="e => setTr(ass, (e.target as HTMLElement).parentElement)"
              class="td-row"
            >
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
              >
                {{ inx + 1 }}
              </td>
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
                @dblclick="addWaybill()"
              >
                <img
                  v-if="ass?.cbed?.ava_path"
                  width="100"
                  height="100"
                  :src="state.pathCDN + ass?.cbed?.ava_path"
                  alt=""
                />
                <img
                  v-else
                  width="100"
                  height="100"
                  src="@/assets/img/not_fount_img.jpg"
                  alt=""
                />
              </td>
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
                @dblclick="addWaybill()"
              >
                {{
                  props.type === IzdType.product
                    ? ass.cbed?.articl
                    : ass.cbed?.designation
                }}
              </td>
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
                @dblclick="showInformIzdel(ass.cbed)"
              >
                {{ ass.cbed?.name }}
              </td>
              <td
                class="center"
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
              >
                {{ moreMinNull(ass.kolvo_shipments - ass.kolvo_create) }}
              </td>
              <!-- Заказано -->
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
              >
                {{ returnUrgencyDate(ass) }}
              </td>
              <!-- Дата по срочности -->
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
              >
                {{ returnFirstDate(ass) }}
              </td>
              <!-- Дата план. отгрузки-->
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
              >
                <img
                  src="@/assets/img/link.jpg"
                  @click="returnShipmentsDateModal(ass)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Заказы -->
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
                id="operation"
              >
                <p>{{ showOperationLength(ass) }}</p>
                <img
                  src="@/assets/img/link.jpg"
                  @click="openOperationPath(ass)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Операции -->
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                :class="
                  returnStatusHandle(ass.status, ass.precentCreated) + ' center'
                "
              >
                <p>{{ ass.precentCreated }}%</p>
              </td>
              <!-- Статус -->
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
              >
                <img
                  src="@/assets/img/link.jpg"
                  @click="openDeficitForObject(ass)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Дефициты -->
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
              >
                {{ precentComplect(ass) }}
              </td>
              <!-- Ур. готовности к комплектации -->
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
              >
                {{ ass?.collected }}
              </td>
              <!-- Сделано, шт -->
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
              >
                {{ leftToDo(ass) }}
              </td>
              <!-- Осталось, шт -->
              <td
                v-if="!ass?.assembly_kits?.length"
                :colspan="5"
                id="th16"
                class="center hover"
              >
                Нет собранных наборов
              </td>
            </tr>
            <tr v-for="kit of ass?.assembly_kits" :key="kit.id">
              <td class="center">
                {{ new Date(kit?.createdAt).toLocaleDateString('ru-RU') }}
              </td>
              <!-- Дата исполнения -->
              <td class="center">{{ kit.kolvo_collected }}</td>
              <!-- Кол-во собрано -->
              <td class="center">{{ getUserById(kit?.responsible_id) }}</td>
              <!-- Исполнитель  {{ getUserById(mark.user_id) }} -->
              <td class="center">
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                  @click="openDescription(kit.description)"
                />

                <!-- Примечание -->
              </td>

              <!-- Дата исполнения -->
            </tr>
          </tbody>
        </table>
      </div>

      <ModalAddWaybill
        v-if="state.keyAddWaybill && state.selectedAss?.id"
        :key="state.keyAddWaybill"
        :type_open="state.type_open"
        :assemblyId="state.selectedAss?.id"
        @unmount="clearFetchAssemble"
      />
      <ModalOpenFile
        :parametrs="state.itemFiles"
        v-if="state.itemFiles.length"
        :key="state.keyWhenModalGenerateFileOpen"
      />
      <ModalShipmentsToIzed
        v-if="state.shipmentKey"
        :key="state.shipmentKey"
        :id="state.idForSchipment"
        :type="state.typeForShipment"
      />
      <ModalOperationPath
        @unmount="unmount_operation_path"
        :assembleId="state.ass_props.id"
        v-if="state.ass_props"
        :key="state.keyOperationPathModal"
      />
      <ModalDescription
        v-if="state.descriptionKey"
        :key="state.descriptionKey"
        :parametrs="state.description"
      />
      <ModalCbed
        :id="state.parametrs_cbed"
        :key="state.informModalKey"
        v-if="state.parametrs_cbed"
      />
      <ModalDeficitForObject
        :assemblyIdProps="state.selectedAss.id"
        :key="state.keyDefKomplectObject"
        :prev-izd="[]"
        v-if="state.selectedAss && state.keyDefKomplectObject"
      />
      <ModalProduct
        :id="state.parametrs_product"
        :key="state.informModalKey"
        v-if="state.parametrs_product"
      />
      <Loader v-if="state.loader" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import {
  moreMinusNum,
  statusWorkings,
  returnStatus,
  IzdType,
  dateToFormat
} from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalDescription from '@/UI/ModalDescription';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import ModalDeficitForObject from '@/components/Sclad/Complect/ModalDeficitForObject';

import {
  reactive,
  onMounted,
  watch,
  ref,
  computed,
  nextTick,
  onUnmounted
} from 'vue';
import { useAssembleStore } from '@/stores/assemble';
import { useUsersStore } from '@/stores/users';
import { ITableComplectProps } from '@/components/Sclad/Complect/interfaces/interfaces';
import {
  compareShipmentWorkingDate,
  EntityTypes,
  eSelectSpan
} from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import Loader from '@/UI/Loader.vue';

const usersStore = useUsersStore();
const assembleStore = useAssembleStore();
const emit = defineEmits(['unmountClearSelectedObject']);

const props = withDefaults(defineProps<ITableComplectProps>(), {
  type: 'all',
  modelsInclude: () => [],
  parentType: null
});

const state = reactive({
  keyAddWaybill: null,

  parentTypeFromProp: null,
  cbed_ids: [],
  cbed_ids_workers: [],
  product_id: null,
  product_ids: [],

  isScrolling: false,
  assemblesSearchString: '',
  assemblesCurrentPage: 1,

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,
  loader: false,
  keyWhenModalGenerateFileOpen: random(1, 999),
  itemFiles: [],

  selectedAss: null,
  span: null,
  type_open: 'open',
  assemblyWorkings: [],

  keyOperationPathModal: 0,
  ass_props: null,
  description: '',
  descriptionKey: null,

  parametrs_cbed: null,
  informModalKey: null,
  parametrs_product: null,

  keyDefKomplectObject: null,
  statusWorkings: statusWorkings,
  showWaybillModal: false,
  getAssembles: computed(() => assembleStore.getAssembles),
  getUsers: computed(() => usersStore.getUsers),
  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  is_show_shipments: false
});
const shipmentListRef = ref(null);
const scrollRef = ref(null);

watch(
  () => props.parentType,
  async newParentType => {
    state.parentTypeFromProp = newParentType;
    await shipmentListRef.value?.clearFilter();
    state.loader = true;
    await updateAssemble();
    state.loader = false;
  }
);

const moreMinNull = num => {
  return moreMinusNum(num);
};

const unmount_operation_path = async assemble => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const addWaybill = (to = 'add') => {
  state.showWaybillModal = true;
  state.keyAddWaybill = random(1, 999);
  state.type_open = to;
};

const toUnmountSetOrders = async shipments => {
  state.loader = true;
  assembleStore.breackFIlterAssembl();
  state.cbed_ids = shipments.cbed_ids;
  state.product_id = shipments.product_id;
  state.assemblesSearchString = '';
  state.assemblesCurrentPage = 1;
  state.cbed_ids_workers = [];
  state.product_ids = [];
  assembleStore.clearAssemble();
  emit('unmountClearSelectedObject');
  state.parentTypeFromProp = null;
  await updateAssemble();

  state.loader = false;
};

const clearSets = () => {
  state.cbed_ids = [];
  state.cbed_ids_workers = [];
  state.product_ids = [];
  state.product_id = null;
  state.assemblesSearchString = '';
  state.assemblesCurrentPage = 1;
  assembleStore.clearAssemble();
};

const toUnmountSetOrdersAss = async work => {
  state.loader = true;
  state.cbed_ids_workers = work.cbed_ids;
  state.product_ids = work.product_ids;
  state.product_id = null;
  state.assemblesSearchString = '';
  state.assemblesCurrentPage = 1;
  emit('unmountClearSelectedObject');
  assembleStore.clearAssemble();
  state.parentTypeFromProp = null;
  await updateAssemble();
  state.loader = false;
};

const returnFirstDate = ass => {
  return compareShipmentWorkingDate(ass);
};

const returnUrgencyDate = (metall): string =>
  dateToFormat(metall?.shipment?.date_by_urgency);

const showOperationLength = obj => {
  return obj?.tech_process?.operations?.length || 0;
};

const returnShipmentsDateModal = async izd => {
  if (!izd.id) return false;

  state.selectedAss = izd;
  state.typeForShipment =
    state.selectedAss?.type_izd === EntityTypes.cbed
      ? EntityTypes.cbed
      : EntityTypes.product;
  state.idForSchipment = izd.cbed.id;
  state.shipmentKey = random(1, 999);
};

const openOperationPath = ass => {
  if (!ass.tech_process || !ass.tech_process.operations)
    return showMessage('', 'Нет Технологической операции!', 'w');
  state.ass_props = ass;
  state.keyOperationPathModal = random(1, 999);
};

const returnStatusHandle = (status, precent = 0) => {
  return returnStatus(status, precent);
};

const openDescription = description => {
  state.description = description;
  state.descriptionKey = random(1, 999);
};

const showInformIzdel = cbed => {
  if (!cbed || !cbed?.id)
    return showMessage('', 'Ошибка при открытии подробной информации', 'w');

  if (state.selectedAss.type_izd === 'cbed') state.parametrs_cbed = cbed.id;
  else state.parametrs_product = cbed.id;
  state.informModalKey = random(1, 999);
};

const setTr = (ass, span) => {
  state.span = eSelectSpan(state.span, span);
  state.selectedAss = ass;
};

const keySearch = async (str: string): Promise<void> => {
  state.loader = true;
  emit('unmountClearSelectedObject');
  await shipmentListRef.value?.clearFilter();
  state.assemblesSearchString = str.trim();
  state.assemblesCurrentPage = 1;
  state.parentTypeFromProp = null;
  assembleStore.clearAssemble();
  await updateAssemble();
  state.loader = false;
};

const precentComplect = (ass: any): string => {
  if (!ass?.collected) return 0 + '%';

  const result = (ass.collected / ass.kolvo_shipments) * 100;
  return Math.ceil(result) + '%';
};

/**
 * Осталось собрать
 */
const leftToDo = ({ collected, kolvo_shipments, kolvo_create }) => {
  const actualShipments = moreMinusNum(kolvo_shipments - kolvo_create);
  const actualCollected = moreMinusNum(collected - kolvo_create);
  return moreMinusNum(actualShipments - actualCollected);
};

const openDeficitForObject = assembly => {
  state.selectedAss = null;
  state.selectedAss = assembly;
  state.keyDefKomplectObject = random(1, 999);
};

const getUserById = user_Id => {
  for (const user of state.getUsers) {
    if (user.id == user_Id) return user.login;
  }
  return '-';
};

const clearFetchAssemble = async () => {
  clearSets();
  await updateAssemble();
};

const updateAssemble = async () => {
  const isFilterByShipment = state.cbed_ids.length || state.product_id;
  const isFilterByWorkers =
    state.cbed_ids_workers.length || state.product_ids.length;

  await assembleStore.fetchAssemblePlan({
    type: props.type,
    page: state.assemblesCurrentPage,
    searchString: state.assemblesSearchString,
    byParent: state.parentTypeFromProp,
    byShipments: isFilterByShipment
      ? {
          cbed_ids: state.cbed_ids,
          product_id: state.product_id
        }
      : null,
    byWorkers: isFilterByWorkers
      ? {
          cbed_ids: state.cbed_ids_workers,
          product_ids: state.product_ids
        }
      : null
  });
};

const paginationFetch = async () => {
  state.assemblesCurrentPage++;
  const res = await updateAssemble();
  return res;
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getAssemblesCount,
    allFilesLength: state.getAssembles.length,
    state: state,
    scrollElement: '.table-scroll__listener',
    el: document
  });
};

const cleanSelectedShipments = async (): Promise<void> => {
  state.loader = true;
  await shipmentListRef.value?.clearFilter();
  await clearFetchAssemble();
  state.loader = false;
};

onMounted(async () => {
  state.loader = true;
  assembleStore.clearAssemble();
  await updateAssemble();
  state.loader = false;

  scrollRef.value = document.querySelector('.table-scroll__listener');
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.addEventListener('scroll', callPagination);
    }
  });
});

onUnmounted(() => {
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.removeEventListener('scroll', callPagination);
    }
  });
});
</script>

<style scoped>
.table-scroll__listener {
  overflow: scroll;
  width: 100%;
  max-height: 700px;
  height: 75vh;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}

.table_block {
  display: flex;
  position: relative;
}
</style>
