<template>
  <YTable class="table-zag-material">
    <template #body>
      <YTableRow class="table-zag-material__row">
        <YTableTh class="table-zat-materila__th">
          <div class="table-zag-material__wrapper">м2</div>
        </YTableTh>

        <YTableTd class="table-zag-material__td">
          {{ props.square }}
        </YTableTd>
      </YTableRow>

      <YTableRow class="table-zag-material__row">
        <YTableTh class="table-zat-materila__th">
          <div class="table-zag-material__wrapper">кг</div>
        </YTableTh>

        <YTableTd class="table-zag-material__td">
          {{ props.mass }}
        </YTableTd>
      </YTableRow>

      <YTableRow class="table-zag-material__row">
        <YTableTh class="table-zat-materila__th">
          <div class="table-zag-material__wrapper">м</div>
        </YTableTh>

        <YTableTd class="table-zag-material__td">
          {{ props.len }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ITableZagMaterialProps } from '@/components/Metalloworking/interfaces/interfaces';

const props = withDefaults(defineProps<ITableZagMaterialProps>(), {
  square: 0,
  mass: 0,
  len: 0
});
</script>

<style scoped>
.table-zat-materila__th,
.table-zag-material__td {
  text-align: center;
}

.table-zat-materila__th {
  width: 32px;
}

.table-zag-material__td {
  height: 30px;
}

.table-zag-material__row:hover {
  background-color: var(--white);
}
</style>
