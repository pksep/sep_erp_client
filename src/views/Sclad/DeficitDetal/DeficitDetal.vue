<template>
  <div data-testid="DeficitDetal">
    <h3 data-testid="DeficitDetal-Title">Дефицит Деталей</h3>
    <div data-testid="DeficitDetal-Block-Header">
      <div
        class="block header_block"
        data-testid="DeficitDetal-BlockHeader-Root"
      >
        <span data-testid="DeficitDetal-Status">Статусы: </span>
        <div data-testid="DeficitDetal-Status-Root">
          <select
            class="select-small"
            v-model="state.selectEnumStatus"
            data-testid="DeficitDetal-SelectStatus"
          >
            <option
              v-for="(item, inx) of state.statusWorkings"
              :key="inx"
              :value="item"
              :data-testid="`DeficitDetal-Status-Option${inx}`"
            >
              {{ item }}
            </option>
          </select>
        </div>
        <span data-testid="DeficitDetal-Deficit">Дефициты: </span>
        <div data-testid="DeficitDetal-Select-Root">
          <select
            class="select-small"
            v-model="state.selectEnumDeficit"
            data-testid="DeficitDetal-SelectDeficit"
          >
            <option
              v-for="(item, inx) of state.enumDeficit"
              :key="inx"
              :value="item"
              :data-testid="`DeficitDetal-Select-Option${inx}`"
            >
              {{ item }}
            </option>
          </select>
        </div>
      </div>
      <div
        style="margin-top: 20px; display: flex; gap: 10px"
        data-testid="DeficitDetal-Block-FilterBtns"
      >
        <button
          style="width: 162px; font-size: 11px"
          @click="state.isShowShipments = !state.isShowShipments"
          data-testid="DeficitDetal-Shipments-Hidden"
        >
          {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
        </button>
        <button
          style="width: 162px; font-size: 11px"
          @click="cleanSelectedShipments"
          data-testid="DeficitDetal-Table-ButtonFilter"
        >
          Сбросить все фильтры
        </button>
      </div>
      <div class="table_block" data-testid="DeficitDetal-Table-TableBlock">
        <ShipmentList
          v-if="state.isShowShipments"
          ref="shipmentListRef"
          :models-include="[IzdType.detal]"
          @unmount_set="toSetOrders"
          @update_data="clearAllDetal"
          @unmount_set_work="toSetOrdersMetal"
          data-testid="DeficitDetal-ShipmentList"
        />
        <div class="scroll-table" data-testid="DeficitDetal-ScrollTable">
          <table id="defdet_table" data-testid="DeficitDetal-Table">
            <tbody
              class="fixed_table_85"
              data-testid="DeficitDetal-Table-Tbody"
            >
              <tr data-testid="DeficitDetal-Table-TableRow">
                <th
                  colspan="7"
                  class="min_width-100"
                  data-testid="DeficitDetal-Table-Detals"
                >
                  Детали для сборок из комплектации
                </th>
                <th
                  rowspan="3"
                  class="min_width-120"
                  data-testid="DeficitDetal-Table-Deficit"
                >
                  Дефицит
                </th>
                <th
                  rowspan="3"
                  class="min_width-120"
                  data-testid="DeficitDetal-Table-NeedBySclad"
                >
                  Потребность по заказам склада
                </th>
                <th
                  rowspan="3"
                  class="min_width-120"
                  data-testid="DeficitDetal-Table-Remainder"
                >
                  Остаток
                </th>
                <th
                  rowspan="3"
                  class="min_width-120"
                  data-testid="DeficitDetal-Table-TakingInto"
                >
                  С учетом прихода Сб. и Изд.
                </th>
                <th
                  rowspan="3"
                  class="min_width-120"
                  data-testid="DeficitDetal-Table-MinRemainder"
                >
                  Минимальный остаток
                </th>
                <th
                  rowspan="3"
                  class="min_width-120"
                  data-testid="DeficitDetal-Table-RecomendRemainder"
                >
                  Рекомендуемый остаток
                </th>
                <th
                  rowspan="3"
                  class="min_width-120"
                  data-testid="DeficitDetal-Table-CNC"
                >
                  ЧПУ
                </th>
                <th
                  rowspan="3"
                  class="min_width-120"
                  data-testid="DeficitDetal-Table-NormTimePrepatory"
                >
                  Норма времени (подготовительное), ч
                </th>
                <th
                  rowspan="3"
                  class="min_width-120"
                  data-testid="DeficitDetal-Table-NormTimeAux"
                >
                  Норма времени (вспомогательное), ч
                </th>
                <th
                  rowspan="3"
                  class="min_width-120"
                  data-testid="DeficitDetal-Table-NormTimeMain"
                >
                  Норма времени (основное), ч
                </th>
                <th
                  rowspan="3"
                  class="min_width-120"
                  data-testid="DeficitDetal-Table-NormTimeMain"
                >
                  Норма времени (общее на парт.), ч
                </th>
                <th
                  rowspan="3"
                  class="min_width-120"
                  data-testid="DeficitDetal-Table-NormTimeOwn"
                >
                  СВОЕ кол-во (по ум. = рекомендуемому. кол-ву)
                </th>
                <th
                  rowspan="3"
                  class="min_width-120"
                  data-testid="DeficitDetal-Table-OrderInProduction"
                >
                  Заказано на производстве
                </th>
                <th
                  rowspan="3"
                  class="min_width-120"
                  data-testid="DeficitDetal-Table-GivenThePr"
                >
                  Дефицит с учетом пр-ва
                </th>
                <th
                  rowspan="3"
                  class="min_width-120"
                  data-testid="DeficitDetal-Table-RealResidue"
                >
                  Реальный остаток с учетом планируемых отгрузок и планируемого
                  производства
                </th>
                <!-- остаток с учетом -->
                <th
                  rowspan="3"
                  class="min_width-100"
                  data-testid="DeficitDetal-Table-Status"
                >
                  Статус
                </th>
                <th
                  rowspan="3"
                  class="min_width-100"
                  data-testid="DeficitDetal-Table-Complete"
                >
                  Готовность
                </th>
                <th
                  rowspan="3"
                  class="min_width-100"
                  data-testid="DeficitDetal-Table-TechProcess"
                >
                  Техпроцесс
                </th>
                <th
                  rowspan="3"
                  class="min_width-100"
                  data-testid="DeficitDetal-Table-Note"
                >
                  Примечание
                </th>
              </tr>
              <tr data-testid="DeficitDetal-TableSubHeader">
                <th
                  data-testid="DeficitDetal-TableHeader-Number"
                  class="center"
                >
                  №
                </th>
                <th
                  @click="selectAllItem"
                  style="cursor: pointer"
                  data-testid="DeficitDetal-TableHeader-Icon"
                >
                  <unicon
                    name="check"
                    fill="royalblue"
                    data-testid="DeficitDetal-TableHeader-IconCheck"
                  />
                </th>
                <th data-testid="DeficitDetal-TableHeader-Designation">
                  Обозначение
                </th>
                <th data-testid="DeficitDetal-TableHeader-Name">
                  Наименование
                </th>
                <th data-testid="DeficitDetal-TableHeader-DatesByUrgency">
                  Дата по срочности
                </th>
                <th data-testid="DeficitDetal-TableHeader-DatesPlan">
                  Дата план. отгрузки
                </th>
                <th
                  data-testid="DeficitDetal-TableHeader-DatesOrder"
                  style="word-break: break-all"
                >
                  Заказы
                </th>
              </tr>
              <tr data-testid="DeficitDetal-SearchRow">
                <td
                  colspan="1"
                  data-testid="DeficitDetal-SearchData-SearchText"
                >
                  Поиск:
                </td>
                <td colspan="6" data-testid="DeficitDetal-SearchData-Search">
                  <Search
                    :placeholder="'Поиск по Артиклу и Наименованию'"
                    data-testid="DeficitDetal-SearchData-SearchInput"
                    @unmount="keySearch"
                  />
                </td>
              </tr>
            </tbody>
            <tbody data-testid="DeficitDetal-Tbody">
              <tr
                v-for="(detal, inx) of state.allDetal"
                :key="detal.id"
                class="td-row"
                @click="setIzdels(detal)"
                :data-testid="`DeficitDetal-Row-${detal.id}`"
              >
                <td data-testid="DeficitDetal-TableData-Index" class="center">
                  {{ inx + 1 }}
                </td>
                <td data-testid="DeficitDetal-TableData-Checkbox">
                  <div
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                    data-testid="DeficitDetal-TableData-Div"
                  >
                    <p
                      class="checkbox_block"
                      data-testid="DeficitDetal-TableData-Paragraph"
                      @click="e => toProduction(detal, e.target)"
                    ></p>
                  </div>
                </td>
                <td
                  class="center min_width-120"
                  npo-copy
                  npo-copy-content
                  data-testid="DeficitDetal-TableData-Designation"
                >
                  {{ detal.designation }}
                </td>
                <td
                  class="center min_width-120"
                  @dblclick="showInformIzdel(detal.id)"
                  npo-copy
                  npo-copy-content
                  data-testid="DeficitDetal-TableData-DesignationName"
                >
                  {{ detal.name }}
                  <DiscontinuedIcon v-if="detal.discontinued" />
                </td>
                <td
                  class="center"
                  data-testid="DeficitDetal-TableData-DateByUrgency"
                >
                  {{ returnFirstDate(detal.shipment, 'date_by_urgency') }}
                </td>
                <!-- Дата по срочности -->
                <td
                  class="center"
                  data-testid="DeficitDetal-TableData-DateByShipments"
                >
                  {{ returnFirstDate(detal.shipment, 'date_shipments') }}
                </td>
                <td
                  data-testid="DeficitDetal-TableData-ShipmentsDateModal"
                  class="center"
                  @click="returnShipmentsDateModal(detal)"
                >
                  <img
                    src="@/assets/img/link.jpg"
                    class="link_img"
                    atl="Показать"
                    data-testid="DeficitDetal-TableData-ShipmentsDateModalImage"
                  />
                </td>

                <td class="center" data-testid="DeficitDetal-TableData-Deficit">
                  {{ detal.deficit }}
                </td>
                <!-- Дефицит -->
                <td
                  class="center min_width-100"
                  data-testid="DeficitDetal-TableData-ShipmentsToSclad"
                  @click="openNeedsShipmentsToSclad(detal)"
                >
                  <a
                    class="href"
                    data-testid="DeficitDetal-TableData-DeficitByScladLink"
                    >{{ detal.deficit_by_sclad }}
                  </a>
                </td>
                <!-- Потребность по заказам склада -->
                <td
                  data-testid="DeficitDetal-TableData-Quantity"
                  class="center"
                >
                  {{ detal.quantity }}
                </td>
                <!-- Количество деталей -->
                <td
                  class="center min_width-100"
                  data-testid="DeficitDetal-TableData-NumberOfDetals"
                >
                  {{ detal.remainder_after_coming - detal.min_remaining }}
                </td>
                <!-- С учетом прихода Сб. и Изд. -->
                <td
                  class="center"
                  data-testid="DeficitDetal-TableData-MinRemainig"
                >
                  {{ detal.min_remaining }}
                </td>
                <!-- Минимальный остаток -->
                <td
                  class="center"
                  data-testid="DeficitDetal-TableData-RecomendedRemainder"
                >
                  {{ detal.min_remaining * 3 }}
                </td>
                <!-- Рекомендуемый остаток -->
                <td class="center" data-testid="DeficitDetal-TableData-CNP">
                  {{ returnZnachCPU(detal) }}
                </td>
                <!-- ЧПУ --->
                <td
                  class="center"
                  data-testid="DeficitDetal-TableData-NormPrepatoryTime"
                >
                  {{ detal?.parametrs?.preTime.znach || 0 }}
                </td>
                <!-- Норма времени (подготовительное) -->
                <td
                  class="center"
                  data-testid="DeficitDetal-TableData-NormAuxTime"
                >
                  {{ detal?.parametrs?.helperTime.znach || 0 }}
                </td>
                <!-- Норма времени (вспомогательное) -->
                <td
                  class="center"
                  data-testid="DeficitDetal-TableData-NormMainTime"
                >
                  {{ detal?.parametrs?.mainTime.znach || 0 }}
                </td>
                <!-- Норма времени (основное) -->
                <td
                  class="center"
                  data-testid="DeficitDetal-TableData-NormTime"
                >
                  {{ getTimming(detal.parametrs, detal.shipments_kolvo) }}
                </td>
                <!-- Норма времени (общее на парт.) -->
                <td
                  class="center"
                  contenteditable="true"
                  data-testid="DeficitDetal-TableData-GeneralByPane"
                  @keyup="e => alt(e.target)"
                >
                  {{ detal?.my_kolvo || detal.min_remaining * 3 }}
                </td>
                <!-- СВОЕ кол-во -->
                <td
                  class="center"
                  data-testid="DeficitDetal-TableData-OwnQuantity"
                >
                  {{ detal.production_ordered }}
                </td>
                <!-- Заказано на производстве -->
                <td
                  class="center"
                  data-testid="DeficitDetal-TableData-ProductionOrdered"
                >
                  {{ returnMinPlus(detal.deficit + detal.production_ordered) }}
                </td>
                <!-- Дефицит с учетом пр-ва -->
                <td
                  class="center"
                  data-testid="DeficitDetal-TableData-DeficitTakingIntoAccount"
                >
                  {{
                    detal.production_ordered +
                    detal.quantity -
                    detal.deficit_by_sclad
                  }}
                </td>
                <!-- Реальный остаток с учетом -->
                <td
                  v-if="
                    detal.production_ordered +
                      detal.quantity -
                      detal.deficit_by_sclad >=
                    detal.min_remaining
                  "
                  data-testid="DeficitDetal-TableData-RealResidueTakingIntoAccount"
                  class="center min_width-100 success_operation"
                >
                  Заказано
                </td>
                <td
                  v-else
                  class="center min_width-100 work_operation"
                  data-testid="DeficitDetal-TableData-RealResidueTakingIntoAccountNoOrdered"
                >
                  Не заказано
                </td>
                <!-- Статус -->
                <td
                  class="center min_width-100 work_operation"
                  data-testid="DeficitDetal-TableData-RealResidueTakingStatusCompletion"
                >
                  0 %
                </td>
                <!-- Готовность -->
                <td
                  class="center"
                  data-testid="DeficitDetal-TableData-RealResidueTakingStatusTechProcess"
                >
                  <img
                    src="@/assets/img/link.jpg"
                    @click="showTechProcess(detal)"
                    class="link_img"
                    atl="Показать"
                    data-testid="DeficitDetal-TableData-RealResidueTakingStatusTechProcessImage"
                  />
                </td>
                <!-- Техпроцесс -->
                <td
                  class="center"
                  data-testid="DeficitDetal-TableData-RealResidueTakingStatusDescription"
                >
                  <img
                    src="@/assets/img/link.jpg"
                    @click="openDescription(detal.description)"
                    class="link_img"
                    atl="Показать"
                    data-testid="DeficitDetal-RealResidueTakingStatus-DescriptionImage"
                  />
                </td>
                <!-- Примечание -->
              </tr>
            </tbody>
          </table>

          <div
            class="container__out-btn-control"
            data-testid="DeficitDetal-ButtonControl"
          >
            <div
              class="btn-control out-btn-control wh_60p"
              data-testid="DeficitDetal-ButtonControl-Buttons"
            >
              <button
                class="btn-small btn-add"
                @click="start"
                v-if="state.hasAcess"
                data-testid="DeficitDetal-StartButton"
              >
                Запустить в производство
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <ModalStartProduction
      :acess="state.hasAcess"
      :open="state.isShowStartModal"
      :parametrs="state.parametrs"
      :data-testid="`DeficitDetal-ModalStartProduction$`"
      @unmount-save="unmount_start_production"
      @unmount-close="unmountCloseStartModal"
    />
    <ModalDescription
      :open="state.showDescriptionModal"
      @unmount-close="state.showDescriptionModal = false"
      :parametrs="state.description"
      :data-testid="`DeficitDetal-ModalDescription`"
    />
    <ModalDetal
      v-if="state.parametrs_detal"
      @unmount="state.parametrs_detal = null"
      :id="state.parametrs_detal"
      :data-testid="`DeficitDetal-ModalDetal${state.parametrs_detal}`"
    />
    <ModalShipmentsToIzed
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :acess="state.hasAcess"
      :data-testid="`DeficitDetal-ModalShipmentsToIzed${state.shipmentKey}`"
    />
    <ModalTechProcess
      v-if="state.techProcessID"
      :key="state.techProcessKey"
      :entity-id="state.select_izd?.id"
      :entity-type="IzdType.detal"
      @unmount="unmount_tech_process"
      :techProcessID="state.techProcessID"
      :data-testid="`DeficitDetal-ModalTechProcess${state.techProcessID}`"
    />
    <ModalNeedShipmentsToSclad
      :id="state.select_izd.id"
      :key="state.modal_need_ship_key"
      :type="IzdType.detal"
      v-if="state.modal_need_ship_key && state.select_izd"
      :data-testid="`DeficitDetal-ModalTechProcess${state.select_izd.id}`"
    />

    <Loader v-if="state.loader" data-testid="DeficitDetal-Loader" />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction.vue';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad';
import {
  reactive,
  watch,
  computed,
  onBeforeMount,
  onBeforeUnmount,
  ref
} from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import {
  enumDeficit,
  IzdType,
  ModelShipments,
  statusWorkingsDeficit
} from '@sep-erp-server/zod-shared';
import {
  dateToFormat,
  EntityTypes,
  lessPlusNum
} from '@sep-erp-server/zod-shared';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';

const detalStore = useDetalStore();
const authStore = useAuthStore();

const state = reactive({
  searchString: '',
  detalIds: [],
  shipmentId: null,
  showProductionModal: false,
  isShowStartModal: false,

  showDescriptionModal: false,

  parametrs: null,

  description: '',

  selectShipment: [],
  toProductionArr: [],

  select_izd: null,

  detalModalKey: random(1, 999),
  parametrs_detal: false,

  kolvo_all: 0,
  loader: false,
  idForSchipment: null,
  typeForShipment: null,

  selectEnumStatus: statusWorkingsDeficit.all,
  selectEnumDeficit: enumDeficit.all,
  statusWorkings: [
    statusWorkingsDeficit.all,
    statusWorkingsDeficit.order,
    statusWorkingsDeficit.notOrder
  ],
  enumDeficit: [
    enumDeficit.all,
    enumDeficit.common,
    enumDeficit.customerOrders
  ],

  techProcessKey: random(1, 999),
  techProcessID: null,

  shipmentKey: null,
  modal_need_ship_key: null,
  allDetal: computed(() => detalStore.allDetal),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'deficitDetal', true)
  ),
  isShowShipments: false
});

const shipmentListRef = ref(null);
const unmountCloseStartModal = (): void => {
  state.isShowStartModal = false;
};

watch(
  () => state.selectEnumStatus,
  async () => {
    clearPaginationData();
    detalStore.clearDetal();
    await updateData();
  }
);

watch(
  () => state.selectEnumDeficit,
  async () => {
    clearPaginationData();
    detalStore.clearDetal();
    await updateData();
  }
);

const unmount_start_production = data => {
  if (!data) return;
  state.toProductionArr.forEach(el => {
    el.production_ordered += Number(el?.my_kolvo) || 0;
  });
};

const returnZnachCPU = detal => {
  if (!detal?.techProcesses?.operations?.length) return 'нет';
  const op = detal.techProcesses.operations;
  for (const item of op) {
    if (item?.typeOperation?.cpu) return 'да';
  }
  return 'нет';
};

const returnMinPlus = num => {
  return lessPlusNum(num);
};

const keySearch = async (str: string) => {
  clearPaginationData();
  detalStore.clearDetal();
  state.toProductionArr = [];
  state.searchString = str;
  await updateData();
};
const unmount_tech_process = () => {
  state.techProcessID = null;
};

const returnShipmentsDateModal = async izd => {
  state.typeForShipment = EntityTypes.detal;
  state.idForSchipment = izd.id;
  state.shipmentKey = random(1, 999);
};

const start = () => {
  if (!state.toProductionArr.length)
    return showMessage('', 'Для начала выберите Д и заказ', 'w');
  state.parametrs = {
    izd: state.toProductionArr,
    type: IzdType.detal
  };
  state.isShowStartModal = true;
};

const toProduction = (izd, e) => {
  e.classList.toggle('checkbox_block_select');
  let check = true;
  for (const izdd of state.toProductionArr) {
    if (izdd.id === izd.id) {
      state.toProductionArr = state.toProductionArr.filter(
        iz => iz.id != izd.id
      );
      check = false;
    }
  }
  if (check) state.toProductionArr.push(izd);
};

const setIzdels = izd => {
  state.select_izd = izd;
};

const selectAllItem = async () => {
  if (state.toProductionArr.length < state.allDetal.length) {
    state.toProductionArr = [];
    detalStore.clearDetal();
    await updateData();
    state.toProductionArr = state.allDetal;
    document
      .querySelectorAll('#defdet_table .checkbox_block')
      .forEach(el => el.classList.add('checkbox_block_select'));
  } else {
    state.toProductionArr = [];
    document
      .querySelectorAll('#defdet_table .checkbox_block')
      .forEach(el => el.classList.remove('checkbox_block_select'));
  }
};

const returnFirstDate = (shipment: ModelShipments, key: string): string =>
  shipment?.[key] ? dateToFormat(shipment?.[key]) : '-';

const getTimming = (param, kol = 1) => {
  if (!param) return 0;
  try {
    const calculate = (
      Number(param.preTime.znach) +
      (Number(param.helperTime.znach) + Number(param.mainTime.znach)) * kol
    ).toFixed(2);
    return calculate;
  } catch (e) {
    console.error(e);
  }
};

const openDescription = (description: string) => {
  state.showDescriptionModal = true;
  state.description = description;
};

const alt = e => {
  if (!state.select_izd)
    return showMessage(
      '',
      'Для начала выберите Деталь, иначе данные не сохранятся!',
      'w'
    );
  state.select_izd.my_kolvo = Number(e.innerText);
};

const showInformIzdel = id => {
  if (!id) return false;
  state.parametrs_detal = id;
  state.detalModalKey = random(1, 999);
};

const showTechProcess = detal => {
  if (!detal.techProcesses)
    return showMessage('', 'Нет Технологического процесса', 'w');
  state.techProcessID = detal.techProcesses.id;
  state.techProcessKey = random(1, 999);
};

const openNeedsShipmentsToSclad = izd => {
  state.select_izd = izd;
  if (!state.select_izd?.id) return showMessage('', 'Деталь не выбрана', 'w');

  state.modal_need_ship_key = random(1, 999);
};

const toSetOrders = async shipment => {
  clearPaginationData();
  state.shipmentId = shipment.id;
  state.detalIds = shipment.detal_ids;
  detalStore.clearDetal();
  await updateData();
  state.loader = false;
};

const toSetOrdersMetal = async work => {
  clearPaginationData();
  detalStore.clearDetal();
  state.shipmentId = null;
  state.detalIds = work.detal_ids;
  await updateData();
};

const updateData = async () => {
  state.loader = true;
  await detalStore.fetchDeficit({
    stautsWorking: state.selectEnumStatus,
    shipmentId: state.shipmentId,
    statusDeficit: state.selectEnumDeficit,
    detalIds: state.detalIds,
    searchString: state.searchString
  });
  state.loader = false;
};

const clearPaginationData = () => {
  state.searchString = '';
};

const clearAllDetal = async () => {
  state.loader = true;
  clearPaginationData();
  state.detalIds = [];
  state.shipmentId = null;
  detalStore.clearDetal();
  await updateData();
  state.loader = false;
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await clearAllDetal();
};

onBeforeMount(async () => {
  state.loader = true;
  detalStore.clearDetal();
  await updateData();

  state.loader = false;
});

onBeforeUnmount(() => {
  detalStore.clearDetal();
});
</script>

<style scoped>
.table_block {
  display: flex;
  gap: 4px;
}

.block {
  padding: 5px;
}

.block .btn {
  margin: 0px;
}

th {
  font-size: 11px;
}

.defdet_table {
  overflow: scroll;
  width: 100%;
  height: 75vh;
}

.scroll-table {
  user-select: none;
  width: 100%;
  display: inline-block;
  height: 67vh !important;
  overflow: scroll;
}

.min_width-100 {
  width: 100px;
  overflow: hidden;
  word-break: normal;
}

.min_width-120 {
  word-break: normal;
  overflow: hidden;
  width: 120px;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}
</style>
