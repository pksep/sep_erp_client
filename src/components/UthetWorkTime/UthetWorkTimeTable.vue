<template>
  <YTable class="uthet-work-time-table">
    <template #head>
      <YHeadTableRow class="uthet-work-time-table">
        <YTableTh
          class="uthet-work-time-table__th uthet-work-time-table__cell"
          data-tour-id="UthetWorkTimeTable-Column-Element-1"
          >№</YTableTh
        >

        <YTableTh
          class="uthet-work-time-table__th uthet-work-time-table__cell"
          data-tour-id="UthetWorkTimeTable-Column-UthetworktimeTableHeaders-2"
        >
          {{ $tt('uthetWorkTime.table.headers', 'mounth') }}
        </YTableTh>

        <YTableTh
          class="uthet-work-time-table__th uthet-work-time-table__cell"
          data-tour-id="UthetWorkTimeTable-Column-UthetworktimeTableHeadersCountworkday-3"
        >
          {{ $tt('uthetWorkTime.table.headers.countWorkDay') }}
        </YTableTh>

        <YTableTh
          class="uthet-work-time-table__th uthet-work-time-table__cell"
          data-tour-id="UthetWorkTimeTable-Column-UthetworktimeTableHeadersWorkhours-4"
        >
          {{ $tt('uthetWorkTime.table.headers.workHours') }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(month, idx) in state.months"
        :key="idx"
        class="uthet-work-time-table__row"
      >
        <YTableTd
          class="uthet-work-time-table__td uthet-work-time-table__cell uthet-work-time-table__td_center"
          >{{ idx + 1 }}</YTableTd
        >

        <YTableTd
          class="uthet-work-time-table__td uthet-work-time-table__cell"
          >{{ $tt('months', month) }}</YTableTd
        >

        <YTableTd
          class="uthet-work-time-table__td uthet-work-time-table__cell uthet-work-time-table__td_center"
        >
          21
        </YTableTd>

        <YTableTd class="uthet-work-time-table__td uthet-work-time-table__cell">
          {{ getTimeFromHour(idx + 198) }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { MonthEnum } from '@/utils/enums';
import { reactive } from 'vue';
import { getTimeFromHour } from '@/utils/time';

defineOptions({
  name: 'UthetWorkTimeTable'
});

const state = reactive<{
  months: MonthEnum[];
}>({
  months: Object.values(MonthEnum)
});
</script>

<style scoped>
.uthet-work-time-table__cell {
  height: 40px;
}

.uthet-work-time-table__cell:first-child {
  width: 70px;
}

.uthet-work-time-table__cell:nth-child(2) {
  width: 298px;
}

.uthet-work-time-table__cell:nth-child(3),
.uthet-work-time-table__cell:nth-child(4) {
  width: 200px;
}

.uthet-work-time-table__td_center {
  text-align: center;
}

.uthet-work-time-table__td {
  height: 40px;
}
</style>
