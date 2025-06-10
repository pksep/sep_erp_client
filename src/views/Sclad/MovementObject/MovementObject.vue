<template>
  <BasePage data-testid="MovementObject" class="movement-object">
    <template #title>
      {{ $tt('views.movement.title') }}
    </template>
    <div class="movement-object__filters">
      <ParentFilter
        data-testid="MovementObject-ParentFilter"
        @unmount="unmountParentFilter"
      />
      <YCalendar
        data-testid="MovementObject-MovementObject-DatePicterRange"
        is-range
        class="movement-object__calendar"
        @change="unmountDate"
      />
    </div>
    <section class="movement-object__section">
      <YTableNew
        class="movement-object__table"
        data-testid="MovementObject-MovementObject-Table"
      >
        <template #head>
          <YHeadTableRowNew
            data-testid="MovementObject-MovementObject-TableHeaderRow"
            class="movement-object__table-row"
          >
            <YTableTh
              data-testid="MovementObject-MovementObject-TableHeaderNumber"
              class="movement-object-table__th-number"
            >
              №
            </YTableTh>
            <template
              v-for="item of state.movementTableItems.header"
              :key="item.label"
            >
              <YTableTh
                :class="`${transformToClasses(item.label, ['movement-object', 'table'])}`"
                :data-testid="`DeficitCbed-TableHeader-${toPascalCase(item.label)}`"
              >
                {{ $tt(item.label) }}
              </YTableTh>
            </template>
          </YHeadTableRowNew>
        </template>
        <template #body>
          <YTableRowNew
            v-for="(hist, inx) of state.movementObjectsHistory"
            :key="hist.id"
            :data-testid="`MovementObject-MovementObject-TableRow-${hist.id}`"
          >
            <YTableTd
              class="center"
              :data-testid="`MovementObject-MovementObject-TableCell-Number${hist.id}`"
            >
              {{ inx + 1 }}
            </YTableTd>
            <YTableTd
              :data-testid="`MovementObject-MovementObject-TableCell-CreationDate${hist.id}`"
            >
              {{ getLocalDate(hist.createdAt) }}
            </YTableTd>
            <!-- Дата и время создания -->
            <YTableTd
              class="center"
              @click="openComing(hist)"
              :data-testid="`MovementObject-MovementObject-TableCell-Incoming${hist.id}`"
            >
              <div class="text-underline" v-if="hist.coming && hist.coming > 0">
                <span class="movement-object__table__td-coming">
                  {{ hist.coming }}
                  <YIcon name="arrow-up" width="16" height="16" />
                </span>
              </div>
              <template v-else> 0 </template>
            </YTableTd>
            <!-- Приход -->
            <YTableTd
              class="movement-object__table__td-consumption center"
              :data-testid="`MovementObject-TableCell-Outgoing${hist.id}`"
            >
              <span
                class="movement-object__table__td-consumption"
                v-if="hist.consumption && hist.consumption > 0"
              >
                {{ hist.consumption }}
                <YIcon name="arrow-down" width="16" height="16" />
              </span>
              <template v-else> 0 </template>
            </YTableTd>
            <!-- Расход -->
            <YTableTd
              class="movement-object__table__td-outgoing center"
              :data-testid="`MovementObject-MovementObject-TableCell-Balance${hist.id}`"
            >
              {{ hist.remainder || 0 }}
            </YTableTd>
            <!-- Остаток -->
            <YTableTd
              :data-testid="`MovementObject-MovementObject-TableCell-Base${hist.id}`"
            >
              {{ hist.base }}
            </YTableTd>
            <!-- Основание -->
          </YTableRowNew>
        </template>
      </YTableNew>
    </section>
    <ModalUpComing
      :key="state.key_up_coming"
      v-if="state.key_up_coming"
      :waybill_id="state.waybill_id"
      :data-testid="`MovementObject-MovementObject-ModalUpComing-UpComingModal${state.waybill_id}`"
    />
    <YLoader
      data-testid="MovementObject-MovementObject-Loader-Loading"
      v-if="state.loader"
    />
  </BasePage>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils';
import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing';
import ParentFilter from '@/UI/ParentFilter.vue';
import { reactive, computed } from 'vue';
import { useMovementObjectStore } from '@/stores/movement-object';
import { getDateForRequest } from '@/utils/date/get-date-for-request';
import BasePage from '@/components/BasePage/BasePage.vue';
import { movementTableItems } from './movements-items';
import { transformToClasses } from '@/utils/translate';
import { toPascalCase } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';

const movementObjectStore = useMovementObjectStore();
const state = reactive({
  loader: false,

  waybill_id: null,
  key_up_coming: null,
  movementObjectsHistory: computed(
    () => movementObjectStore.movementObjectsHistory
  ),
  type: null,
  data: null,
  range: null,
  movementTableItems
});

const unmountDate = async range => {
  state.range = range;
  if (state.data) {
    await fetchHistory();
  }
};

const unmountParentFilter = async data => {
  if (!data) return false;
  state.data = data.map(obj => ({ id: obj.id, type: obj.type }));
    console.log('get-a-obj', state.data)
  await fetchHistory();
};

const fetchHistory = async () => {
  if (!state.data) return;
  state.loader = true;

  const startDate = getDateForRequest(state.range?.start || '1970-01-01');
  const endDate = getDateForRequest(state.range?.end || '2100-12-31');

  state.range = await movementObjectStore.fetchOneObjectHistory({
    parentItems: state.data,
    startDate,
    endDate
  });
  state.loader = false;
};

const openComing = hist => {
  const { waybill_id } = hist;
  if (!waybill_id) return showMessage('', 'Приход не найден', 'w');

  state.waybill_id = waybill_id;
  state.key_up_coming = random(1, 999);
};
</script>

<style scoped>
.movement-object {
  display: grid;
  grid-template-columns: min-content;
  gap: 10px;
}

.movement-object__filters {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 10px;
  margin-top: -10px;
  & :deep(.select-list-yui-kit) {
    --width: 400px;
  }
}

.movement-object__section {
  padding: 10px;
  background-color: var(--white);
}

.movement-object__table {
  height: calc(100vh - 235px);
  & .table-td {
    --td-vertical-padding: 11px;
  }
  & th {
    height: 66px;
  }
  & th.movement-object-table__th-number {
    width: 65px;
  }
  & th.movement-object-table__th-dateTime {
    width: 300px;
  }
  & th.movement-object-table__th-incoming {
    width: 125px;
  }
  & th.movement-object-table__th-outgoing {
    width: 125px;
  }
  & th.movement-object-table__th-balance {
    width: 125px;
  }
  & th.movement-object-table__th-base {
    width: 400px;
  }
}

span.movement-object__table__td-coming {
  display: inline-flex;
  align-items: center;
  place-content: center;
  color: var(--text-green);
  position: relative;
  &::after {
    content: '';
    position: absolute;
    bottom: -2px;
    margin-left: auto;
    margin-right: auto;
    width: 100%;
    height: 1px;
    background-color: var(--text-green);
  }
}

span.movement-object__table__td-consumption {
  color: var(--text-red);
  display: inline-flex;
  align-items: center;
  place-content: center;
}
</style>
