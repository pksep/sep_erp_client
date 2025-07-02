<template>
  <div class="select-table-print">
    <div class="select-table-print__title">
      <slot name="title">Выбор столбцов</slot>
    </div>

    <div class="select-table-print__warning">
      <span class="select-table-print__attention">*</span>
      <slot name="warning">Укажите какие столбцы будут видны при печати</slot>
    </div>

    <YTable class="select-table-print__table">
      <template #head>
        <YHeadTableRow class="select-table-print__head-row">
          <YTableTh class="select-table-print__th select-table-print__th_total">
            <div class="select-table-print__wrapper">
              <YCheckbox class="select-table-print__checkbox" size="small" />
            </div>
          </YTableTh>

          <YTableTh class="select-table-print__th select-table-print__th_name">
            Наименование столбцов
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #search>
        <YSearch class="select-table-print__search" />
      </template>

      <template #body>
        <YTableRow class="select-table-print__row">
          <YTableTd class="select-table-print__td">
            <div class="select-table-print__wrapper">
              <YCheckbox class="select-table-print__checkbox" size="small" />
            </div>
          </YTableTd>

          <YTableTd class="select-table-print__td"></YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <div class="select-table-print__bottom">
      <YButton class="select-table-print__button" type="outline">
        Отменить
      </YButton>

      <YButton class="select-table-print__button">
        <template #left-icon>
          <YIcon
            class="select-table-print__icon"
            name="printer"
            width="16"
            height="16"
          />
        </template>

        <template #default> Печать </template>
      </YButton>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: 'SelectTablePrint'
});
</script>

<style scoped>
.select-table-print {
  display: flex;
  flex-direction: column;
  gap: 15px;

  height: 400px;
  padding: 15px;

  border-top-left-radius: 10px;
  border-bottom-left-radius: 10px;

  background-color: var(--white);
  box-shadow: 0 0 22px 0 rgba(0, 0, 0, 0.03);
}
.select-table-print__title {
}

.select-table-print__warning {
  height: 600px;
}

.select-table-print__attention {
}

.select-table-print__table {
}

.select-table-print__head-row {
}

th.select-table-print__th {
  height: 66px;
}
.select-table-print__th_total {
  width: 50px;
}

.select-table-print__th_name {
}

.select-table-print__wrapper {
  display: flex;
  justify-content: center;
}

.select-table-print__checkbox {
}

.select-table-print__search {
}

.select-table-print__row {
}

.select-table-print__td {
}

.select-table-print__bottom {
  position: sticky;
  bottom: 0;
  z-index: 10;

  padding: 15px;

  display: flex;
  justify-content: center;
  gap: 10px;

  border-radius: 10px;

  background-color: var(--white);
  box-shadow: 0 0 22px 0 rgba(0, 0, 0, 0.07);
}

button.select-table-print__button {
  gap: 10px;
}

:deep(button.select-table-print__button > span) {
  display: flex;
}
</style>
