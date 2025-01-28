<template>
  <div class="main">
    <div class="left">
      <h3 data-testid="ConsumptionSclad-Title-РасходСоСклада">
        Расход со склада
      </h3>
      <div>
        <HeadFilter
          @unmount="unountFilter"
          data-testid="ConsumptionSclad-HeadFilter-Основной"
        />
      </div>

      <div>
        <div
          class="scroll-table"
          data-testid="ConsumptionSclad-Div-ScrollTable"
        >
          <table data-testid="ConsumptionSclad-Table-Основной">
            <tbody
              class="fixed_table_10"
              data-testid="ConsumptionSclad-Tbody-Заголовки"
            >
              <tr data-testid="ConsumptionSclad-Tr-Накладные">
                <th colspan="3" data-testid="ConsumptionSclad-Th-Накладные">
                  Накладные
                </th>
                <th
                  colspan="6"
                  data-testid="ConsumptionSclad-Th-ИнформацияОЗаказе"
                >
                  Информация о заказе
                </th>
              </tr>
              <tr data-testid="ConsumptionSclad-Tr-ЗаголовкиСтолбцов">
                <th data-testid="ConsumptionSclad-Th-Номер">№</th>
                <th data-testid="ConsumptionSclad-Th-Дата">Дата</th>
                <th data-testid="ConsumptionSclad-Th-Основание">Основание</th>
                <th data-testid="ConsumptionSclad-Th-НомерЗаказа">№ Заказа</th>
                <th data-testid="ConsumptionSclad-Th-Комплектация">
                  Комплектация
                </th>
                <th data-testid="ConsumptionSclad-Th-ТипСущности">
                  Тип Сущности
                </th>
                <th data-testid="ConsumptionSclad-Th-Наименование">
                  Наименование
                </th>
                <th data-testid="ConsumptionSclad-Th-Количество">Кол-во</th>
                <th data-testid="ConsumptionSclad-Th-Заказчик">Заказчик</th>
              </tr>
              <tr data-testid="ConsumptionSclad-Tr-Поиск">
                <td colspan="1" data-testid="ConsumptionSclad-Td-Поиск">
                  Поиск:
                </td>
                <td colspan="8" data-testid="ConsumptionSclad-Td-ПоискПоле">
                  <Search
                    :placeholder="'Поиск по Обозначению и Наименованию'"
                    @unmount="keySearch"
                    data-testid="ConsumptionSclad-Search-Основной"
                  />
                </td>
              </tr>
            </tbody>
            <tbody
              v-for="(item, idx) of expenditureStore.getExpenditures"
              :key="item.id"
              data-testid="ConsumptionSclad-Tbody-ДанныеСтроки"
            >
              <tr
                class="td-row"
                @click="
                  e =>
                    selectBases(item, (e.target as HTMLElement).parentElement)
                "
                data-testid="ConsumptionSclad-Tr-ОсновнаяСтрока"
              >
                <td
                  :rowspan="item.positions.length + 1 || 1"
                  class="center"
                  data-testid="ConsumptionSclad-Td-Номер"
                >
                  {{ idx + 1 }}
                </td>
                <td
                  :rowspan="item.positions.length + 1 || 1"
                  class="center"
                  data-testid="ConsumptionSclad-Td-Дата"
                >
                  {{
                    new Date(item.createdAt)
                      .toLocaleString('ru-RU')
                      .split(',')[0]
                  }}
                </td>
                <td
                  :rowspan="item.positions.length + 1 || 1"
                  class="center"
                  data-testid="ConsumptionSclad-Td-Основание"
                >
                  {{ item?.basis }}
                </td>
              </tr>
              <tr
                v-for="position of item.positions"
                :key="position.id"
                class="td-row"
                @click="openPositioin(item, position)"
                data-testid="ConsumptionSclad-Tr-Позиция"
              >
                <td
                  class="center"
                  data-testid="ConsumptionSclad-Td-НомерЗаказа"
                >
                  {{ position.number_order || '-' }}
                </td>
                <td
                  class="center"
                  data-testid="ConsumptionSclad-Td-Комплектация"
                >
                  <img
                    src="@/assets/img/link.jpg"
                    @click.stop="openComplect(position)"
                    class="link_img"
                    atl="Показать"
                    data-testid="ConsumptionSclad-Img-Комплектация"
                  />
                </td>
                <td
                  class="center"
                  data-testid="ConsumptionSclad-Td-ТипСущности"
                >
                  {{ renderEntityType(position.type) }}
                </td>
                <td
                  class="center"
                  data-testid="ConsumptionSclad-Td-Наименование"
                >
                  {{ position?.name || '-' }}
                </td>
                <td class="center" data-testid="ConsumptionSclad-Td-Количество">
                  {{ position.kol }}
                </td>
                <td class="center" data-testid="ConsumptionSclad-Td-Заказчик">
                  {{ position.buyer || 'Склад' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div
          class="btn-control"
          data-testid="ConsumptionSclad-Div-ButtonControl"
        >
          <button
            class="btn-small"
            data-testid="ConsumptionSclad-Button-Печать"
          >
            Печать
          </button>
        </div>
      </div>
    </div>
  </div>
  <ModalExpendituresComplect
    v-if="state.selectPosition"
    :key="state.complectPositionKey"
    :parent-id="state.selectPosition?.id"
    :parent-type="state.selectPosition?.type"
    :parent-quantity="state.selectPosition?.kol"
    data-testid="ConsumptionSclad-Modal-ExpendituresComplect"
  />
  <ModalShComlitUpdate
    v-if="state.selectedShComplit"
    :key="state.shComplitKey"
    :complit="state.selectedShComplit"
    @unmount="unmountBasesModal"
    data-testid="ConsumptionSclad-Modal-ShComlitUpdate"
  />
  <ModalShipments
    v-if="state.keyModalShipments && state.selectSh.id"
    :key="state.keyModalShipments"
    :id_shipments="state.selectSh.id"
    data-testid="ConsumptionSclad-Modal-Shipments"
  />
  <ModalUpComing
    :key="state.waybillKey"
    v-if="state.selectedWaybill"
    :waybill_id="state.selectedWaybill.id"
    @unmount="unmountBasesModal"
    data-testid="ConsumptionSclad-Modal-UpComing"
  />
  <Loader v-if="state.loader" data-testid="ConsumptionSclad-Loader-Основной" />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalExpendituresComplect from '@/components/Sclad/ConsumptionSclad/ModalExpendituresComplect';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import ModalShComlitUpdate from '@/components/Sclad/IssueToPull/ModalShComlitUpdate';
import { onMounted, reactive } from 'vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments';
import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing';
import HeadFilter from '@/components/Sclad/ConsumptionSclad/HeadFilter';
import { useExpenditureStore } from '@/stores/expenditure';
import { IHeadFilter } from './interfaces/filter';

const expenditureStore = useExpenditureStore();

const state = reactive({
  span: null,

  tr: null,

  loader: false,

  selectSh: null,
  keyModalShipments: null,

  selectedShComplit: null,
  shComplitKey: null,

  selectedWaybill: null,
  waybillKey: null,

  selectPosition: null,
  complectPositionKey: null,

  expenditureResponseFilter: {
    customer: null,
    page: 0
  }
});

const unountFilter = async (filter: IHeadFilter): Promise<void> => {
  state.expenditureResponseFilter.customer = filter.customer;

  await refreshRequst();
};

const renderEntityType = (val: string): any =>
  ({ cbed: 'Сб.', product: 'Изд.', detal: 'Деталь' })[val];

const unmountBasesModal = async (): Promise<void> => {
  await refreshRequst();
};

const keySearch = (src: string): void => {
  console.log('keySearch: ', src);
};

const selectBases = (item: any, e: HTMLElement): void => {
  if (item.sh_complit) {
    state.selectedShComplit = item.sh_complit;
    state.shComplitKey = random(1, 999);
  }

  if (item.waybill) {
    state.selectedWaybill = item.waybill;
    state.waybillKey = random(1, 999);
  }

  state.tr = eSelectSpan(state.tr, e);
};

const openPositioin = (exp: any, position: any): void => {
  if (!exp?.sh_complit) return;

  state.selectSh = position;
  state.keyModalShipments = random(1, 999);
};

const openComplect = (position: any): void => {
  state.selectPosition = position;
  state.complectPositionKey = random(1, 999);
};

const refreshRequst = async (): Promise<void> => {
  state.loader = true;
  await expenditureStore.fetchGetExpenditures(state.expenditureResponseFilter);
  state.loader = false;
};

onMounted(async () => {
  await refreshRequst();
});
</script>

<style scoped>
.scroll-table {
  height: 600px;
  width: 100%;
}
.left {
  width: 1200px;
}
.main {
  display: flex;
  width: 2000px;
}
.main > div {
  margin: 5px;
}
.right {
  width: 700px;
  overflow: scroll;
  height: max-content;
  padding-bottom: 100px;
}
table {
  width: 100%;
}
.span_td {
  display: flex;
  flex-direction: column;
}
</style>
