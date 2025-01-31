<template>
  <div data-testid="TableOperationBody-Container">
    <div class="block header_block">
      <p class="p_select_header" data-testid="TableOperationBody-SelectHeader">
        <label
          for="statusOperation"
          data-testid="TableOperationBody-StatusLabel"
          >Сортировать по Статусу</label
        >
        <select
          id=""
          class="select-small"
          v-model="state.selectStatusOperation"
          data-testid="TableOperationBody-StatusSelect"
        >
          <option
            v-for="stat of state.statusOperation"
            :key="stat"
            data-testid="TableOperationBody-StatusOption"
          >
            {{ stat }}
          </option>
        </select>
      </p>
      <p
        class="select-responsible"
        v-if="props.setResponsibleUsers && state.getUsers.length"
        data-testid="TableOperationBody-ResponsibleSelect"
      >
        <multiselect
          v-model="state.selectedUsers"
          :options="state.getUsersForMultiselect"
          mode="multiple"
          :close-on-select="false"
          placeholder="Выбрать исполнителей"
          :searchable="true"
          data-testid="TableOperationBody-ResponsibleMultiselect"
        />
      </p>
    </div>
    <h4 data-testid="TableOperationBody-SortByParent">
      Сортировка по родителю:
    </h4>
    <SelectObject
      @unmount="unmountSelectObject"
      ref="selectObjectRef"
      :is-show-detal="false"
      data-testid="TableOperationBody-SelectObject"
    />

    <div
      style="margin-top: 20px; display: flex; gap: 10px"
      data-testid="TableOperationBody-ShipmentsDiv"
    >
      <button
        style="width: 162px; font-size: 11px"
        @click="state.isShowShipments = !state.isShowShipments"
        data-testid="TableOperationBody-Button-TaskOrder"
      >
        {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
        data-testid="TableOperationBody-Button-ClearFilter"
      >
        Сбросить все фильтры
      </button>
    </div>
    <div class="body_container" data-testid="TableOperationBody-BodyContainer">
      <ShipmentList
        v-if="state.isShowShipments"
        :width="'100%'"
        ref="shipmentListRef"
        :modelsInclude="[IzdType.detal]"
        @unmount_set="toSetOrders"
        @unmount_set_work="toSetOrdersMetal"
        @update_data="clearMetallworkingHandle"
        data-testid="TableOperationBody-ShipmentList"
      />

      <div>
        <TableOperation
          :starting_print="state.starting_print"
          :parentData="state.parentData"
          ref="operationTableRef"
          :selectStatusOperation="state.selectStatusOperation"
          :type_operation_id="props.type_operation_id"
          :name_operaiton="props.name_operaiton"
          :filterByIds="props.filterByIds"
          :setResponsibleUsers="props.setResponsibleUsers"
          data-testid="TableOperationBody-TableOperation"
        />
      </div>
    </div>
    <div class="btn-control" data-testid="TableOperationBody-BtnControl">
      <button
        class="btn-small"
        v-if="props.setResponsibleUsers"
        @click="emits('unmountResponsibleUsers', state.selectedUsers)"
        data-testid="TableOperationBody-SelectResponsibleUsersBtn"
      >
        Выбрать исполнителей
      </button>
      <button
        v-if="state.hasAcess"
        class="btn-small"
        @click="shapeBid"
        data-testid="TableOperationBody-ShapeBidBtn"
      >
        Сформировать заявку
      </button>
      <button
        class="btn-small"
        v-if="!state.starting_print"
        @click="selectTables"
        data-testid="TableOperationBody-SelectTablesBtn"
      >
        Выбрать столбцы для печати
      </button>
      <button
        class="btn-small"
        v-else
        @click="printPage"
        data-testid="TableOperationBody-PrintBtn"
      >
        Печать
      </button>
      <button
        class="btn-small"
        @click="uploadToExcel"
        data-testid="TableOperationBody-UploadToExcelBtn"
      >
        Экспорт в EXCEL
      </button>
    </div>
    <div
      v-if="state.getMetaloworkings.length == 0"
      style="margin-top: 20px"
      data-testid="TableOperationBody-NoOperations"
    >
      Операций не найдено
    </div>
    <Loader v-if="state.loader" data-testid="TableOperationBody-Loader" />
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /complectmetall
 * [DiscoveryConditions]:
 *
 */
import * as XLSX from 'xlsx';
import print from 'print-js';
import TableOperation from '@/components/Metalloworking/TableOperation';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import SelectObject from '@/UI/SelectObject';
import { showMessage } from '@/utils/';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import { computed, nextTick, reactive, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useUsersStore } from '@/stores/users';
import { ITableOperationBodyProps } from './interfaces/interfaces';
import { IzdType, MetalloworkingStatus } from '@sep-erp-server/zod-shared';

const usersStore = useUsersStore();
const authStore = useAuthStore();
const metalWorkingStore = useMetalworkingStore();

const emits = defineEmits(['unmountResponsibleUsers']);

const props = withDefaults(defineProps<ITableOperationBodyProps>(), {
  filterByIds: () => []
});

const state = reactive({
  loader: false,

  statusOperation: [
    MetalloworkingStatus.all,
    MetalloworkingStatus.processing,
    MetalloworkingStatus.calculating
  ],
  selectStatusOperation: MetalloworkingStatus.all,

  starting_print: false,

  parentData: {
    parentType: null,
    parentId: null
  },

  hasAcess: computed(() =>
    authStore.hasRoleAccess('metalloworking', 'changeEverything')
  ),
  getMetaloworkings: computed(() => metalWorkingStore.getMetaloworkings),

  getUsers: computed(() => usersStore.getUsers),
  getUsersForMultiselect: computed(() =>
    usersStore.getUsers.map(user => user.login)
  ),
  selectedUsers: [],
  isShowShipments: false
});

const selectObjectRef = ref(null);
const shipmentListRef = ref(null);
const operationTableRef = ref(null);

const clearMetallworkingHandle = async () => {
  await operationTableRef.value.clearAllMetallworking();
};

const unmountSelectObject = async data => {
  if (!data?.obj?.id || data?.select_type === IzdType.detal) {
    await operationTableRef.value.clearAllMetallworking();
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

const toSetOrders = async shipments => {
  state.loader = true;
  await selectObjectRef.value.clearObject();
  await operationTableRef.value.clearAllMetallworking({
    detalIds: shipments.detal_ids
  });
  state.loader = false;
};

const toSetOrdersMetal = async work => {
  state.loader = true;
  await selectObjectRef.value.clearObject();
  await operationTableRef.value.clearAllMetallworking({
    detalIds: work.detal_ids
  });
  state.loader = false;
};
// Формируем заявку в архиве
const shapeBid = async () => {
  const data = state.getMetaloworkings.map(el => {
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
  operationTableRef.value.changeShowZag(true);
  operationTableRef.value.changeNormTime(true);
  operationTableRef.value.changeCss('');

  await nextTick();
  print({
    printable: 'tablebody',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Операция: ' + props.name_operaiton,
    ignoreElements: [
      ...operationTableRef.value.returnHidesTh(),
      'checbox_th',
      'search_th'
    ],
    font_size: '10pt',
    maxWidth: '10%',
    onLoadingEnd: () => {
      operationTableRef.value.changeCss('fixed_table_85');
      state.starting_print = false;
    }
  } as any);
};

const selectTables = () => {
  operationTableRef.value.changeShowZag(true);
  operationTableRef.value.changeNormTime(true);
  state.starting_print = true;
};

const uploadToExcel = () => {
  const dt = new Date().toLocaleString('ru-RU').split(', ');
  const dtArr = dt.join('_');

  const tablebody = document.getElementById('tablebody');
  const formatName = `Операция "${props.name_operaiton}" от ${dtArr}`;

  const workbook = XLSX.utils.table_to_book(tablebody, {
    sheet: 'sheet'
  });

  const wscols = Array.from({ length: 16 }, (_, inx) => {
    if (inx === 0) return { wch: 5 };
    return { wch: 20 };
  });

  const sheet = workbook.Sheets['sheet'];

  sheet['!cols'] = wscols;
  sheet['!cols'][6] = { hidden: true };
  sheet['!cols'][7] = { hidden: true };
  sheet['!cols'][8] = { hidden: true };
  sheet['!cols'][14] = { hidden: true };
  sheet['!cols'][20] = { hidden: true };
  sheet['!cols'][21] = { hidden: true };
  sheet['!cols'][22] = { hidden: true };

  sheet['!rows'][0] = { hpt: 25, hpx: 25, level: 2 };
  sheet['!rows'][1] = { hpt: 30, hpx: 30, level: 2 };

  sheet['A2'] = { t: 's', v: formatName };

  const wopts: XLSX.WritingOptions = {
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

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await clearMetallworkingHandle();
};
</script>

<style scoped>
th {
  word-break: break-all;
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

.flex {
  display: flex;
  flex: 1 1 66%;
}
</style>
