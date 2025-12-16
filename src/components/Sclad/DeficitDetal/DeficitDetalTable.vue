<template>
  <YTableNew class="deficit-detal-table" @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRowNew
        class="deficit-detal-table__head-row"
        data-testid="DeficitIzdTable-HeadRow"
      >
        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_checkbox"
          data-testid="DeficitIzdTable-HeadRow-TotalCheckbox"
        >
          <div
            class="deficit-detal-table__wrapper"
            data-testid="DeficitIzdTable-HeadRow-TotalCheckbox-Wrapper"
          >
            <YCheckbox
              v-model="state.isAllSelect"
              class="deficit-detal-table__checkbox"
              data-testid="DeficitIzdTable-HeadRow-TotalCheckbox-Wrapper-Checkbox"
              size="small"
              @change="handleChangeAllSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_popover"
          data-testid="DeficitIzdTable-HeadRow-Actions"
        />

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_number"
          data-testid="DeficitIzdTable-HeadRow-Number"
        >
          №
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_designation"
          data-testid="DeficitIzdTable-HeadRow-Designation"
        >
          {{ $t('deficit.detal.table.headers.designation') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_name"
          data-testid="DeficitIzdTable-HeadRow-Name"
        >
          {{ $t('deficit.detal.table.headers.name') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_urgency"
          data-testid="DeficitIzdTable-HeadRow-DateUrgency"
        >
          {{ $t('deficit.detal.table.headers.dateUrgency') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_plane"
          data-testid="DeficitIzdTable-HeadRow-datePlane"
        >
          {{ $t('deficit.detal.table.headers.datePlane') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_deficit"
          data-testid="DeficitIzdTable-HeadRow-Deficit"
        >
          {{ $t('deficit.detal.table.headers.deficit') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_demand"
          data-testid="DeficitIzdTable-HeadRow-OrderDemand"
        >
          <YTooltip
            class="deficit-detal-table__tooltip"
            data-testid="DeficitIzdTable-HeadRow-OrderDemand-Tooltip"
            position="top-left"
            :hint="$t('deficit.detal.table.tooltip.orderDemand')"
          >
            {{ $t('deficit.detal.table.headers.orderDemand') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_balance"
          data-testid="DeficitIzdTable-HeadRow-Balance"
        >
          {{ $t('deficit.detal.table.headers.balance') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_into-account-cbed-and-product"
          data-testid="DeficitIzdTable-HeadRow-takingIntoAccountCbedAndProduct"
        >
          {{
            $t('deficit.detal.table.headers.takingIntoAccountCbedAndProduct')
          }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_status"
          data-testid="DeficitIzdTable-HeadRow-Status"
        >
          {{ $t('deficit.detal.table.headers.status') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_min-balance"
          data-testid="DeficitIzdTable-HeadRow-MinBalance"
        >
          <YTooltip
            class="deficit-detal-table__tooltip"
            data-testid="DeficitIzdTable-HeadRow-MinBalance-Tooltip"
            position="top-left"
            :hint="$t('deficit.detal.table.tooltip.minBalance')"
          >
            {{ $t('deficit.detal.table.headers.minBalance') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_reccomendend-balance"
          data-testid="DeficitIzdTable-HeadRow-ReccomendendBalance"
        >
          <YTooltip
            class="deficit-detal-table__tooltip"
            data-testid="DeficitIzdTable-HeadRow-recommendendBalance-Tooltip"
            position="top-left"
            :hint="$t('deficit.detal.table.tooltip.recommendedBalance')"
          >
            {{ $t('deficit.detal.table.headers.recommendedBalance') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_cnc"
          data-testid="DeficitIzdTable-HeadRow-CNC"
        >
          {{ $t('deficit.detal.table.headers.CNC') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_standart-time"
          data-testid="DeficitIzdTable-HeadRow-StandartTimePerUnit"
        >
          {{ $t('deficit.detal.table.headers.standartTimePerUnit') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_count"
          data-testid="DeficitIzdTable-HeadRow-Count"
        >
          <YTooltip
            class="deficit-detal-table__tooltip"
            data-testid="DeficitIzdTable-HeadRow-Count-Tooltip"
            position="top-left"
            :hint="$t('deficit.detal.table.tooltip.count')"
          >
            {{ $t('deficit.detal.table.headers.count') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_order-from-production"
          data-testid="DeficitIzdTable-HeadRow-OrderFromProduction"
        >
          {{ $t('deficit.detal.table.headers.orderFromProduction') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_deficit-taking-into-account"
          data-testid="DeficitIzdTable-HeadRow-deficitTakingIntoAccount"
        >
          {{ $t('deficit.detal.table.headers.deficitTakingIntoAccount') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_real-balance"
          data-testid="DeficitIzdTable-HeadRow-RealBalance"
        >
          <YTooltip
            class="deficit-detal-table__tooltip"
            data-testid="DeficitIzdTable-HeadRow-RealBalance-Tooltip"
            position="top-right"
            :hint="$t('deficit.detal.table.tooltip.realBalance')"
          >
            {{ $t('deficit.detal.table.headers.realBalance') }}
          </YTooltip>
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        v-model="state.seartchString"
        class="deficit-detal-table__search"
        data-testid="DeficitIzdTable-Search"
        show-history
        :placeholder="$t('deficit.detal.table.search.placeholder')"
        @enter="handleSearch"
        @choosed="handleSearch"
      />
    </template>

    <template #body>
      <YTableRowNew
        v-for="(detal, idx) in state.detals"
        :key="detal.id"
        class="deficit-detal-table__row"
        :data-testid="`DeficitIzdTable-Row-${detal.id}`"
        @mousedown="handleChangeSelectProduct(!detal.isSelect, detal)"
      >
        <YTableTd
          class="deficit-detal-table__td"
          :data-testid="`DeficitIzdTable-Row-Checkbox-${detal.id}`"
        >
          <div
            class="deficit-detal-table__wrapper"
            data-testid="DeficitIzdTable-Row-Checkbox-Wrapper"
          >
            <YCheckbox
              v-model="detal.isSelect"
              class="deficit-detal-table__chekbox"
              data-testid="DeficitIzdTable-Row-Checkbox-Wrapper-Checkbox"
              size="small"
              @change="isSelect => handleChangeSelectProduct(isSelect, detal)"
              @mousedown.stop
            />
          </div>
        </YTableTd>

        <YTableTd
          class="deficit-detal-table__td"
          :data-testid="`DeficitIzdTable-Row-Actions-${detal.id}`"
          @mousedown.stop
          @click.stop="togglePopover(detal.id, $event)"
        >
          <div class="deficit-detal-table__wrapper">
            <YPopover
              class="deficit-detal-table__popover"
              data-testid="DeficitIzdTable-Row-Actions-Popover"
              :is-show="statePopovers.popoverOpen[detal.id]"
              :options="detal.popoverOptions"
              :tooltip="$t('deficit.detal.table.tooltip.orderNote')"
              @close="closePopover(detal.id)"
              @click.stop="togglePopover(detal.id, $event)"
            />
          </div>
        </YTableTd>

        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-Number-${detal.id}`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd
          class="deficit-detal-table__td"
          :data-testid="`DeficitIzdTable-Row-Designation-${detal.id}`"
        >
          {{ detal.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_link"
          :data-testid="`DeficitIzdTable-Row-Name-${detal.id}`"
          @click="handleClickOnName(detal.id)"
          @mousedown.stop
        >
          <div
            class="deficit-detal-table__name"
            data-testid="DeficitIzdTable-Row-Name-Link"
          >
            {{ detal.name }}
            <AlertTriangle v-if="detal?.attention" :text="detal?.description" />
            <DiscontinuedIcon
              v-if="detal.discontinued"
              class="deficit-detal-table__discontinued"
            />
          </div>
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd
          class="deficit-detal-table__td"
          :data-testid="`DeficitIzdTable-Row-DateUrgency-${detal.id}`"
        >
          {{ detal.dateUrgency }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd
          class="deficit-detal-table__td"
          :data-testid="`DeficitIzdTable-Row-DateShipments-${detal.id}`"
        >
          {{ detal.datePlane }}
        </YTableTd>

        <!-- Дефицит -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :class="{ 'deficit-detal-table__td_deficit': detal.isDeficit }"
          :data-testid="`DeficitIzdTable-Row-Deficit-${detal.id}`"
        >
          {{ detal.deficit }}
        </YTableTd>

        <!-- Потребность по заказам покупателя -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center deficit-detal-table__td_link"
          :data-testid="`DeficitIzdTable-Row-Demand-${detal.id}`"
          @click="handleClickOnDemand(detal)"
          @mousedown.stop
        >
          <span
            class="deficit-detal-table__link"
            data-testid="DeficitIzdTable-Row-Demand-Link"
          >
            {{ detal.deficit_by_sclad }}
          </span>
        </YTableTd>

        <!-- Остаток -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-Quantity-${detal.id}`"
        >
          {{ detal.quantity }}
        </YTableTd>

        <!-- С учетом прихода Сб. и Изд. -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-Quantity-${detal.id}`"
        >
          {{ detal.remainder_after_coming - detal.min_remaining }}
        </YTableTd>

        <!-- Статус -->
        <YTableTd
          class="deficit-detal-table__td"
          :data-testid="`DeficitIzdTable-Row-Status-${detal.id}`"
        >
          <YBadges
            v-if="detal.status"
            class="deficit-detal-table__badges"
            disabled
            :data-testid="`DeficitIzdTable-Row-Status-Badges-${detal.id}`"
            :text="detal.status"
            :type="detal.statusColor"
          />
        </YTableTd>

        <!-- Мин. остаток -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-MinBalance-${detal.id}`"
        >
          {{ detal.min_remaining }}
        </YTableTd>

        <!-- Рек. остаток -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-RecBalance-${detal.id}`"
        >
          {{ detal.min_remaining * 3 }}
        </YTableTd>

        <!-- ЧПУ -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-CNC-${detal.id}`"
        >
          {{ $t(`deficit.detal.table.cnc.${detal.cnc}`) }}
        </YTableTd>

        <!-- Норма времени на одну единицу -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-Norm-${detal.id}`"
        >
          {{ getTimeFromHour(detal.normalTime) }}
        </YTableTd>

        <!-- СВОЕ -->
        <YTableTd
          class="deficit-detal-table__td"
          :data-testid="`DeficitIzdTable-Row-MyQuantity-${detal.id}`"
        >
          <YInputNumber
            v-model="detal.myQuantity"
            class="deficit-detal-table__input minor"
            data-testid="DeficitIzdTable-Row-MyQuantity-Input"
            size="small"
            @mousedown.stop
            @update:modelValue="value => handleInputCount(detal, value)"
          />
        </YTableTd>

        <!-- Заказано на производстве -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-ProductionOrdered-${detal.id}`"
        >
          {{ detal.production_ordered }}
        </YTableTd>

        <!-- Дефицит с учетом произв. -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :data-testid="`DeficitIzdTable-Row-DeficitTakeIntoAccount-${detal.id}`"
        >
          {{ detal.deficitTakeIntoAccount }}
        </YTableTd>

        <!-- Реальный остаток с учетом планируемых отгрузок и планируемого производства -->
        <YTableTd
          class="deficit-detal-table__td deficit-detal-table__td_center"
          :class="{
            'deficit-detal-table__td_deficit': detal.isActualDeficit
          }"
          :data-testid="`DeficitIzdTable-Row-RealBalance-${detal.id}`"
        >
          {{
            detal.production_ordered + detal.quantity - detal.deficit_by_sclad
          }}
        </YTableTd>
      </YTableRowNew>

      <Teleport to="body">
        <ModalDescription
          @close="state.showDescriptionModal = false"
          :data-testid="`DeficitIzd-ModalDescription`"
          :open="state.showDescriptionModal"
          :parametrs="state.description"
        />
        <ModalDetal
          v-if="state.parametrsDetal"
          @unmount="state.parametrsDetal = null"
          :id="state.parametrsDetal"
          :data-testid="`DeficitDetal-ModalDetal${state.parametrsDetal}`"
        />
        <ModalShipmentsToIzed
          v-if="state.shipmentKey"
          :id="state.idForSchipment"
          :key="state.shipmentKey"
          :acess="hasAcess"
          :data-testid="`DeficitDetal-ModalShipmentsToIzed${state.shipmentKey}`"
          :type="EntityTypes[state.typeForShipment]"
        />
        <ModalTechProcess
          v-if="state.techProcessID"
          :key="state.techProcessKey"
          :data-testid="`DeficitDetal-ModalTechProcess${state.techProcessID}`"
          :documents="state.detalDocuments"
          :entity-id="state.selectIzd?.id"
          :entity-type="IzdType.detal"
          @unmount="unmountTechProcess"
          :tech-process-id="state.techProcessID"
        />
        <ModalNeedShipmentsToSclad
          :id="state.selectIzd?.id"
          :acess="hasAcess"
          :data-testid="`DeficitDetal-ModalTechProcess${state.selectIzd?.id}`"
          :open="state.isShowBelongin"
          :type="IzdType.detal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess.vue';
import {
  IDeficitDetalTableEmit,
  IDeficitDetalTableProps,
  IDetalDeficitWithProps,
  TDetalDeficitStatus
} from '@/components/Sclad/DeficitDetal/interface/interface';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import usePopover from '@/extensions/popover/use-popover';
import useTransate from '@/extensions/use-translate';
import { useAuthStore } from '@/stores/auth';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import { showMessage } from '@/utils';
import {
  EntityTypes,
  IzdType,
  lessPlusNum,
  ModelDetalDeficit,
  ModelDocuments,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import { random } from 'lodash';

import { computed, onMounted, onUnmounted, reactive, watch } from 'vue';
import { getTimeFromHour } from '@/utils/time';
import { getLocalDate } from '@/utils/date/date-to-locale';

defineOptions({
  name: 'DeficitIzdTable'
});

const { closePopover, togglePopover, state: statePopovers } = usePopover();
const authStore = useAuthStore();

const hasAcess = computed(() =>
  authStore.hasRoleAccess('sclad', 'changeEverything', 'deficitDetal', true)
);

const props = defineProps<IDeficitDetalTableProps>();
const emit = defineEmits<IDeficitDetalTableEmit>();

const { $tt } = useTransate();

const state = reactive<{
  seartchString: string;
  detals: IDetalDeficitWithProps[];
  selectedItems: IDetalDeficitWithProps[];
  isAllSelect: boolean;
  showDescriptionModal: boolean;
  parametrs: null | any;
  parametrsDetal: number | null;
  detalModalKey: number | null;
  description: string;
  idForSchipment: number | null;
  typeForShipment: EntityTypes | null;
  shipmentKey: number | null;
  isShowBelongin: boolean;
  techProcessKey: number | null;
  techProcessID: number | null;
  selectIzd: ModelDetalDeficit | null;
  detalDocuments: ModelDocuments[];
}>({
  seartchString: '',
  detals: [],
  selectedItems: [],
  isAllSelect: false,
  showDescriptionModal: false,
  parametrs: null,
  detalModalKey: null,
  parametrsDetal: null,
  description: '',
  idForSchipment: null,
  typeForShipment: EntityTypes.detal,
  shipmentKey: null,
  isShowBelongin: false,
  techProcessKey: random(1, 999),
  techProcessID: null,
  selectIzd: null,
  detalDocuments: []
});
const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

// Закрытие модального окна "Технологического процесса"
const unmountTechProcess = (): void => {
  state.techProcessID = null;
};

const unmountCloseModal = (): void => {
  state.isShowBelongin = false;
};

watch(
  () => props.detals,
  () => {
    // получаем id выбранных элементов
    const selectedIds = state.detals
      .filter(detal => detal.isSelect)
      .map(detal => detal.id);

    // форматируем новые детали
    setDetals();

    // если среди них есть старые, то выставляем и статус выбора
    state.detals = state.detals.map(detal => ({
      ...detal,
      isSelect: selectedIds.includes(detal.id)
    }));

    setSelectedItems();
    setAllSelect();
  },
  {
    deep: true
  }
);

const handleSearch = (value: string) => {
  emit('unmount-search', value);
};

const handleChangeSelectProduct = (
  isSelected: boolean,
  detal: IDetalDeficitWithProps
): void => {
  detal.isSelect = isSelected;

  setSelectedItems();

  emit('unmount-select', state.selectedItems);

  setAllSelect();
};

const handleChangeAllSelect = (isSelect: boolean): void => {
  state.detals.forEach(detal => {
    detal.isSelect = isSelect;
  });

  setSelectedItems();

  emit('unmount-select', state.selectedItems);
};

const handleClickOnDemand = (detal: IDetalDeficitWithProps): void => {
  state.selectIzd = detal;

  state.isShowBelongin = true;
};

const handleClickOnName = (id: number): void => {
  state.parametrsDetal = id;
  state.detalModalKey = random(1, 999);

  emit('unmount-open-detal', id);
};

const handleInputCount = (
  detal: IDetalDeficitWithProps,
  value: string | number
): void => {
  detal.myQuantity = Number(value);

  if (detal.isSelect) emit('unmount-select', state.selectedItems);
};

/**
 * Открывает модальное окно заказа
 * @param detal
 */
const emitOpenOrder = (detal: ModelDetalDeficit): void => {
  state.typeForShipment = EntityTypes.detal;
  state.idForSchipment = detal.id;
  state.shipmentKey = random(1, 999);
  emit('unmount-open-order', detal.id);
};

const setSelectedItems = (): void => {
  state.selectedItems = state.detals.filter(detal => detal.isSelect);
};

const setAllSelect = (): void => {
  if (state.detals.length === 0) {
    state.isAllSelect = false;
    return;
  }
  state.isAllSelect = state.detals.every(detal => detal.isSelect);
};

const getPopoverOption = (detal: ModelDetalDeficit) => {
  const options = [
    {
      value: $tt('deficit.detal.table.actions.order'),
      function: () => emitOpenOrder(detal)
    },

    {
      value: $tt('deficit.detal.table.actions.note'),
      function: () => {
        state.showDescriptionModal = true;
        state.description = detal.description;
        emit('unmount-open-description', detal.description);
      }
    },

    {
      value: $tt('deficit.detal.table.actions.techProcess'),
      function: () => {
        if (!detal.techProcesses)
          return showMessage('', 'Нет Технологического процесса', 'w');

        state.selectIzd = detal;
        state.detalDocuments = detal.documents;
        state.techProcessID = detal.techProcesses.id;
        state.techProcessKey = random(1, 999);
        emit('unmount-open-tech-process', detal);
      }
    }
  ];

  return options;
};

const isCnc = (detal: ModelDetalDeficit): boolean => {
  if (!detal?.techProcesses?.operations?.length) return false;
  const op = detal.techProcesses.operations;
  for (const item of op) {
    if (item?.typeOperation?.cpu) return true;
  }
  return false;
};

const getNormalTime = (detal: ModelDetalDeficit): string => {
  if (!detal.parametrs) return '0';
  try {
    const calculate =
      Number(detal.parametrs.preTime.znach) +
      (Number(detal.parametrs.helperTime.znach) +
        Number(detal.parametrs.mainTime.znach));

    const base = Math.round(calculate);

    if (calculate - base <= 0.011 && calculate - base >= -0.011)
      return base.toString();
    return calculate.toFixed(2);
  } catch (e) {
    console.error(e);
  }
};

const setDetals = (): void => {
  state.detals = props.detals.map(detal => {
    const isDeficit = detal.deficit < 0;
    const isActualDeficit =
      detal.production_ordered + detal.quantity - detal.deficit_by_sclad < 0;
    const popoverOptions = getPopoverOption(detal);

    let statusColor: TDetalDeficitStatus = 'red';
    let status = statusWorkingsDeficit.notOrder;

    const cnc = isCnc(detal) ? 'yes' : 'no';

    const normalTime = getNormalTime(detal);

    const deficitTakeIntoAccount = lessPlusNum(
      detal.deficit + detal.production_ordered
    );

    const dateUrgency = detal.shipment?.date_by_urgency
      ? getLocalDate(detal.shipment.date_by_urgency)
      : '-';

    const datePlane = detal.shipment?.date_shipments
      ? getLocalDate(detal.shipment.date_shipments)
      : '-';

    if (
      detal.production_ordered + detal.quantity - detal.deficit_by_sclad >=
      detal.min_remaining
    ) {
      status = statusWorkingsDeficit.order;
      statusColor = 'green';
    } else {
      status = statusWorkingsDeficit.notOrder;
      statusColor = 'red';
    }

    return {
      isSelect: false,
      isDeficit,
      isActualDeficit,
      statusColor,
      status,
      cnc,
      popoverOptions,
      normalTime,
      dateUrgency,
      datePlane,
      deficitTakeIntoAccount,
      ...detal
    };
  });
};

onMounted(() => {
  setDetals();
});

onUnmounted(() => {
  state.detals = [];
});
</script>

<style scoped>
.deficit-detal-table {
  width: 100%;
  color: var(--text-color);
}

.deficit-detal-table__th_checkbox {
  width: 50px;
}

.deficit-detal-table__th_popover {
  width: 28px;
}

.deficit-detal-table__th_number {
  width: 45px;
}

.deficit-detal-table__th_designation {
  width: 140px;
}

.deficit-detal-table__th_name {
  width: 260px;
}

.deficit-detal-table__th_urgency,
.deficit-detal-table__th_plane,
.deficit-detal-table__th_into-account-cbed-and-product {
  width: 100px;
}

.deficit-detal-table__th_deficit {
  width: 90px;
}

.deficit-detal-table__th_demand {
  width: 88px;
}

.deficit-detal-table__th_balance,
.deficit-detal-table__th_min-balance,
.deficit-detal-table__th_reccomendend-balance,
.deficit-detal-table__th_count {
  width: 85px;
}

.deficit-detal-table__th_status {
  width: 104px;
}

.deficit-detal-table__th_cnc {
  width: 70px;
}

.deficit-detal-table__th_standart-time {
  width: 140px;
}

.deficit-detal-table__th_order-from-production,
.deficit-detal-table__th_deficit-taking-into-account,
.deficit-detal-table__th_real-balance {
  width: 125px;
}

th.deficit-detal-table__th {
  line-height: 100%;
  height: 66px;
  --th-horizontal-padding: 8px;
  hyphens: auto;
}

div.deficit-detal-table__tooltip {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  width: 100%;
  hyphens: auto;
}

.deficit-detal-table__wrapper {
  display: flex;
  justify-content: center;
}

div.deficit-detal-table__search {
  max-width: 590px;
  height: 40px !important;
}

.deficit-detal-table__row:nth-child(2n) {
  background-color: var(--background-light-color);
}

.deficit-detal-table__row:hover {
  background-color: var(--primary-pressed-light-color);
}

.deficit-detal-table__td {
  --td-vertical-padding: 5px;
  hyphens: auto;
}

.deficit-detal-table__td:nth-child(5) {
  overflow-wrap: break-word;
}

.deficit-detal-table__td_center {
  text-align: center;
}

.deficit-detal-table__td_deficit {
  color: var(--error-dark-color);
}

.deficit-detal-table__name {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}

.deficit-detal-table__link,
.deficit-detal-table__td_link {
  color: var(--link-color);
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;

  cursor: pointer;
}

fieldset.deficit-detal-table__input.input-yui-kit {
  width: 100%;
  background-color: var(--primary-hover-light-color);
}

:deep(.popover-yui-kit__options__item) {
  min-width: 110px;
}
</style>
