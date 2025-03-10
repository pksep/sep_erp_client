<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount', state.fetchedMetaloworking)"
      data-testid="ModalOperationPathMetaloworking-DestroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalOperationPathMetaloworking-DestroyModalRight"
    >
      <div
        id="spec_table"
        :style="hiddens"
        data-testid="ModalOperationPathMetaloworking-ProductionPath-Hiddens"
      >
        <h3 data-testid="ModalOperationPathMetaloworking-ProductionPath-Title">
          Производственный путь Детали
        </h3>
        <div
          v-if="!state.loader"
          data-testid="ModalOperationPathMetaloworking-LoadingBlock"
        >
          <div
            class="block"
            data-testid="ModalOperationPathMetaloworking-Block"
          >
            <table
              v-if="state.shipments && state.fetchedMetaloworking"
              data-testid="ModalOperationPathMetaloworking-Shipments-Table"
            >
              <thead data-testid="ModalOperationPathMetaloworking-Thead">
                <tr
                  data-testid="ModalOperationPathMetaloworking-Thead-TableRow"
                >
                  <th
                    data-testid="ModalOperationPathMetaloworking-Thead-Number"
                  >
                    № Заказа
                  </th>
                  <th
                    data-testid="ModalOperationPathMetaloworking-Thead-DatePlanOrder"
                  >
                    Дата план. отгрузки
                  </th>
                  <th data-testid="ModalOperationPathMetaloworking-Thead-Izd">
                    Изделие
                  </th>
                  <th data-testid="ModalOperationPathMetaloworking-Thead-Detal">
                    Деталь
                  </th>
                  <th
                    data-testid="ModalOperationPathMetaloworking-Thead-Designation"
                  >
                    Обозначение
                  </th>
                  <th
                    data-testid="ModalOperationPathMetaloworking-Thead-Quantity"
                  >
                    Кол-во, шт
                  </th>
                  <th
                    data-testid="ModalOperationPathMetaloworking-Thead-Complete"
                  >
                    Готовность %
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalOperationPathMetaloworking-Tbody">
                <tr
                  data-testid="ModalOperationPathMetaloworking-Tbody-TableRow"
                >
                  <td
                    data-testid="ModalOperationPathMetaloworking-TableCell-TableRow"
                  >
                    {{
                      state.fetchedMetaloworking?.shipments?.number_order || ''
                    }}
                  </td>
                  <td
                    data-testid="ModalOperationPathMetaloworking-TableCell-DateToForm"
                  >
                    {{
                      dateToFormat(
                        state.fetchedMetaloworking?.shipments?.date_shipments
                      ) || ''
                    }}
                  </td>
                  <td
                    data-testid="ModalOperationPathMetaloworking-TableCell-ProductName"
                  >
                    {{ state.fetchedMetaloworking?.product?.name || '' }}
                  </td>
                  <td
                    data-testid="ModalOperationPathMetaloworking-TableCell-DetalName"
                  >
                    {{ state.fetchedMetaloworking?.detal?.name || '' }}
                  </td>
                  <td
                    data-testid="ModalOperationPathMetaloworking-TableCell-DetalDesignation"
                  >
                    {{ state.fetchedMetaloworking?.detal?.designation || '' }}
                  </td>
                  <td
                    data-testid="ModalOperationPathMetaloworking-TableCell-KolvoAll"
                  >
                    {{ state.fetchedMetaloworking?.kolvo_all }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalOperationPathMetaloworking-TableCell-Zero"
                  >
                    {{ 0 }}
                  </td>
                </tr>
              </tbody>
            </table>

            <table
              v-if="state.fetchedMetaloworking"
              data-testid="ModalOperationPathMetaloworking-Table2"
            >
              <thead
                data-testid="ModalOperationPathMetaloworking-Table2-Header"
              >
                <tr
                  data-testid="ModalOperationPathMetaloworking-Table2-TableRow"
                >
                  <th
                    data-testid="ModalOperationPathMetaloworking-Table2-Material"
                  >
                    Материал
                  </th>
                  <th
                    data-testid="ModalOperationPathMetaloworking-Table2-TypeHarpses"
                  >
                    Тип заготовки
                  </th>
                  <th
                    data-testid="ModalOperationPathMetaloworking-Table2-DimensionsWorkpiece"
                  >
                    Габариты заготовки, мм
                  </th>
                  <!-- Масса заготовки = масса детали + отходы -->
                  <th
                    data-testid="ModalOperationPathMetaloworking-Table2-MassOfTheWorkpiece"
                  >
                    Масса заготовки, кг
                  </th>
                  <th
                    data-testid="ModalOperationPathMetaloworking-Table2-MassDetal"
                  >
                    Масса детали, кг
                  </th>
                  <th
                    data-testid="ModalOperationPathMetaloworking-Table2-ConsumptionRate"
                  >
                    Норма расхода итого
                  </th>
                  <th
                    data-testid="ModalOperationPathMetaloworking-Table2-AmountWaste"
                  >
                    Кол-во отходов, кг
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalOperationPathMetaloworking-Table2-Tbody">
                <tr
                  data-testid="ModalOperationPathMetaloworking-Table2-TableRow"
                >
                  <td
                    data-testid="ModalOperationPathMetaloworking-Table2-TableName"
                  >
                    {{
                      state.fetchedMetaloworking?.detal?.mat_za_obj?.name || ''
                    }}
                  </td>
                  <td
                    data-testid="ModalOperationPathMetaloworking-Table2-TableMaterial"
                  >
                    {{
                      state.fetchedMetaloworking?.detal?.mat_za_obj?.material
                        ?.name || ''
                    }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalOperationPathMetaloworking-Table2-TableCharacteristic"
                  >
                    {{
                      state.characteristic.dxl
                        ? state.characteristic.dxl.d +
                          'x' +
                          state.characteristic.dxl?.l
                        : ''
                    }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalOperationPathMetaloworking-Table2-TableMass"
                  >
                    {{ state.characteristic.mass || '' }}
                  </td>
                  <td
                    data-testid="ModalOperationPathMetaloworking-Table2-TableMassDetal"
                    class="center"
                  >
                    {{ state.mass_detal }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalOperationPathMetaloworking-Table2-ConsumptionRate"
                  >
                    {{
                      state.fetchedMetaloworking?.detal
                        ? (
                            Number(state.characteristic.trash) *
                            state.fetchedMetaloworking?.kolvo_shipments
                          )?.toFixed(3)
                        : ''
                    }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalOperationPathMetaloworking-Table2-AmountWaste"
                  >
                    {{
                      state.fetchedMetaloworking?.detal
                        ? (
                            Number(state.characteristic.trash) *
                            state.fetchedMetaloworking?.kolvo_shipments
                          )?.toFixed(3)
                        : ''
                    }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div
            class="operation_table"
            data-testid="ModalOperationPathMetaloworking-OperationTable-Wrapper"
          >
            <OperationTable
              ref="operationTable"
              @unmount_mark="unmountSelectMark"
              @unmount_operation="unmountSelectOperation"
              :tp="state.fetchedMetaloworkingProcess"
              :izdeles="state.fetchedMetaloworking"
              v-if="
                state.fetchedMetaloworkingProcess && state.fetchedMetaloworking
              "
              data-testid="ModalOperationPathMetaloworking-OperationTable"
            />
            <h3
              data-testid="ModalOperationPathMetaloworking-OperationTable-NotFound"
              v-else
            >
              У данной детали нет активного тех процесса
            </h3>
          </div>

          <div
            class="btn-control out-btn-control"
            id="button_control"
            data-testid="ModalOperationPathMetaloworking-ButtonControl"
          >
            <button
              class="btn-status"
              @click="initialize()"
              data-testid="ModalOperationPathMetaloworking-Button-Refresh"
            >
              Актуализировать
            </button>
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="printPage"
              data-testid="ModalOperationPathMetaloworking-Button-Print"
            >
              Печать
            </button>
            <button
              v-if="state.markSelected?.id"
              class="btn-status btn-black"
              style="height: 0px"
              @click="deleteMarkChild"
              data-testid="ModalOperationPathMetaloworking-Button-Archive"
            >
              В архив
            </button>
            <button
              v-if="state.selectedOperation?.id"
              class="btn-status btn-black"
              style="height: 0px"
              @click="addMarkChild"
              data-testid="ModalOperationPathMetaloworking-Button-AddMark"
            >
              Добавить Отметку для выбранной операции
            </button>
          </div>
        </div>
      </div>
      <Loader
        v-if="state.loader"
        data-testid="ModalOperationPathMetaloworking-Loader"
      />
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /metalloworkingsclad  Металлообработка склад
 * [DiscoveryConditions]:
 * Кликнул на "Операции"
 */
import OperationTable from '@/components/Sclad/OperationPathInfo';
import { showMessage } from '@/utils';
import { computed, onMounted, reactive, ref } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { IModalOperationPathMetaloworkingProps } from '@/components/Metalloworking/interfaces/interfaces';
import { dateToFormat } from '@sep-erp-server/zod-shared';
import print from 'print-js';

const metalworkingStore = useMetalworkingStore();
const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(
  defineProps<IModalOperationPathMetaloworkingProps>(),
  {}
);

const state = reactive({
  fetchedMetaloworkingProcess: null,
  fetchedMetaloworking: null,

  shipments: null,
  komplect: [],
  mass_detal: 0,
  markSelected: null,
  selectedOperation: null,

  loader: false,
  characteristic: computed(() => {
    if (!state.fetchedMetaloworking?.detal?.workpiece_characterization)
      return '';
    return state.fetchedMetaloworking?.detal?.workpiece_characterization;
  })
});

const operationTable = ref();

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

const addMarkChild = () => {
  if (!state.selectedOperation?.id) return;

  operationTable.value.addMark(state.selectedOperation);
};

const printPage = (): void => {
  print({
    printable: 'spec_table',
    type: 'html',
    targetStyles: ['*'],
    ignoreElements: ['button_control'],
    documentTitle: 'Производственный путь детали',
    font_size: '10pt',
    maxWidth: '100%'
  } as any);
};

const deleteMarkChild = () => {
  if (!state.markSelected?.id)
    return showMessage('', 'Отметка выполнения не выбрана', 'w');

  operationTable.value.deleteMarkChild(state.markSelected.id);

  if (state.markSelected?.oper_id && state.fetchedMetaloworkingProcess) {
    const parentOperation = state.fetchedMetaloworkingProcess?.operations.find(
      oper => oper.id === state.markSelected.oper_id
    );
    if (parentOperation?.marks)
      parentOperation.marks = parentOperation.marks?.filter(
        mark => mark.id !== state.markSelected.id
      );
  }
};

const initialize = async () => {
  state.loader = true;
  const work = await metalworkingStore.fetchMetaloworkingById(
    props.metaloworkingId
  );

  if (work.number_order.split('_').length > 1)
    work.number_order = work.number_order.split('_')[0];

  work.tech_process = work?.detal?.techProcesses
    ? work.detal.techProcesses
    : null;

  state.fetchedMetaloworkingProcess = work.tech_process;
  state.fetchedMetaloworking = work;

  try {
    if (work?.detal) {
      const izd = work.detal;
      state.mass_detal = izd.characteristic[0].znach;

      if (izd.materialList) {
        const mat = izd.materialList;
        for (const m of mat) {
          state.komplect.push({
            type: 'РМ',
            designation: m.designation,
            name: m.name,
            quantity: m.quanity,
            units: m.units
          });
        }
      }
    }
  } catch (e) {
    console.error(e);
  }
  state.loader = false;
};

onMounted(async () => {
  if (!props.metaloworkingId) return destroyModalF('unmount');
  await initialize();
});
</script>

<style scoped>
.operation_table {
  margin-bottom: 100px;
}
.head_block {
  display: flex;
  justify-content: space-between;
  background: #c1c1c1;
  padding-left: 10px;
  padding-right: 10px;
  flex-direction: column;
}
.head_block div {
  display: flex;
}
.head_block div p {
  width: 50%;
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
.scroll-table {
  width: 98%;
  height: 78vh;
}
.out-btn-control {
  margin-top: 10px;
  position: fixed;
  bottom: 10px;
  width: 58%;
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
