<template>
  <div class="block header_block">
    <DatePicterRange @unmount="changeDatePicterRange" v-if="!state.loader" />
    <span>Кол-во рабочих дней в период:</span>
    <input type="text" />
  </div>

  <div v-if="!state.loader">
    <div class="table-scroll" style="margin-left: 5px">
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
        <tr v-for="(met, idx) of state.getMetaloworkings" :key="met.id">
          <td class="center">
            <span>{{ idx + 1 }}</span>
          </td>
          <td class="center">{{ userObject(met?.mark?.user_id)?.tabel }}</td>
          <td>{{ userObject(met?.mark?.user_id)?.login }}</td>
          <td>{{ met?.mark.date_build }}</td>
          <td>{{ met?.full_name }}</td>
          <td class="center">Д</td>
          <td>{{ met?.designation }}</td>
          <td>{{ met?.name }}</td>
          <td class="center">{{ met?.number_order }}</td>

          <td class="center">{{ met?.mark.kol }}</td>
          <td class="center">{{ getTime(met).preTime }}</td>
          <td class="center">{{ getTime(met).helperTime }}</td>
          <td class="center">{{ getTime(met).mainTime }}</td>
          <td class="center">
            {{ getTime(met).preTime * met?.mark.kol }}
          </td>
          <td class="center">
            {{ getTime(met).helperTime * met?.mark.kol }}
          </td>
          <td class="center">
            {{ getTime(met).mainTime * met?.mark.kol }}
          </td>
          <td class="center">
            {{
              getTime(met).preTime +
              (Number(getTime(met).helperTime) +
                Number(getTime(met).mainTime)) *
                met?.mark.kol
            }}
          </td>
          <td>{{ met?.mark.description }}</td>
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
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useUsersStore } from '@/stores/users';
import { ITableProps } from './interfaces/interfaces';
import { dateToTimestampFormat } from '@/utils';

const usersStore = useUsersStore();
const metalWorkingStore = useMetalworkingStore();

const props = withDefaults(defineProps<ITableProps>(), {
  responsibleUserId: null
});

const state = reactive({
  loader: true,
  page: 0,
  getMetaloworkingsCount: computed(
    () => metalWorkingStore.getMetaloworkingsCount
  ),
  dateRange: {
    start: dateToTimestampFormat(new Date(new Date().setHours(12, 0, 0, 0))),
    end: dateToTimestampFormat(new Date(new Date().setHours(23, 59, 59, 999)))
  },
  getMetaloworkings: computed(() => metalWorkingStore.getMetaloworkings),
  getUsers: computed(() => usersStore.getUsers)
});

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

const changeDatePicterRange = val => {
  metalWorkingStore.filterRangeResultM(val);
};

const updateData = async () => {
  await metalWorkingStore.fetchResultWorkMetall({
    page: state.page,
    responsibleUserId: props.responsibleUserId
  });
};
onMounted(async () => {
  state.loader = true;

  state.loader = false;
});
onMounted(async () => {
  state.loader = true;
  await updateData();
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });

  state.loader = false;
});
</script>
