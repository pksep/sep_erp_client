<template>
  <YTable class="deficit-material-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="deficit-material-table__head-row"
        :data-testid="`${dataTestid}-headRow`"
      >
        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_checkbox"
          :data-testid="`${dataTestid}-HeadRow-CheckboxTh`"
        >
          <YCheckbox
            class="deficit-material-table__checkbox"
            size="small"
            :data-testid="`${dataTestid}-HeadRow-CheckboxTh-Checkbox`"
          />
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_popover"
          :data-testid="`${dataTestid}-HeadRow-PopoverTh`"
        />

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_number"
          :data-testid="`${dataTestid}-HeadRow-NumberTh`"
        >
          №
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_name"
          :data-testid="`${dataTestid}-HeadRow-NameTh`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_date-urgency"
          :data-testid="`${dataTestid}-HeadRow-DateUrgencyTh`"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_date-shipment"
          :data-testid="`${dataTestid}-HeadRow-DateShipmentTh`"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_measurement"
          :data-testid="`${dataTestid}-HeadRow-MeasurementTh`"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_deficit"
          :data-testid="`${dataTestid}-HeadRow-DeficitTh`"
        >
          Дефицит
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_demand"
          :data-testid="`${dataTestid}-HeadRow-DemandTh`"
        >
          <YTooltip
            class="deficit-material-table__tooltip"
            hint="Потребность по заказам склада"
            position="top-left"
          >
            Потребность...
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_remaining"
          :data-testid="`${dataTestid}-HeadRow-RemainingTh`"
        >
          Остаток
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_taking-account-entity"
          :data-testid="`${dataTestid}-HeadRow-TakingAccountEntityTh`"
        >
          С учетом прихода Сб,Изд,Д
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_status"
          :data-testid="`${dataTestid}-HeadRow-StatusTh`"
        >
          Статус
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_min-remaining"
          :data-testid="`${dataTestid}-HeadRow-MinRemainingTh`"
        >
          Мин. остаток
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_recommended-remaining"
          :data-testid="`${dataTestid}-HeadRow-RecommendedRemainingTh`"
        >
          Рек. остаток
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_quantity"
          :data-testid="`${dataTestid}-HeadRow-QuantityTh`"
        >
          <YTooltip
            class="deficit-material-table__tooltip"
            hint="Кол-во (по ум.=рекомендуемому кол-ву)"
            position="top-left"
          >
            СВОЕ
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_ordered"
          :data-testid="`${dataTestid}-HeadRow-OrderedTh`"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_deficit-with-production"
          :data-testid="`${dataTestid}-HeadRow-DeficitWithProductionTh`"
        >
          <YTooltip
            class="deficit-material-table__tooltip"
            hint="Дефицит с учетом производства"
            position="top-right"
          >
            Дефицит с учетом произв.
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_real-remaining"
          :data-testid="`${dataTestid}-HeadRow-RealRemainingTh`"
        >
          <YTooltip
            class="deficit-material-table__tooltip"
            hint="Реальный остаток с учетом планируемых отгрузок и планируемого производства"
            hint-class="deficit-material-table__hint deficit-material-table__hint_real-remaining"
            position="top-right"
          >
            Реальный остаток...
          </YTooltip>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow class="deficit-material-table__row">
        <!-- checkbox -->
        <YTableTd class="deficit-material-table__td">
          <div class="deficit-material-table__wrapper">
            <YCheckbox class="deficit-material-table__checkbox" size="small" />
          </div>
        </YTableTd>

        <!-- popover -->
        <YTableTd class="deficit-material-table__td">
          <div class="deficit-material-table__wrapper">
            <YPopover class="deficit-material-table__popover" />
          </div>
        </YTableTd>

        <!-- № -->
        <YTableTd class="deficit-material-table__td center"> 1 </YTableTd>

        <!-- Наименование -->
        <YTableTd class="deficit-material-table__td link">
          Наименование
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd class="deficit-material-table__td center">
          01.01.2025
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd class="deficit-material-table__td center">
          01.01.2025
        </YTableTd>

        <!-- ЕИ -->
        <YTableTd class="deficit-material-table__td center"> ЕИ </YTableTd>

        <!-- Дефицит -->
        <YTableTd class="deficit-material-table__td center"> -32 </YTableTd>

        <!-- Потребность по заказам склада -->
        <YTableTd class="deficit-material-table__td center link"> 1 </YTableTd>

        <!-- Остаток -->
        <YTableTd class="deficit-material-table__td center"> 1 </YTableTd>

        <!-- С учетом прихода сб, изд, д -->
        <YTableTd class="deficit-material-table__td center"> 1 </YTableTd>

        <!-- Статус -->
        <YTableTd class="deficit-material-table__td">
          <YBadges
            class="deficit-material-table__badges"
            disabled
            text="test"
            type="red"
          />
        </YTableTd>

        <!-- Минимальный остаток -->
        <YTableTd class="deficit-material-table__td center"> 1 </YTableTd>

        <!-- Рекомендуемый остаток -->
        <YTableTd class="deficit-material-table__td center"> 1 </YTableTd>

        <!-- СВОЕ -->
        <YTableTd class="deficit-material-table__td">
          <YInputNumber
            class="deficit-material-table__input minor"
            size="small"
          />
        </YTableTd>

        <!-- Заказано -->
        <YTableTd class="deficit-material-table__td center"> 1 </YTableTd>

        <!-- Дефицит с учетоим производства -->
        <YTableTd class="deficit-material-table__td center"> -2 </YTableTd>

        <!-- Реальный остаток с учетом планируемых отгрузок и планируемого производства -->
        <YTableTd class="deficit-material-table__td center"> 2 </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { ITableMaterialProps } from '@/components/Sclad/DeficitMaterial/interfaces/interfaces';

defineOptions({
  name: 'DeficitMaterialTable'
});

const props = withDefaults(defineProps<ITableMaterialProps>(), {
  dataTestid: 'DeficitMaterialTable'
});

const state = reactive({});
</script>

<style scoped>
.deficit-material-table {
}
.deficit-material-table__head-row {
}

th.deficit-material-table__th {
  --th-horizontal-padding: 4px;
  line-height: 100%;
  height: 66px;
}
.deficit-material-table__th_checkbox {
  width: 50px;
}

.deficit-material-table__th_popover {
  width: 28px;
}

.deficit-material-table__th_number {
  width: 68px;
}

.deficit-material-table__th_name {
  width: 260px;
}

.deficit-material-table__th_date-urgency,
.deficit-material-table__th_date-shipment,
.deficit-material-table__th_taking-account-entity,
.deficit-material-table__th_ordered {
  width: 100px;
}

.deficit-material-table__th_measurement,
.deficit-material-table__th_quantity {
  width: 80px;
}

.deficit-material-table__th_deficit {
  width: 90px;
}

.deficit-material-table__th_demand {
  width: 88px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.deficit-material-table__th_remaining,
.deficit-material-table__th_min-remaining,
.deficit-material-table__th_recommended-remaining {
  width: 85px;
}

.deficit-material-table__th_status {
  width: 101px;
}

.deficit-material-table__th_deficit-with-production,
.deficit-material-table__th_real-remaining {
  width: 125px;
}

.deficit-material-table__checkbox {
}

.deficit-material-table__row {
}

.deficit-material-table__td {
}

.deficit-material-table__wrapper {
  display: flex;
  justify-content: center;
}

.deficit-material-table__popover {
}

.deficit-material-table__badges {
}

.deficit-material-table__input {
  width: 100%;
}

.deficit-material-table .deficit-material-table__tooltip {
  width: 100%;
}

:global(.deficit-material-table__hint_real-remaining) {
  width: 324px !important;
}
</style>
