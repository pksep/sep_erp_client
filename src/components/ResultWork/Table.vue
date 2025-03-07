<template>
  <section data-testid="ResultWork-Table">
    <!-- <DatePicterRange -->
    <!--   @unmount="changeDatePicterRange" -->
    <!--   :set_ranges="state.dateRange" -->
    <!-- /> -->

    <div data-testid="ResultWork-Table-Section">
      <div
        @scroll="callPagination"
        class="table-yui-kit__border"
        data-testid="ResultWork-TableSection-Scroll"
      >
        <table
          class="table-yui-kit"
          data-testid="ResultWork-TableSection-ScrollTable"
        >
          <thead class="table-yui-kit__thead">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored" rowspan="2"></th>
              <th class="table-yui-kit__th colored" rowspan="2">№</th>
              <th class="table-yui-kit__th colored" rowspan="2">
                Табельный номер
              </th>
              <th class="table-yui-kit__th colored" rowspan="2">Сотрудник</th>
              <th class="table-yui-kit__th colored" rowspan="2">Дата</th>
              <th class="table-yui-kit__th colored" rowspan="2">Операция</th>
              <th class="table-yui-kit__th colored" colspan="4">Сущность</th>
              <th class="table-yui-kit__th colored" colspan="4">За 1 шт.</th>
            </tr>

            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored" scope="col">Тип</th>
              <th class="table-yui-kit__th colored" scope="col">Обозначения</th>
              <th class="table-yui-kit__th colored" scope="col">Кол-во</th>
              <th class="table-yui-kit__th colored" scope="col">
                Наименование
              </th>
              <th class="table-yui-kit__th colored" scope="col">
                Подготовительное время, Н.Ч.
              </th>
              <th class="table-yui-kit__th colored" scope="col">
                Вспомогательное время, Н.Ч.
              </th>
              <th class="table-yui-kit__th colored" scope="col">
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
              <th class="table-yui-kit__th">Подготовит-е время, н.ч.</th>
              <th class="table-yui-kit__th">Вспомогат-е время, н.ч.</th>
              <th class="table-yui-kit__th">Машинное время, н.ч.</th>
              <th class="table-yui-kit__th">Подготовит-е время, н.ч.</th>
              <th class="table-yui-kit__th">Вспомогат-е время, н.ч.</th>
              <th class="table-yui-kit__th">Машинное время, н.ч.</th>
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

          <tbody class="table-yui-kit__tbody">
            <tr
              v-for="(mark, idx) of state.getMarks"
              :key="mark.id"
              class="table-yui-kit__tr"
            >
              <td class="table-yui-kit__td"></td>
              <td class="table-yui-kit__td">
                <span>{{ idx + 1 }}</span>
              </td>
              <td class="table-yui-kit__td">
                {{ userObject(mark?.user_id)?.tabel }}
              </td>
              <td class="table-yui-kit__td">
                {{ userObject(mark.user_id)?.login }}
              </td>
              <td class="table-yui-kit__td">{{ mark.date_build }}</td>
              <td class="table-yui-kit__td">{{ mark.operation?.full_name }}</td>

              <td class="table-yui-kit__td">Д</td>
              <td class="table-yui-kit__td">
                {{ mark?.metalloworking?.detal?.designation }}
              </td>
              <td class="table-yui-kit__td">
                {{ mark?.metalloworking?.detal?.name }}
              </td>
              <td class="table-yui-kit__td">
                {{ mark?.metalloworking?.number_order?.split('_')[0] }}
              </td>

              <!-- <td class="table-yui-kit__td">{{ mark.kol }}</td> -->
              <td class="table-yui-kit__td">
                {{ getTime(mark.operation_execution_time).preTime }}
              </td>
              <td class="table-yui-kit__td">
                {{ getTime(mark.operation_execution_time).helperTime }}
              </td>
              <td class="table-yui-kit__td">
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
      <YButton size="small">Печать</YButton>
      <ModalDescription
        v-if="state.descriptionKey"
        :key="state.descriptionKey"
        :parametrs="state.description"
      />
      <Loader v-if="state.loader" />
    </div>
  </section>
</template>

<script setup lang="ts">
// import DatePicterRange from '@/UI/DatePicterRange';
import { computed, onDeactivated, onMounted, reactive, watch } from 'vue';
import { useUsersStore } from '@/stores/users';
import { ITableProps } from '@/components/ResultWork/interfaces/interfaces';
import { useMarkStore } from '@/stores/marks';
import { OperationTime } from '@sep-erp-server/zod-shared';
import ModalDescription from '@/UI/ModalDescription';
// import { random } from 'lodash';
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

/*
const openDescription = description => {
  state.descriptionKey = random(1, 999);
  state.description = description;
};
*/

const getTime = operation => {
  if (!operation) return { preTime: 0, helperTime: 0, mainTime: 0 };
  const ot = new OperationTime(operation);
  return ot;
};

const clearPaginationData = () => {
  state.page = 0;
  marksStore.clearMarksData();
};

/*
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
*/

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
  /* overflow-y: scroll; */
  /* user-select: none; */
}
</style>
