<template>
  <YTable
    ref="table"
    class="table-production-result-work"
    :data-testid
    :is-error="props.isFetchError"
    @error-handler="unmountRefresh"
  >
    <template #colspan>
      <col style="width: 70px" />
      <col style="width: 80px" />
      <col style="width: 170px" />
      <col style="width: 90px" />
      <col style="width: 90px" />
      <col style="width: 110px" />
    </template>
    <template #head>
      <YHeadTableRow
        class="table-production-result-work__head-row"
        :data-testid="`${dataTestid}-HeadRow}`"
      >
        <YTableTh
          class="table-production-result-work__th"
          data-excel-column="number"
          data-tour-id="ResultsTable-Th-Number"
          :class="{ 'selected-th': props.selectedColumns?.has('number') }"
          :data-testid="`${dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th"
          data-excel-column="tabel"
          data-tour-id="ResultsTable-Th-Tabel"
          :class="{ 'selected-th': props.selectedColumns?.has('tabel') }"
          :data-testid="`${dataTestid}-HeadRow-Tabel`"
        >
          Табель
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th"
          data-excel-column="name"
          data-tour-id="ResultsTable-Th-Name"
          :class="{ 'selected-th': props.selectedColumns?.has('name') }"
          :data-testid="`${dataTestid}-HeadRow-Name`"
        >
          ФИО
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th"
          data-excel-column="positions"
          data-tour-id="ResultsTable-Th-CountPos"
          :class="{ 'selected-th': props.selectedColumns?.has('positions') }"
          :data-testid="`${dataTestid}-HeadRow-CountPosition`"
        >
          Кол-во позиций
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th"
          data-excel-column="entities"
          data-tour-id="ResultsTable-Th-CountEntity"
          :class="{ 'selected-th': props.selectedColumns?.has('entities') }"
          :data-testid="`${dataTestid}-HeadRow-CountEntity`"
        >
          Кол-во сущностей
        </YTableTh>

        <YTableTh
          class="table-production-result-work__th"
          data-excel-column="time"
          data-tour-id="ResultsTable-Th-Time"
          :class="{ 'selected-th': props.selectedColumns?.has('time') }"
          :data-testid="`${dataTestid}-HeadRow-ExecutionTime`"
        >
          Затраченное время ч/мин
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in props.items"
        :key="item.id"
        class="table-production-result-work__row"
        :data-testid="`${dataTestid}-Row${item.id}`"
        @dblclick="handleDoubleClickRow(item.id)"
      >
        <!-- № -->
        <YTableTd
          class="center"
          :data-testid="`${dataTestid}-Row${item.id}-Number`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <!-- Табель -->
        <YTableTd
          class="center"
          :data-testid="`${dataTestid}-Row${item.id}-Tabel`"
        >
          {{ item.tabel }}
        </YTableTd>

        <!-- ФИО -->
        <YTableTd
          class="center"
          :data-testid="`${dataTestid}-Row${item.id}-Name`"
        >
          {{ item.name }}
        </YTableTd>

        <!-- Кол-во позиций -->
        <YTableTd
          class="center"
          :data-testid="`${dataTestid}-Row${item.id}-CountPosition`"
        >
          {{ item.countPosition }}
        </YTableTd>

        <!-- Кол-во сущностей -->
        <YTableTd
          class="center"
          :data-testid="`${dataTestid}-Row${item.id}-CountEntity`"
        >
          {{ item.countEntity }}
        </YTableTd>

        <!-- Затраченное время -->

        <YTableTd
          class="center"
          :data-testid="`${dataTestid}-Row${item.id}-ExecutionTime`"
        >
          {{ getTimeFromMinute(item.executionTime, true) }}
        </YTableTd>
      </YTableRow>

      <YTableRow
        class="result-row static"
        :data-testid="`${dataTestid}-Row-Result`"
      >
        <YTableTd
          class="result-row-title"
          colspan="5"
          :data-testid="`${dataTestid}-Row-Result`"
          >Итого:</YTableTd
        >

        <YTableTd
          class="result-work__td result-work__td_all-time center"
          data-testid="ResultWork-TbodyRowTotal-AllTime"
        >
          {{ getTimeFromMinute(totalTimeMinutes, true) }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  ITableProductionResultWorkEmit,
  ITableProductionResultWorkProps
} from '@/components/Production/interface';
import { openInNewTab } from '@pksep/zod-shared';
import { Table } from '@pksep/yui';
import { computed, useTemplateRef, watch } from 'vue';
import { useRouter } from 'vue-router';
import { getTimeFromMinute } from '@/utils/time';

defineOptions({
  name: 'TableProductionResultWork'
});

const router = useRouter();

const props = withDefaults(defineProps<ITableProductionResultWorkProps>(), {
  dataTestid: 'TableProductionResultWork',
  isFetchError: false
});
const emit = defineEmits<ITableProductionResultWorkEmit>();

/**
 * Передает запрос повторной загрузки таблицы результатов работ.
 */
const unmountRefresh = (): void => {
  // Родитель повторяет запрос с текущими датами и подразделением.
  emit('unmount-refresh');
};

const totalTimeMinutes = computed(() =>
  props.items.reduce((acc, item) => {
    return acc + item.executionTime;
  }, 0)
);

const table = useTemplateRef<InstanceType<typeof Table>>('table');

watch(
  () => props.items,
  () => {
    if (table.value) {
      table.value.scrollToTop();
    }
  },
  {
    deep: true
  }
);

const handleDoubleClickRow = (userId: number): void => {
  const startDate =
    props?.range?.start === null ? null : props?.range?.start?.toString();
  const endDate =
    props?.range?.end === null ? null : props?.range?.end?.toString();

  const route = router.resolve({
    name: 'resultwork',
    query: {
      responsibleUserIds: [userId],
      startDate,
      endDate
    }
  });

  openInNewTab(route.href);
};
</script>

<style scoped>
th.table-production-result-work__th {
  --th-horizontal-padding: 4px;
  height: 66px;
  hyphens: auto;
  overflow-wrap: anywhere;
}
.result-row {
  position: sticky;
  bottom: 0;
  background-color: var(--surface-overlay);

  & .result-row-title {
    color: var(--text-primary);
    font-weight: 700;
  }
}

.table-production-result-work td {
  height: 40px;
}

@media print {
  .result-row {
    position: static;
  }
}

th.selected-th {
  background-color: var(--table-surface-accent);
}
</style>
