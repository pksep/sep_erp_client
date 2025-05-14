<template>
  <YTableNew class="dificit-izd-table">
    <template #head>
      <YHeadTableRowNew class="dificit-izd-table__head-row">
        <YTableTh class="dificit-izd-table__th">
          <div class="dificit-izd-table__wrapper">
            <YCheckbox size="small" class="dificit-izd-table__checkbox" />
          </div>
        </YTableTh>

        <YTableTh class="dificit-izd-table__th" />

        <YTableTh class="dificit-izd-table__th">№</YTableTh>

        <YTableTh class="dificit-izd-table__th">{{
          $t('deficit.izd.table.headers.designation')
        }}</YTableTh>

        <YTableTh class="dificit-izd-table__th">{{
          $t('deficit.izd.table.headers.article')
        }}</YTableTh>

        <YTableTh class="dificit-izd-table__th">
          {{ $t('deficit.izd.table.headers.name') }}
        </YTableTh>

        <YTableTh class="dificit-izd-table__th">
          {{ $t('deficit.izd.table.headers.dateUrgency') }}
        </YTableTh>

        <YTableTh class="dificit-izd-table__th">
          {{ $t('deficit.izd.table.headers.datePlane') }}
        </YTableTh>

        <YTableTh class="dificit-izd-table__th">
          {{ $t('deficit.izd.table.headers.deficit') }}
        </YTableTh>

        <YTableTh class="dificit-izd-table__th">
          <YTooltip
            class="dificit-izd-table__tooltip"
            position="top-left"
            :hint="$t('deficit.izd.table.tooltip.orderDemand')"
          >
            {{ $t('deficit.izd.table.headers.orderDemand') }}
          </YTooltip>
        </YTableTh>

        <YTableTh class="dificit-izd-table__th">
          {{ $t('deficit.izd.table.headers.balance') }}
        </YTableTh>

        <YTableTh class="dificit-izd-table__th">
          {{ $t('deficit.izd.table.headers.status') }}
        </YTableTh>

        <YTableTh class="dificit-izd-table__th">
          <YTooltip
            class="dificit-izd-table__tooltip"
            position="top-left"
            :hint="$t('deficit.izd.table.tooltip.minBalance')"
          >
            {{ $t('deficit.izd.table.headers.minBalance') }}
          </YTooltip>
        </YTableTh>

        <YTableTh class="dificit-izd-table__th">
          <YTooltip
            class="dificit-izd-table__tooltip"
            position="top-left"
            :hint="$t('deficit.izd.table.tooltip.recommendedBalance')"
          >
            {{ $t('deficit.izd.table.headers.recommendedBalance') }}
          </YTooltip>
        </YTableTh>

        <YTableTh class="dificit-izd-table__th">
          {{ $t('deficit.izd.table.headers.standartTimePerUnit') }}
        </YTableTh>

        <YTableTh class="dificit-izd-table__th">
          <YTooltip
            class="dificit-izd-table__tooltip"
            position="top-left"
            :hint="$t('deficit.izd.table.tooltip.count')"
          >
            {{ $t('deficit.izd.table.headers.count') }}
          </YTooltip>
        </YTableTh>

        <YTableTh class="dificit-izd-table__th">
          {{ $t('deficit.izd.table.headers.orderFromProduction') }}
        </YTableTh>

        <YTableTh class="dificit-izd-table__th">
          <YTooltip
            class="dificit-izd-table__tooltip"
            position="top-right"
            :hint="$t('deficit.izd.table.tooltip.realBalance')"
          >
            {{ $t('deficit.izd.table.headers.realBalance') }}
          </YTooltip>
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        :placeholder="$t('deficit.izd.table.search.placeholder')"
        class="dificit-izd-table__search"
        v-model="state.seartchString"
      />
    </template>

    <template #body>
      <YTableRowNew class="dificit-izd-table__row">
        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>

        <YTableTd class="dificit-izd-table__td"></YTableTd>
      </YTableRowNew>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import { IDeficitIzdTableEmit } from '@/components/Sclad/DeficitIzd/interface/interface';
import { debounce } from 'lodash';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'DeficitIzdTable'
});

const emit = defineEmits<IDeficitIzdTableEmit>();

const state = reactive<{
  seartchString: string;
}>({
  seartchString: ''
});

watch(
  () => state.seartchString,
  () => {
    handleSearch();
  }
);

const handleSearch = debounce(() => {
  emit('unmount-search', state.seartchString);
}, 300);
</script>

<style scoped>
.dificit-izd-table {
}
.dificit-izd-table__th:nth-child(1) {
  width: 50px;
}

.dificit-izd-table__th:nth-child(2) {
  width: 28px;
}

.dificit-izd-table__th:nth-child(3) {
  width: 68px;
}

.dificit-izd-table__th:nth-child(4) {
  width: 140px;
}

.dificit-izd-table__th:nth-child(5) {
  width: 101px;
}

.dificit-izd-table__th:nth-child(6) {
  width: 260px;
}

.dificit-izd-table__th:nth-child(7),
.dificit-izd-table__th:nth-child(8) {
  width: 100px;
}

.dificit-izd-table__th:nth-child(9) {
  width: 90px;
}

.dificit-izd-table__th:nth-child(10) {
  width: 88px;
}

.dificit-izd-table__th:nth-child(11) {
  width: 85px;
}

.dificit-izd-table__th:nth-child(12) {
  width: 101px;
}

.dificit-izd-table__th:nth-child(13),
.dificit-izd-table__th:nth-child(14) {
  width: 85px;
}

.dificit-izd-table__th:nth-child(15) {
  width: 145px;
}

.dificit-izd-table__th:nth-child(16) {
  width: 80px;
}

.dificit-izd-table__th:nth-child(17),
.dificit-izd-table__th:nth-child(18) {
  width: 125px;
}

.dificit-izd-table__head-row {
}

th.dificit-izd-table__th {
  line-height: 100%;
  height: 66px;
  --th-horizontal-padding: 8px;
}

th.dificit-izd-table__th:nth-child(10) {
}

div.dificit-izd-table__tooltip {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  width: 100%;
  hyphens: auto;
}

.dificit-izd-table__wrapper {
  display: flex;
  justify-content: center;
}

.dificit-izd-table__checkbox {
}

.dificit-izd-table__search {
}

.dificit-izd-table__row {
}

.dificit-izd-table__td {
}
</style>
