<template>
  <YTable class="table-pt-by-entity">
    <!-- <template #colspan>
      <col class="table-pt-by-entity__col table-pt-by-entity__col_number" />

      <col class="table-pt-by-entity__col table-pt-by-entity__col_pt-number" />

      <col class="table-pt-by-entity__col table-pt-by-entity__col_start-time" />

      <col
        class="table-pt-by-entity__col table-pt-by-entity__col_execution-date"
      />

      <col class="table-pt-by-entity__col table-pt-by-entity__col_type" />

      <col class="table-pt-by-entity__col table-pt-by-entity__col_name" />

      <col
        class="table-pt-by-entity__col table-pt-by-entity__col_designation"
      />

      <col class="table-pt-by-entity__col table-pt-by-entity__col_demand" />

      <col class="table-pt-by-entity__col table-pt-by-entity__col_deficit" />
    </template> -->

    <template #head>
      <YHeadTableRow class="table-pt-by-entity__head-row">
        <YTableTh class="table-pt-by-entity__th table-pt-by-entity__th_number">
          №
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_pt-number"
        >
          Номер ПЗ
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_start-time"
        >
          Начало работ
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_execution-date"
        >
          Дата выполнения
        </YTableTh>

        <YTableTh class="table-pt-by-entity__th table-pt-by-entity__th_type">
          Тип
        </YTableTh>

        <YTableTh class="table-pt-by-entity__th table-pt-by-entity__th_name">
          Наименование
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_designation"
        >
          Обозначение
        </YTableTh>

        <YTableTh class="table-pt-by-entity__th table-pt-by-entity__th_demand">
          Потребность по ПЗ
        </YTableTh>

        <YTableTh class="table-pt-by-entity__th table-pt-by-entity__th_deficit">
          Дефицит по ПЗ
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-for="(task, idx) of tasks" :key="task.id">
        <YTableRow class="table-pt-by-entity__row table-pt-by-entity__row_pt">
          <!-- № -->
          <YTableTd
            class="table-pt-by-entity__td center"
            :rowspan="task.items.length + 1 || 2"
          >
            {{ idx + 1 }}
          </YTableTd>

          <!-- Номер ПЗ -->
          <YTableTd
            class="table-pt-by-entity__td center"
            :rowspan="task.items.length + 1 || 2"
          >
            {{ task.id }}
          </YTableTd>

          <!-- Начало работ -->
          <YTableTd
            class="table-pt-by-entity__td center"
            :rowspan="task.items.length + 1 || 2"
          >
            {{ dateToFormat(task.startTime) }}
          </YTableTd>

          <!-- Дата выполнения -->
          <YTableTd
            class="table-pt-by-entity__td center"
            :rowspan="task.items.length + 1 || 2"
          >
            {{ dateToFormat(task.dateExecution) }}
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-for="item in task.items"
          class="table-pt-by-entity__row table-pt-by-entity__row_entity"
          :key="`${task.id}-${item.id}`"
        >
          <!-- Тип -->
          <YTableTd class="table-pt-by-entity__td">
            {{ item.type }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd class="table-pt-by-entity__td">
            <TableNameCell class="table-pt-by-entity__name-cell">
              {{ item.name }}
            </TableNameCell>
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd class="table-pt-by-entity__td">
            {{ item.designation }}
          </YTableTd>

          <!-- Потребность по ПЗ -->
          <YTableTd class="table-pt-by-entity__td center">
            {{ item.demand }}
          </YTableTd>

          <!-- Дефицит по ПЗ -->
          <YTableTd
            class="table-pt-by-entity__td center"
            :class="{
              'table-pt-by-entity__td_deficit': item.deficit < 0
            }"
          >
            {{ item.deficit }}
          </YTableTd>
        </YTableRow>
      </template>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ITablePTByEntityProps } from '@/components/ProductionTask/interface';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { dateToFormat } from '@pksep/zod-shared';

defineOptions({
  name: 'TablePTByEntity'
});

withDefaults(defineProps<ITablePTByEntityProps>(), {
  dataTestid: 'TablePTByEntity'
});
</script>

<style scoped>
.table-pt-by-entity {
}
.table-pt-by-entity__head-row {
}

th.table-pt-by-entity__th {
  --th-horizontal-padding: 5px;
  line-height: 100%;
  hyphens: auto;
  height: 66px;
}
.table-pt-by-entity__th_number,
.table-pt-by-entity__th_type {
  width: 60px;
}

.table-pt-by-entity__th_pt-number,
.table-pt-by-entity__th_start-time,
.table-pt-by-entity__th_demand {
  width: 100px;
}

.table-pt-by-entity__th_execution-date {
  width: 110px;
}

.table-pt-by-entity__th_name {
  width: 160px;
}

.table-pt-by-entity__th_designation {
  width: 120px;
}

.table-pt-by-entity__th_deficit {
  width: 80px;
}

.table-pt-by-entity__row_pt:first-child:has(+ .table-pt-by-entity__row_entity)
  + .table-pt-by-entity__row_entity
  .table-pt-by-entity__td {
  border-top: 0.5px transparent solid;
}

.table-pt-by-entity__row_entity .table-pt-by-entity__td:first-child {
  border-left: 0.5px var(--border-grey) solid;
}

.table-pt-by-entity__row_entity:last-child .table-pt-by-entity__td {
  border-bottom: 0.5px transparent solid;
}

.table-pt-by-entity__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.table-pt-by-entity__td_deficit {
  color: var(--red6);
}
</style>
