<template>
  <section :data-testid="props.dataTestid">
    <div class="block header_block">
      <DatePicterRange
        @unmount="changeDatePicterRange"
        :set_ranges="state.dateRange"
        data-testid="ResultWork-DatePicterRange-dateRange"
      />
    </div>

    <div>
      <div
        @scroll="callPagination"
        class="scroll-table"
        data-testid="ResultWork-Pagination"
        style="margin-left: 5px"
      >
        <table id="spec_table" data-testid="ResultWork-table">
          <tbody class="fixed_table_10">
            <tr>
              <th
                scope="col"
                colspan="11"
                data-testid="ResultWork-ColHeader-Colspan11"
              ></th>
              <th
                scope="col"
                colspan="3"
                data-testid="ResultWork-ColHeader-Colspan3-Za1Sht"
              >
                За 1 шт.
              </th>
              <th
                scope="col"
                colspan="4"
                data-testid="ResultWork-ColHeader-Colspan4-ZaPartiyu"
              >
                За партию
              </th>
              <!-- <th scope="col" colspan="7"></th> -->
            </tr>
            <tr>
              <th data-testid="ResultWork-Column-Number">№</th>
              <th data-testid="ResultWork-Column-TabNumber">Табельный номер</th>
              <th data-testid="ResultWork-Column-Employee">Сотрудник</th>
              <th data-testid="ResultWork-Column-Date">Дата</th>
              <th data-testid="ResultWork-Column-ActionDescription">
                Наименование действий (выполнение задания, выполнение операции с
                производства или сборки, действия в ПО Конструктор - создал,
                изменил и т.д.)
              </th>
              <th data-testid="ResultWork-Column-Type">Тип</th>
              <th data-testid="ResultWork-Column-Designation">Обозначение</th>
              <th data-testid="ResultWork-Column-Name">Наименование</th>
              <th data-testid="ResultWork-Column-Order">Заказ</th>
              <th data-testid="ResultWork-Column-Quantity">Кол-во, шт.</th>
              <th data-testid="ResultWork-Column-PreparationTime">
                Подготовит-е время, н.ч.
              </th>
              <th data-testid="ResultWork-Column-HelperTime">
                Вспомогат-е время, н.ч.
              </th>
              <th data-testid="ResultWork-Column-MachineTime">
                Машинное время, н.ч.
              </th>
              <th data-testid="ResultWork-Column-PreparationTime-Za1Sht">
                Подготовит-е время, н.ч.
              </th>
              <th data-testid="ResultWork-Column-HelperTime-Za1Sht">
                Вспомогат-е время, н.ч.
              </th>
              <th data-testid="ResultWork-Column-MachineTime-Za1Sht">
                Машинное время, н.ч.
              </th>
              <th data-testid="ResultWork-Column-TotalTime-Za1Sht">
                Всего, н.ч.
              </th>
              <th data-testid="ResultWork-Column-Note">Примечание</th>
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
          <tbody data-testid="ResultWork-Tbody">
            <tr
              v-for="(mark, idx) of state.getMarks"
              :key="mark.id"
              data-testid="ResultWork-tr-mark"
            >
              <td class="center" data-testid="ResultWork-td-number">
                <span>{{ idx + 1 }}</span>
              </td>
              <td class="center" data-testid="ResultWork-td-tabNumber">
                {{ mark?.user?.tabel || '-' }}
              </td>
              <td data-testid="ResultWork-td-employee">
                {{ mark?.user?.login || '-' }}
              </td>
              <td data-testid="ResultWork-td-date">
                {{ dateToFormat(mark.date_build) }}
              </td>
              <td data-testid="ResultWork-td-actionDescription">
                {{ mark.operation?.full_name }}
              </td>
              <td class="center" data-testid="ResultWork-td-type">
                {{ mark?.assemble ? 'Сборка' : 'Металлообработка' }}
              </td>
              <td data-testid="ResultWork-td-designation">
                {{ mark?.entity?.designation }}
              </td>
              <td data-testid="ResultWork-td-name">
                {{ mark?.entity?.name }}
              </td>
              <td class="center" data-testid="ResultWork-td-order">
                {{
                  (mark?.metalloworking || mark.assemble)?.number_order?.split(
                    '_'
                  )[0]
                }}
              </td>

              <td class="center" data-testid="ResultWork-td-quantity">
                {{ mark.kol }}
              </td>
              <td class="center" data-testid="ResultWork-td-preparationTime">
                {{ getTime(mark.operation_execution_time).preTime }}
              </td>
              <td class="center" data-testid="ResultWork-td-helperTime">
                {{ getTime(mark.operation_execution_time).helperTime }}
              </td>
              <td class="center" data-testid="ResultWork-td-machineTime">
                {{ getTime(mark.operation_execution_time).mainTime }}
              </td>
              <td
                class="center"
                data-testid="ResultWork-td-preparationTimeTotal"
              >
                {{ getTime(mark.operation_execution_time).preTime * mark.kol }}
              </td>
              <td class="center" data-testid="ResultWork-td-helperTimeTotal">
                {{
                  getTime(mark.operation_execution_time).helperTime * mark.kol
                }}
              </td>
              <td class="center" data-testid="ResultWork-td-machineTimeTotal">
                {{ getTime(mark.operation_execution_time).mainTime * mark.kol }}
              </td>
              <td class="center" data-testid="ResultWork-td-totalTime">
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
                  data-testid="ResultWork-img-link"
                />
              </td>
            </tr>

            <tr data-testid="ResultWork-tr-total">
              <th
                scope="col"
                colspan="18"
                data-testid="ResultWork-th-total-colspan18"
              ></th>
              <th data-testid="ResultWork-th-total-time">Итого, н.ч.</th>
              <th></th>
              <th></th>
              <th></th>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="btn-control">
        <button
          @click="printPage"
          class="btn-small"
          data-testid="ResultWork-button-print"
        >
          Печать
        </button>
      </div>
      <ModalDescription
        v-if="state.descriptionKey"
        :key="state.descriptionKey"
        :parametrs="state.description"
        :data-testid="`ResultWork-ModalDescription-Description${state.descriptionKey}`"
      />
      <Loader v-if="state.loader" data-testid="ResultWork-Loader-loader" />
    </div>
  </section>
</template>

<script setup lang="ts">
import DatePicterRange from '@/UI/DatePicterRange';
import { computed, onDeactivated, onMounted, reactive, watch } from 'vue';
import { useUsersStore } from '@/stores/users';
import { ITableProps } from '@/components/ResultWork/interfaces/interfaces';
import { useMarkStore } from '@/stores/marks';
import { dateToFormat, OperationTime } from '@sep-erp-server/zod-shared';
import ModalDescription from '@/UI/ModalDescription';
import { random } from 'lodash';
import print from 'print-js';
import { handleScroll } from '@/utils/pagination';

const usersStore = useUsersStore();
const marksStore = useMarkStore();

const props = withDefaults(defineProps<ITableProps>(), {
  responsibleUserId: null,
  selectTypeOperation: null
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

watch(
  () => props.selectTypeOperation,
  async () => {
    state.loader = true;
    clearPaginationData();
    await updateData();
    state.loader = false;
  }
);

const openDescription = description => {
  state.descriptionKey = random(1, 999);
  state.description = description;
};

const getTime = operation => {
  if (!operation) return { preTime: 0, helperTime: 0, mainTime: 0 };
  const ot = new OperationTime(operation);
  return ot;
};

const printPage = (): void => {
  print({
    printable: 'spec_table',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Результаты работы',
    font_size: '10pt'
  });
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
    responsibleUserIds: [props.responsibleUserId].filter(Boolean),
    selectTypeOperation: props.selectTypeOperation,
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
  await usersStore.getAllUsers({ light: true, checkedCaсhе: false });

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
