<template>
  <div>
    <div>
      <span class="bold" data-testid="Production-ResultWork-Title"
        >Результаты работ</span
      >
      <DatePicterRange
        @unmount="changeDatePicterRange"
        :set_ranges="state.dateRange"
        :from-today-time="true"
        data-testid="ResultWork-DatePicterRange-dateRange"
      />
    </div>
    <div
      class="table-container scroll-table-rw"
      data-testid="ResultWork-Container"
      @scroll="callPagination"
    >
      <table data-testid="ResultWork-Table">
        <thead class="fixed_table" data-testid="ResultWork-Header">
          <tr data-testid="ResultWork-Tr">
            <th data-testid="ResultWork-Th-Number">№</th>
            <th data-testid="ResultWork-Th-Tabel">Табель</th>
            <th data-testid="ResultWork-Th-User">Сотрудник</th>
            <th data-testid="ResultWork-Th-Date">Дата</th>
            <th data-testid="ResultWork-Th-Operation">Операция</th>
            <th data-testid="ResultWork-Th-Type">Тип</th>
            <th data-testid="ResultWork-Th-Designation">Обозначение</th>
            <th data-testid="ResultWork-Th-Name">Наименование</th>
            <th data-testid="ResultWork-Th-Quantity">Кол-во</th>
          </tr>
        </thead>
        <tbody data-testid="ResultWork-Body">
          <tr
            v-for="(item, inx) of state.getMarks"
            :key="inx"
            :class="{
              'td-row': true,
              'td-row-all': item.id === state.selectItem?.id,
              tooltip: true
            }"
            @dblclick="dbClick(item)"
            @click="click(item)"
            data-testid="ResultWork-Tbody-Tr"
          >
            <td class="center" data-testid="ResultWork-Td-Number">
              {{ inx + 1 }}
            </td>
            <td data-testid="ResultWork-Td-Tabel">
              {{ item.user?.tabel || '-' }}
            </td>
            <td class="center" data-testid="ResultWork-Td-User">
              {{ item.user?.login || '-' }}
            </td>
            <td class="center" data-testid="ResultWork-Td-Date">
              {{ new Date(item.createdAt).toLocaleDateString('ru-RU') }}
            </td>
            <td class="center" data-testid="ResultWork-Td-Operation">
              {{ item.operation?.full_name }}
            </td>
            <td class="center" data-testid="ResultWork-Td-Type">
              {{ item.assemble ? 'Сб' : 'М' }}
            </td>

            <td class="center" data-testid="ResultWork-Td-Designation">
              {{ item.entity?.designation }}
            </td>

            <td class="center" data-testid="ResultWork-Td-Name">
              {{ item.entity?.name }}
            </td>

            <td class="center" data-testid="ResultWork-Td-Quantity">
              {{ item.kol }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useMarkStore } from '@/stores/marks';
import { useUsersStore } from '@/stores/users';
import { handleScroll } from '@/utils/pagination';
import DatePicterRange from '@/UI/DatePicterRange';
import { computed, onMounted, reactive, watch } from 'vue';

const marksStore = useMarkStore();
const usersStore = useUsersStore();

interface IResultWorksTableProps {
  responsibleUserIds: number[];
  selectTypeOperation: number;
}

const props = withDefaults(defineProps<IResultWorksTableProps>(), {
  responsibleUserId: null,
  selectTypeOperation: null
});

const state = reactive({
  selectItem: null,
  page: 0,
  isScrolling: false,
  getMarksCount: null,
  getMarks: null,
  getUsers: computed(() => usersStore.getUsers),
  dateRange: {
    start: `${new Date(new Date().setHours(12, 0, 0, 0))}`,
    end: `${new Date(new Date().setHours(23, 59, 59, 999))}`
  },

  loader: false
});

watch(
  () => props.responsibleUserIds,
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

const emits = defineEmits(['unmount-click', 'unmount-db-click']);

const changeDatePicterRange = async (val: {
  start: string;
  end: string;
}): Promise<void> => {
  if (
    String(val.end) !== String(state.dateRange.end) ||
    String(val.start) !== String(state.dateRange.start)
  ) {
    clearPaginationData();
    state.dateRange = val;
    await updateData();
  }
};

const dbClick = (item: any): void => {
  state.selectItem = item;
  emits('unmount-click', item);
};

const click = (item: any): void => {
  state.selectItem = item;
  emits('unmount-db-click', item);
};

const clearPaginationData = () => {
  state.page = 0;
  state.getMarks = null;
  state.getMarksCount = null;
};

const updateData = async () => {
  const paginationData = await marksStore.fetchResultWorkMarks({
    page: state.page,
    responsibleUserIds: props.responsibleUserIds,
    selectTypeOperation: props.selectTypeOperation,
    dateRange: state.dateRange
  });

  if (paginationData) {
    state.getMarks = paginationData.rows;
    state.getMarksCount = paginationData.count;
  }
};

const paginationFetch = async () => {
  state.page += 1;
  await updateData();
};

const callPagination = event => {
  if (state.loader) return;
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getMarksCount,
    allFilesLength: state.getMarks.length,
    state: state,
    scrollElement: '.scroll-table-rw',
    el: document
  });
};

onMounted(async () => {
  await usersStore.getAllUsers({ light: true, checkedCaсhе: false });
});
</script>

<style scoped>
.scroll-table-rw {
  width: 100%;
  height: 400px;
  overflow: auto;
  direction: ltr;
}
</style>
