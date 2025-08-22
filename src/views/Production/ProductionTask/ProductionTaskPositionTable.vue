<template>
  <YTable class="production-task-position-table">
    <template #head>
      <YHeadTableRow class="production-task-position-table__head-row">
        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_draggable"
        />

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_popover"
        />

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_number"
        >
          №
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_image"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_designation"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_name"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_number-order"
        >
          № заказа покупателя
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_data-urgency"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_date-shipment"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_ordered"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_planned-by-production-task"
        >
          Запланировано по ПЗ
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_access-count"
        >
          Доступ к планированию по ПЗ
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_operations"
        >
          Операции
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_readness"
        >
          Готовность в %
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_deficit"
        >
          Дефицит
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_time-to-production"
        >
          Время изготовления 1 шт ч/мин
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_my-quantity"
        >
          СВОЕ <br />
          кол-во
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_time-to-production"
        >
          Время изготовления СВОЕго ч/мин
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in state.items"
        :key="item.id"
        class="production-task-position-table__row"
      >
        <!-- Перетаскивание -->
        <YTableTd class="production-task-position-table__td">
          <div class="production-task-position-table__wrapper"></div>
        </YTableTd>

        <!-- popover -->
        <YTableTd
          class="production-task-position-table__td"
          @click.stop="togglePopover(item.id, $event)"
        >
          <div class="production-task-position-table__wrapper">
            <YPopover
              class="production-task-position-table__popover"
              tooltip="Заказы и др."
              :is-show="statePopover.popoverOpen[item.id]"
              :options="item.popover"
              @close="closePopover(item.id)"
              @click.stop="togglePopover(item.id, $event)"
            />
          </div>
        </YTableTd>

        <!-- № -->
        <YTableTd class="production-task-position-table__td center">
          {{ idx }}
        </YTableTd>

        <!-- Изображение -->
        <YTableTd class="production-task-position-table__td">
          <div class="production-task-position-table__wrapper">
            <TableImage
              class="production-task-position-table__image"
              :ava-path="''"
              :ava-alt="''"
            />
          </div>
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd class="production-task-position-table__td">
          {{ item.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd class="production-task-position-table__td link">
          {{ item.name }}
        </YTableTd>

        <!-- № заказа покупателя -->
        <YTableTd class="production-task-position-table__td center">
          {{ item.numberOrder }}
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd class="production-task-position-table__td center">
          {{ item.dateUrgency }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd class="production-task-position-table__td center">
          {{ item.dateShipment }}
        </YTableTd>

        <!-- Заказано -->
        <YTableTd class="production-task-position-table__td center">
          {{ item.ordered }}
        </YTableTd>

        <!-- Запланировано по ПЗ -->
        <YTableTd class="production-task-position-table__td center">
          {{ item.planedByProductionTask }}
        </YTableTd>

        <!-- Доступ к планированию по ПЗ -->
        <YTableTd class="production-task-position-table__td center">
          {{ item.accessPlaned }}
        </YTableTd>

        <!-- Операции -->
        <YTableTd class="production-task-position-table__td center link">
          {{ item.operations }}
        </YTableTd>

        <!-- Готовность в % -->
        <YTableTd class="production-task-position-table__td">
          <div class="production-task-position-table__wrapper">
            <div class="production-task-position-table__progress-wrapper">
              <YCircularProgress
                :percent="item.readness"
                class="production-task-position-table__progress"
              />
              <div class="production-task-position-table__progress-value">
                {{ item.readness }} %
              </div>
            </div>
          </div>
        </YTableTd>

        <!-- Дефицит -->
        <YTableTd class="production-task-position-table__td">
          {{ item.deficit }}
        </YTableTd>

        <!-- Время изготовления 1 шт ч/мин -->
        <YTableTd class="production-task-position-table__td">
          {{ item.timeToProduction }}
        </YTableTd>

        <!-- СВОЕ кол-во -->
        <YTableTd class="production-task-position-table__td">
          <div class="production-task-position-table__wrapper">
            <YInputNumber
              v-model="item.myQuantity"
              class="production-task-position-table__input minor"
              size="small"
              is-integer
            />
          </div>
        </YTableTd>

        <!-- Время изготовления СВОЕго ч/мин -->
        <YTableTd class="production-task-position-table__td">
          {{ item.timeToProductionMyQuantity }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import usePopover from '@/extensions/popover/use-popover';
import TableImage from '@/UI/TableImage.vue';
import { IProductionTaskPositionWithAction } from '@/views/Production/ProductionTask/interfaces/production-task';
import { reactive } from 'vue';

defineOptions({
  name: 'ProductionTaskPositionTable'
});

const { closePopover, state: statePopover, togglePopover } = usePopover();

const state = reactive<{ items: IProductionTaskPositionWithAction[] }>({
  items: []
});
</script>

<style scoped>
.production-task-position-table {
  color: var(--black3);
}
.production-task-position-table__head-row {
}

th.production-task-position-table__th {
  line-height: 120%;
  height: 66px;
}
.production-task-position-table__th_draggable {
  width: 50px;
}

.production-task-position-table__th_popover {
  width: 28px;
}

.production-task-position-table__th_number {
  width: 70px;
}

.production-task-position-table__th_image,
.production-task-position-table__th_designation,
.production-task-position-table__th_access-count {
  width: 140px;
}

.production-task-position-table__th_name {
  width: 230px;
}

.production-task-position-table__th_number-order {
  width: 110px;
}

.production-task-position-table__th_data-urgency,
.production-task-position-table__th_date-shipment,
.production-task-position-table__th_ordered,
.production-task-position-table__th_operations,
.production-task-position-table__th_deficit,
.production-task-position-table__th_my-quantity {
  width: 100px;
}

.production-task-position-table__th_planned-by-production-task {
  width: 130px;
}

.production-task-position-table__th_readness,
.production-task-position-table__th_time-to-production {
  width: 120px;
}

.production-task-position-table__row {
}

.production-task-position-table__td {
}

.production-task-position-table__wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
}

.production-task-position-table__progress-wrapper {
  display: flex;
  justify-content: space-between;

  width: 7.5ch;
}

.production-task-position-table__progress-value {
}

.production-task-position-table__popover {
}

.production-task-position-table__image {
}

.production-task-position-table__input {
  width: 100%;
}

.center {
}
.link {
}
</style>
