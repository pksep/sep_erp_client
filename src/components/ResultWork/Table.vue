<template>
  <section class="result-work__table-section" data-testid="ResultWork-Table">
    <div class="result-work__table" data-testid="ResultWork-Table-Section">
      <div
        @scroll="callPagination"
        class="result-work__table-scroll table-yui-kit__border"
        data-testid="ResultWork-TableSection-Scroll"
      >
        <table
          class="table-yui-kit"
          data-testid="ResultWork-TableSection-ScrollTable"
        >
          <thead
            class="table-yui-kit__thead"
            data-testid="ResultWork-TableTHead"
          >
            <tr class="table-yui-kit__tr" data-testid="ResultWork-Thead-Row1">
              <th
                class="table-yui-kit__th__icon table-yui-kit__th colored"
                data-testid="ResultWork-TheadRow1-More"
                rowspan="2"
              ></th>
              <th
                class="table-yui-kit__th colored"
                rowspan="2"
                data-testid="ResultWork-TheadRow1-Number"
              >
                №
              </th>
              <th
                class="table-yui-kit__th colored"
                rowspan="2"
                data-testid="ResultWork-TheadRow1-TabelNumber"
              >
                Табельный номер
              </th>
              <th
                class="table-yui-kit__th colored"
                rowspan="2"
                data-testid="ResultWork-TheadRow1-Employee"
              >
                Сотрудник
              </th>
              <th
                class="table-yui-kit__th colored"
                data-testid="ResultWork-TheadRow1-Date"
                rowspan="2"
              >
                Дата
              </th>
              <th
                class="table-yui-kit__th colored"
                data-testid="ResultWork-TheadRow1-Operation"
                rowspan="2"
              >
                Операция
              </th>
              <th
                class="table-yui-kit__th colored"
                data-testid="ResultWork-TheadRow1-Essence"
                colspan="4"
              >
                Сущность
              </th>
              <th
                data-testid="ResultWork-TheadRow1-1Item"
                class="table-yui-kit__th colored"
                colspan="4"
              >
                За 1 шт.
              </th>
            </tr>

            <tr class="table-yui-kit__tr" data-testid="ResultWork-Thead-Row2">
              <th
                class="table-yui-kit__th table-yui-kit__th_no-rounded colored"
                data-testid="ResultWork-TheadRow2-Type"
                scope="col"
              >
                Тип
              </th>
              <th
                class="table-yui-kit__th colored"
                data-testid="ResultWork-TheadRow2-Designation"
                scope="col"
              >
                Обозначения
              </th>
              <th
                class="table-yui-kit__th colored"
                data-testid="ResultWork-TheadRow2-Quantity"
                scope="col"
              >
                Кол-во
              </th>
              <th
                class="table-yui-kit__th colored"
                scope="col"
                data-testid="ResultWork-TheadRow2-Name"
              >
                Наименование
              </th>
              <th
                class="table-yui-kit__th colored"
                scope="col"
                data-testid="ResultWork-TheadRow2-PreTime"
              >
                Подготовительное время, Н.Ч.
              </th>
              <th
                class="table-yui-kit__th colored"
                scope="col"
                data-testid="ResultWork-TheadRow2-AuxTime"
              >
                Вспомогательное время, Н.Ч.
              </th>
              <th
                class="table-yui-kit__th table-yui-kit__th_no-rounded colored"
                scope="col"
                data-testid="ResultWork-TheadRow2-MachTime"
              >
                Машинное время, Н.Ч.
              </th>
            </tr>
            <!-- <th class="table-yui-kit__th colored"> -->
            <!--   Наименование действий (выполнение задания, выполнение операции с -->
            <!--   производства или сборки, действия в ПО Конструктор - создал, -->
            <!--   изменил и т.д.) -->
            <!-- </th> -->
            <!--
              <th class="table-yui-kit__th">Тип</th>
              <th class="table-yui-kit__th">Обозначение</th>
              <th class="table-yui-kit__th">Наименование</th>
              <th class="table-yui-kit__th">Заказ</th>

              <th class="table-yui-kit__th">Кол-во, шт.</th>
              <th class="table-yui-kit__th">Всего, н.ч.</th>
              <th class="table-yui-kit__th">Примечание</th>
-->
            <!-- "закомментировать и описать в комментариях, что нужно к ним вернуться позже"
          Давид 22.08.2024
          <th>Задания, н.ч.</th>
          <th>План за день, н.ч.</th>
          <th>Итого по сотруднику за день</th>
          <th>План за период, н.ч.</th>
          <th>Итого по сотруднику за период, н.ч.</th>
          <th>Потери выработки за период, н.ч.</th> -->
          </thead>

          <tbody
            class="table-yui-kit__tbody"
            data-testid="ResultWork-TableTBody"
          >
            <tr
              v-for="(mark, idx) of state.getMarks"
              :key="mark.id"
              class="table-yui-kit__tr"
              data-testid="ResultWork-TBodyRow"
            >
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TBodyRow-More"
              >
                <YIcon
                  @click="openDescription(mark.description)"
                  class="result-work__table-icon"
                  name="more-horizontal"
                  width="16"
                  height="16"
                />
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TBodyRow-Number"
              >
                <span>{{ idx + 1 }}</span>
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TBodyRow-Tabel"
              >
                {{ userObject(mark?.user_id)?.tabel }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TBodyRow-Login"
              >
                {{ userObject(mark.user_id)?.login }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TBodyRow-Date"
              >
                {{ mark.date_build }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TBodyRow-FullName"
              >
                {{ mark.operation?.full_name }}
              </td>

              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TBodyRow-Type"
              >
                Д
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TBodyRow-Designation"
              >
                {{ mark?.metalloworking?.detal?.designation }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TBodyRow-Name"
              >
                {{ mark?.metalloworking?.detal?.name }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TBodyRow-NumberOrder"
              >
                {{ mark?.metalloworking?.number_order?.split('_')[0] }}
              </td>

              <!-- <td class="table-yui-kit__td">{{ mark.kol }}</td> -->
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TBodyRow-PreTime"
              >
                {{ getTime(mark.operation_execution_time).preTime }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TBodyRow-HelperTime"
              >
                {{ getTime(mark.operation_execution_time).helperTime }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ResultWork-TBodyRow-MainTime"
              >
                {{ getTime(mark.operation_execution_time).mainTime }}
              </td>
              <!--
              <td class="table-yui-kit__td">
                {{ getTime(mark.operation_execution_time).preTime * mark.kol }}
              </td>
              <td class="table-yui-kit__td">
                {{
                  getTime(mark.operation_execution_time).helperTime * mark.kol
                }}
              </td>
              <td class="table-yui-kit__td">
                {{ getTime(mark.operation_execution_time).mainTime * mark.kol }}
              </td>
              <td class="table-yui-kit__td">
                {{
                  getTime(mark.operation_execution_time).preTime +
                  (Number(getTime(mark.operation_execution_time).helperTime) +
                    Number(getTime(mark.operation_execution_time).mainTime)) *
                    mark.kol
                }}
              </td>

              <td class="table-yui-kit__td">
                <img
                  src="@/assets/img/link.jpg"
                  @click="
                    () => {
                      openDescription(mark.description);
                    }
                  "
                  class="link_img"
                  atl="Показать"
                />
              </td>
-->
            </tr>

            <!--
            <tablefooter>
              <tr class="table-yui-kit__tr">
                <th class="table-yui-kit__th" scope="col" colspan="18"></th>
                <th class="table-yui-kit__th">Итого, н.ч.</th>
              </tr>
            </tablefooter>
                        -->
          </tbody>
        </table>
      </div>
    </div>
    <YButton
      class="result-work__print-button"
      size="small"
      data-testid="ResultWork-Button-Print"
      >Печать</YButton
    >
    <ModalDescription
      data-testid="ResultWork-ModalDescription"
      v-if="state.openModal"
      @close="state.openModal = false"
      :open-modal="state.openModal"
      :parametrs="state.description"
    />
    <Loader v-if="state.loader" data-testid="ResultWork-Loader" />
  </section>
</template>

<script setup lang="ts">
// import { random } from 'lodash';
import { computed, onDeactivated, onMounted, reactive, watch } from 'vue';
import { useUsersStore } from '@/stores/users';
import { useMarkStore } from '@/stores/marks';
import ModalDescription from '@/UI/ModalDescription';
import { handleScroll } from '@/utils/pagination';
import { unwrapTitle } from '@/utils';
import { OperationTime } from '@sep-erp-server/zod-shared';
import type { IRangeForDatePicker } from 'sep-yui';
import type { IResultWorkTableProps } from './interfaces/interfaces';

const usersStore = useUsersStore();
const marksStore = useMarkStore();

const props = defineProps<IResultWorkTableProps>();

const state = reactive({
  loader: true,
  page: 0,
  isScrolling: false,
  description: '',
  openModal: false,
  getMarksCount: computed(() => marksStore.getMarksCount),
  getMarks: computed(() => marksStore.getMarks),
  getUsers: computed(() => usersStore.getUsers)
});

const obj = defineModel();

const userObject = id => {
  for (const user of state.getUsers) {
    if (user.id == id) return user;
  }
  return null;
};

const openDescription = description => {
  state.openModal = true;
  state.description = description;
};

const getTime = operation => {
  if (!operation) return { preTime: 0, helperTime: 0, mainTime: 0 };
  const ot = new OperationTime(operation);
  return ot;
};

const clearPaginationData = () => {
  state.page = 0;
  marksStore.clearMarksData();
};

watch(
  () => obj.value,
  async newValue => {
    state.loader = true;
    if (newValue?.userId) {
      clearPaginationData();
      await updateData(props.dateRange);
    }
    state.loader = false;
  }
);

watch(
  () => props.dateRange,
  async newValue => {
    state.loader = true;
    clearPaginationData();
    await updateData(newValue);
    state.loader = false;
  }
);

const updateData = async (dateRange: IRangeForDatePicker): Promise<void> => {
  const date = {
    start: dateRange?.start.toLocaleString('ru-RU') || new Date(1985, 1, 1),
    end: dateRange?.end.toLocaleString('ru-RU') || new Date()
  };
  await marksStore.fetchResultWorkMarks({
    page: state.page,
    responsibleUserId: obj.value?.userId,
    dateRange: date
  });
};
const paginationFetch = async () => {
  state.loader = true;
  state.page += 1;
  await updateData(props.dateRange);
  state.loader = false;
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getMarksCount,
    allFilesLength: state.getMarks.length,
    state: state,
    scrollElement: '.result-work__table-scroll',
    el: document
  });
};

const unwrapMarks = (marksObject: any[]): unknown[] => [
  ...new Set(
    marksObject.flatMap(item =>
      item.operation?.full_name ? [item.operation.full_name] : []
    )
  )
];

onMounted(async () => {
  state.loader = true;
  marksStore.clearMarksData();

  await usersStore.getAllUsers({ light: true, checked_caсhе: false });

  await updateData(props.dateRange);

  obj.value = {
    users: unwrapTitle(state.getUsers),
    marks: unwrapMarks(state.getMarks),
    userId: null
  };

  state.loader = false;
});

onDeactivated(() => {
  marksStore.clearMarksData();
});
</script>
<style scoped>
table.table-yui-kit {
  width: 100%;
  border: none;
  margin-top: 0;
  & th.table-yui-kit__th,
  td.table-yui-kit__td {
    font-size: 14px;
  }
}

table.table-yui-kit thead.table-yui-kit__thead {
  z-index: 1;
}

table.table-yui-kit th.table-yui-kit__th.table-yui-kit__th_no-rounded {
  border-top-left-radius: 0;
  border-top-right-radius: 0;
}

table.table-yui-kit tbody.table-yui-kit__tbody {
  height: 100%;
}

.result-work__table-icon {
  transform: rotate(90deg);
}

.result-work__table {
  padding: 15px;
  overflow-y: auto;
  background: var(--white);
  border-radius: 10px;
}

.result-work__table-section {
  display: grid;
  gap: 10px;
}

.result-work__print-button {
  justify-self: end;
}

.result-work__table-scroll {
  height: 58vh;
  overflow-y: auto;
}
</style>
