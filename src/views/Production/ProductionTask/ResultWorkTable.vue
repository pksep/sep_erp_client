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
    >
      <table data-testid="ResultWork-Table" v-if="!state.loader">
        <thead class="fixed_table" data-testid="ResultWork-Header">
          <tr data-testid="ResultWork-Tr">
            <th data-testid="ResultWork-Th-Number">№</th>
            <th data-testid="ResultWork-Th-Tabel">Табель</th>
            <th data-testid="ResultWork-Th-User">ФИО</th>
            <th data-testid="ResultWork-Th-Date">Кол-во позиций</th>
            <th data-testid="ResultWork-Th-Operation">Кол-во сущностей</th>
            <th data-testid="ResultWork-Th-Type">Затраченное время</th>
            <th data-testid="ResultWork-Th-Designation">Подробнее</th>
          </tr>
        </thead>
        <tbody data-testid="ResultWork-Body">
          <tr>
            <td
              colspan="7"
              class="center"
              data-testid="ResultWork-Td-Metaloworking"
            >
              Металлообработка
            </td>
          </tr>
          <tr
            v-for="(item, inx) of state.items?.metaloworking"
            :key="inx"
            :class="{
              'td-row': true,
              'td-row-all': item.user?.id === state.selectItem?.id,
              tooltip: true
            }"
            @click="click(item)"
            data-testid="ResultWork-Tbody-Tr"
          >
            <td class="center" data-testid="ResultWork-Td-Number">
              {{ inx + 1 }}
            </td>
            <td data-testid="ResultWork-Td-Tabel" class="center">
              {{ item.user?.tabel || '-' }}
            </td>
            <td class="center" data-testid="ResultWork-Td-User">
              {{ item.user?.login || '-' }}
            </td>
            <td class="center" data-testid="ResultWork-Td-Date">
              {{ item.entitiesCount }}
            </td>
            <td class="center" data-testid="ResultWork-Td-Operation">
              {{ item.positionCount }}
            </td>
            <td class="center" data-testid="ResultWork-Td-Type">
              {{ item.executionTime }}
            </td>

            <td class="center" data-testid="ResultWork-Td-Designation"></td>
          </tr>
          <tr>
            <td
              colspan="7"
              class="center"
              data-testid="ResultWork-Td-Metaloworking"
            >
              Сборка
            </td>
          </tr>
          <tr
            v-for="(item, inx) of state.items?.assemblies"
            :key="inx"
            :class="{
              'td-row': true,
              'td-row-all': item.user?.id === state.selectItem?.id,
              tooltip: true
            }"
            @click="click(item)"
            data-testid="ResultWork-Tbody-Tr"
          >
            <td class="center" data-testid="ResultWork-Td-Number">
              {{ inx + 1 }}
            </td>
            <td data-testid="ResultWork-Td-Tabel" class="center">
              {{ item.user?.tabel || '-' }}
            </td>
            <td class="center" data-testid="ResultWork-Td-User">
              {{ item.user?.login || '-' }}
            </td>
            <td class="center" data-testid="ResultWork-Td-Date">
              {{ item.entitiesCount }}
            </td>
            <td class="center" data-testid="ResultWork-Td-Operation">
              {{ item.positionCount }}
            </td>
            <td class="center" data-testid="ResultWork-Td-Type">
              {{ item.executionTime }}
            </td>

            <td class="center" data-testid="ResultWork-Td-Designation"></td>
          </tr>
          <tr>
            <td
              colspan="7"
              class="center"
              data-testid="ResultWork-Td-Metaloworking"
            >
              Склад
            </td>
          </tr>
          <tr
            v-for="(item, inx) of state.items?.sclad"
            :key="inx"
            :class="{
              'td-row': true,
              'td-row-all': item.user?.id === state.selectItem?.id,
              tooltip: true
            }"
            @click="click(item)"
            data-testid="ResultWork-Tbody-Tr"
          >
            <td class="center" data-testid="ResultWork-Td-Number">
              {{ inx + 1 }}
            </td>
            <td data-testid="ResultWork-Td-Tabel" class="center">
              {{ item.user?.tabel || '-' }}
            </td>
            <td class="center" data-testid="ResultWork-Td-User">
              {{ item.user?.login || '-' }}
            </td>
            <td class="center" data-testid="ResultWork-Td-Date">
              {{ item.entitiesCount }}
            </td>
            <td class="center" data-testid="ResultWork-Td-Operation">
              {{ item.positionCount }}
            </td>
            <td class="center" data-testid="ResultWork-Td-Type">
              {{ item.executionTime }}
            </td>

            <td class="center" data-testid="ResultWork-Td-Designation"></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import DatePicterRange from '@/UI/DatePicterRange';
import { reactive } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';

const productionTaskStore = useProductionTaskStore();

const state = reactive({
  selectItem: null,
  items: null,
  dateRange: {
    start: `${new Date(new Date().setHours(12, 0, 0, 0))}`,
    end: `${new Date(new Date().setHours(23, 59, 59, 999))}`
  },
  loader: false
});

const emits = defineEmits(['unmount-click']);

const changeDatePicterRange = async (val: {
  start: string;
  end: string;
}): Promise<void> => {
  if (
    String(val.end) !== String(state.dateRange.end) ||
    String(val.start) !== String(state.dateRange.start)
  ) {
    state.dateRange = val;
    await updateData();
  }
};

const click = (item: any): void => {
  state.selectItem = item;
  emits('unmount-click', item);
};

const updateData = async () => {
  state.loader = true;
  state.items = await productionTaskStore.fetchGetResultWorks({
    dateRange: state.dateRange
  });
  state.loader = false;
};
</script>

<style scoped>
.scroll-table-rw {
  width: 100%;
  height: 400px;
  overflow: auto;
  direction: ltr;
}
</style>
