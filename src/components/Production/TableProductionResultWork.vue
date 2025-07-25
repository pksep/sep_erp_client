<template>
  <YTable class="table-production-result-work" :data-testid>
    <template #head>
      <YHeadTableRow
        class="table-production-result-work__head-row"
        :data-testid="`${dataTestid}-HeadRow}`"
      >
        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_number"
          :data-testid="`${dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_tabel"
          :data-testid="`${dataTestid}-HeadRow-Tabel`"
        >
          Табель
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_name"
          :data-testid="`${dataTestid}-HeadRow-Name`"
        >
          ФИО
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_count-position"
          :data-testid="`${dataTestid}-HeadRow-CountPosition`"
        >
          Кол-во позиций
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_count-entity"
          :data-testid="`${dataTestid}-HeadRow-CountEntity`"
        >
          Кол-во сущностей
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th table-production-result-work__th_execution-time"
          :data-testid="`${dataTestid}-HeadRow-ExecutionTime`"
        >
          Затраченное время ч/мин
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in items"
        class="table-production-result-work__row"
        :key="item.id"
        :data-testid="`${dataTestid}-Row${item.id}`"
      >
        <!-- № -->
        <YTableTd
          class="table-production-result-work__td"
          :data-testid="`${dataTestid}-Row${item.id}-Number`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <!-- Табель -->
        <YTableTd
          class="table-production-result-work__td"
          :data-testid="`${dataTestid}-Row${item.id}-Tabel`"
        >
          {{ item.tabel }}
        </YTableTd>

        <!-- ФИО -->
        <YTableTd
          class="table-production-result-work__td"
          :data-testid="`${dataTestid}-Row${item.id}-Name`"
        >
          {{ item.name }}
        </YTableTd>

        <!-- Кол-во позиций -->
        <YTableTd
          class="table-production-result-work__td"
          :data-testid="`${dataTestid}-Row${item.id}-CountPosition`"
        >
          {{ item.countPosition }}
        </YTableTd>

        <!-- Кол-во сущностей -->
        <YTableTd
          class="table-production-result-work__td"
          :data-testid="`${dataTestid}-Row${item.id}-CountEntity`"
        >
          {{ item.countEntity }}
        </YTableTd>

        <!-- Затраченное время -->
        <YTableTd
          class="table-production-result-work__td"
          :data-testid="`${dataTestid}-Row${item.id}-ExecutionTime`"
        >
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

withDefaults(defineProps<ITableProductionResultWorkProps>(), {
  dataTestid: 'TableProductionResultWork'
});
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
