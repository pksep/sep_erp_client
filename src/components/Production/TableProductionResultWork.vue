<template>
  <YTable class="table-production-result-work">
    <template #head>
      <YHeadTableRow class="table-production-result-work__head-row">
        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_number"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_tabel"
        >
          Табель
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_name"
        >
          ФИО
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_count-position"
        >
          Кол-во позиций
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_count-entity"
        >
          Кол-во сущностей
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_execution-time"
        >
          Затраченное время ч/мин
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        class="table-production-result-work__row"
        v-for="(item, idx) in items"
        :key="item.id"
      >
        <!-- № -->
        <YTableTd class="table-production-result-work__td">
          {{ idx + 1 }}
        </YTableTd>

        <!-- Табель -->
        <YTableTd class="table-production-result-work__td">
          {{ item.tabel }}
        </YTableTd>

        <!-- ФИО -->
        <YTableTd class="table-production-result-work__td">
          {{ item.name }}
        </YTableTd>

        <!-- Кол-во позиций -->
        <YTableTd class="table-production-result-work__td">
          {{ item.countPosition }}
        </YTableTd>

        <!-- Кол-во сущностей -->
        <YTableTd class="table-production-result-work__td">
          {{ item.countEntity }}
        </YTableTd>

        <!-- Затраченное время -->
        <YTableTd class="table-production-result-work__td">
          {{ item.executionTime }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ITableProductionResultWorkProps } from '@/components/Production/interface';

defineOptions({
  name: 'TableProductionResultWork'
});

defineProps<ITableProductionResultWorkProps>();
</script>

<style scoped>
.table-production-result-work {
}
.table-production-result-work__head-row {
}

th.table-production-result-work__th {
  --th-horizontal-padding: 2px;
  height: 66px;
  line-height: 100%;
}
.table-production-result-work__th_number {
  width: 70px;
}

.table-production-result-work__th_tabel {
  width: 80px;
}

.table-production-result-work__th_name {
  width: 170px;
}

.table-production-result-work__th_count-position,
.table-production-result-work__th_count-entity {
  width: 100px;
}

.table-production-result-work__th_execution-time {
  width: 130px;
}

.table-production-result-work__row {
}

.table-production-result-work__td {
}
</style>
