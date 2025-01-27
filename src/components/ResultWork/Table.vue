<template>
  <div>
    <div class="block header_block">
      <DatePicterRange
        @unmount="changeDatePicterRange"
        :set_ranges="state.dateRange"
        data-testid="Table-DatePicterRange-dateRange"
      />
    </div>

    <div>
      <div
        @scroll="callPagination"
        class="scroll-table"
        style="margin-left: 5px"
      >
        <table data-testid="Table-table">
          <tbody class="fixed_table_10">
            <tr>
              <th
                scope="col"
                colspan="11"
                data-testid="Table-th-header-colspan11"
              ></th>
              <th
                scope="col"
                colspan="3"
                data-testid="Table-th-header-colspan3-za1sht"
              >
                За 1 шт.
              </th>
              <th
                scope="col"
                colspan="4"
                data-testid="Table-th-header-colspan4-zapartiyu"
              >
                За партию
              </th>
              <!-- <th scope="col" colspan="7"></th> -->
            </tr>
            <tr>
              <th data-testid="Table-th-number">№</th>
              <th data-testid="Table-th-tabNumber">Табельный номер</th>
              <th data-testid="Table-th-employee">Сотрудник</th>
              <th data-testid="Table-th-date">Дата</th>
              <th data-testid="Table-th-actionDescription">
                Наименование действий (выполнение задания, выполнение операции с
                производства или сборки, действия в ПО Конструктор - создал,
                изменил и т.д.)
              </th>
              <th data-testid="Table-th-type">Тип</th>
              <th data-testid="Table-th-designation">Обозначение</th>
              <th data-testid="Table-th-name">Наименование</th>
              <th data-testid="Table-th-order">Заказ</th>

              <th data-testid="Table-th-quantity">Кол-во, шт.</th>
              <th data-testid="Table-th-preparationTime">
                Подготовит-е время, н.ч.
              </th>
              <th data-testid="Table-th-helperTime">Вспомогат-е время, н.ч.</th>
              <th data-testid="Table-th-machineTime">Машинное время, н.ч.</th>
              <th>Подготовит-е время, н.ч.</th>
              <th>Вспомогат-е время, н.ч.</th>
              <th>Машинное время, н.ч.</th>
              <th>Всего, н.ч.</th>
              <th>Примечание</th>
              <!-- "закомментировать и описать в комментариях, что нужно к ним вернуться позже"
          Давид 22.08.2024
          <th>Задания, н.ч.</th>
          <th>План за день, н.ч.</th>
          <th>Итого по сотруднику за день</th>
          <th>План за период, н.ч.</th>
          <th>Итого по сотруднику за период, н.ч.</th>
          <th>Потери выработки за период, н.ч.</th> -->
            </tr>
          </tbody>

          <tbody>
            <tr
              v-for="(mark, idx) of state.getMarks"
              :key="mark.id"
              data-testid="Table-tr-mark"
            >
              <td class="center" data-testid="Table-td-number">
                <span>{{ idx + 1 }}</span>
              </td>
              <td class="center" data-testid="Table-td-tabNumber">
                {{ userObject(mark?.user_id)?.tabel }}
              </td>
              <td data-testid="Table-td-employee">
                {{ userObject(mark.user_id)?.login }}
              </td>
              <td data-testid="Table-td-date">{{ mark.date_build }}</td>
              <td data-testid="Table-td-actionDescription">
                {{ mark.operation?.full_name }}
              </td>
              <td class="center" data-testid="Table-td-type">Д</td>
              <td data-testid="Table-td-designation">
                {{ mark?.metalloworking?.detal?.designation }}
              </td>
              <td data-testid="Table-td-name">
                {{ mark?.metalloworking?.detal?.name }}
              </td>
              <td class="center" data-testid="Table-td-order">
                {{ mark?.metalloworking?.number_order?.split('_')[0] }}
              </td>

              <td class="center" data-testid="Table-td-quantity">
                {{ mark.kol }}
              </td>
              <td class="center" data-testid="Table-td-preparationTime">
                {{ getTime(mark.operation_execution_time).preTime }}
              </td>
              <td class="center" data-testid="Table-td-helperTime">
                {{ getTime(mark.operation_execution_time).helperTime }}
              </td>
              <td class="center" data-testid="Table-td-machineTime">
                {{ getTime(mark.operation_execution_time).mainTime }}
              </td>
              <td class="center" data-testid="Table-td-preparationTimeTotal">
                {{ getTime(mark.operation_execution_time).preTime * mark.kol }}
              </td>
              <td class="center" data-testid="Table-td-helperTimeTotal">
                {{
                  getTime(mark.operation_execution_time).helperTime * mark.kol
                }}
              </td>
              <td class="center" data-testid="Table-td-machineTimeTotal">
                {{ getTime(mark.operation_execution_time).mainTime * mark.kol }}
              </td>
              <td class="center" data-testid="Table-td-totalTime">
                {{
                  getTime(mark.operation_execution_time).preTime +
                  (Number(getTime(mark.operation_execution_time).helperTime) +
                    Number(getTime(mark.operation_execution_time).mainTime)) *
                    mark.kol
                }}
              </td>
              <td class="center">
                <img
                  src="@/assets/img/link.jpg"
                  @click="
                    () => {
                      openDescription(mark.description);
                    }
                  "
                  class="link_img"
                  atl="Показать"
                  data-testid="Table-img-link"
                />
              </td>
            </tr>

            <tr data-testid="Table-tr-total">
              <th
                scope="col"
                colspan="18"
                data-testid="Table-th-total-colspan18"
              ></th>
              <th data-testid="Table-th-total-time">Итого, н.ч.</th>
              <th></th>
              <th></th>
              <th></th>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="btn-control">
        <button class="btn-small" data-testid="Table-button-print">
          Печать
        </button>
      </div>
      <ModalDescription
        v-if="state.descriptionKey"
        :key="state.descriptionKey"
        :parametrs="state.description"
        data-testid="Table-ModalDescription-description"
      />
      <Loader v-if="state.loader" data-testid="Table-Loader-loader" />
    </div>
  </div>
</template>

<script setup lang="ts">
import DatePicterRange from '@/UI/DatePicterRange';
import { computed, onDeactivated, onMounted, reactive, watch } from 'vue';
import { useUsersStore } from '@/stores/users';
import { ITableProps } from '@/components/ResultWork/interfaces/interfaces';
import { useMarkStore } from '@/stores/marks';
import { OperationTime } from '@sep-erp-server/zod-shared';
import ModalDescription from '@/UI/ModalDescription';
import { random } from 'lodash';
import { handleScroll } from '@/utils/pagination';

const usersStore = useUsersStore();
const marksStore = useMarkStore();

const props = withDefaults(defineProps<ITableProps>(), {
  responsibleUserId: null
});

const state = reactive({
  loader: true,
  page: 0,
  isScrolling: false,
  dateRange: {
    start: `${new Date(new Date().setHours(12, 0, 0, 0))}`,
    end: `${new Date(new Date().setHours(23, 59, 59, 999))}`
  },
  description: '',
  descriptionKey: 0,
  getMarksCount: computed(() => marksStore.getMarksCount),
  getMarks: computed(() => marksStore.getMarks),
  getUsers: computed(() => usersStore.getUsers)
});

watch(
  () => props.responsibleUserId,
  async () => {
    state.loader = true;
    clearPaginationData();
    await updateData();
    state.loader = false;
  }
);
const userObject = id => {
  for (const user of state.getUsers) {
    if (user.id == id) return user;
  }
  return null;
};

const openDescription = description => {
  state.descriptionKey = random(1, 999);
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

const changeDatePicterRange = async val => {
  if (
    String(val.end) !== String(state.dateRange.end) ||
    String(val.start) !== String(state.dateRange.start)
  ) {
    clearPaginationData();
    state.dateRange = val;
    await updateData();
  }
};

const updateData = async () => {
  await marksStore.fetchResultWorkMarks({
    page: state.page,
    responsibleUserId: props.responsibleUserId,
    dateRange: state.dateRange
  });
};
const paginationFetch = async () => {
  state.loader = true;
  state.page += 1;
  await updateData();
  state.loader = false;
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getMarksCount,
    allFilesLength: state.getMarks.length,
    state: state,
    scrollElement: '.scroll-table',
    el: document
  });
};
onMounted(async () => {
  state.loader = true;
  marksStore.clearMarksData();
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });

  state.loader = false;
});

onDeactivated(() => {
  marksStore.clearMarksData();
});
</script>
<style scoped>
.scroll-table {
  user-select: none;
  width: 100%;
  height: 70vh !important;
  overflow-y: scroll;
}
</style>
