<template>
  <div class="company_orders">
    <h4>Поставки/покупки</h4>
    <FilterOrders :type="props.type" />
    <FilterType label="" title="Статус:" is="statusType" />
    <div>
      <div class="table-yui-kit__border table-yui-kit-with-scroll">
        <table class="table-yui-kit">
          <thead class="table-yui-kit__thead table-file-head">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored center" width="70">№</th>
              <th class="table-yui-kit__th colored" width="140">номер счета</th>
              <th class="table-yui-kit__th colored" width="140">
                План дата прихода
              </th>
              <th class="table-yui-kit__th colored" width="135">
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
              <th class="table-yui-kit__th colored" width="105">Статус</th>
            </tr>
            <tr class="table-yui-kit__tr">
              <td
                colspan="9"
                class="table-yui-kit__td table-yui-kit__td-search"
              >
                <YSearch
                  placeholder="Поиск по наименованию"
                  :show-history="true"
                />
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
  </div>
</template>

<script setup lang="ts">
import { IFilterOrders } from '@/UI/interfaces/interfaces';
import { EnumCompanyType } from '@sep-erp-server/zod-shared/dist/company/enums/enums';
import FilterOrders from '@/components/Company/FilterOrders.vue';
import FilterType from '@/UI/FilterType.vue';

const props = withDefaults(defineProps<IFilterOrders>(), {
  type: () => [EnumCompanyType.provider, EnumCompanyType.buyer]
});
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.company_orders {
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
      height: 100px;
    }
  }
}
</style>
