<template>
  <YTableNew class="coming-to-sclad-table">
    <template #head>
      <YHeadTableRowNew class="coming-to-sclad-table__head-row">
        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_popover"
        />

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_number"
        >
          №
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_number-waybill"
        >
          {{ $t('comingToSclad.table.headers.numberWaybill') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_date-arrival"
        >
          {{ $t('comingToSclad.table.headers.dateArrival') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_number-order"
        >
          {{ $t('comingToSclad.table.headers.numberOrder') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_provider"
        >
          {{ $t('comingToSclad.table.headers.provider') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_cause"
        >
          {{ $t('comingToSclad.table.headers.cause') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_sum"
        >
          {{ $t('comingToSclad.table.headers.sum') }}
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #body>
      <YTableRowNew class="coming-to-sclad-table__row">
        <YTableTd class="coming-to-sclad-table__td">
          <div class="coming-to-sclad-table__wrapper">
            <YPopover
              class="coming-to-sclad-table__popover"
              :tooltip="$t('comingToSclad.table.tooltip.popover')"
            />
          </div>
        </YTableTd>

        <YTableTd class="coming-to-sclad-table__td"></YTableTd>

        <YTableTd class="coming-to-sclad-table__td"></YTableTd>

        <YTableTd class="coming-to-sclad-table__td"></YTableTd>

        <YTableTd class="coming-to-sclad-table__td"></YTableTd>

        <YTableTd class="coming-to-sclad-table__td"></YTableTd>

        <YTableTd class="coming-to-sclad-table__td"></YTableTd>

        <YTableTd class="coming-to-sclad-table__td"></YTableTd>
      </YTableRowNew>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
defineOptions({
  name: 'ComingToScladTable'
});
</script>

<style scoped>
.coming-to-sclad-table {
}
.coming-to-sclad-table__head-row {
}

.coming-to-sclad-table__th {
}

.coming-to-sclad-table__wrapper {
  display: flex;
  justify-content: center;
}

.coming-to-sclad-table__row {
}

.coming-to-sclad-table__td {
  --td-vertical-padding: 11.5px;
}

.coming-to-sclad-table__th_popover {
  width: 28px;
}

.coming-to-sclad-table__th_number {
  width: 65px;
}

.coming-to-sclad-table__th_number-waybill {
  width: 200px;
}

.coming-to-sclad-table__th_date-arrival {
  width: 120px;
}

.coming-to-sclad-table__th_number-order {
  width: 200px;
}

.coming-to-sclad-table__th_provider {
  width: 146px;
}

.coming-to-sclad-table__th_cause {
  width: 352px;
}

.coming-to-sclad-table__th_sum {
  width: 120px;
}
</style>
