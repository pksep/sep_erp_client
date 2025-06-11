<template>
  <div id="print-content">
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
      :class="{
        'table-container': true,
        'scroll-table-rw': true,
        'rw-min': !state.isPrint
      }"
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
              'td-row-all': item.tag === state.selectItem?.tag,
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

            <td class="center" data-testid="ResultWork-Td-Detals">
              <img
                src="@/assets/img/link.jpg"
                class="link_img"
                atl="Показать"
                @click="openResultWorks(item.user)"
                data-testid="ResultWork-Detals"
              />
            </td>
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
              'td-row-all': item.tag === state.selectItem?.tag,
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

            <td class="center" data-testid="ResultWork-Td-Detals">
              <img
                src="@/assets/img/link.jpg"
                class="link_img"
                atl="Показать"
                @click="openResultWorks(item.user)"
                data-testid="ResultWork-Detals"
              />
            </td>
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
              'td-row-all': item.tag === state.selectItem?.tag,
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

            <td class="center" data-testid="ResultWork-Td-Detals">
              <img
                src="@/assets/img/link.jpg"
                class="link_img"
                atl="Показать"
                @click="openResultWorks(item.user)"
                data-testid="ResultWork-Detals"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div
      class="btn-control"
      id="button-control"
      data-testid="ResultWork-ButtonControl"
    >
      <button
        class="btn-add btn-small"
        id="btn-small"
        style="height: 0px"
        @click="printPage"
        data-testid="ResultWork-Button-Print"
      >
        Печать
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import print from 'print-js';
import { nextTick, onBeforeMount, reactive } from 'vue';
import DatePicterRange from '@/UI/DatePicterRange';
import { useProductionTaskStore } from '@/stores/production-task';
import { ModelUser } from '@sep-erp-server/zod-shared';
import { showMessage } from '@/utils';
import { useRouter } from 'vue-router';
import { convertUTCToLocal } from '@/utils/date/get-utc-date';

const productionTaskStore = useProductionTaskStore();
const router = useRouter();

const state = reactive({
  selectItem: null,
  items: null,
  dateRange: {
    start: convertUTCToLocal(new Date(new Date().setHours(0, 0, 0, 0))),
    end: convertUTCToLocal(new Date(new Date().setHours(23, 59, 59, 999)))
  },
  loader: false,
  isPrint: false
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
  console.error(state.dateRange);
  state.items = await productionTaskStore.fetchGetResultWorks({
    dateRange: state.dateRange
  });
  state.loader = false;
};

const printPage = (): void => {
  state.isPrint = true;
  nextTick(() => {
    print({
      printable: 'print-content',
      type: 'html',
      targetStyles: ['*'],
      ignoreElements: ['btn-small'],
      documentTitle: 'Результаты работ, за период',
      font_size: '10pt',
      maxWidth: '100%'
    } as any);
  });

  setTimeout(() => (state.isPrint = false), 2000);
};

const openResultWorks = (user: ModelUser) => {
  if (!user?.id) return showMessage('', 'Произошла ошибка', 'w');

  const query: any = {
    userId: user.id
  };

  router.push({
    path: 'resultwork',
    query
  });
};

onBeforeMount(async () => {
  await updateData();
});
</script>

<style scoped>
.scroll-table-rw {
  width: fit-content;
  direction: ltr;
}

.rw-min {
  height: 400px;
  overflow: auto;
}

#print-content {
  width: fit-content;
}
</style>
