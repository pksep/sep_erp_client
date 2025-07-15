<template>
  <section :data-testid="props.dataTestid">
    <div
      class="deficit-cbed__with-filters"
      :data-testid="`${props.dataTestid}-WithFilters`"
    >
      <OrderFilter
        class="deficit-cbed__order-filter"
        data-testid="DeficitCbed-Filters-OrderFilter"
        is-one
      />
      <!--
      @unmount-select="orderFiltering"
      @unmount-type="typeOrderFiltering"
      -->
      <div
        class="deficit-cbed-filters"
        :data-testid="`${props.dataTestid}-Filters`"
      >
        <ParentFilter />
        <YFilterTag
          data-testid="DeficitCbed-Filters-Status"
          title="Статус: "
          :multiply="false"
          :options="state.statusOperation"
          :selected-values="[state.selectStatusOperation]"
          @change="value => selectFilter(value)"
        />
      </div>
      <div>
        <TableOperation
          :parent-data="state.parentData"
          :select-status-operation="state.selectStatusOperation"
          :operation-id="props.operationId"
          :operation-name="props.operationName"
          is-assembly
          data-testid="TableOperationBody-TableOperation-TableOperation"
        />
        <!-- ref="tableOperationRef" -->
        <!-- :starting_print="state.starting_print" -->
        <!-- @unmount_clear_filters="unmount_clear_filters" -->
        <div class="assembly-operation__buttons">
          <YButton
            @click="selectTablecolum"
            size="small"
            data-testid="TableOperationBody-Button-SelectTableColumns"
          >
            Столбцы для печати
          </YButton>
          <YButton
            @click="uploadToExcel"
            size="small"
            disabled
            data-testid="TableOperationBody-Button-ExportToExcel"
          >
            Экспорт в EXCEL
          </YButton>
          <YButton
            @click="shapeBid"
            :disabled="!state.hasAcess"
            size="small"
            data-testid="TableOperationBody-Button-ShapeBid"
          >
            Сформировать заявку
          </YButton>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import * as XLSX from 'xlsx';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { showMessage } from '@/utils/';
import { onBeforeMount, reactive, computed, ref, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAssembleStore } from '@/stores/assemble';
import { useAuthStore } from '@/stores/auth';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useUsersStore } from '@/stores/users';
import TableOperation from '@/components/Assembly/TableOperation.vue';
import { ITableOperationBodyProps } from '@/components/Assembly/interfaces/interfaces';
import { AssembleStatus } from '@sep-erp-server/zod-shared';
import ParentFilter from '@/UI/ParentFilter.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';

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
  shipmentId: null,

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
  if (!data?.entity?.id) {
    await tableOperationRef.value.clearAllAssembly();
    return null;
  }
  const { select_type, entity } = data;

  state.loader = true;
  shipmentListRef.value?.clearFilter();
  state.parentData = {
    parentType: select_type,
    parentId: entity.id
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
    shipmentId: shipments.id,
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

/*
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
  } as any);
};
*/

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
  const wbout = XLSX.write(workbook, wopts as any);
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
  if (!props.operationId) return router.back();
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
  height: 65vh !important;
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
  top: 0px;
}
</style>
