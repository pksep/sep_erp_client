<template>
  <ModalRight v-bind="props" width="1600px" @unmount-close="unmountClose">
    <template #title> Производственный путь сборки </template>

    <template #default>
      <div v-if="!state.loader">
        <div class="block">
          <table data-testid="ModalOperationPath-table">
            <thead data-testid="ModalOperationPath-thead">
              <tr data-testid="ModalOperationPath-tr">
                <th data-testid="ModalOperationPath-Th-numberOrder">
                  № Заказа
                </th>
                <th data-testid="ModalOperationPath-Th-dateShipments">
                  Дата план. отгрузки
                </th>
                <th data-testid="ModalOperationPath-Th-Kol">Кол-во, шт</th>
                <th data-testid="ModalOperationPath-Th-ReadinessPercentage">
                  Готовность %
                </th>
                <th data-testid="ModalOperationPath-Th-ReadinessForAssembly">
                  Готовность к сборке
                </th>
              </tr>
            </thead>
            <tbody data-testid="ModalOperationPath-tbody">
              <tr
                v-for="ship of state.shipments || []"
                :key="ship.id"
                :data-testid="`ModalOperationPath-tr-shipment${ship.id}`"
              >
                <td
                  :data-testid="`ModalOperationPath-td-NumberOrder${ship.id}`"
                >
                  {{ ship?.number_order }}
                </td>
                <td
                  :data-testid="`ModalOperationPath-td-DateShipments${ship.id}`"
                >
                  {{ dateToFormat(ship?.date_shipments) }}
                </td>
                <td
                  class="center"
                  :data-testid="`ModalOperationPath-td-kol${ship.id}`"
                >
                  {{ ship?.kol }}
                </td>
                <td
                  class="center"
                  :data-testid="`ModalOperationPath-Td-readinessPercentage${ship.id}`"
                >
                  {{ 0 }}
                </td>
                <td
                  class="center"
                  :data-testid="`ModalOperationPath-Td-readinessForAssembly${ship.id}`"
                >
                  {{ 0 }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <ComplectationCbed
          v-if="state.fetchedAssemble?.cbed"
          :izdel="state.fetchedAssemble?.cbed"
          data-testid="ModalOperationPath-ComplectationCbed"
        />

        <div class="pb_100" data-testid="ModalOperationPath-pb_100">
          <OperationTable
            ref="refsOperationTable"
            @unmount_mark="unmountSelectMark"
            @unmount_operation="unmountSelectOperation"
            :is-assembly="true"
            :tp="state.fetchedAssembleTechProcess"
            :izdeles="state.fetchedAssemble"
            v-if="state.fetchedAssembleTechProcess"
            data-testid="ModalOperationPath-OperationTable"
          />
          <h3 v-else data-testid="ModalOperationPath-h3-noActiveTechProcess">
            У данной сборки нет активного тех процесса
          </h3>
        </div>
        <div
          class="container__out-btn-control"
          id="button_control"
          data-testid="ModalOperationPath-ContainerOutBtnControl"
        >
          <div
            class="btn-control out-btn-control"
            style="position: fixed; bottom: 10px; width: 58%"
            data-testid="ModalOperationPath-btn-control"
          >
            <button
              class="btn-status"
              @click="initialize()"
              data-testid="ModalOperationPath-btn-StatusInitialize"
            >
              Актуализировать
            </button>
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="printPage"
              data-testid="ModalOperationPath-btn-StatusPrint"
            >
              Печать
            </button>

            <button
              v-if="state.markSelected?.id"
              class="btn-status btn-black"
              style="height: 0px"
              @click="deleteMarkChild"
              data-testid="ModalOperationPath-btn-StatusArchive"
            >
              В архив
            </button>

            <button
              v-if="
                state.selectedOperation?.id &&
                state.selectedOperation?.idx !== 1
              "
              class="btn-status btn-black"
              style="height: 0px"
              @click="addMarkChild"
              data-testid="ModalOperationPath-btn-StatusAddMark"
            >
              Добавить Отметку
            </button>
          </div>
        </div>
      </div>

      <Loader v-if="state.loader" data-testid="ModalOperationPath-Loader" />
    </template>
  </ModalRight>

  <!-- <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount', state.fetchedAssemble)"
      data-testid="ModalOperationPath-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalOperationPath-destroyModalRight"
    >
      <div
        id="spec_table"
        :style="hiddens"
        data-testid="ModalOperationPath-hiddens"
      >
        <h3 data-testid="ModalOperationPath-h3-path"></h3>
        <div v-if="!state.loader">
          <div class="block">
            <table data-testid="ModalOperationPath-table">
              <thead data-testid="ModalOperationPath-thead">
                <tr data-testid="ModalOperationPath-tr">
                  <th data-testid="ModalOperationPath-Th-numberOrder">
                    № Заказа
                  </th>
                  <th data-testid="ModalOperationPath-Th-dateShipments">
                    Дата план. отгрузки
                  </th>
                  <th data-testid="ModalOperationPath-Th-Kol">Кол-во, шт</th>
                  <th data-testid="ModalOperationPath-Th-ReadinessPercentage">
                    Готовность %
                  </th>
                  <th data-testid="ModalOperationPath-Th-ReadinessForAssembly">
                    Готовность к сборке
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalOperationPath-tbody">
                <tr
                  v-for="ship of state.shipments || []"
                  :key="ship.id"
                  :data-testid="`ModalOperationPath-tr-shipment${ship.id}`"
                >
                  <td
                    :data-testid="`ModalOperationPath-td-NumberOrder${ship.id}`"
                  >
                    {{ ship?.number_order }}
                  </td>
                  <td
                    :data-testid="`ModalOperationPath-td-DateShipments${ship.id}`"
                  >
                    {{ dateToFormat(ship?.date_shipments) }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalOperationPath-td-kol${ship.id}`"
                  >
                    {{ ship?.kol }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalOperationPath-Td-readinessPercentage${ship.id}`"
                  >
                    {{ 0 }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalOperationPath-Td-readinessForAssembly${ship.id}`"
                  >
                    {{ 0 }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <ComplectationCbed
            v-if="state.fetchedAssemble?.cbed"
            :izdel="state.fetchedAssemble?.cbed"
            data-testid="ModalOperationPath-ComplectationCbed"
          />

          <div class="pb_100" data-testid="ModalOperationPath-pb_100">
            <OperationTable
              ref="refsOperationTable"
              @unmount_mark="unmountSelectMark"
              @unmount_operation="unmountSelectOperation"
              :is-assembly="true"
              :tp="state.fetchedAssembleTechProcess"
              :izdeles="state.fetchedAssemble"
              v-if="state.fetchedAssembleTechProcess"
              data-testid="ModalOperationPath-OperationTable"
            />
            <h3 v-else data-testid="ModalOperationPath-h3-noActiveTechProcess">
              У данной сборки нет активного тех процесса
            </h3>
          </div>
          <div
            class="container__out-btn-control"
            id="button_control"
            data-testid="ModalOperationPath-ContainerOutBtnControl"
          >
            <div
              class="btn-control out-btn-control"
              style="position: fixed; bottom: 10px; width: 58%"
              data-testid="ModalOperationPath-btn-control"
            >
              <button
                class="btn-status"
                @click="initialize()"
                data-testid="ModalOperationPath-btn-StatusInitialize"
              >
                Актуализировать
              </button>
              <button
                class="btn-status btn-black"
                style="height: 0px"
                @click="printPage"
                data-testid="ModalOperationPath-btn-StatusPrint"
              >
                Печать
              </button>

              <button
                v-if="state.markSelected?.id"
                class="btn-status btn-black"
                style="height: 0px"
                @click="deleteMarkChild"
                data-testid="ModalOperationPath-btn-StatusArchive"
              >
                В архив
              </button>

              <button
                v-if="
                  state.selectedOperation?.id &&
                  state.selectedOperation?.idx !== 1
                "
                class="btn-status btn-black"
                style="height: 0px"
                @click="addMarkChild"
                data-testid="ModalOperationPath-btn-StatusAddMark"
              >
                Добавить Отметку
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="ModalOperationPath-Loader" />
  </div> -->
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /assembly Сборка
 * [DiscoveryConditions]:
 * Кликнул на ячейку в колонке Операции "Иконка крестика"
 */

import ComplectationCbed from '@/components/Assembly/ComplectationTable';
import OperationTable from '@/components/Sclad/OperationPathInfo';
import { reactive, ref, watch } from 'vue';
import { useShipmentStore } from '@/stores/shipments';
import { showMessage } from '@/utils';
import print from 'print-js';
import { useAssembleStore } from '@/stores/assemble';
import {
  IModalOperationPathEmit,
  IModalOperationPathProps
} from '@/components/Assembly/interfaces/interfaces';
import { dateToFormat } from '@sep-erp-server/zod-shared';
import ModalRight from '@/UI/ModalRight.vue';

const shipmentsStore = useShipmentStore();
const assembleStore = useAssembleStore();

const emits = defineEmits<IModalOperationPathEmit>();

const props = withDefaults(defineProps<IModalOperationPathProps>(), {});

const refsOperationTable = ref(null);

const state = reactive({
  shipments: [],
  tp: null,

  loader: false,
  fetchedAssembleTechProcess: null,
  fetchedAssemble: null,

  typeOperation: null,

  markSelected: null,
  selectedOperation: null
});

const unmountSelectOperation = operation => {
  if (!operation.id) return;

  state.markSelected = null;
  state.selectedOperation = operation;
};

const unmountSelectMark = mark => {
  if (!mark.id) return;

  state.selectedOperation = null;
  state.markSelected = mark;
};

const unmountClose = (): void => {
  unmountSave();
  emits('unmount-close');
};

const unmountSave = (): void => {
  emits('unmount-save', state.fetchedAssemble);
};

const deleteMarkChild = () => {
  if (!state.markSelected?.id)
    return showMessage('', 'Отметка выполнения не выбрана', 'w');

  refsOperationTable.value.deleteMarkChild(state.markSelected.id);

  if (state.markSelected?.oper_id && state.fetchedAssembleTechProcess) {
    const parentOperation = state.fetchedAssembleTechProcess?.operations.find(
      oper => oper.id === state.markSelected.oper_id
    );
    if (parentOperation?.marks)
      parentOperation.marks = parentOperation.marks?.filter(
        mark => mark.id !== state.markSelected.id
      );
  }
};

const addMarkChild = () => {
  if (!state.selectedOperation?.id) return;
  refsOperationTable.value.addMark(state.selectedOperation);
};

const printPage = (): void => {
  print({
    printable: 'spec_table',
    type: 'html',
    targetStyles: ['*'],
    ignoreElements: ['button_control'],
    documentTitle: 'Производственный путь сборки',
    font_size: '10pt',
    maxWidth: '100%'
  } as any);
};

const initialize = async () => {
  state.loader = true;

  const assemble = await assembleStore.fetchAssembleById(props.assembleId);

  assemble.tech_process = assemble?.cbed?.techProcesses
    ? assemble.cbed.techProcesses
    : null;

  state.fetchedAssembleTechProcess = assemble.tech_process;
  state.fetchedAssemble = assemble;

  for (const item of assemble?.cbed?.shipments || []) {
    const ships = await shipmentsStore.fetchAllShipmentsById({
      id: item.id,
      light: true
    });

    if (ships) state.shipments.push(ships);
  }
  state.loader = false;
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      if (!props.assembleId) return unmountClose();
      await initialize();
    }
  }
);
</script>

<style scoped>
.table-end {
  margin-bottom: 100px;
}
.span-type-files-pdf {
  height: 500px;
}
#viewer-frame-pdf {
  width: 100%;
  height: 100%;
}
.abnf {
  padding: 10px;
  cursor: pointer;
}
.slider {
  margin: 5px;
  display: flex;
  justify-content: space-between;
  align-content: center;
  padding: 10px;
  user-select: none;
}
.left-block {
  width: 40%;
}
.left-block p {
  margin-top: 8px;
}
.left-block p span {
  padding: 2px;
}
.right-block {
  width: 60%;
  display: flex;
  justify-content: flex-end;
  flex-direction: column;
}
textarea {
  height: 90px;
  width: 90%;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
h4 {
  font-weight: inherit;
  font-size: 20px;
}
.main-fb-modal-block p {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  justify-content: space-between;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
.fb-img-block {
  width: 100%;
  height: 300px;
}
.out-btn-control {
  margin-top: 10px;
}
table {
  width: 100%;
}
table th {
  text-align: start;
}
.span-type-files {
  width: 100%;
  display: flex;
  height: 100%;
  justify-content: center;
  align-items: center;
  font-size: 70px;
  color: #606060;
  background: #a4a4a4;
}
.imgShow-modal {
  height: 100%;
  max-width: 100%;
}
.imgShow-modal-div {
  display: flex;
  justify-content: center;
  widows: 100%;
  height: 100%;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 80%;
}
.left-block-modal {
  width: 40%;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 80%;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 60%;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 40%;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 40%;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
