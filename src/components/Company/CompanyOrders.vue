<template>
  <div class="company-orders">
    <h4>Поставки/покупки</h4>

    <FilterOrders :type="props.type" />

    <FilterType label="" title="Статус:" is="statusType" :max-show-count="1" />

    <div class="company-orders__table-wrapper">
      <div class="table-yui-kit__border table-yui-kit-with-scroll">
        <table class="table-yui-kit">
          <thead class="table-yui-kit__thead table-file-head">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored center" width="70">№</th>
              <th class="table-yui-kit__th colored" width="140">номер счета</th>
              <th class="table-yui-kit__th colored" width="140">
                План <wbr /> дата прихода
              </th>
              <th class="table-yui-kit__th colored" width="130">
                Дата заказов
              </th>
              <th class="table-yui-kit__th colored" width="140">
                Сумма (рубли)
              </th>
              <th class="table-yui-kit__th colored" width="100">Счет</th>
              <th class="table-yui-kit__th colored" width="100">
                Кол-во позиций
              </th>
              <th class="table-yui-kit__th colored" width="100">Примечание</th>
              <th class="table-yui-kit__th colored" width="100">Статус</th>
            </tr>
            <tr class="table-yui-kit__tr">
              <td
                colspan="9"
                class="table-yui-kit__td table-yui-kit__td-search"
              >
                <YSearch placeholder="Поиск по наименованию" show-history />
              </td>
            </tr>
          </thead>

          <tbody
            class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
            ref="tbodyRef"
          ></tbody>
        </table>
      </div>
    </div>

    <YButton class="company-orders__button">
      <template #left-icon>
        <YIcon width="16" height="16" name="plus16" />
      </template>

      <template #default> Создать поставку </template>
    </YButton>
  </div>
</template>

<script setup lang="ts">
import { IFilterOrders } from '@/UI/interfaces/interfaces';
import { EnumCompanyType } from '@sep-erp-server/zod-shared';
import FilterOrders from '@/components/Company/FilterOrders.vue';
import FilterType from '@/UI/FilterType.vue';

const props = withDefaults(defineProps<IFilterOrders>(), {
  type: () => [EnumCompanyType.provider, EnumCompanyType.buyer]
});
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.company-orders {
  display: grid;
  gap: 15px;
}
h4 {
  margin: 0 0;
  font-weight: 400;
  font-size: 18px;
  line-height: 21.78px;
}

table.table-yui-kit {
  width: 100%;
  background-color: var(--white);
  & thead.table-yui-kit__thead {
    & th.table-yui-kit__th {
      font-weight: 700;
      font-size: 14px;
      line-height: 16.94px;
      text-align: center;
      padding: 3px;
    }
  }
  & tbody.table-yui-kit__tbody {
    &.table-file-body {
      height: 100px;
    }
  }
}

.company-orders__table-wrapper {
  width: 100%;
  padding: 12px;
  background-color: var(--blue15);
  border-radius: 5px;
}

.company-orders__button {
  justify-self: flex-end;
}

:deep(.company-orders__button.button-yui-kit) {
  gap: 10px;
  padding: 11.5px 13px;
}

:deep(.company-orders__button.button-yui-kit span:first-child) {
  display: flex;
}
</style>
