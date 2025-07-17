<template>
  <ModalRight
    :open="state.openModal"
    @close="closeModal"
    :data-testid="props.dataTestid"
    width="1636px"
  >
    <template #title>Производственный путь</template>
    <div
      v-if="!state.loader"
      data-testid="ModalOperationPathMetaloworking-LoadingBlock"
      id="spec_table"
    >
      <Information
        is-detal
        style="margin-bottom: 100px"
        v-if="state.fetchedMetaloworking?.detal"
        :izdel="state.fetchedMetaloworking"
        data-testid="ModalOperationPath-InformationCbed"
        :tech-process-id="state.fetchedMetaloworkingProcess?.id"
      />
      <div
        style="margin: 20px 0"
        class="operation_table"
        data-testid="ModalOperationPathMetaloworking-OperationTable-Wrapper"
      >
        <OperationPathInfo
          ref="operationTable"
          @unmount_mark="unmountSelectMark"
          @unmount_operation="unmountSelectOperation"
          :tp="state.fetchedMetaloworkingProcess"
          :izdeles="state.fetchedMetaloworking"
          v-if="state.fetchedMetaloworkingProcess && state.fetchedMetaloworking"
          data-testid="ModalOperationPathMetaloworking-OperationTable"
        />
        <h3
          data-testid="ModalOperationPathMetaloworking-OperationTable-NotFound"
          v-else
        >
          У данной детали нет активного тех процесса
        </h3>
      </div>
      <ComplectationTable
        is-detal
        style="margin-bottom: 100px"
        v-if="!!state.fetchedMetaloworking?.detal"
        :izdel="state.fetchedMetaloworking?.detal"
        data-testid="ModalOperationPath-ComplectationTable"
      />
      <div
        class="action-buttons"
        id="button_control"
        data-testid="ModalOperationPath-ContainerOutBtnControl"
      >
        <YButton
          type="outline"
          @click="initialize()"
          data-testid="ModalOperationPath-btn-Update"
        >
          Обновить
        </YButton>
        <YButton
          type="outline"
          @click="printPage"
          data-testid="ModalOperationPathMetaloworking-Button-Print"
        >
          <template #left-icon>
            <YIcon width="16" height="16" name="printer" />
          </template>
          Печать
        </YButton>
        <!--        <button-->
        <!--          v-if="state.markSelected?.id"-->
        <!--          class="btn-status btn-black"-->
        <!--          style="height: 0px"-->
        <!--          @click="deleteMarkChild"-->
        <!--          data-testid="ModalOperationPathMetaloworking-Button-Archive"-->
        <!--        >-->
        <!--          В архив-->
        <!--        </button>-->
        <YTooltip
          position="top-right"
          :is-can-show="!state.selectedOperation?.id"
          hint="Сначала выберите операцию"
        >
          <YButton
            style="height: 100%"
            :disabled="!state.selectedOperation?.id"
            type="outline"
            @click="addMarkChild"
            data-testid="ModalOperationPathMetaloworking-Button-AddMark"
          >
            Добавить отметку
          </YButton>
        </YTooltip>
      </div>
    </div>
    <Loader
      v-if="state.loader"
      data-testid="ModalOperationPathMetaloworking-Loader"
    />
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /metalloworkingsclad  Металлообработка склад
 * [DiscoveryConditions]:
 * Кликнул на "Операции"
 */
import OperationPathInfo from '@/components/Sclad/OperationPathInfo.vue';
// import { showMessage } from '@/utils';
import { computed, onMounted, reactive, ref } from 'vue';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { IModalOperationPathMetaloworkingProps } from '@/components/Metalloworking/interfaces/interfaces';
import print from 'print-js';
import ModalRight from '@/UI/ModalRight.vue';
import Information from '@/components/Assembly/Information.vue';
import ComplectationTable from '@/components/Assembly/ComplectationTable.vue';

const metalworkingStore = useMetalworkingStore();
const emit = defineEmits(['unmount']);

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
  openModal: false,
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
  state.selectedOperation = null;
};

const printPage = (): void => {
  const style = document.createElement('style');
  style.textContent = `.link { color: black !important; }`;
  document.head.appendChild(style);
  print({
    printable: 'spec_table',
    type: 'html',
    targetStyles: ['*'],
    ignoreElements: ['button_control'],
    documentTitle: 'Производственный путь детали',
    font_size: '10pt',
    maxWidth: '100%',
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.8;
        }
      }
    `
  } as any);
  style.remove();
};

// const deleteMarkChild = () => {
//   if (!state.markSelected?.id)
//     return showMessage('', 'Отметка выполнения не выбрана', 'w');
//
//   operationTable.value.deleteMarkChild(state.markSelected.id);
//
//   if (state.markSelected?.oper_id && state.fetchedMetaloworkingProcess) {
//     const parentOperation = state.fetchedMetaloworkingProcess?.operations.find(
//       oper => oper.id === state.markSelected.oper_id
//     );
//     if (parentOperation?.marks)
//       parentOperation.marks = parentOperation.marks?.filter(
//         mark => mark.id !== state.markSelected.id
//       );
//   }
// };

const initialize = async () => {
  state.loader = true;
  const work = await metalworkingStore.fetchMetaloworkingById(
    props.metaloworkingId
  );

  if (!work) {
    state.loader = false;
    return;
  }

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

const closeModal = (): void => {
  state.openModal = false;
  emit('unmount');
};

onMounted(async () => {
  if (!props.metaloworkingId) return closeModal();
  state.openModal = true;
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

.main-fb-modal-block > p * {
  margin-left: 10px;
}

table {
  width: 100%;
}
table th {
  text-align: start;
}

.action-buttons {
  position: sticky;
  z-index: 9;
  width: 1606px;
  height: 80px;
  border-radius: 10px;
  display: flex;
  justify-content: end;
  align-items: center;
  gap: 15px;
  padding: 15px;
  bottom: 30px;
  box-shadow: 0 0 22px 0 #00000012;
  background-color: var(--white);
}

.medium {
  height: 50px;
}
</style>
