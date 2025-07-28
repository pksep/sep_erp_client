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
          {{ idx + 1 }}
        </YTableTd>

        <YTableTd class="expenditures-complectation-table__td">
          {{ item.designation || '-' }}
        </YTableTd>

        <YTableTd class="expenditures-complectation-table__td">
          <div class="expenditures-complectation-table__name-wrapper">
            <div class="expenditures-complectation-table__name">
              {{ item.name }}
            </div>

            <div class="expenditures-complectation-table__icons">
              <AlertTriangle v-if="item?.attention" :text="item?.description" />

              <DiscontinuedIcon v-if="item.discontinued" />
            </div>
          </div>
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
import AlertTriangle from '@/UI/AlertTriangle.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';

defineOptions({
  name: 'ExpendituresComplectationTable'
});

defineProps<IExpendituresComplectationProps>();
</script>

<style scoped>
th.expenditures-complectation-table__th {
  line-height: 100%;
  height: 66px;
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

.expenditures-complectation-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
  --td-vertical-padding: 10.5px;
}
</style>
