<template>
  <div data-testid="MovementObject-MovementObject-Container">
    <h3 data-testid="MovementObject-MovementObject-Heading">
      Движение Изделий, Сборок, Деталей
    </h3>
    <SelectObject
      @unmount="unmount_select_object"
      data-testid="MovementObject-MovementObject-SelectObject"
    />
    <div
      class="range_block"
      data-testid="MovementObject-MovementObject-RangeBlock"
    >
      <DatePicterRange
        data-testid="MovementObject-MovementObject-DatePicterRange"
        @unmount="unmountDate"
      />
    </div>
    <table
      id="defizd_table"
      v-if="state.movementObjectsHistory.length"
      data-testid="MovementObject-MovementObject-Table"
    >
      <tbody
        class="fixed_table_85"
        data-testid="MovementObject-MovementObject-FixedTableBody"
      >
        <tr data-testid="MovementObject-MovementObject-TableHeaderRow">
          <th data-testid="MovementObject-MovementObject-TableHeaderNumber">
            №
          </th>
          <th data-testid="MovementObject-MovementObject-TableHeaderDateTime">
            Дата и время создания
          </th>
          <th data-testid="MovementObject-MovementObject-TableHeaderIncoming">
            Приход
          </th>
          <th data-testid="MovementObject-MovementObject-TableHeaderOutgoing">
            Расход
          </th>
          <th data-testid="MovementObject-MovementObject-TableHeaderBalance">
            Остаток
          </th>
          <th data-testid="MovementObject-MovementObject-TableHeaderBase">
            Основание
          </th>
        </tr>
      </tbody>
      <tbody data-testid="MovementObject-MovementObject-TableBody">
        <tr
          v-for="(hist, inx) of state.movementObjectsHistory"
          :key="hist.id"
          class="td-row"
          :data-testid="`MovementObject-MovementObject-TableRow-${hist.id}`"
        >
          <td
            class="center"
            :data-testid="`MovementObject-MovementObject-TableCell-Number${hist.id}`"
          >
            {{ inx + 1 }}
          </td>
          <td
            class="center"
            :data-testid="`MovementObject-MovementObject-TableCell-CreationDate${hist.id}`"
          >
            {{ new Date(hist.createdAt).toLocaleString('ru-RU') }}
          </td>
          <!-- Дата и время создания -->
          <td
            :class="'center ' + (hist.coming ? 'href' : '')"
            @click="openComing(hist)"
            :data-testid="`MovementObject-MovementObject-TableCell-Incoming${hist.id}`"
          >
            {{ hist.coming || 0 }}
          </td>
          <!-- Приход -->
          <td
            class="center"
            :data-testid="`MovementObject-MovementObject-TableCell-Outgoing${hist.id}`"
          >
            {{ hist.consumption || 0 }}
          </td>
          <!-- Расход -->
          <td
            class="center"
            :data-testid="`MovementObject-MovementObject-TableCell-Balance${hist.id}`"
          >
            {{ hist.remainder || 0 }}
          </td>
          <!-- Остаток -->
          <td
            class="center"
            :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
          >
            {{ hist.base }}
          </td>
          <!-- Основание -->
        </tr>
      </tbody>
    </table>
    <h3 data-testid="MovementObject-MovementObject-NoMovementHistory" v-else>
      Истории движений не найдены
    </h3>
    <ModalUpComing
      :open="state.isShowWaybillModal"
      :waybill_id="state.waybill_id"
      :data-testid="`MovementObject-MovementObject-ModalUpComing-UpComingModal${state.waybill_id}`"
      @unmount-close="unmountCloseWaybillModal"
    />
    <Loader
      data-testid="MovementObject-MovementObject-Loader-Loading"
      v-if="state.loader"
    />
  </div>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils';
import SelectObject from '@/UI/SelectObject';
import DatePicterRange from '@/UI/DatePicterRange';
import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing.vue';
import { reactive, computed } from 'vue';
import { useMovementObjectStore } from '@/stores/movement-object';
import { getDateForRequest } from '@/utils/date/get-date-for-request';

const movementObjectStore = useMovementObjectStore();
const state = reactive({
  loader: false,

  waybill_id: null,
  isShowWaybillModal: false,
  movementObjectsHistory: computed(
    () => movementObjectStore.movementObjectsHistory
  ),
  type: null,
  entity: null,
  range: null
});

const unmountDate = async (range): Promise<void> => {
  state.range = range;
  if (state.entity) {
    await fetchHistory();
  }
};

const unmountCloseWaybillModal = (): void => {
  state.isShowWaybillModal = false;
};

const unmount_select_object = async (data): Promise<void> => {
  if (!data) return;
  const { select_type, entity } = data;
  state.type = select_type;
  state.entity = entity;
  await fetchHistory();
};

const fetchHistory = async (): Promise<void> => {
  if (!state.entity) return;
  state.loader = true;

  const startDate = getDateForRequest(state.range?.start || '1970-01-01');
  const endDate = getDateForRequest(state.range?.end || '2100-12-31');

  state.range = await movementObjectStore.fetchOneObjectHistory({
    type: state.type,
    id: state.entity.id,
    startDate,
    endDate
  });
  state.loader = false;
};

const openComing = (hist): void => {
  const { waybill_id } = hist;
  if (!waybill_id) return showMessage('', 'Приход не найден', 'w');

  state.waybill_id = waybill_id;
  state.isShowWaybillModal = true;
};
</script>

<style scoped>
#defizd_table {
  width: 700;
}
.range_block {
  margin-top: 20px;
  margin-bottom: 20px;
}
</style>
