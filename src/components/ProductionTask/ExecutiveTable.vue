<template>
  <YTable class="executive-table">
    <template #head>
      <YHeadTableRow class="executive-table__head-row">
        <YTableTh
          class="executive-table__th executive-table__th_number"
          rowspan="2"
        >
          №
        </YTableTh>

        <YTableTh
          rowspan="2"
          class="executive-table__th executive-table__th_mark"
        >
          Создать отметку
        </YTableTh>

        <YTableTh
          rowspan="2"
          class="executive-table__th executive-table__th_type"
        >
          Тип
        </YTableTh>

        <YTableTh
          rowspan="2"
          class="executive-table__th executive-table__th_image"
        >
          Изображение
        </YTableTh>

        <YTableTh
          rowspan="2"
          class="executive-table__th executive-table__th_designation"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          rowspan="2"
          class="executive-table__th executive-table__th_name"
        >
          Наименование
        </YTableTh>

        <YTableTh
          rowspan="2"
          class="executive-table__th executive-table__th_date-shipment"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          rowspan="2"
          class="executive-table__th executive-table__th_count-by-production-task"
        >
          Кол-во заказанное по ПЗ
        </YTableTh>

        <YTableTh
          rowspan="2"
          class="executive-table__th executive-table__th_remaining"
        >
          Осталось сделать
        </YTableTh>

        <YTableTh
          rowspan="2"
          class="executive-table__th executive-table__th_time-to-prepare"
        >
          Время на изготовление ч/мин
        </YTableTh>

        <YTableTh
          rowspan="2"
          class="executive-table__th executive-table__th_operation"
        >
          Операции
        </YTableTh>

        <YTableTh
          rowspan="2"
          class="executive-table__th executive-table__th_prev-operation"
        >
          Предыдущая операция
        </YTableTh>

        <YTableTh
          rowspan="2"
          class="executive-table__th executive-table__th_current-operation"
        >
          Текущая операция
        </YTableTh>

        <YTableTh
          rowspan="2"
          class="executive-table__th executive-table__th_next-operation"
        >
          Следующая операция
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_mark-of-completion"
          colspan="3"
        >
          Отметки о выполнение
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow class="executive-table__head-row">
        <YTableTh
          class="executive-table__th executive-table__th_date-execution"
        >
          Дата исполнения
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_time-execution"
        >
          Время ч/мин
        </YTableTh>

        <YTableTh
          class="executive-table__th executive-table__th_count-complited"
        >
          Кол-во, собрано
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow class="executive-table__row">
        <!-- № -->
        <YTableTd
          class="executive-table__td center"
          :rowspan="false ? 1 : 2"
        ></YTableTd>

        <!-- Создать отметку -->

        <YTableTd class="executive-table__td" :rowspan="false ? 1 : 2">
          <div class="executive-table__wrapper"></div>
        </YTableTd>

        <!-- Тип -->
        <YTableTd class="executive-table__td" :rowspan="false ? 1 : 2">
          <div class="executive-table__wrapper">
            <YBadges class="executive-table__badges" type="contrast-blue" />
          </div>
        </YTableTd>

        <!-- Изображение -->
        <YTableTd class="executive-table__td" :rowspan="false ? 1 : 2">
          <div class="executive-table__wrapper">
            <TableImage class="executive-table__table-image" />
          </div>
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd
          class="executive-table__td"
          :rowspan="false ? 1 : 2"
        ></YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="executive-table__td link"
          :rowspan="false ? 1 : 2"
        ></YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd
          class="executive-table__td center"
          :rowspan="false ? 1 : 2"
        ></YTableTd>

        <!-- Кол-во заказанное по ПЗ -->
        <YTableTd
          class="executive-table__td center"
          :rowspan="false ? 1 : 2"
        ></YTableTd>

        <!-- Осталось сделать -->
        <YTableTd
          class="executive-table__td center"
          :rowspan="false ? 1 : 2"
        ></YTableTd>

        <!-- Время на изготовление ч/мин -->
        <YTableTd
          class="executive-table__td center"
          :rowspan="false ? 1 : 2"
        ></YTableTd>

        <!-- Операции -->
        <YTableTd
          class="executive-table__td center link"
          :rowspan="false ? 1 : 2"
        ></YTableTd>

        <!-- Предыдущая операция -->
        <YTableTd
          class="executive-table__td"
          :rowspan="false ? 1 : 2"
        ></YTableTd>

        <!-- Текущая операция -->
        <YTableTd
          class="executive-table__td"
          :rowspan="false ? 1 : 2"
        ></YTableTd>

        <!-- Следующая операция -->
        <YTableTd
          class="executive-table__td"
          :rowspan="false ? 1 : 2"
        ></YTableTd>
      </YTableRow>

      <YTableRow class="executive-table__row executive-table__row_mark">
        <!-- Дата исполнения -->
        <YTableTd class="executive-table__td center"></YTableTd>

        <!-- Время ч/мин -->
        <YTableTd class="executive-table__td center"></YTableTd>

        <!-- Кол-во, собрано -->
        <YTableTd class="executive-table__td center"></YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import TableImage from '@/UI/TableImage.vue';

defineOptions({
  name: 'ExecutiveTable'
});
</script>

<style scoped></style>
