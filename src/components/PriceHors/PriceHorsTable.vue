<template>
  <YTable class="price-hors-table">
    <template #head>
      <YHeadTableRow class="price-hors-table__head-row">
        <YTableTh class="price-hors-table__th">Наименование</YTableTh>

        <YTableTh class="price-hors-table__th">Ед</YTableTh>

        <YTableTh class="price-hors-table__th">Значение</YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow class="price-hors-table__row">
        <YTableTd class="price-hors-table__td">Стоимость норм часа</YTableTd>

        <YTableTd class="price-hors-table__td"> Рубль </YTableTd>

        <YTableTd class="price-hors-table__td">
          <YInputNumber
            v-if="model.value"
            v-model="model.value"
            class="price-hors-table__input"
          />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ModelNormHours } from '@sep-erp-server/zod-shared';

defineOptions({
  name: 'PriceHorsTable'
});

const model = defineModel<ModelNormHours | null>({
  default: {
    id: 0,
    value: 0
  }
});
</script>

<style scoped></style>
