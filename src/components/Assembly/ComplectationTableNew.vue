<template>
  <YTable class="complectation-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="complectation-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="complectation-table__th complectation-table__th_image"
          :data-testid="`${dataTestid}-HeadRow-ThImage`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_designation"
          :data-testid="`${dataTestid}-HeadRow-ThDesignation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_name"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_percent"
          :data-testid="`${dataTestid}-HeadRow-ThPercent`"
        >
          Процент выполнения
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_measure"
          :data-testid="`${dataTestid}-HeadRow-ThMeasure`"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_operation"
          :data-testid="`${dataTestid}-HeadRow-ThOperation`"
        >
          Операции
        </YTableTh>

        <YTableTh
          v-if="type === IzdType.material"
          class="complectation-table__th complectation-table__th_calc-date-supply"
          :data-testid="`${dataTestid}-HeadRow-ThCalcDateSupply`"
        >
          Расчётная дата поставки
        </YTableTh>

        <YTableTh
          v-if="type === IzdType.cbed || type === IzdType.detal"
          class="complectation-table__th complectation-table__th_calc-date-prepare"
          :data-testid="`${dataTestid}-HeadRow-ThCalcDatePrepare`"
        >
          Расчётная дата изготовления
        </YTableTh>

        <YTableTh
          v-if="type === IzdType.cbed"
          class="complectation-table__th complectation-table__th_calc-date-complect"
          :data-testid="`${dataTestid}-HeadRow-ThCalcDateComplect`"
        >
          Расчётная дата комплектации
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_count-per-sb"
          :data-testid="`${dataTestid}-HeadRow-ThCountPerSb`"
        >
          Кол-во на 1 СБ
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_free-count"
          :data-testid="`${dataTestid}-HeadRow-ThFreeCount`"
        >
          Свободное кол-во
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_demand-by-pt"
          :data-testid="`${dataTestid}-HeadRow-ThDemandByPt`"
        >
          Потребность по ПЗ
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_deficit-by-pt"
          :data-testid="`${dataTestid}-HeadRow-ThDeficitByPt`"
        >
          Дефицит по ПЗ
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_demand-by-sclad"
          :data-testid="`${dataTestid}-HeadRow-ThDemandBySclad`"
        >
          Потребность по заказам склада
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_total-deficit"
          :data-testid="`${dataTestid}-HeadRow-ThTotalDeficit`"
        >
          Дефицит всего
        </YTableTh>

        <YTableTh
          class="complectation-table__th complectation-table__th_demand-by-shipment"
          :data-testid="`${dataTestid}-HeadRow-ThDemandByShipment`"
        >
          Потребность по заказам покупателя
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow class="complectation-table__row">
        <!-- Изображение -->
        <YTableTd class="complectation-table__td"> 1 </YTableTd>

        <!-- Обозначение -->
        <YTableTd class="complectation-table__td"> 1 </YTableTd>

        <!-- Наименование -->
        <YTableTd class="complectation-table__td"> 1 </YTableTd>

        <!-- Процент выполнения -->
        <YTableTd class="complectation-table__td"> 1 </YTableTd>

        <!-- ЕИ -->
        <YTableTd class="complectation-table__td"> 1 </YTableTd>

        <!-- Операции -->
        <YTableTd class="complectation-table__td"> 1 </YTableTd>

        <!-- Расчётная дата поставки -->
        <YTableTd
          v-if="type === IzdType.material"
          class="complectation-table__td"
        >
          1
        </YTableTd>

        <!-- Расчётная дата изготовления -->
        <YTableTd
          v-if="type === IzdType.cbed || type === IzdType.detal"
          class="complectation-table__td"
        >
          1
        </YTableTd>

        <!-- Расчётная дата комплектации -->
        <YTableTd v-if="type === IzdType.cbed" class="complectation-table__td">
          1
        </YTableTd>

        <!-- Кол-во на 1 СБ -->
        <YTableTd class="complectation-table__td"> 1 </YTableTd>

        <!-- Свободное кол-во -->
        <YTableTd class="complectation-table__td"> 1 </YTableTd>

        <!-- Потребность по ПЗ -->
        <YTableTd class="complectation-table__td"> 1 </YTableTd>

        <!-- Дефицит по ПЗ -->
        <YTableTd class="complectation-table__td"> 1 </YTableTd>

        <!-- Потребность по заказам склада -->
        <YTableTd class="complectation-table__td"> 1 </YTableTd>

        <!-- Дефицит всего -->
        <YTableTd class="complectation-table__td"> 1 </YTableTd>

        <!-- Потребность по заказам покупателя -->
        <YTableTd class="complectation-table__td"> 1 </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ICOmplectationTableNewProps } from '@/components/Assembly/interfaces/interfaces';
import { IzdType } from '@pksep/zod-shared';

defineOptions({
  name: 'ComplectationTableNew'
});

withDefaults(defineProps<ICOmplectationTableNewProps>(), {
  dataTestid: 'ComplectationTableNew'
});
</script>

<style scoped></style>
