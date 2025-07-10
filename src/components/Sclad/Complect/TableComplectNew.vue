<template>
  <YTable class="table-complect">
    <template #head>
      <YHeadTableRow class="table-complect__head-row">
        <YTableTh
          class="table-complect__th table-complect__th_checkbox"
          rowspan="2"
        >
          <div class="table-complect__wrapper">
            <YCheckbox class="table-complect__checkbox" size="small" />
          </div>
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_popover"
          rowspan="2"
        />

        <YTableTh
          class="table-complect__th table-complect__th_number"
          rowspan="2"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_image"
          rowspan="2"
        >
          Изображениу
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_designation"
          rowspan="2"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_name"
          rowspan="2"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_ordered"
          rowspan="2"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_date-urgency"
          rowspan="2"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_date-shipment"
          rowspan="2"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_operation"
          rowspan="2"
        >
          Операции
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_status"
          rowspan="2"
        >
          Статус
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_readness"
          rowspan="2"
        >
          <YTooltip
            class="table-complect__tooltip"
            hint="Уровень готовности к комплектации"
            position="top-left"
            >Уровень готовности к...</YTooltip
          >
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_complited"
          rowspan="2"
        >
          Сдеално, шт
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_remaining"
          rowspan="2"
        >
          Осталось, шт
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_popover"
          rowspan="2"
        />

        <YTableTh
          class="table-complect__th table-complect__th_kits"
          colspan="3"
        >
          Наборы
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow class="table-complect__head-row">
        <YTableTh class="table-complect__th table-complect__th_date-complite">
          Дата исполнения
        </YTableTh>

        <YTableTh class="table-complect__th table-complect__th_coun-complite">
          Кол-во, собрано
        </YTableTh>

        <YTableTh class="table-complect__th table-complect__th_executor">
          Исполнитель
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="table-complect__search"
        placeholder="Поиск по обозначению и наименованию"
      />
    </template>

    <template #body>
      <YTableRow class="table-complect__row">
        <YTableTd class="table-complect__td"></YTableTd>
        <YTableTd class="table-complect__td"></YTableTd>
        <YTableTd class="table-complect__td"></YTableTd>
        <YTableTd class="table-complect__td"></YTableTd>
        <YTableTd class="table-complect__td"></YTableTd>
        <YTableTd class="table-complect__td"></YTableTd>
        <YTableTd class="table-complect__td"></YTableTd>
        <YTableTd class="table-complect__td"></YTableTd>
        <YTableTd class="table-complect__td"></YTableTd>
        <YTableTd class="table-complect__td"></YTableTd>
        <YTableTd class="table-complect__td"></YTableTd>
        <YTableTd class="table-complect__td"></YTableTd>
        <YTableTd class="table-complect__td"></YTableTd>
        <YTableTd class="table-complect__td"></YTableTd>
        <YTableTd class="table-complect__td"></YTableTd>
        <template v-if="false">
          <YTableTd class="table-complect__td"></YTableTd>
          <YTableTd class="table-complect__td"></YTableTd>
          <YTableTd class="table-complect__td"></YTableTd>
        </template>

        <template v-else>
          <YTableTd class="table-complect__td" colspan="3">
            Нет собранных наборов
          </YTableTd>
        </template>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
defineOptions({
  name: 'TableComplectNew'
});
</script>

<style scoped></style>
