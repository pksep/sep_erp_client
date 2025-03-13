<template>
  <YModal :open="state.openModal" @close="closeModal" class="modal-operation">
    <h3 class="modal-operation__title">
      {{ props.operation?.id ? 'Изменение' : 'Добавление' }} операции
      технологического процесса
    </h3>
    <div>
      <div class="modal-operation__header">
        <div>
          <span>Выбор операции:</span>
        </div>

        <div>
          <div>
            <span>Подготовительное время, н.м.:</span>
            <YInputNumber class="initial" v-model="state.preTime" />
          </div>
          <div>
            <span>Вспомогательное время, н.м.:</span>
            <YInputNumber class="initial" v-model="state.helperTime" />
          </div>
          <div>
            <span>Основное время, н.м.:</span>
            <YInputNumber class="initial" v-model="state.mainTime" />
          </div>
          <div>
            <span>Общее число время, м.:</span>
            <span>{{
              Number(state.preTime) +
              Number(state.helperTime) +
              Number(state.mainTime)
            }}</span>
          </div>
        </div>
      </div>

      <div class="content_block">
        <div class="left_block">
          <div>
            <h3>Выбор оборудования</h3>
            <div style="height: 200px" class="scroll-table">
              <table>
                <thead>
                  <tr>
                    <th>Выбранное оборудование</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(eq, inx) in state.eqList" :key="eq">
                    <td>{{ inx + 1 }}. {{ eq.name }}</td>
                  </tr>
                  <tr>
                    <td>...</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="btn-control" v-if="state.hasAcess">
              <button clas="btn-small" @click="state.eqList = []">
                Сбросить
              </button>
              <button class="btn-add btn-small" @click="addAttachment('eq')">
                Добавить
              </button>
            </div>
          </div>
          <div>
            <h3>Выбор оснастки</h3>
            <div style="height: 200px" class="scroll-table">
              <table>
                <thead>
                  <tr>
                    <th>Выбранная оснастка</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(ins, inx) in state.instrumentOsnList" :key="ins">
                    <td>{{ inx + 1 }}. {{ ins.name }}</td>
                  </tr>
                  <tr>
                    <td>...</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="btn-control" v-if="state.hasAcess">
              <button clas="btn-small" @click="state.instrumentOsnList = []">
                Сбросить
              </button>
              <button
                class="btn-add btn-small"
                @click="addAttachment('instrumentOsn')"
              >
                Добавить
              </button>
            </div>
          </div>
        </div>
        <div class="right_block">
          <div>
            <h3>Выбор инструмента</h3>
            <div style="height: 200px" class="scroll-table">
              <table>
                <thead>
                  <tr>
                    <th>Выбранный инструмент</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(ins, inx) in state.instrumentList" :key="ins">
                    <td>{{ inx + 1 }}. {{ ins.name }}</td>
                  </tr>
                  <tr>
                    <td>...</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="btn-control" v-if="state.hasAcess">
              <button clas="btn-small" @click="state.instrumentList = []">
                Сбросить
              </button>
              <button
                class="btn-add btn-small"
                @click="addAttachment('instrument')"
              >
                Добавить
              </button>
            </div>
          </div>
          <div>
            <h3>Выбор мерительного интрумента</h3>
            <div style="height: 200px" class="scroll-table">
              <table>
                <thead>
                  <tr>
                    <th>Выбранный мерительный инструмент</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(ins, inx) in state.instrumentMerList" :key="ins">
                    <td>{{ inx + 1 }}. {{ ins.name }}</td>
                  </tr>
                  <tr>
                    <td>...</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="btn-control" v-if="state.hasAcess">
              <button clas="btn-small" @click="state.instrumentMerList = []">
                Сбросить
              </button>
              <button
                class="btn-add btn-small"
                @click="addAttachment('instrumentMer')"
              >
                Добавить
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="hooter">
        <div>
          <h3>Примечание</h3>
          <textarea
            maxlength="250"
            cols="30"
            rows="10"
            v-model="state.description"
          ></textarea>
        </div>
      </div>

      <div class="container__out-btn-control">
        <div class="btn-control out-btn-control wh_60p">
          <button class="btn-status">Отменить</button>
          <button
            v-if="state.hasAcess"
            class="btn-status btn-black"
            style="height: 0px"
            @click="saveOperation"
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>

    <SelectAttachmentModal
      v-if="Boolean(state.attachmentType)"
      :list="tableData"
      @response="setAttachment"
      @unmount="state.attachmentType = null"
      :is="
        state.attachmentType === 'eq'
          ? ActionEntityTypes.equipment
          : ActionEntityTypes.instrument
      "
      :filter-instance-type-index="instrumentTypeIndex"
    />

    <BaseTools
      :key="state.instrumentKey"
      v-if="state.instrumentIsShow"
      @unmount_instrument="unmount_instrument"
      :listInstrument="state.instrumentList"
      :typeInstrument="1"
    />
    <BaseTools
      :key="state.metInstrumentKey"
      v-if="state.instrumentMerIsShow"
      @unmount_instrument="unmount_instrument_mer"
      :listInstrument="state.instrumentMerList"
      :typeInstrument="3"
    />
    <BaseTools
      :key="state.osnInstrumentKey"
      v-if="state.instrumentOsnIsShow"
      @unmount_instrument="unmount_instrument_osn"
      :listInstrument="state.instrumentOsnList"
      :typeInstrument="2"
    />
    <ModalBaseEquipment
      :key="state.eqKey"
      v-if="state.eqIsShow"
      @unmount_eq="unmount_eq"
      :listEquipment="state.eqList"
    />
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /detal/add База деталей - Добавить деталь
 * [DiscoveryConditions]:
 * Кликнул на заголовок Технологический процесс -> Добавить операцию
 */

import { random } from 'lodash';
import BaseTools from '@/components/Instrument/ModalBaseTool';
import ModalBaseEquipment from '@/components/Equipment/ModalBaseEquipment';
import { computed, onMounted, onUnmounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useOperationStore } from '@/stores/operation';
import { IModalAddOperationProps } from '@/components/BaseDetal/interfaces/interfaces';
import SelectAttachmentModal from '@/components/Company/SelectAttachmentModal.vue';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
const authStore = useAuthStore();
const operationStore = useOperationStore();
const props = withDefaults(defineProps<IModalAddOperationProps>(), {});
const emits = defineEmits(['close']);

type typeOfAttachment =
  | 'instrument'
  | 'instrumentMer'
  | 'instrumentOsn'
  | 'eq'
  | null;

const state = reactive({
  openModal: false,
  attachmentType: null as typeOfAttachment,
  formData: null,
  randomDataMedia: random(10, 999),
  instrumentKey: random(10, 999),
  metInstrumentKey: random(10, 999),
  osnInstrumentKey: random(10, 999),
  instrumentIsShow: false,
  instrumentMerIsShow: false,
  instrumentOsnIsShow: false,
  instrumentList: [],
  instrumentMerList: [],
  instrumentOsnList: [],
  eqIsShow: false,
  eqList: [],
  eqKey: random(1, 999),

  preTime: 0,
  helperTime: 0,
  mainTime: 0,
  generalCountTime: 0,

  name: 1,
  description: '',
  id: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  ),
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

const tableData = computed(() => {
  switch (state.attachmentType) {
    case 'instrument':
      return state.instrumentList;
    case 'instrumentMer':
      return state.instrumentMerList;
    case 'instrumentOsn':
      return state.instrumentOsnList;
    case 'eq':
      return state.eqList;

    default:
      return [];
  }
});

const instrumentTypeIndex = computed(() => {
  switch (state.attachmentType) {
    case 'instrumentMer':
      return 3;
    case 'instrumentOsn':
      return 2;
  }

  return 0;
});

const setAttachment = (res: any) => {
  const data = res.map(item => ({ id: item.id, name: item.name }));

  switch (state.attachmentType) {
    case 'instrument':
      state.instrumentList = data;
      break;
    case 'instrumentMer':
      state.instrumentMerList = data;
      break;
    case 'instrumentOsn':
      state.instrumentOsnList = data;
      break;
    case 'eq':
      state.eqList = data;
  }
  state.attachmentType = null;
};

const unmount_instrument = inst => {
  state.instrumentList = [];
  inst.instrumentList.forEach(e =>
    state.instrumentList.push({ id: e.id, name: e.name })
  );

  state.instrumentIsShow = false;
};

const unmount_instrument_mer = inst => {
  state.instrumentMerList = [];
  inst.instrumentList.forEach(e =>
    state.instrumentMerList.push({ id: e.id, name: e.name })
  );
  state.instrumentMerIsShow = false;
};
const unmount_instrument_osn = inst => {
  state.instrumentOsnList = [];
  inst.instrumentList.forEach(e =>
    state.instrumentOsnList.push({ id: e.id, name: e.name })
  );
  state.instrumentOsnIsShow = false;
};
const unmount_eq = eq => {
  state.eqList = [];
  eq.equipmentList.forEach(e => state.eqList.push({ id: e.id, name: e.name }));
  state.eqIsShow = false;
};

const saveOperation = () => {
  if (!state.formData) state.formData = new FormData();

  state.formData.append('name', state.name);
  state.formData.append('preTime', state.preTime);
  state.formData.append('helperTime', state.helperTime);
  state.formData.append('mainTime', state.mainTime);
  state.formData.append(
    'generalCountTime',
    Number(state.preTime) + Number(state.helperTime) + Number(state.mainTime)
  );
  state.formData.append('description', state.description);
  state.formData.append(
    'instrumentList',
    state.instrumentList.length ? JSON.stringify(state.instrumentList) : null
  );
  state.formData.append(
    'instrumentMerList',
    state.instrumentMerList.length
      ? JSON.stringify(state.instrumentMerList)
      : null
  );
  state.formData.append(
    'instrumentOsnList',
    state.instrumentOsnList.length
      ? JSON.stringify(state.instrumentOsnList)
      : null
  );
  state.formData.append(
    'eqList',
    state.eqList.length ? JSON.stringify(state.eqList) : null
  );
  if (props.operation?.id && state.id) {
    state.formData.append('id', state.id);
    operationStore.updateOperation(state.formData);
  } else {
    operationStore.createOperation(state.formData);
  }
  closeModal();
};

const addAttachment = (type: typeOfAttachment) => {
  state.attachmentType = type;
};

onUnmounted(() => {
  closeModal();
});

const closeModal = () => {
  state.openModal = false;

  setTimeout(() => {
    emits('close');
  }, 100);
};

onMounted(async () => {
  await operationStore.getAllTypeOperations();

  if (props.operation?.id) {
    const op = await operationStore.fetchOneOperationById(props.operation.id);
    state.id = op.id;
    state.name = op.name;
    state.preTime = op.preTime;
    state.helperTime = op.helperTime;
    state.mainTime = op.mainTime;
    state.generalCountTime =
      Number(state.preTime) + Number(state.helperTime) + Number(state.mainTime);
    state.description = op.description;

    if (op.instrumentList) state.instrumentList = JSON.parse(op.instrumentList);
    if (op.instrumentMerList)
      state.instrumentMerList = JSON.parse(op.instrumentMerList);

    if (op.instrumentOsnList)
      state.instrumentOsnList = JSON.parse(op.instrumentOsnList);
    if (op.eqList) state.eqList = JSON.parse(op.eqList);
  }

  state.openModal = true;
});
</script>

<style scoped>
.modal-operation {
  min-height: 100vh;
  display: grid;
  width: 62%;
  overflow-x: hidden;
}

.modal-operation__title {
  margin: 0;
  font-size: 20px;
  font-weight: bold;
}

.modal-operation__header {
  margin-top: 15px;
  border-radius: 10px;
  padding: 30px;
  display: grid;
  gap: 15px;
  background-color: var(--blue15);

  & > div {
    display: flex;
    gap: 22px;
    justify-content: space-between;

    & > div {
      width: 25%;
      display: grid;
      gap: 10px;

      & .initial {
        width: 100%;
      }
    }
  }
}
</style>
