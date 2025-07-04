<template>
  <YTable class="metalloworking-sclad-table">
    <template #head>
      <YHeadTableRow class="metalloworking-sclad-table__head-row">
        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_checkbox"
        >
          <div class="metalloworking-sclad-table__wrapper">
            <YCheckbox
              class="metalloworking-sclad-table__checkbox"
              size="small"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_popover"
        />

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_number"
        >
          №
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_image"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_designation"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_name"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_ordered-by-production"
        >
          Заказано по ПЗ
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_orderd"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_data-urgency"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_data-shipment"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_demand"
        >
          <YTooltip
            class="metalloworking-sclad-table__tooltip"
            hint="Потребность по заказам склада"
            position="top-left"
          >
            Потребность...
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_remaining-deficit"
        >
          <YTooltip
            class="metalloworking-sclad-table__tooltip"
            hint="Дефицит с учетом минимального остатка"
            position="top-left"
            >Дефицит с учетом...</YTooltip
          >
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_count-on-warehouse"
        >
          Кол-во на складе
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_operations"
        >
          Операции
        </YTableTh>

        <YTableTh
          class="metalloworking-sclad-table__th metalloworking-sclad-table__th_readness"
        >
          Готовность в %
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="metalloworking-sclad-table__search"
        placeholder="Поиск по обозначению и наименованию"
      />
    </template>

    <template #body>
      <YTableRow class="metalloworking-sclad-table__row">
        <YTableTd class="metalloworking-sclad-table__td">
          <div class="metalloworking-sclad-table__wrapper">
            <YCheckbox
              class="metalloworking-sclad-table__checkbox"
              size="small"
            />
          </div>
        </YTableTd>

        <YTableTd class="metalloworking-sclad-table__td">
          <div class="metalloworking-sclad-table__wrapper">
            <YPopover class="metalloworking-sclad-table__popover" />
          </div>
        </YTableTd>

        <YTableTd class="metalloworking-sclad-table__td"> </YTableTd>

        <YTableTd class="metalloworking-sclad-table__td"> </YTableTd>

        <YTableTd class="metalloworking-sclad-table__td"> </YTableTd>

        <YTableTd class="metalloworking-sclad-table__td"> </YTableTd>

        <YTableTd class="metalloworking-sclad-table__td"> </YTableTd>

        <YTableTd class="metalloworking-sclad-table__td"> </YTableTd>

        <YTableTd class="metalloworking-sclad-table__td"> </YTableTd>

        <YTableTd class="metalloworking-sclad-table__td"> </YTableTd>

        <YTableTd class="metalloworking-sclad-table__td"> </YTableTd>

        <YTableTd class="metalloworking-sclad-table__td"> </YTableTd>

        <YTableTd class="metalloworking-sclad-table__td"> </YTableTd>

        <YTableTd class="metalloworking-sclad-table__td"> </YTableTd>

        <YTableTd class="metalloworking-sclad-table__td"> </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
defineOptions({
  name: 'MetalloworkingScladTable'
});
</script>

<style scoped>
.metalloworking-sclad-table {
  width: 100%;
}
.metalloworking-sclad-table__head-row {
}

th.metalloworking-sclad-table__th {
  --th-horizontal-padding: 2px;
  height: 66px;
  line-height: 100%;
  hyphens: auto;
}
.metalloworking-sclad-table__th_checkbox {
  width: 50px;
}

.metalloworking-sclad-table__th_popover {
  width: 28px;
}

.metalloworking-sclad-table__th_number {
  width: 68px;
}

.metalloworking-sclad-table__th_image,
.metalloworking-sclad-table__th_designation {
  width: 140px;
}

.metalloworking-sclad-table__th_name {
  width: 406px;
}

.metalloworking-sclad-table__th_ordered-by-production,
.metalloworking-sclad-table__th_orderd,
.metalloworking-sclad-table__th_data-urgency,
.metalloworking-sclad-table__th_data-shipment,
.metalloworking-sclad-table__th_count-on-warehouse {
  width: 100px;
}

.metalloworking-sclad-table__th_demand {
  width: 88px;
  hyphens: auto;
}

.metalloworking-sclad-table__th_remaining-deficit,
.metalloworking-sclad-table__th_operations {
  width: 95px;
}

.metalloworking-sclad-table__th_readness {
  width: 125px;
}

.metalloworking-sclad-table__wrapper {
  display: flex;
  justify-content: center;
}

.metalloworking-sclad-table__checkbox {
}

.metalloworking-sclad-table .metalloworking-sclad-table__tooltip {
  width: initial;
}

.metalloworking-sclad-table__search {
}

.metalloworking-sclad-table__row {
}

.metalloworking-sclad-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.metalloworking-sclad-table__popover {
}
</style>
