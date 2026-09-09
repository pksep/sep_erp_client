<template>
  <YTable
    class="users-work-table"
    :data-tour-id="props.dataTourId"
    :is-error="props.isFetchError"
    @error-handler="unmountRefresh"
    @unmount-scroll="handleScroll"
  >
    <template #colspan>
      <col class="users-work-table__col" />

      <col class="users-work-table__col" />

      <col class="users-work-table__col" />

      <col class="users-work-table__col" />

      <col class="users-work-table__col" />

      <col class="users-work-table__col" />

      <col class="users-work-table__col" />
    </template>

    <template #head>
      <YHeadTableRow class="users-work-table__head-row">
        <YTableTh
          class="users-work-table__th"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-Date` : undefined
          "
          data-tour-id="UsersWorkTable-Column-Data-1"
          >Дата</YTableTh
        >

        <YTableTh
          class="users-work-table__th"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-OrderNumber` : undefined
          "
          data-tour-id="UsersWorkTable-Column-Zakaza-2"
          >№ заказа</YTableTh
        >

        <YTableTh
          class="users-work-table__th"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-Entity` : undefined
          "
          data-tour-id="UsersWorkTable-Column-Izdelie-3"
          >Изделие</YTableTh
        >

        <YTableTh
          class="users-work-table__th"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-Operation` : undefined
          "
          data-tour-id="UsersWorkTable-Column-Operaciya-4"
          >Операция</YTableTh
        >

        <YTableTh
          class="users-work-table__th"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-NormHours` : undefined
          "
          data-tour-id="UsersWorkTable-Column-NormaCh-5"
          >Норма ч.</YTableTh
        >

        <YTableTh
          class="users-work-table__th"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-QuantityHours` : undefined
          "
          data-tour-id="UsersWorkTable-Column-KolVoCh-6"
          >Кол-во, ч.</YTableTh
        >

        <YTableTh
          class="users-work-table__th"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-TotalHours` : undefined
          "
          data-tour-id="UsersWorkTable-Column-ItogoCh-7"
          >Итого, ч.</YTableTh
        >
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-if="props.isLoading">
        <YTableRow
          v-for="row in SKELETON_ROWS_COUNT"
          :key="row"
          class="users-work-table__row"
          :data-testid="`${props.dataTestid}-SkeletonRow-${row}`"
        >
          <YTableTd
            v-for="column in USERS_WORK_TABLE_COLUMNS_COUNT"
            :key="column"
            class="users-work-table__td"
            :data-testid="`${props.dataTestid}-SkeletonRow-${row}-Cell-${column}`"
          >
            <YSkeleton class="users-work-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="result in props.results"
          :key="result.id"
          class="users-work-table__row"
        >
          <YTableTd class="users-work-table__td">
            {{ getLocalDate(result.date_build, '-') }}
          </YTableTd>

          <YTableTd class="users-work-table__td">
            {{ result.metalloworking?.number_order }}
          </YTableTd>

          <YTableTd class="users-work-table__td">
            {{ result.entity?.name }}
          </YTableTd>

          <YTableTd class="users-work-table__td">
            {{ result.operation?.full_name }}
          </YTableTd>

          <YTableTd class="users-work-table__td">{{
            getNormalHourse(result)
          }}</YTableTd>

          <YTableTd class="users-work-table__td">
            {{ result.quantity_shipped }}
          </YTableTd>

          <YTableTd class="users-work-table__td">
            {{ getNormalHourse(result) + result.quantity_shipped }}
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow
        v-if="props.isPaginating && !props.isLoading"
        class="users-work-table__row"
        :data-testid="`${props.dataTestid}-PaginationSkeletonRow`"
      >
        <YTableTd
          v-for="column in USERS_WORK_TABLE_COLUMNS_COUNT"
          :key="column"
          class="users-work-table__td"
          :data-testid="`${props.dataTestid}-PaginationSkeletonCell-${column}`"
        >
          <YSkeleton class="users-work-table__skeleton" />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IUsersWorkTableEmit,
  IUsersWorkTableProps
} from '@/components/Users/interfaces/interfaces';
import { IMarkResult } from '@/stores/interfaces/mark/interfaces';
import { getLocalDate } from '@/utils/date/date-to-locale';

defineOptions({
  name: 'UsersWorkTable'
});
const props = withDefaults(defineProps<IUsersWorkTableProps>(), {
  results: () => [],
  dataTestid: 'UsersWorkTable',
  isLoading: false,
  isPaginating: false,
  isFetchError: false
});
const emit = defineEmits<IUsersWorkTableEmit>();
const SKELETON_ROWS_COUNT = 25;
const USERS_WORK_TABLE_COLUMNS_COUNT = 7;

const getNormalHourse = (result: IMarkResult): number => {
  if (result.operation_execution_time) {
    const { mainTime, helperTime, preTime } = result.operation_execution_time;
    return preTime + (mainTime + helperTime);
  }
  return 0;
};

const handleScroll = (e: Event): void => {
  emit('unmount-scroll', e);
};

/**
 * Передает запрос повторной загрузки владельцу данных таблицы работ.
 */
const unmountRefresh = (): void => {
  // Composable повторяет текущую страницу с сохраненными фильтрами периода.
  emit('unmount-refresh');
};
</script>

<style scoped>
.users-work-table {
  height: 426px;
}

.users-work-table__col:first-child,
.users-work-table__col:nth-child(2) {
  width: 120px;
}

.users-work-table__col:nth-child(3) {
  width: 285px;
}

.users-work-table__col:nth-child(4) {
  width: 190px;
}

.users-work-table__col:nth-child(5),
.users-work-table__col:nth-child(6),
.users-work-table__col:nth-child(7) {
  width: 90px;
}

.users-work-table__th {
  --th-horizontal-padding: 2px;
  --th-vertical-padding: 26px;
}

.users-work-table__th,
.users-work-table__td {
  word-break: break-all;
}

.users-work-table__skeleton {
  min-height: 1lh;
}

.users-work-table__td {
  height: 40px;
}
</style>
