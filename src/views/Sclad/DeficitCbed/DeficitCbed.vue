<template>
  <div data-testid="DeficitCbed-Container">
    <h3 data-testid="DeficitCbed-Header-Title">Дефицит Сборочных Едениц</h3>
    <div data-testid="DeficitCbed-Header-Block">
      <div
        class="block header_block"
        data-testid="DeficitCbed-Header-BlockWrapper"
      >
        <span data-testid="DeficitCbed-Status-Label">Статусы: </span>
        <div>
          <select
            class="select-small"
            v-model="state.selectEnumStatus"
            data-testid="DeficitCbed-Status-Select"
          >
            <option
              v-for="(item, inx) of state.statusWorkings"
              :key="inx"
              :value="item"
              :data-testid="`DeficitCbed-Status-Option${inx}`"
            >
              {{ item }}
            </option>
          </select>
        </div>
        <span data-testid="DeficitCbed-Deficit-Label">Дефициты: </span>
        <div data-testid="DeficitCbed-SelectWrapper">
          <select
            class="select-small"
            v-model="state.selectEnumDeficit"
            data-testid="DeficitCbed-Deficit-Select"
          >
            <option
              v-for="(item, inx) of state.enumDeficit"
              :key="inx"
              :value="item"
              :data-testid="`DeficitCbed-Deficit-Option${inx}`"
            >
              {{ item }}
            </option>
          </select>
        </div>
      </div>
    </div>
    <div
      style="margin-top: 20px; display: flex; gap: 10px"
      data-testid="ComplectKit-ShipmentList-Shipments"
    >
      <button
        style="width: 162px; font-size: 11px"
        @click="state.isShowShipments = !state.isShowShipments"
        data-testid="ComplectKit-ShipmentList-ShipmentsShow"
      >
        {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
        data-testid="ComplectKit-ShipmentList-ShipmentsClear"
      >
        Сбросить все фильтры
      </button>
    </div>
    <div class="table_block" data-testid="ComplectKit-ShipmentList-TableBlock">
      <div
        style="width: auto"
        data-testid="ComplectKit-ShipmentList-TableBlock-Wrapper"
      >
        <ShipmentList
          v-if="state.isShowShipments"
          ref="shipmentListRef"
          :models-include="[IzdType.cbed]"
          @unmount_set="toSetOrders"
          @update_data="clearAllCbed"
          @unmount_set_work="toSetOrdersAss"
          data-testid="DeficitCbed-ShipmentList-Table"
        />
      </div>
      <div
        class="scroll-table"
        style="margin-left: 4px"
        data-testid="DeficitCbed-ScrollTable"
      >
        <table id="defcb_table" data-testid="DeficitCbed-Table">
          <thead class="fixed_table_85" data-testid="DeficitCbed-TableHeader">
            <tr>
              <th
                colspan="8"
                class="min_width-120"
                data-testid="DeficitCbed-TableHeader-Kit"
              >
                Комплектация сборки
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitCbed-TableHeader-Deficit"
              >
                Дефицит
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitCbed-TableHeader-Need"
              >
                Потребность по заказам склада
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitCbed-TableHeader-Stock"
              >
                Остаток
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitCbed-TableHeader-Coming"
              >
                С учетом прихода Сб. и Изд.
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitCbed-TableHeader-MinStock"
              >
                Минимальный остаток
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitCbed-TableHeader-RecStock"
              >
                Рекомендуемый остаток
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitCbed-TableHeader-NormTime"
              >
                Норма времени на одну единицу (сборка+изготовл.)
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitCbed-TableHeader-OwnQty"
              >
                СВОЕ кол-во(по умолч. равно рекоменд. кол-ву)
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitCbed-TableHeader-TotalNormTime"
              >
                Общая норма времени (сборка+изготовл.)
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitCbed-TableHeader-Ordered"
              >
                Заказано на производстве
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitCbed-TableHeader-RealStock"
              >
                Реальный остаток с учетом планируемых отгрузок и планируемого
                производства
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitCbed-TableHeader-KitLevel"
              >
                Уровень комплектации, %
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitCbed-TableHeader-Status"
              >
                Статус
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitCbed-TableHeader-Note"
              >
                Примечание
              </th>
            </tr>
            <tr>
              <th class="center" data-testid="DeficitCbed-TableHeader-Number">
                №
              </th>
              <th
                @click="selectAllItem"
                style="cursor: pointer"
                data-testid="DeficitCbed-TableHeader-SelectAll"
              >
                <unicon name="check" fill="royalblue" />
              </th>
              <th data-testid="DeficitCbed-TableHeader-Type">Тип</th>
              <th data-testid="DeficitCbed-TableHeader-Designation">
                Обозначение
              </th>
              <th data-testid="DeficitCbed-TableHeader-Name">Наименование</th>
              <th data-testid="DeficitCbed-TableHeader-UrgencyDate">
                Дата по срочности
              </th>
              <th data-testid="DeficitCbed-TableHeader-PlanDate">
                Дата план. отгрузки
              </th>
              <th data-testid="DeficitCbed-TableHeader-Orders">Заказы</th>
            </tr>
            <tr data-testid="DeficitCbed-TableHeader-SearchRow">
              <td colspan="2" data-testid="DeficitCbed-TableHeader-SearchLabel">
                Поиск:
              </td>
              <td colspan="6" data-testid="DeficitCbed-TableHeader-SearchInput">
                <Search
                  :placeholder="'Поиск СБ по артиклу и наименованию'"
                  @unmount="keySearch"
                  data-testid="DeficitCbed-SearchInput"
                />
              </td>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(cbed, inx) of state.allCbed"
              :key="cbed.id"
              class="td-row"
              @click="setIzdels(cbed)"
              :data-testid="`DeficitCbed-TableRow${cbed.id}`"
            >
              <td class="center" data-testid="DeficitCbed-TableBody-Number">
                {{ inx + 1 }}
              </td>
              <td data-testid="DeficitCbed-TableBody-Select">
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  data-testid="DeficitCbed-TableBody-CheckboxContainer"
                >
                  <p
                    class="checkbox_block"
                    @click="e => toProduction(cbed, e.target)"
                    data-testid="DeficitCbed-TableBody-Checkbox"
                  ></p>
                </div>
              </td>
              <td class="center" data-testid="DeficitCbed-TableBody-Type">
                СБ
              </td>
              <td
                class="center min_width-120"
                npo-copy
                npo-copy-content
                data-testid="DeficitCbed-TableBody-Designation"
              >
                {{ cbed.designation }}
              </td>
              <td
                class="center min_width-120"
                @dblclick="showInformIzdel(cbed.id)"
                npo-copy
                npo-copy-content
                data-testid="DeficitCbed-TableBody-Name"
              >
                {{ cbed.name }}
                <DiscontinuedIcon v-if="cbed.discontinued" />
              </td>
              <td
                class="center"
                data-testid="DeficitCbed-TableBody-UrgencyDate"
              >
                {{ returnFirstDate(cbed?.shipment, 'date_by_urgency') }}
              </td>
              <td class="center" data-testid="DeficitCbed-TableBody-PlanDate">
                {{ returnFirstDate(cbed?.shipment, 'date_shipments') }}
              </td>
              <td
                class="center"
                @click="returnShipmentsDateModal(cbed)"
                data-testid="DeficitCbed-TableBody-ShipmentsDate"
              >
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                  data-testid="DeficitCbed-TableBody-ShipmentsDateIcon"
                />
              </td>
              <td
                class="center min_width-100"
                data-testid="DeficitCbed-TableBody-Deficit"
              >
                {{ cbed.deficit }}
              </td>
              <td
                class="center min_width-100"
                @click="openNeedsShipmentsToSclad(cbed)"
                data-testid="DeficitCbed-TableBody-NeedSclad"
              >
                <a class="href">{{ cbed.deficit_by_sclad }} </a>
              </td>
              <td
                class="center min_width-100"
                data-testid="DeficitCbed-TableBody-Stock"
              >
                {{ cbed.quantity }}
              </td>
              <td
                class="center min_width-100"
                data-testid="DeficitCbed-TableBody-ComingStock"
              >
                {{ cbed.remainder_after_coming - cbed.min_remaining }}
              </td>
              <td
                class="center min_width-100"
                data-testid="DeficitCbed-TableBody-MinStock"
              >
                {{ cbed.min_remaining }}
              </td>
              <td
                class="center min_width-100"
                data-testid="DeficitCbed-TableBody-RecStock"
              >
                {{ cbed?.min_remaining * 3 }}
              </td>
              <td
                class="center min_width-100"
                data-testid="DeficitCbed-TableBody-NormTime"
              >
                {{ cbed.parametrs[0].znach || 0 }}
              </td>
              <td
                class="center min_width-100"
                contenteditable="true"
                @keyup="e => alt(e.target)"
                data-testid="DeficitCbed-TableBody-OwnQty"
              >
                {{ cbed?.my_kolvo || cbed.min_remaining * 3 }}
              </td>
              <td
                class="center min_width-100"
                data-testid="DeficitCbed-TableBody-TotalNormTime"
              >
                {{
                  cbed.parametrs
                    ? Number(cbed.parametrs[0]?.znach) * cbed.shipments_kolvo ||
                      0
                    : ''
                }}
              </td>
              <td
                class="center min_width-100"
                data-testid="DeficitCbed-TableBody-Ordered"
              >
                {{ cbed.production_ordered }}
              </td>
              <td
                class="center min_width-100"
                data-testid="DeficitCbed-TableBody-RealStock"
              >
                {{
                  cbed.production_ordered +
                  cbed.quantity -
                  cbed.deficit_by_sclad
                }}
              </td>
              <td
                class="center min_width-100"
                data-testid="DeficitCbed-TableBody-KitLevel"
              >
                {{}}
              </td>
              <td
                v-if="
                  cbed.production_ordered > 0 &&
                  cbed.production_ordered +
                    cbed.quantity -
                    cbed.deficit_by_sclad >=
                    cbed.min_remaining
                "
                class="center min_width-100 success_operation"
                data-testid="DeficitCbed-TableBody-OrderedStatus"
              >
                Заказано
              </td>
              <td
                v-else
                class="center min_width-100 work_operation"
                data-testid="DeficitCbed-TableBody-NotOrderedStatus"
              >
                Не заказано
              </td>
              <td
                class="center min_width-100"
                data-testid="DeficitCbed-TableBody-Description"
              >
                <img
                  src="@/assets/img/link.jpg"
                  @click="openDescription(cbed.description)"
                  class="link_img"
                  atl="Показать"
                  data-testid="DeficitCbed-TableBody-DescriptionIcon"
                />
              </td>
            </tr>
          </tbody>
        </table>
        <div
          class="container__out-btn-control"
          data-testid="DeficitCbed-ButtonContainer"
        >
          <div
            class="btn-control out-btn-control wh_60p"
            v-if="state.hasAcess"
            data-testid="DeficitCbed-Buttons"
          >
            <button
              class="btn-small"
              @click="normTimeOperation"
              data-testid="DeficitCbed-NormTimeButton"
            >
              Норма времени по операциям
            </button>
            <button
              class="btn-small btn-add"
              @click="start"
              data-testid="DeficitCbed-StartButton"
            >
              Запустить в производство
            </button>
          </div>
        </div>
      </div>
    </div>
    <ModalStartProduction
      :open="state.isShowStartModal"
      :parametrs="state.parametrs"
      :acess="state.hasAcess"
      :data-testid="`DeficitCbed-StartProductionModal`"
      @unmount-save="unmount_start_production"
      @unmount-close="unmountCloseStartModal"
    />
    <ModalDescription
      :open="state.showDescriptionModal"
      :parametrs="state.description"
      :data-testid="`DeficitCbed-DescriptionModal`"
      @unmount-close="state.showDescriptionModal = false"
    />
    <ModalNormTimeOperation
      v-if="state.showNormTimeOperation"
      :key="state.normTimeOperationKey"
      :izdelie="state.selectIzd"
      :type="ActionEntityTypes.cbed"
      :data-testid="`DeficitCbed-NormTimeOperationModal${state.normTimeOperationKey}`"
    />
    <ModalCbed
      :id="state.parametrsCbed"
      :key="state.cbedModalKey"
      v-if="state.parametrsCbed"
      :data-testid="`DeficitCbed-CbedModal${state.parametrsCbed}`"
    />
    <ModalShipmentsToIzed
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :acess="state.hasAcess"
      :data-testid="`DeficitCbed-ShipmentsToIzedModal${state.idForSchipment}`"
    />
    <ModalNeedShipmentsToSclad
      :id="state.selectIzd?.id"
      :key="state.modalNeedShipKey"
      :type="ActionEntityTypes.cbed"
      v-if="state.modalNeedShipKey && state.selectIzd"
      :data-testid="`DeficitCbed-NeedShipmentsToScladModal${state.selectIzd?.id}`"
    />
    <Loader v-if="state.loader" data-testid="DeficitCbed-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction.vue';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalNormTimeOperation from '@/components/Sclad/ModalNormTimeOperation';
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
import { useCbedStore } from '@/stores/cbed';
import {
  ActionEntityTypes,
  dateToFormat,
  EntityTypes,
  enumDeficit,
  IzdType,
  ModelShipments,
  statusWorkingsDeficit
} from '@sep-erp-server/zod-shared';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';

const cbedStore = useCbedStore();
const authStore = useAuthStore();

const state = reactive({
  searchString: '',
  cbedIds: [],
  shipmentId: null,

  parametrs: null,
  isShowStartModal: false,

  showDescriptionModal: false,
  description: '',

  toProductionArr: [],
  shipmentKey: null,
  assemblyWorkings: [],

  showNormTimeOperation: false,
  normTimeOperationKey: random(1, 999),

  parametrsCbed: null,
  cbedModalKey: random(1, 999),

  selectIzd: null,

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

  modalNeedShipKey: null,
  allCbed: computed(() => cbedStore.allCbed),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'deficitCbed', true)
  ),
  isShowShipments: false
});

const unmountCloseStartModal = (): void => {
  state.isShowStartModal = false;
};

watch(
  () => state.selectEnumStatus,
  async () => {
    clearPaginationData();
    cbedStore.clearAllCbed();
    await updateData();
  }
);

watch(
  () => state.selectEnumDeficit,
  async () => {
    clearPaginationData();
    cbedStore.clearAllCbed();
    await updateData();
  }
);

const shipmentListRef = ref(null);

const unmount_start_production = data => {
  if (!data) return;
  state.toProductionArr.forEach(el => {
    el.production_ordered += Number(el?.my_kolvo) || 0;
  });
};

const returnFirstDate = (shipment: ModelShipments, key: string): string =>
  shipment?.[key] ? dateToFormat(shipment?.[key]) : '-';

const keySearch = async (str: string) => {
  clearPaginationData();
  cbedStore.clearAllCbed();
  state.searchString = str;
  state.toProductionArr = [];
  await updateData();
};

const start = () => {
  if (!state.toProductionArr.length)
    return showMessage('', 'Для начала выберите СБ и заказ', 'w');
  state.parametrs = {
    izd: state.toProductionArr,
    type: IzdType.cbed
  };
  state.isShowStartModal = true;
};

const openDescription = (description: string) => {
  state.showDescriptionModal = true;
  state.description = description;
};

const normTimeOperation = () => {
  if (!state.selectIzd || !state.selectIzd?.id)
    return showMessage('', 'Для начала выберите СБ', 'w');

  state.showNormTimeOperation = true;
  state.normTimeOperationKey = random(1, 999);
};

const returnShipmentsDateModal = async izd => {
  if (!izd.id) return false;
  state.typeForShipment = EntityTypes.cbed;
  state.idForSchipment = izd.id;

  state.shipmentKey = random(1, 999);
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
  state.selectIzd = izd;
};

const alt = e => {
  if (!state.selectIzd)
    return showMessage(
      '',
      'Для начала выберите Изделие, иначе данные не сохранятся!',
      'w'
    );
  state.selectIzd.my_kolvo = e.innerText;
};

const selectAllItem = async () => {
  if (state.toProductionArr.length < state.allCbed.length) {
    state.toProductionArr = [];

    cbedStore.clearAllCbed();
    await updateData();

    state.toProductionArr = state.allCbed;
    document
      .querySelectorAll('#defcb_table .checkbox_block')
      .forEach(el => el.classList.add('checkbox_block_select'));
  } else {
    state.toProductionArr = [];
    document
      .querySelectorAll('#defcb_table .checkbox_block')
      .forEach(el => el.classList.remove('checkbox_block_select'));
  }
};

const showInformIzdel = id => {
  if (!id) return false;
  state.parametrsCbed = id;
  state.cbedModalKey = random(1, 999);
};

const openNeedsShipmentsToSclad = izd => {
  state.selectIzd = izd;
  if (!state.selectIzd?.id) return showMessage('', 'Сборка не выбрана', 'w');

  state.modalNeedShipKey = random(1, 999);
};

const toSetOrders = async shipment => {
  clearPaginationData();
  state.cbedIds = shipment.cbed_ids;
  state.shipmentId = shipment.id;
  cbedStore.clearAllCbed();
  await updateData();
  state.loader = false;
};

const toSetOrdersAss = async work => {
  clearPaginationData();
  cbedStore.clearAllCbed();
  state.cbedIds = work.cbed_ids;
  state.shipmentId = null;
  await updateData();
};

const updateData = async () => {
  state.loader = true;
  await cbedStore.fetchDeficit({
    stautsWorking: state.selectEnumStatus,
    statusDeficit: state.selectEnumDeficit,
    cbedIds: state.cbedIds,
    shipmentId: state.shipmentId,
    searchString: state.searchString
  });
  state.loader = false;
};

const clearPaginationData = () => {
  state.searchString = '';
};

const clearAllCbed = async () => {
  state.loader = true;
  clearPaginationData();
  state.cbedIds = [];
  state.shipmentId = null;
  cbedStore.clearAllCbed();
  await updateData();
  state.loader = false;
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await clearAllCbed();
};

onBeforeMount(async () => {
  state.loader = true;
  cbedStore.clearAllCbed();
  await updateData();

  state.loader = false;
});

onBeforeUnmount(() => {
  cbedStore.clearAllCbed();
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

.header_block {
  display: flex;
  align-items: center;
}

th {
  font-size: 11px;
}

.scroll-table {
  user-select: none;
  width: 100%;
  display: inline-block;
  height: 67vh !important;
  overflow: scroll;
}

.min_width-120 {
  word-break: normal;
  hyphens: auto;
  width: 120px;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}
</style>
