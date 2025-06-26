<template>
  <YTableSimple class="delivery-choosed-table">
    <template #head>
      <YHeadTableRow class="delivery-choosed-table__head-row">
        <YTableTh
          class="delivery-choosed-table__th delivery-choosed-table__th_name"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="delivery-choosed-table__th delivery-choosed-table__th_type"
        >
          Тип
        </YTableTh>

        <YTableTh
          class="delivery-choosed-table__th delivery-choosed-table__th_count"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="delivery-choosed-table__th delivery-choosed-table__th_sum"
        >
          Кол-во
        </YTableTh>

        <YTableTh
          class="delivery-choosed-table__th delivery-choosed-table__th_note"
        >
          Сумма, руб
        </YTableTh>

        <YTableTh
          class="delivery-choosed-table__th delivery-choosed-table__th_delete"
        />
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow class="delivery-choosed-table__row">
        <!-- Наименование -->
        <YTableTd class="delivery-choosed-table__td link"></YTableTd>

        <!-- Тип -->
        <YTableTd class="delivery-choosed-table__td"></YTableTd>

        <!-- ЕИ -->
        <YTableTd class="delivery-choosed-table__td"></YTableTd>

        <!-- Кол-во -->
        <YTableTd class="delivery-choosed-table__td">
          <YInputNumber
            class="delivery-choosed-table__input-number"
            size="small"
            is-integer
          />
        </YTableTd>

        <!-- Сумма, руб -->
        <YTableTd class="delivery-choosed-table__td">
          <YInputNumber
            class="delivery-choosed-table__input-number"
            size="small"
          />
        </YTableTd>

        <!-- Примечание -->
        <YTableTd class="delivery-choosed-table__td">
          <YInput class="delivery-choosed-table__input minor" />
        </YTableTd>

        <!-- Удаление -->
        <YTableTd class="delivery-choosed-table__td">
          <div class="delivery-choosed-table__wrapper">
            <YIcon
              class="delivery-choosed-table__icon"
              name="trash-small"
              width="24"
              height="24"
            />
          </div>
        </YTableTd>
      </YTableRow>
    </template>
  </YTableSimple>
</template>

<script setup lang="ts">
defineOptions({
  name: 'DeliveryChoosedTable'
});
</script>

<style scoped></style>
