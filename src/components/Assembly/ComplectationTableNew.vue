<template>
  <YTable
    class="complectation-table"
    :data-testid
    :is-error="props.isFetchError"
    @error-handler="emit('unmount-refresh')"
  >
    <template #head>
      <YHeadTableRow
        class="complectation-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="complectation-table__th complectation-table__th_image"
          :data-testid="`${dataTestid}-HeadRow-ThImage`"
          data-tour-id="ComplectationTableNew-Column-Izobrazhenie-1"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_designation"
          :data-testid="`${dataTestid}-HeadRow-ThDesignation`"
          data-tour-id="ComplectationTableNew-Column-Oboznachenie-2"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_name"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
          data-tour-id="ComplectationTableNew-Column-Naimenovanie-3"
        >
          Наименование
        </YTableTh>

        <YTableTh
          v-if="type !== IzdType.material"
          class="complectation-table__th complectation-table__th_percent"
          :data-testid="`${dataTestid}-HeadRow-ThPercent`"
          data-tour-id="ComplectationTableNew-Column-ProcentVypolneniya-4"
        >
          Процент выполнения
        </YTableTh>

        <YTableTh
          v-if="type === IzdType.material"
          class="complectation-table__th complectation-table__th_measure"
          :data-testid="`${dataTestid}-HeadRow-ThMeasure`"
          data-tour-id="ComplectationTableNew-Column-Ei-5"
        >
          ЕИ
        </YTableTh>
        <YTableTh
          v-if="type === IzdType.material"
          class="complectation-table__th complectation-table__th_calc-date-supply"
          :data-testid="`${dataTestid}-HeadRow-ThCalcDateSupply`"
          data-tour-id="ComplectationTableNew-Column-PlaniruemayaDataPrihoda-6"
        >
          Планируемая дата прихода
        </YTableTh>

        <TableThSort
          v-if="type === IzdType.cbed || type === IzdType.detal"
          v-model="state.sortDescCalculatedNeed"
          class="complectation-table__th complectation-table__th_calc-date-prepare"
          :data-testid="`${dataTestid}-HeadRow-ThCalcDatePrepare`"
        >
          Расчётная дата изготовления
        </TableThSort>

        <YTableTh
          v-if="type === IzdType.cbed || type === IzdType.detal"
          class="complectation-table__th complectation-table__th_production-delay"
          :data-testid="`${dataTestid}-HeadRow-ThProductionDelay`"
        >
          <YTooltip
            class="complectation-table__tooltip"
            hint="Просрочка изготовления, ч"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-ThProductionDelay-Tooltip`"
          >
            Просрочка изготовления, ч
          </YTooltip>
        </YTableTh>

        <YTableTh
          v-if="type === IzdType.cbed"
          class="complectation-table__th complectation-table__th_calc-date-complect"
          :data-testid="`${dataTestid}-HeadRow-ThCalcDateComplect`"
          data-tour-id="ComplectationTableNew-Column-RaschetnayaDataKomplektacii-7"
        >
          Расчётная дата комплектации
        </YTableTh>

        <YTableTh
          v-if="type === IzdType.cbed || type === IzdType.detal"
          class="complectation-table__th complectation-table__th_calc-date-prepare"
          :data-testid="`${dataTestid}-HeadRow-ThCalcDatePrepare`"
          data-tour-id="ComplectationTableNew-Column-TrebuemoeDataIzgotovleniya-8"
        >
          Требуемое дата изготовления
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_count-per-sb"
          :data-testid="`${dataTestid}-HeadRow-ThCountPerSb`"
          data-tour-id="ComplectationTableNew-Column-KolVoNa1Sb-9"
        >
          Кол-во на 1 СБ
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_free-count"
          :data-testid="`${dataTestid}-HeadRow-ThFreeCount`"
          data-tour-id="ComplectationTableNew-Column-SvobodnoeKolVo-10"
        >
          Свободное кол-во
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_demand-by-pt"
          :data-testid="`${dataTestid}-HeadRow-ThDemandByPt`"
          data-tour-id="ComplectationTableNew-Column-PotrebnostPoPz-11"
        >
          Потребность по ПЗ
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_deficit-by-pt"
          :data-testid="`${dataTestid}-HeadRow-ThDeficitByPt`"
          data-tour-id="ComplectationTableNew-Column-DeficitPoPz-12"
        >
          Дефицит по ПЗ
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_demand-by-sclad"
          :data-testid="`${dataTestid}-HeadRow-ThDemandBySclad`"
          data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamSklada-13"
        >
          <YTooltip
            class="complectation-table__tooltip"
            hint="Потребность по заказам склада"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-ThDemandBySclad-Tooltip`"
          >
            Потребность по заказам склада
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_total-deficit"
          :data-testid="`${dataTestid}-HeadRow-ThTotalDeficit`"
          data-tour-id="ComplectationTableNew-Column-DeficitVsego-14"
        >
          Дефицит всего
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_demand-by-shipment"
          :data-testid="`${dataTestid}-HeadRow-ThDemandByShipment`"
          data-tour-id="ComplectationTableNew-Column-PotrebnostPoZakazamPokupatelya-15"
        >
          <YTooltip
            class="complectation-table__tooltip"
            hint="Потребность по заказам покупателя"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-ThDemandByShipment-Tooltip`"
          >
            Потребность по заказам покупателя
          </YTooltip>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="item of sortedItems"
        :key="item.id"
        class="complectation-table__row"
      >
        <!-- Изображение -->
        <YTableTd class="complectation-table__td">
          <TableImage
            class="complectation-table__image"
            :ava-alt="item.name"
            :ava-path="item.image"
          />
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd class="complectation-table__td">
          {{ item.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          v-permission-disabled="getCatalogEntityViewPermission(type)"
          class="complectation-table__td complectation-table__td_name link"
          @click="handleClickOnName(item.id)"
        >
          <TableNameCell
            :attention="item.attention"
            :data-testid="`${props.dataTestid}-Row${item.id}-Name-TableNameCell`"
            :description="item.description"
            :discontinued="item.discontinued"
            :footer-data-testid="
              isShowTableNameFooter(item)
                ? `${props.dataTestid}-Row${item.id}-NameFooter`
                : undefined
            "
            :is-ordered-by-stock-order="
              isShowTableNameFooter(item) ? item.isOrderedByStockOrder : false
            "
            :is-show-readness="false"
            :operations="
              isShowTableNameFooter(item) ? item.opeartionCount : undefined
            "
            :readness="0"
            @unmount-click-operation="handleClickOnOperation(item)"
          >
            {{ item.name }}
          </TableNameCell>
        </YTableTd>

        <!-- Процент выполнения -->
        <YTableTd
          v-if="type !== IzdType.material"
          class="complectation-table__td"
        >
          <div class="complectation-table__wrapper">
            <TableProgressCell :percent="item.percent" />
          </div>
        </YTableTd>

        <!-- ЕИ -->
        <YTableTd
          v-if="type === IzdType.material"
          class="complectation-table__td center"
        >
          {{ item.unit }}
        </YTableTd>

        <!-- Операции -->
        <!-- Планируемая дата прихода -->
        <YTableTd
          v-if="type === IzdType.material"
          class="complectation-table__td center"
        >
          {{ getLocalDateAndTime(item.calculatedTimeDelivery, true) }}
        </YTableTd>

        <!-- Расчётная дата изготовления -->
        <YTableTd
          v-if="type === IzdType.cbed || type === IzdType.detal"
          class="complectation-table__td center"
        >
          {{ getLocalDateAndTime(item.calculatedTimePreapare, true) }}
        </YTableTd>

        <!-- Просрочка изготовления -->
        <YTableTd
          v-if="type === IzdType.cbed || type === IzdType.detal"
          v-number-colored.isPositive
          class="complectation-table__td center"
        >
          {{ getProductionDelay(item.productionDelay) }}
        </YTableTd>

        <!-- Расчётная дата комплектации -->
        <YTableTd
          v-if="type === IzdType.cbed"
          class="complectation-table__td center"
        >
          {{ getLocalDateAndTime(item.calculatedTimeComplectation, true) }}
        </YTableTd>

        <!-- Требуемая дата изготовления -->
        <YTableTd
          v-if="type === IzdType.cbed || type === IzdType.detal"
          class="complectation-table__td center"
        >
          {{ getLocalDateAndTime(item.requiredTime, true) }}
        </YTableTd>

        <!-- Кол-во на 1 СБ -->
        <YTableTd class="complectation-table__td center">
          {{ item.countPerCbed }}
        </YTableTd>

        <!-- Свободное кол-во -->
        <YTableTd class="complectation-table__td center">
          {{ item.freeCount }}
        </YTableTd>

        <!-- Потребность по ПЗ -->
        <YTableTd class="complectation-table__td center">
          {{ item.demandByPT }}
        </YTableTd>

        <!-- Дефицит по ПЗ -->
        <YTableTd v-number-colored class="complectation-table__td center">
          {{ item.deficitByPT }}
        </YTableTd>

        <!-- Потребность по заказам склада -->
        <YTableTd class="complectation-table__td center">
          {{ item.demandByStorage }}
        </YTableTd>

        <!-- Дефицит всего -->
        <YTableTd v-number-colored class="complectation-table__td center">
          {{ item.totalDeficit }}
        </YTableTd>

        <!-- Потребность по заказам покупателя -->
        <YTableTd class="complectation-table__td center">
          {{ item.demandByShipment }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalCbed
          v-if="type === IzdType.cbed"
          :id="state.selectedId"
          :open="state.isShowModalCbed"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          v-if="type === IzdType.detal"
          :id="state.selectedId"
          :open="state.isShowModalDetal"
          @unmount-close="unmountCloseModal"
        />

        <ModalMaterialInformation
          v-if="type === IzdType.material"
          :id="state.selectedId"
          :open="state.isShowMaterialModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPath
          v-if="type === IzdType.cbed"
          :assemble-id="state.selectedId"
          :open="state.isShowModalOperationPath"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          v-if="type === IzdType.detal"
          :metaloworking-id="state.selectedId"
          :open="state.isShowModalOperationPath"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import useAssemble from '@/api/assemble';
import useMetalloworking from '@/api/metalloworking';
import {
  IComplectationTableItem,
  ICOmplectationTableNewProps
} from '@/components/Assembly/interfaces/interfaces';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import { isClientError } from '@pksep/reqi';
import { IzdType } from '@pksep/zod-shared';
import { computed, reactive } from 'vue';
import TableProgressCell from '@/UI/Table/TableProgressCell.vue';
import { ITableRefreshEmit } from '@/UI/interfaces/interfaces';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

defineOptions({
  name: 'ComplectationTableNew'
});

const { fetchAssembleByIzdIdLight } = useAssemble();
const { fetchMetalloworkingByDetalIdLight } = useMetalloworking();

const props = withDefaults(defineProps<ICOmplectationTableNewProps>(), {
  dataTestid: 'ComplectationTableNew'
});
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

const emit = defineEmits<ITableRefreshEmit>();

const state = reactive<{
  isShowModalCbed: boolean;
  isShowModalDetal: boolean;
  isShowModalOperationPath: boolean;
  isShowMaterialModal: boolean;
  selectedId: number;
  sortDescCalculatedNeed: boolean | undefined;
}>({
  isShowModalCbed: false,
  isShowModalDetal: false,
  isShowModalOperationPath: false,
  isShowMaterialModal: false,
  selectedId: null,
  sortDescCalculatedNeed: undefined
});

const sortedItems = computed(() => {
  const copyArr: IComplectationTableItem[] = JSON.parse(
    JSON.stringify(props.items)
  );

  switch (state.sortDescCalculatedNeed) {
    case true: {
      return copyArr.sort((a, b) => {
        if (b.calculatedTimePreapare && a.calculatedTimePreapare) {
          return (
            new Date(b.calculatedTimePreapare).getTime() -
            new Date(a.calculatedTimePreapare).getTime()
          );
        }

        if (b.calculatedTimePreapare && !a.calculatedTimePreapare) {
          return -1;
        }

        if (!b.calculatedTimePreapare && a.calculatedTimePreapare) {
          return 1;
        }

        return 0;
      });
    }

    case false: {
      return copyArr.sort((a, b) => {
        if (b.calculatedTimePreapare && a.calculatedTimePreapare) {
          return (
            new Date(a.calculatedTimePreapare).getTime() -
            new Date(b.calculatedTimePreapare).getTime()
          );
        }

        if (b.calculatedTimePreapare && !a.calculatedTimePreapare) {
          return 1;
        }

        if (!b.calculatedTimePreapare && a.calculatedTimePreapare) {
          return -1;
        }

        return 0;
      });
    }

    default:
      return props.items;
  }
});

const unmountCloseModal = (): void => {
  state.isShowModalCbed = false;
  state.isShowModalDetal = false;
  state.isShowModalOperationPath = false;
  state.isShowMaterialModal = false;
  state.selectedId = null;
};

const handleClickOnName = (id: number): void => {
  if (!canViewCatalogEntity(props.type)) return;

  state.selectedId = id;
  switch (props.type) {
    case IzdType.cbed:
      state.isShowModalCbed = true;
      break;

    case IzdType.detal:
      state.isShowModalDetal = true;
      break;

    case IzdType.material:
      state.isShowMaterialModal = true;
  }
};

const isShowTableNameFooter = (item: IComplectationTableItem): boolean =>
  item.type === IzdType.cbed || item.type === IzdType.detal;

/**
 * Возвращает отформатированную просрочку изготовления.
 * @param productionDelay Просрочка изготовления в минутах.
 * @returns Просрочка в часах или прочерк при отсутствии значения.
 */
const getProductionDelay = (productionDelay?: number | null): string => {
  // Ноль является валидным значением просрочки, поэтому проверяем именно тип.
  return typeof productionDelay === 'number'
    ? getTimeHoursFromMinutes(productionDelay)
    : '-';
};

const handleClickOnOperation = async (
  item: IComplectationTableItem
): Promise<void> => {
  try {
    let productionItem;
    if (!item?.id) return;
    if (item.type === IzdType.cbed) {
      productionItem = await fetchAssembleByIzdIdLight(item.id, IzdType.cbed);
    } else if (item.type === IzdType.detal) {
      productionItem = await fetchMetalloworkingByDetalIdLight(item.id);
    }

    if (!productionItem?.id)
      return showMessage('', 'Сущность не заказана!', 'w');

    state.selectedId = productionItem.id;
    state.isShowModalOperationPath = true;
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};
</script>

<style scoped>
th.complectation-table__th {
  height: 66px;
  hyphens: auto;
  overflow-wrap: anywhere;

  --th-horizontal-padding: 5px;
}

.complectation-table .complectation-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.complectation-table__th_image {
  width: 95px;
}

.complectation-table__th_designation {
  width: 140px;
}

.complectation-table__th_name {
  width: clamp(100px, 180px, 100%);
}

.complectation-table__th_percent {
  width: 80px;
}

.complectation-table__th_calc-date-supply {
  width: 100px;
}

.complectation-table__th_calc-date-prepare {
  width: 110px;
}

.complectation-table__th_calc-date-complect {
  width: 115px;
}

.complectation-table__th_production-delay {
  width: 90px;
}

.complectation-table__th_measure {
  width: 50px;
}

.complectation-table__th_total-deficit,
.complectation-table__th_free-count,
.complectation-table__th_demand-by-pt,
.complectation-table__th_demand-by-sclad,
.complectation-table__th_deficit-by-pt,
.complectation-table__th_demand-by-shipment {
  width: 80px;
}

.complectation-table__th_count-per-sb {
  width: 70px;
}

.complectation-table__row > td.table-td {
  position: relative;
  height: auto;
  min-height: 125px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

td.complectation-table__td_name {
  overflow: hidden;
  position: relative;
}

.complectation-table__wrapper {
  display: flex;
  justify-content: center;
}
.complectation-table__image {
  --width: 86px;
  --height: 75px;
}
</style>
