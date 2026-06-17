<template>
  <div class="company_orders" :data-testid="props.dataTestid">
    <h4 :data-testid="`${props.dataTestid}-Title`">Поставки/покупки</h4>
    <FilterOrders
      :data-testid="`${props.dataTestid}-FilterOrders`"
      :type="props.type"
    />
    <FilterType
      is="statusType"
      label=""
      title="Статус:"
      :data-testid="`${props.dataTestid}-FilterType`"
      :max-show-count="1"
      :selected-values="state.statuses"
      @change="handleChangeStatus"
    />

    <YTable :data-testid="`${props.dataTestid}-Table`">
      <template #head>
        <YHeadTableRow class="select-attachment__head-row">
          <YTableTh
            class="table-yui-kit__th colored center"
            width="70"
            :data-testid="`${props.dataTestid}-Thead-Index`"
          >
            №
          </YTableTh>

          <YTableTh
            class="table-yui-kit__th colored"
            width="140"
            :data-testid="`${props.dataTestid}-Thead-NumberOrder`"
          >
            Номер заказа
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="140"
            :data-testid="`${props.dataTestid}-Thead-DateComing`"
          >
            План дата прихода
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="135"
            :data-testid="`${props.dataTestid}-Thead-DateOrder`"
          >
            Дата заказа
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="140"
            :data-testid="`${props.dataTestid}-Thead-Sum`"
          >
            Сумма (рубли)
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="100"
            :data-testid="`${props.dataTestid}-Thead-Check`"
          >
            Счет
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="100"
            :data-testid="`${props.dataTestid}-Thead-Count`"
          >
            Кол-во позиций
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="100"
            :data-testid="`${props.dataTestid}-Thead-Description`"
          >
            Примечание
          </YTableTh>
          <YTableTh
            class="table-yui-kit__th colored"
            width="105"
            :data-testid="`${props.dataTestid}-Thead-Status`"
          >
            Статус
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #search>
        <YSearch
          v-model="state.searchString"
          placeholder="Поиск по номеру счета и заказа"
          show-history
        />
      </template>

      <template #body>
        <YTableRow
          v-for="(delivery, index) in filteredDeliveries"
          :key="delivery.id || `${delivery.number_order}-${index}`"
          class="table-yui-kit__tr"
          :class="{
            company_orders__row_selected:
              state.selectedDeliveryId === delivery.id
          }"
          :data-testid="`${props.dataTestid}-Tbody-Row-${index}`"
          @click="handleClickRow(delivery)"
        >
          <YTableTd
            class="table-yui-kit__td center"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-Index`"
          >
            {{ index + 1 }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-NumberOrder`"
          >
            {{ delivery.number_order || '-' }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-DateComing`"
          >
            {{ getLocalDate(delivery.date_shipments, '-') }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-DateOrder`"
          >
            {{ getLocalDate(delivery.createdAt, '-') }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-Sum`"
          >
            {{ delivery.count }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-Check`"
          >
            {{ delivery.number_check || '-' }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td center"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-Count`"
          >
            {{ getDeliveryPositionsCount(delivery) }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-Description`"
          >
            {{ delivery.description || '-' }}
          </YTableTd>
          <YTableTd
            class="table-yui-kit__td"
            :data-testid="`${props.dataTestid}-Tbody-Row-${index}-Status`"
          >
            <YBadges
              v-if="getDeliveryStatus(delivery) !== '-'"
              class="badge"
              disabled
              readonly
              :data-testid="`${props.dataTestid}-StatusOrder-Badges`"
              :text="getDeliveryStatus(delivery)"
              :type="getDeliveryStatusBadgeType(delivery)"
            />
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>
  </div>
</template>

<script setup lang="ts">
import FilterOrders from '@/components/Company/FilterOrders.vue';
import FilterType from '@/UI/FilterType.vue';
import { computed, reactive, watch } from 'vue';
import type { ICompanyOrdersProps } from '@/components/Company/interfaces/interface';
import { EnumCompanyType, type ModelDeliveries } from '@pksep/zod-shared';
import { EnumOrderSuppliersItemStatus } from '@/components/Sclad/OrderSuppliers/enum';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { $tt } from '@/utils/translate';

const props = withDefaults(defineProps<ICompanyOrdersProps>(), {
  type: () => [EnumCompanyType.provider, EnumCompanyType.buyer],
  deliveries: () => [],
  dataTestid: 'CompanyOrders'
});
const emit = defineEmits<{
  (e: 'unmount-select-delivery', delivery: ModelDeliveries | null): void;
}>();

const state = reactive({
  searchString: '',
  statuses: [] as string[],
  selectedDeliveryId: null as number | null
});

/**
 * Возвращает количество позиций внутри поставки.
 */
const getDeliveryPositionsCount = (delivery: ModelDeliveries): number => {
  return delivery.delivery_position_list?.length || 0;
};

/**
 * Возвращает отображаемый статус поставки с учетом просрочки.
 */
const getDeliveryStatus = (delivery: ModelDeliveries): string => {
  // Архивная поставка должна всегда отображаться как удаленная, даже если плановая дата прихода уже прошла.
  if (delivery.ban || delivery.status === 'Удалено') {
    return 'Удалено';
  }

  // Используем ту же проверку просрочки, что и на странице заказов у поставщиков.
  const isOverdue = new Date() > new Date(delivery.date_shipments);

  // Просрочка имеет приоритет над остальными активными статусами поставки.
  if (isOverdue) {
    return $tt(
      `orderSuppliers.table.status.${EnumOrderSuppliersItemStatus.overdue}`
    );
  }

  return delivery.status || '-';
};

const DELIVERY_STATUS_BADGE_TYPES = {
  Удалено: 'pink',
  Отгружено: 'green',
  Заказано: 'orange',
  Просрочено: 'red'
} as const;

/**
 * Возвращает цвет бейджа для статуса поставки.
 */
const getDeliveryStatusBadgeType = (
  delivery: ModelDeliveries
): 'pink' | 'green' | 'orange' | 'red' | undefined => {
  const status = getDeliveryStatus(delivery);

  return DELIVERY_STATUS_BADGE_TYPES[
    status as keyof typeof DELIVERY_STATUS_BADGE_TYPES
  ];
};

/**
 * Обновляет выбранные значения фильтра статусов.
 */
const handleChangeStatus = (values: string[]): void => {
  state.statuses = values;
};

/**
 * Обрабатывает выбор строки поставки.
 * @param delivery
 */
const handleClickRow = (delivery: ModelDeliveries): void => {
  // Снимаем выбор, если пользователь повторно нажал на активную строку.
  if (state.selectedDeliveryId === delivery.id) {
    state.selectedDeliveryId = null;
    return;
  }

  // Запоминаем идентификатор выбранной поставки.
  state.selectedDeliveryId = delivery.id;
};

/**
 * Проверяет, проходит ли поставка фильтр по статусам.
 */
const isMatchedDeliveryStatus = (delivery: ModelDeliveries): boolean => {
  // Если статусы не выбраны, не ограничиваем таблицу по этому фильтру.
  if (!state.statuses.length) {
    return true;
  }

  return state.statuses.includes(getDeliveryStatus(delivery));
};

/**
 * Проверяет, подходит ли поставка под строку поиска
 * по частичному номеру счета и номеру заказа.
 */
const isMatchedDelivery = (
  delivery: ModelDeliveries,
  searchString: string
): boolean => {
  if (!searchString.trim()) {
    return true;
  }

  const normalizedSearchString = searchString.trim().toLowerCase();

  return [delivery.number_check, delivery.number_order].some(value =>
    String(value || '')
      .toLowerCase()
      .includes(normalizedSearchString)
  );
};

const filteredDeliveries = computed(() => {
  const deliveries = [...props.deliveries];

  return deliveries
    .filter(delivery => isMatchedDeliveryStatus(delivery))
    .filter(delivery => isMatchedDelivery(delivery, state.searchString));
});

watch(
  () => state.selectedDeliveryId,
  () => {
    // Передаем выбранную поставку родителю для управления кнопкой Архив.
    emit(
      'unmount-select-delivery',
      filteredDeliveries.value.find(
        delivery => delivery.id === state.selectedDeliveryId
      ) || null
    );
  }
);

watch(
  filteredDeliveries,
  deliveries => {
    // Сбрасываем выбор, если текущая поставка пропала из отфильтрованного списка.
    if (
      state.selectedDeliveryId &&
      !deliveries.some(delivery => delivery.id === state.selectedDeliveryId)
    ) {
      state.selectedDeliveryId = null;
    }
  },
  {
    deep: true
  }
);
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.company_orders {
  display: grid;
  gap: 15px;
}

.company_orders__search {
  max-width: 420px;
}

.company_orders__empty {
  text-align: center;
  color: var(--text-light-color);
}

h4 {
  margin: 0 0;
  font-weight: 400;
  font-size: 18px;
  line-height: 21.78px;
}

table.table-yui-kit {
  & thead.table-yui-kit__thead {
    & th.table-yui-kit__th {
      font-weight: 700;
      font-size: 14px;
      line-height: 16.94px;
      text-align: center;
      padding: 0;
    }
  }

  & tbody.table-yui-kit__tbody {
    &.table-file-body {
      display: table-row-group;
      height: auto;
    }

    & td.table-yui-kit__td {
      padding: 8px 10px;
      vertical-align: middle;
    }
  }
}

:deep(tr.company_orders__row_selected td.table-yui-kit__td) {
  background: var(--button-neutral-color);
}
</style>
