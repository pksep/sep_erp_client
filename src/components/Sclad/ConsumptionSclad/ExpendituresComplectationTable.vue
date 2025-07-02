<template>
  <YTable class="expenditures-complectation-table">
    <template #head>
      <YHeadTableRow class="expenditures-complectation-table__head-row">
        <YTableTh
          class="expenditures-complectation-table__th expenditures-complectation-table__th_number"
        >
          №
        </YTableTh>

        <YTableTh
          class="expenditures-complectation-table__th expenditures-complectation-table__th_designation"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="expenditures-complectation-table__th expenditures-complectation-table__th_name"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="expenditures-complectation-table__th expenditures-complectation-table__th_count"
        >
          Кол-во
        </YTableTh>

        <YTableTh
          class="expenditures-complectation-table__th expenditures-complectation-table__th_price"
        >
          Стоимость
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in items"
        :key="idx"
        class="expenditures-complectation-table__row"
      >
        <YTableTd class="expenditures-complectation-table__td center">
          {{ item }}
        </YTableTd>

        <YTableTd class="expenditures-complectation-table__td center">
          {{ item.designation || '-' }}
        </YTableTd>

        <YTableTd class="expenditures-complectation-table__td center">
          {{ item.name }}
        </YTableTd>

        <YTableTd class="expenditures-complectation-table__td center">
          {{ item.count }}
        </YTableTd>

        <YTableTd class="expenditures-complectation-table__td center">
          {{ item.price }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { IExpendituresComplectationProps } from '@/components/Sclad/ConsumptionSclad/interfaces/interfaces';

defineOptions({
  name: 'ExpendituresComplectationTable'
});

defineProps<IExpendituresComplectationProps>();
</script>

<style scoped>
.expenditures-complectation-table {
}
.expenditures-complectation-table__head-row {
}

.expenditures-complectation-table__th {
}
.expenditures-complectation-table__th_number {
  width: 50px;
}

.expenditures-complectation-table__th_designation {
  width: 130px;
}

.expenditures-complectation-table__th_name {
  width: 310px;
}

.expenditures-complectation-table__th_count {
  width: 75px;
}

.expenditures-complectation-table__th_price {
  width: 93px;
}

.expenditures-complectation-table__row {
}

.expenditures-complectation-table__td {
}
</style>
