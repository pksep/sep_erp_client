<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalBaseTool-LeftClose"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalBaseTool-RightContent">
      <div :style="hiddens" data-testid="ModalBaseTool-Hiddens">
        <h3
          v-if="props.typeInstrument == 3"
          data-testid="ModalBaseTool-TitleMeasurement"
        >
          Добавление меритального инструмента
        </h3>
        <h3
          v-else-if="props.typeInstrument == 2"
          data-testid="ModalBaseTool-TitleTool"
        >
          Добавление оснастки
        </h3>
        <h3 v-else data-testid="ModalBaseTool-TitleInstrument">
          Добавление инструмента
        </h3>
        <div class="type-issue" data-testid="ModalBaseTool-TypeIssue">
          <span
            ref="allRefs"
            class="active"
            @click="e => instansTools(0, e.target)"
            data-testid="ModalBaseTool-TypeIssueAll"
            >Все</span
          >
          <span
            ref="insRefs"
            @click="e => instansTools(1, e.target)"
            data-testid="ModalBaseTool-TypeIssueInstrument"
            >Инструмент</span
          >
          <span
            ref="osnRefs"
            @click="e => instansTools(2, e.target)"
            data-testid="ModalBaseTool-TypeIssueTool"
            >Оснастка</span
          >
          <span
            ref="merRefs"
            @click="e => instansTools(3, e.target)"
            data-testid="ModalBaseTool-TypeIssueMeasurement"
            >Мерительный инструмент</span
          >
        </div>
        <div
          class="body_table_instr"
          data-testid="ModalBaseTool-BodyTableInstr"
        >
          <DynamicComponentTable
            :title="'Тип (инструмента или оснастки)'"
            :items="state.allTypeInstrument"
            @search="searchType"
            @clickMat="clickTInstrument"
            data-testid="ModalBaseTool-DynamicComponentTableType"
          />
          <DynamicComponentTable
            :title="'Подтип'"
            :items="state.allSubtypeInstrument"
            @search="searchPType"
            @clickMat="clickPTInstrument"
            data-testid="ModalBaseTool-DynamicComponentTableSubtype"
          />
          <DynamicComponentTable
            :title="' Наименование (Марка / типоразмер)'"
            :items="state.allInstruments"
            @search="searchName"
            @clickMat="clickPPTInstrument"
            @dbClickMat="dbClickPPTInstrument"
            data-testid="ModalBaseTool-DynamicComponentTableName"
          />
        </div>
        <div
          class="btn-control body_table_instr"
          v-if="state.hasAcess"
          data-testid="ModalBaseTool-BodyTableInstrButtons"
        >
          <button
            class="btn-small btn-add"
            v-if="!props.get_one"
            @click="addInstrumentToList"
            data-testid="ModalBaseTool-BodyTableInstrSelectButton"
          >
            Выбрать
          </button>
          <button
            class="btn-small btn-add"
            v-if="props.get_one"
            @click="returnOneInstrument"
            data-testid="ModalBaseTool-BodyTableInstrSelectOneButton"
          >
            Выбрать
          </button>
        </div>
        <div
          v-if="state.instrumentList.length > 0"
          data-testid="ModalBaseTool-InstrumentList"
        >
          <table data-testid="ModalBaseTool-InstrumentListTable">
            <thead data-testid="ModalBaseTool-InstrumentListTableHead">
              <tr data-testid="ModalBaseTool-InstrumentListTableHeadRow">
                <th data-testid="ModalBaseTool-InstrumentListTableHeadSelected">
                  Выбранное
                </th>
                <th data-testid="ModalBaseTool-InstrumentListTableHeadAction">
                  Действие
                </th>
              </tr>
            </thead>
            <tbody data-testid="ModalBaseTool-InstrumentListTableBody">
              <tr
                v-for="instr of state.instrumentList"
                :key="instr"
                data-testid="ModalBaseTool-InstrumentListTableBodyRow"
              >
                <td data-testid="ModalBaseTool-InstrumentListTableBodyRowName">
                  {{ instr.name }}
                </td>
                <td
                  class="delete_span"
                  @click="delInstr(instr.id)"
                  data-testid="ModalBaseTool-InstrumentListTableBodyRowDelete"
                >
                  удалить
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div
          class="container__out-btn-control"
          v-if="state.hasAcess"
          data-testid="ModalBaseTool-ContainerOutBtnControl"
        >
          <div
            class="btn-control out-btn-control"
            v-if="!props.get_one"
            data-testid="ModalBaseTool-OutBtnControl"
          >
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              data-testid="ModalBaseTool-OutBtnControlCancelButton"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="addInstruement"
              data-testid="ModalBaseTool-OutBtnControlAddButton"
            >
              Добавить выбранное
            </button>
          </div>
        </div>
      </div>
    </div>
    <ModalInstrumentInformation
      :open="state.showModalInformation"
      :id="state.PPTInstrument?.id"
      @unmount="
        () => {
          state.showModalInformation = false;
        }
      "
      :data-testid="`ModalBaseTool-ModalInstrumentInformation${state.PPTInstrument?.id}`"
      @unmount-close="unmountCloseModal"
    />
    <Loader v-if="state.loader" data-testid="ModalBaseTool-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import DynamicComponentTable from '@/UI/DynamicComponentTable.vue';
import ModalInstrumentInformation from '@/components/Instrument/ModalInstrumentInformation.vue';
import { useModal } from '@/extensions/use-modal';
import { computed, onMounted, reactive, ref } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import { useAuthStore } from '@/stores/auth';
import { IModalBaseToolProps } from '@/components/Instrument/interfaces/interfaces';

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalBaseToolProps>(), {
  typeInstrument: 0
});
const authStore = useAuthStore();
const instrumentStore = useInstrumentStore();

const state = reactive({
  TInstrument: null,
  PTInstrument: null,
  PPTInstrument: null,
  showModalInformation: false,
  keyModalInformation: random(1, 999),
  span: null,

  instrumentList: [],
  instrumentListId: [],
  loader: false,

  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  allInstruments: computed(() => instrumentStore.allInstruments),
  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseEquipment', 'changeEverything')
  )
});

const allRefs = ref(null);
const insRefs = ref(null);
const osnRefs = ref(null);
const merRefs = ref(null);

const unmountCloseModal = (): void => {
  state.showModalInformation = false;
};

const clickTInstrument = instrument => {
  state.TInstrument = instrument;
  instrumentStore.filterAllpInstrument(instrument);
};
const clickPTInstrument = async PTInstrument => {
  state.PTInstrument = PTInstrument;
  await instrumentStore.getAllPTInstances(PTInstrument.id);
};
const clickPPTInstrument = PPTInstrument => {
  state.PPTInstrument = PPTInstrument;
};
const dbClickPPTInstrument = () => {
  state.showModalInformation = true;
  state.keyModalInformation = random(10, 999);
};
const addInstrumentToList = () => {
  if (!state.PPTInstrument) return 0;

  let add = true;
  if (state.instrumentList.length > 0) {
    for (const inst of state.instrumentList) {
      if (inst.id == state.PPTInstrument.id) add = false;
    }
  }
  if (add) {
    state.instrumentListId.push(state.PPTInstrument.id);
    state.instrumentList.push(state.PPTInstrument);
  }
};
const returnOneInstrument = async () => {
  if (!state.PPTInstrument) return 0;
  emits('unmount', state.PPTInstrument);
  return destroyModalF();
};
const delInstr = id => {
  state.instrumentList = state.instrumentList.filter(inst => inst.id != id);
  state.instrumentListId = state.instrumentListId.filter(inst => inst != id);
};
const addInstruement = () => {
  destroyModalF();
  emits('unmount', {
    instrumentListId: state.instrumentListId,
    instrumentList: state.instrumentList
  });
};
const instansTools = (tools, span) => {
  instrumentStore.getInstansTools(tools);

  if (!state.span) state.span = allRefs.value;
  state.span.classList.remove('active');
  span.classList.add('active');
  state.span = span;
};
const searchType = inst => {
  instrumentStore.searchTypeInst(inst);
};
const searchPType = inst => {
  instrumentStore.searchPTInst(inst);
};
const searchName = inst => {
  instrumentStore.searchNameInst(inst);
};
onMounted(async () => {
  state.loader = true;
  await instrumentStore.fetchAllInstrumentsType();
  await instrumentStore.fetchAllInstrumentsSubtype();
  await instrumentStore.fetchAllInstruments();
  if (props.typeInstrument) {
    if (props.typeInstrument == 1)
      instansTools(props.typeInstrument, insRefs.value);
    if (props.typeInstrument == 2)
      instansTools(props.typeInstrument, osnRefs.value);
    if (props.typeInstrument == 3)
      instansTools(props.typeInstrument, merRefs.value);

    instrumentStore.getInstansTools(props.typeInstrument);
  }
  if (props.listInstrument) {
    state.instrumentList = props.listInstrument;
    props.listInstrument.forEach(el => {
      state.instrumentListId.push(el.id);
    });
  }
  state.loader = false;
});
</script>

<style scoped>
.delete_span {
  font-size: 11px;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  color: rgb(211, 102, 102);
  border: none;
  font-weight: bold;
}
.delete_span:hover {
  color: rgb(184, 52, 52);
}
.body_table_instr {
  width: 1150px;
  display: flex;
}
.table_rek {
  width: 420px;
}
.table-filter-bproveder th {
  width: 158px;
}
.left-block-bprovider {
  width: 528px;
  float: left;
}
.left-block-bprovider .btn-control {
  margin-top: 20px;
}
.right-block-bprovider {
  margin-left: 20px;
  width: 1030px;
}
.block {
  display: flex;
  flex-direction: column;
}
.flex-box-main {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
}
.first-block-description p {
  margin-left: 5px;
  float: left;
  width: 30%;
}
.first-block-description input {
  width: 150px;
}
textarea {
  height: 90px;
  width: 350px;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
.block-d-r {
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}
.block-d-r > div > div {
  margin: 5px;
  margin-top: 10px;
  margin-left: 5px;
}
.block-d-r > div {
  width: 50%;
}
.block-d-r th {
  text-align: start;
}
.btn-black {
  width: max-content;
  height: 45px;
}
.endgroup {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  align-items: flex-end;
}
.provider_table {
  width: 520px;
}

.main-fb-modal-block p {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 64%;
  justify-content: space-between;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
.fb-img-block {
  width: 36%;
  float: left;
  height: 190px;
}
.scroll-table {
  width: 98%;
  height: 78vh;
}
.out-btn-control {
  margin-top: 10px;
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
  width: 100%;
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
  height: 100vh;
  width: 80%;
}
.left-block-modal {
  width: 20%;
  height: 10000px;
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
    width: 1%;
  }
  to {
    width: 80%;
  }
}
@keyframes width-right {
  from {
    width: 0%;
  }
  to {
    width: 20%;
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
    width: 20vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 80vw;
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
