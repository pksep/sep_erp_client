<template>
  <div data-testid="TableOperationBody-Select-Root">
    <div
      class="block header_block"
      data-testid="TableOperationBody-Select-Header"
    >
      <p
        class="p_select_header"
        data-testid="TableOperationBody-Header-Paragraph"
      >
        <label
          for="statusOperation"
          data-testid="TableOperationBody-StatusOperation-Label"
          >Сортировать по Статусу</label
        >
        <select
          class="select-small"
          v-model="state.selectStatusOperation"
          data-testid="TableOperationBody-Select-StatusOperation"
        >
          <option
            v-for="stat of state.statusOperation"
            :key="stat"
            data-testid="TableOperationBody-StatusOperation-Option"
          >
            {{ stat }}
          </option>
        </select>
      </p>
      <p
        class="select-responsible"
        v-if="props.setResponsibleUsers"
        data-testid="TableOperationBody-StatusOperation-Paragraph"
      >
        <multiselect
          v-model="state.selectedUsers"
          :options="state.getUsersForMultiselect"
          mode="multiple"
          :close-on-select="false"
          placeholder="Выбрать исполнителей"
          :searchable="true"
          data-testid="TableOperationBody-Multiselect-ResponsibleUsers"
        />
      </p>
    </div>

    <h4 data-testid="TableOperationBody-StatusOperation-Sorted">
      Сортировка по родителю:
    </h4>
    <SelectObject
      @unmount="unmountSelectObject"
      ref="selectObjectRef"
      :is-show-detal="false"
      data-testid="TableOperationBody-SelectObject-SelectObject"
    />
    <div
      style="margin-top: 20px; display: flex; gap: 10px"
      data-testid="TableOperationBody-OperationTable-Wrapper"
    >
      <button
        style="width: 162px; font-size: 11px"
        @click="state.isShowShipments = !state.isShowShipments"
        data-testid="TableOperationBody-BodyContainer-Root"
      >
        {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
        data-testid="TableOperationBody-BodyContainer-Root"
      >
        Сбросить все фильтры
      </button>
    </div>
    <div
      class="body_container"
      data-testid="TableOperationBody-BodyContainer-ShipmentList"
    >
      <ShipmentList
        v-if="state.isShowShipments"
        ref="shipmentListRef"
        :modelsInclude="[IzdType.cbed, IzdType.product]"
        @unmount_set="toSetOrders"
        @unmount_set_work="toSetOrdersWork"
        @update_data="clearAllAssembly"
        data-testid="TableOperationBody-ShipmentList-ShipmentList"
      />
      <div :style="{ flex: '66%' }">
        <TableOperation
          @unmount_clear_filters="unmount_clear_filters"
          ref="tableOperationRef"
          :starting_print="state.starting_print"
          :parentData="state.parentData"
          :selectStatusOperation="state.selectStatusOperation"
          :type_operation_id="props.type_operation_id"
          :name_operaiton="props.name_operaiton"
          :is-assembly="true"
          data-testid="TableOperationBody-TableOperation-TableOperation"
        />
        <div class="btn-control">
          <button
            class="btn-small"
            v-if="props.setResponsibleUsers"
            @click="emits('unmountResponsibleUsers', state.selectedUsers)"
            data-testid="TableOperationBody-Button-SelectResponsibleUsers"
          >
            Выбрать исполнителей
          </button>
          <button
            class="btn-small"
            @click="shapeBid"
            v-if="state.hasAcess"
            data-testid="TableOperationBody-Button-ShapeBid"
          >
            Сформировать заявку
          </button>
          <button
            class="btn-small"
            v-if="!state.starting_print"
            @click="selectTablecolum"
            data-testid="TableOperationBody-Button-SelectTableColumns"
          >
            Выбрать столбцы для печати
          </button>
          <button
            class="btn-small"
            v-else
            @click="printPage"
            data-testid="TableOperationBody-Button-Print"
          >
            Печать
          </button>
          <button
            class="btn-small"
            @click="uploadToExcel"
            data-testid="TableOperationBody-Button-ExportToExcel"
          >
            Экспорт в EXCEL
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="state.getAssembles.length == 0"
      style="margin-top: 20px"
      data-testid="TableOperationBody-NotFoundOperation"
    >
      Операций не найдено
    </div>
  </div>
</template>

<script setup lang="ts">
import print from 'print-js';
import * as XLSX from 'xlsx';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import SelectObject from '@/UI/SelectObject';
import { showMessage } from '@/utils/';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import {
  onBeforeMount,
  reactive,
  computed,
  nextTick,
  ref,
  onUnmounted
} from 'vue';
import { useRouter } from 'vue-router';
import { useAssembleStore } from '@/stores/assemble';
import { useAuthStore } from '@/stores/auth';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useUsersStore } from '@/stores/users';
import TableOperation from '@/components/Assembly/TableOperation';
import { ITableOperationBodyProps } from '@/components/Assembly/interfaces/interfaces';
import { AssembleStatus, IzdType } from '@sep-erp-server/zod-shared';

const usersStore = useUsersStore();
const router = useRouter();
const authStore = useAuthStore();
const metalWorkingStore = useMetalworkingStore();
const assembleStore = useAssembleStore();

const emits = defineEmits(['unmountResponsibleUsers']);
const props = withDefaults(defineProps<ITableOperationBodyProps>(), {});

const state = reactive({
  loader: true,

  statusOperation: [
    AssembleStatus.all,
    AssembleStatus.calculating,
    AssembleStatus.processing
  ],
  selectStatusOperation: AssembleStatus.all,
  parentData: {
    parentType: null,
    parentId: null
  },
  cbedIds: [],

  assembly_set: null,
  starting_print: false,

  css: {
    tbody_header: 'fixed_table_85'
  },
  getAssembles: computed(() => assembleStore.getAssembles),
  getUsers: computed(() => usersStore.getUsers),
  getUsersForMultiselect: computed(() =>
    usersStore.getUsers.map(user => user.login)
  ),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseBuyer', 'changeEverything')
  ),
  selectedUsers: [],
  isShowShipments: false
});

const selectObjectRef = ref(null);
const shipmentListRef = ref(null);
const tableOperationRef = ref(null);

const unmountSelectObject = async data => {
  if (!data?.obj?.id || data?.select_type === 'detal') {
    await tableOperationRef.value.clearAllAssembly();
    return null;
  }
  const { select_type, obj } = data;

  state.loader = true;
  shipmentListRef.value?.clearFilter();
  state.parentData = {
    parentType: select_type,
    parentId: obj.id
  };
  state.loader = false;
};
const unmount_clear_filters = async () => {
  state.loader = true;
  await shipmentListRef.value?.clearFilter();
  await selectObjectRef.value.clearObject();
  state.loader = false;
};

const toSetOrders = async shipments => {
  state.loader = true;
  await selectObjectRef.value.clearObject();
  await tableOperationRef.value.clearAllAssembly({
    cbedIds: shipments.cbed_ids,
    productIds: [shipments.productId]
  });
  state.loader = false;
};

const toSetOrdersWork = async work => {
  state.loader = true;
  await selectObjectRef.value.clearObject();
  await tableOperationRef.value.clearAllAssembly({
    cbedIds: work.cbed_ids,
    productIds: work.product_ids
  });
  state.loader = false;
};

// Формируем заявку в архиве
const shapeBid = async () => {
  const data = state.getAssembles.map(el => {
    return {
      name: el?.entity?.name || null,
      id: el?.entity?.id || null,
      kilvo: el.kolvo_shipments || 0
    };
  });

  showMessage('', 'Обработка началась, дождитесь результата...', '');

  const res = await metalWorkingStore.fetchMetalloworkShapeBid(data);
  if (!res || !res.pathZip)
    return showMessage('', 'Не удалось сформировать заявку', 'w');
  showMessage('', 'Заявка сформирована. Дождитесь загрузки.', 's');
  window.open(`${PATH_TO_FILE_CDN}/${res.pathZip}`, '_blank');
};

const printPage = async () => {
  state.css.tbody_header = '';

  await nextTick();

  print({
    printable: 'tablebody',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Операция: ' + props.name_operaiton,
    ignoreElements: [
      ...tableOperationRef.value.hideThisTh(),
      'checbox_th',
      'search_th'
    ],
    font_size: '10pt',
    maxWidth: '10%',
    onLoadingEnd: () => {
      state.css.tbody_header = 'fixed_table_85';
      state.starting_print = false;
    }
  });
};

const uploadToExcel = () => {
  let dt: any = new Date().toLocaleString('ru-RU').split(', ');
  dt = dt.join('_');

  const tablebody = document.getElementById('tablebody');
  const formatName = `Операция "${props.name_operaiton}" от ${dt}`;

  const workbook = XLSX.utils.table_to_book(tablebody, {
    sheet: 'sheet'
  });

  const wscols = Array.from({ length: 16 }, (_, inx) => {
    if (inx === 0) return { wch: 5 };
    return { wch: 20 };
  });

  const sheet = workbook.Sheets['sheet'];

  sheet['!cols'] = wscols;
  sheet['!cols'][5] = { hidden: true };
  sheet['!cols'][10] = { hidden: true };
  sheet['!cols'][16] = { hidden: true };
  sheet['!cols'][17] = { hidden: true };
  sheet['!cols'][18] = { hidden: true };

  sheet['!rows'][0] = { hpt: 25, hpx: 25, level: 2 };
  sheet['!rows'][1] = { hpt: 30, hpx: 30, level: 2 };

  sheet['A2'] = { t: 's', v: formatName };

  const wopts = {
    bookType: 'xlsx',
    bookSST: false,
    type: 'base64'
  };
  const wbout = XLSX.write(workbook, wopts);
  const mediaType =
    'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' +
    wbout;
  window.location.href = mediaType;
};

const selectTablecolum = () => {
  tableOperationRef.value.changeNormTime(true);
  state.starting_print = true;
};

const clearAllAssembly = async () => {
  state.loader = true;
  await tableOperationRef.value.clearAllAssembly();
  state.loader = false;
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await clearAllAssembly();
  await unmount_clear_filters();
};

onBeforeMount(async () => {
  if (!props.type_operation_id) return router.back();
  assembleStore.clearAssemble();
});
onUnmounted(async () => {
  assembleStore.clearAssemble();
});
</script>

<style scoped>
.scroll-table {
  user-select: none;
  width: 100%;
  height: 90vh !important;
  overflow-y: scroll;
}
th {
  word-break: break-all;
}

.params_td {
  padding: 0px;
}
.header_block > p {
  margin: 5px;
}
.header_block label {
  margin: 0px;
  cursor: pointer;
  user-select: none;
}
.last_column {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
}
.last_column > span:last-child {
  font-size: 12px;
  margin-top: 5px;
}
.last_column > span:first-child {
  font-size: 14px;
  font-weight: bold;
}
.p_select_header {
  display: flex;
  width: 400px;
  align-items: center;
}
.p_select_header > select {
  width: 100px;
}
.shipments_block {
  flex: 33%;

  margin-right: 3px;
}
.body_container {
  position: relative;
  display: flex;
}
.select-responsible {
  width: 200px;
}
.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}
</style>
