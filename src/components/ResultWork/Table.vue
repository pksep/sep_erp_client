<template>
  <div class="block header_block">
    <DatePicterRange
      @unmount="changeDatePicterRange"
      v-if="!state.loader"
      :set_ranges="state.dateRange"
    />
  </div>

  <div v-if="!state.loader">
    <div @scroll="callPagination" class="scroll-table" style="margin-left: 5px">
      <table>
        <tr>
          <th scope="col" colspan="11"></th>
          <th scope="col" colspan="3">За 1 шт.</th>
          <th scope="col" colspan="4">За партию</th>
          <!-- <th scope="col" colspan="7"></th> -->
        </tr>
        <tr>
          <th>№</th>
          <th>Табельный номер</th>
          <th>Сотрудник</th>
          <th>Дата</th>
          <th>
            Наименование действий (выполнение задания, выполнение операции с
            производства или сборки, действия в ПО Конструктор - создал, изменил
            и т.д.)
          </th>
          <th>Тип</th>
          <th>Обозначение</th>
          <th>Наименование</th>
          <th>Заказ</th>

          <th>Кол-во, шт.</th>
          <th>Подготовит-е время, н.ч.</th>
          <th>Вспомогат-е время, н.ч.</th>
          <th>Машинное время, н.ч.</th>
          <th>Подготовит-е время, н.ч.</th>
          <th>Вспомогат-е время, н.ч.</th>
          <th>Машинное время, н.ч.</th>
          <th>Всего, н.ч.</th>
          <th>Примечание</th>
          <!-- <th>Задания, н.ч.</th>
          <th>План за день, н.ч.</th>
          <th>Итого по сотруднику за день</th>
          <th>План за период, н.ч.</th>
          <th>Итого по сотруднику за период, н.ч.</th>
          <th>Потери выработки за период, н.ч.</th> -->
        </tr>
        <tr v-for="(mark, idx) of state.getMarks" :key="mark.id">
          <td class="center">
            <span>{{ idx + 1 }}</span>
          </td>
          <td class="center">{{ userObject(mark?.user_id)?.tabel }}</td>
          <td>{{ userObject(mark.user_id)?.login }}</td>
          <td>{{ mark.date_build }}</td>
          <td>{{ mark.operation?.full_name }}</td>
          <td class="center">Д</td>
          <td>{{ mark?.metalloworking?.detal?.designation }}</td>
          <td>{{ mark?.metalloworking?.detal?.name }}</td>
          <td class="center">
            {{ mark?.metalloworking?.number_order?.split('_')[0] }}
          </td>

          <td class="center">{{ mark.kol }}</td>
          <td class="center">
            {{ getTime(mark.operation_execution_time).preTime }}
          </td>
          <td class="center">
            {{ getTime(mark.operation_execution_time).helperTime }}
          </td>
          <td class="center">
            {{ getTime(mark.operation_execution_time).mainTime }}
          </td>
          <td class="center">
            {{ getTime(mark.operation_execution_time).preTime * mark.kol }}
          </td>
          <td class="center">
            {{ getTime(mark.operation_execution_time).helperTime * mark.kol }}
          </td>
          <td class="center">
            {{ getTime(mark.operation_execution_time).mainTime * mark.kol }}
          </td>
          <td class="center">
            {{
              getTime(mark.operation_execution_time).preTime +
              (Number(getTime(mark.operation_execution_time).helperTime) +
                Number(getTime(mark.operation_execution_time).mainTime)) *
                mark.kol
            }}
          </td>
          <td>{{ mark.description }}</td>
        </tr>

        <tr>
          <th scope="col" colspan="18"></th>
          <th>Итого, н.ч.</th>
          <th></th>
          <th></th>
          <th></th>
        </tr>
      </table>
    </div>
    <div class="btn-control">
      <button class="btn-small">Печать</button>
    </div>

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import { OperationTime } from '@/utils/operation';
import DatePicterRange from '@/UI/DatePicterRange';
import { computed, onMounted, reactive } from 'vue';
import { useUsersStore } from '@/stores/users';
import { ITableProps } from '@/components/ResultWork/interfaces/interfaces';
import { useMarkStore } from '@/stores/marks';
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
    start: new Date(new Date().setHours(12, 0, 0, 0)),
    end: new Date(new Date().setHours(23, 59, 59, 999))
  },
  getMarksCount: computed(() => marksStore.getMarksCount),
  getMarks: computed(() => marksStore.getMarks),
  getUsers: computed(() => usersStore.getUsers)
});

// watch(
//   () => state.dateRange,
//   async () => {
//     state.loader = true;
//     await updateData();
//     state.loader = false;
//   }
// );
const userObject = id => {
  for (const user of state.getUsers) {
    if (user.id == id) return user;
  }
  return null;
};

const getTime = operation => {
  if (!operation) return { preTime: 0, helperTime: 0, mainTime: 0 };
  const ot = new OperationTime(operation);
  return ot;
};

const changeDatePicterRange = async val => {
  console.log(val, 'hello');

  if (
    String(val.end) !== String(state.dateRange.end) ||
    String(val.start) !== String(state.dateRange.start)
  ) {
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

const changeScroll = parametr => {
  state.isScrolling = parametr;
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getMarksCount,
    allFilesLength: state.getMarks.length,
    changeIsScrol: changeScroll,
    isScrolling: state.isScrolling,
    scrollElement: '.scroll-table',
    el: document
  });
};
onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });

  state.loader = false;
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
