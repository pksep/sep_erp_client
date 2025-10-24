<template>
  <YModal
    :data-testid="`${props.dataTestid}-Modal`"
    :open="state.openModal"
    class="modal-operation"
    @close="closeModal"
  >
    <div
      ref="content"
      id="modal-operation-content"
      class="modal-operation__content"
      :data-testid="`${props.dataTestid}-ModalContent`"
    >
      <h3
        class="modal-operation__title"
        :data-testid="`${props.dataTestid}-OperationTitle`"
      >
        {{ props.operation?.id ? 'Изменение' : 'Добавление' }} операции
        технологического процесса
      </h3>
      <div
        :data-testid="`${props.dataTestid}-OperationHeader`"
        class="modal-operation__header"
      >
        <div :data-testid="`${props.dataTestid}-Operation`">
          <div
            :data-testid="`${props.dataTestid}-OperationSelector`"
            v-if="operation?.idx !== 1 || props.entityType === IzdType.detal"
          >
            <div :data-testid="`${props.dataTestid}-Operation-Wrapper`">
              <span :data-testid="`${props.dataTestid}-OperationTypeLabel`"
                >Выбор операции:</span
              >
              <YBaseFilter
                v-model="defaultOption"
                class="modal-operation__select"
                default-option="Не выбран"
                is-search
                :options="unwrapTitle(state.getTypeOperations)"
                title="Вид операции:"
                @change="handleSelect"
              />
            </div>
          </div>
        </div>

        <div
          :data-testid="`${props.dataTestid}-TimeFieldsSection`"
          class="modal-operation__time-fields"
        >
          <div :data-testid="`${props.dataTestid}-PreTime`">
            <span :data-testid="`${props.dataTestid}-PreTimeLabel`"
              >Подготовительное время, н.м.:</span
            >
            <span :data-testid="`${props.dataTestid}-PreTimeDisplay`">{{
              state.preTime
            }}</span>
          </div>
          <div :data-testid="`${props.dataTestid}-HelperTime`">
            <span :data-testid="`${props.dataTestid}-HelperTimeLabel`"
              >Вспомогательное время, н.м.:</span
            >
            <span :data-testid="`${props.dataTestid}-HelperTimeDisplay`">{{
              state.helperTime
            }}</span>
          </div>
          <div :data-testid="`${props.dataTestid}-MainTime-Wrapper`">
            <span :data-testid="`${props.dataTestid}-MainTimeLabel`"
              >Основное время, н.м.:</span
            >
            <YInputNumber
              class="initial"
              min="0"
              v-model="state.mainTime"
              :data-testid="`${props.dataTestid}-MainTimeInput`"
            />
          </div>
          <div :data-testid="`${props.dataTestid}-TotalTime-Wrapper`">
            <span :data-testid="`${props.dataTestid}-TotalTimeLabel`"
              >Общее число время, м.:</span
            >
            <span :data-testid="`${props.dataTestid}-TotalTimeDisplay`">
              {{
                Number(state.preTime) +
                Number(state.helperTime) +
                Number(state.mainTime)
              }}
            </span>
          </div>
        </div>
      </div>

      <div
        :data-testid="`${props.dataTestid}-EquipmentSection`"
        class="table-yui-kit__border"
      >
        <table class="table-yui-kit" :data-testid="`${props.dataTestid}-Table`">
          <thead :data-testid="`${props.dataTestid}-Table-Thead`">
            <tr :data-testid="`${props.dataTestid}-TableHeader-TableRow`">
              <th
                class="table-yui-kit__th colored"
                :data-testid="`${props.dataTestid}-EquipmentHeader`"
              >
                Выбранное оборудование
              </th>
            </tr>
          </thead>
          <tbody :data-testid="`${props.dataTestid}-Table-Tbody`">
            <tr
              v-for="item of state.eqList"
              :key="item.id"
              :data-testid="`${props.dataTestid}-TableBody-TableRow`"
            >
              <td
                class="table-yui-kit__td"
                :data-testid="`${props.dataTestid}-TableBody-Name`"
              >
                {{ item.name }}
              </td>
            </tr>
            <tr
              v-if="state.eqList.length === 0"
              :data-testid="`${props.dataTestid}-TableBody-Empty`"
            >
              <td
                class="table-yui-kit__td"
                :data-testid="`${props.dataTestid}-TableBody-Empty`"
              >
                -
              </td>
            </tr>
          </tbody>
        </table>
        <div
          :data-testid="`${props.dataTestid}-AddEquipmentButton`"
          class="btn-control btn-control_add"
        >
          <YButton
            size="small"
            @click="addAttachment('eq')"
            :data-testid="`${props.dataTestid}-AddEquipmentBtn`"
          >
            <template v-slot:left-icon>
              <YIcon name="plus16" />
            </template>
            Добавить
          </YButton>
        </div>
      </div>

      <div
        class="table-yui-kit__border"
        :data-testid="`${props.dataTestid}-ToolsSection`"
      >
        <table class="table-yui-kit" :data-testid="`${props.dataTestid}-Table`">
          <thead :data-testid="`${props.dataTestid}-TableTools-Thead`">
            <tr :data-testid="`${props.dataTestid}-TheadTools-TableRow`">
              <th
                class="table-yui-kit__th colored"
                :data-testid="`${props.dataTestid}-TheadTools-Tools`"
              >
                Выбранный инструмент
              </th>
            </tr>
          </thead>
          <tbody :data-testid="`${props.dataTestid}-TBodyTools-Tools`">
            <tr
              v-for="item of state.instrumentList"
              :key="item.id"
              :data-testid="`${props.dataTestid}-ToolItem`"
            >
              <td
                class="table-yui-kit__td"
                :data-testid="`${props.dataTestid}-ToolItemName`"
              >
                {{ item.name }}
              </td>
            </tr>
            <tr
              v-if="state.instrumentList.length === 0"
              :data-testid="`${props.dataTestid}-EmptyToolsRow`"
            >
              <td class="table-yui-kit__td">-</td>
            </tr>
          </tbody>
        </table>
        <div
          :data-testid="`${props.dataTestid}-AddToolsButton`"
          class="btn-control btn-control_add"
        >
          <YButton
            size="small"
            @click="addAttachment('instrument')"
            :data-testid="`${props.dataTestid}-AddToolsBtn`"
          >
            <template v-slot:left-icon>
              <YIcon name="plus16" />
            </template>
            Добавить
          </YButton>
        </div>
      </div>

      <div
        class="table-yui-kit__border"
        :data-testid="`${props.dataTestid}-EquipmentSection`"
      >
        <table
          class="table-yui-kit"
          :data-testid="`${props.dataTestid}-Table-Equipment`"
        >
          <thead :data-testid="`${props.dataTestid}-Equipment-Thead`">
            <tr :data-testid="`${props.dataTestid}-Equipment-TableRow`">
              <th
                class="table-yui-kit__th colored"
                :data-testid="`${props.dataTestid}-Equipment-TableHead`"
              >
                Выбранная оснастка
              </th>
            </tr>
          </thead>
          <tbody :data-testid="`${props.dataTestid}-Equipment-Tbody`">
            <tr
              v-for="item of state.instrumentOsnList"
              :key="item.id"
              :data-testid="`${props.dataTestid}-Equipment-TableRow`"
            >
              <td
                class="table-yui-kit__td"
                :data-testid="`${props.dataTestid}-Equipment-Name`"
              >
                {{ item.name }}
              </td>
            </tr>
            <tr
              v-if="state.instrumentOsnList.length === 0"
              :data-testid="`${props.dataTestid}-Equipment-EmptyToolingRow`"
            >
              <td
                class="table-yui-kit__td"
                :data-testid="`${props.dataTestid}-Equipment-TableData`"
              >
                -
              </td>
            </tr>
          </tbody>
        </table>
        <div
          :data-testid="`${props.dataTestid}-AddToolingButton`"
          class="btn-control btn-control_add"
        >
          <YButton
            size="small"
            @click="addAttachment('instrumentOsn')"
            :data-testid="`${props.dataTestid}-AddToolingBtn`"
          >
            <template v-slot:left-icon>
              <YIcon name="plus16" />
            </template>
            Добавить
          </YButton>
        </div>
      </div>

      <div
        class="table-yui-kit__border"
        :data-testid="`${props.dataTestid}-ResourcesSection`"
      >
        <table
          class="table-yui-kit"
          :data-testid="`${props.dataTestid}-Resources-Table`"
        >
          <thead :data-testid="`${props.dataTestid}-Resources-Thead`">
            <tr :data-testid="`${props.dataTestid}-Resources-TableRow`">
              <th
                class="table-yui-kit__th colored"
                :data-testid="`${props.dataTestid}-ResourcesHeader`"
              >
                Выбранный мерительный инструмент
              </th>
            </tr>
          </thead>
          <tbody :data-testid="`${props.dataTestid}-Tbody-Resource`">
            <tr
              v-for="item of state.instrumentMerList"
              :key="item.id"
              :data-testid="`${props.dataTestid}-TbodyRow-Resource`"
            >
              <td
                class="table-yui-kit__td"
                :data-testid="`${props.dataTestid}-Tbody-ResourceName`"
              >
                {{ item.name }}
              </td>
            </tr>
            <tr
              v-if="state.instrumentMerList.length === 0"
              :data-testid="`${props.dataTestid}-Resoource-EmptyRow`"
            >
              <td
                class="table-yui-kit__td"
                :data-testid="`${props.dataTestid}-Resoource-Empty`"
              >
                -
              </td>
            </tr>
          </tbody>
        </table>
        <div
          :data-testid="`${props.dataTestid}-AddResourcesButton`"
          class="btn-control btn-control_add"
        >
          <YButton
            size="small"
            @click="addAttachment('instrumentMer')"
            :data-testid="`${props.dataTestid}-AddResourcesBtn`"
          >
            <template v-slot:left-icon>
              <YIcon name="plus16" />
            </template>
            Добавить
          </YButton>
        </div>
      </div>

      <div
        :data-testid="`${props.dataTestid}-DescriptionSection`"
        class="desctiption_block"
      >
        <div>
          <h3 :data-testid="`${props.dataTestid}-DescriptionLabel`">
            Описание/Примечание
          </h3>
          <YTextarea
            class="initial modal-operation__textarea"
            maxlength="250"
            v-model="state.description"
            placeholder="Введите примечание"
            :data-testid="`${props.dataTestid}-DescriptionInput`"
          />
        </div>
      </div>
    </div>

    <div class="base-modal__footer">
      <div class="base-modal__section-button-return">
        <YButton
          :data-testid="`${props.dataTestid}-CancelButton`"
          @click="closeModal"
          type="outline"
          >Отменить</YButton
        >

        <YButton
          :data-testid="`${props.dataTestid}-SaveButton`"
          @click="saveOperation"
          type="outline"
          >Сохранить</YButton
        >
      </div>
    </div>
    <div
      class="base-modal__section-button"
      :data-testid="`${props.dataTestid}-PrintButton-Wrapper`"
    >
      <YButton
        class="base-modal__button base-modal__button_print"
        @click="handlePrint"
        :data-testid="`${props.dataTestid}-PrintButton`"
        type="outline"
      >
        <template #left-icon>
          <YIcon name="printer" width="16" height="16" />
        </template>

        <template #default>Печатать</template>
      </YButton>
    </div>

    <SelectAttachmentModal
      :open="Boolean(state.attachmentType)"
      :list="tableData"
      @response="setAttachment"
      @unmount="state.attachmentType = null"
      :type-recource="
        state.attachmentType === 'eq'
          ? RecourcesEntityEnum.equipment
          : RecourcesEntityEnum.instrument
      "
      :filter-instance-type-index="instrumentTypeIndex"
      :data-testid="`${props.dataTestid}-SelectAttachmentModal`"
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

import {
  computed,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  useTemplateRef
} from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useOperationStore } from '@/stores/operation';
import {
  IModalAddOperationEmit,
  IModalAddOperationProps
} from '@/components/BaseDetal/interfaces/interfaces';
import SelectAttachmentModal from '@/components/Company/SelectAttachmentModal.vue';
import { IzdType, ModelOperation } from '@sep-erp-server/zod-shared';
import { OptionsObject } from '@/utils/types/types';
import printJS from 'print-js';
import { showMessage } from '@/utils';
import { RecourcesEntityEnum } from '@/utils/enums';
const authStore = useAuthStore();
const operationStore = useOperationStore();
const props = withDefaults(defineProps<IModalAddOperationProps>(), {});
const emits = defineEmits<IModalAddOperationEmit>();
const defaultOption = ref(null);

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
  instrumentList: [],
  instrumentMerList: [],
  instrumentOsnList: [],
  eqList: [],
  preTime: 0,
  helperTime: 0,
  mainTime: 0,
  generalCountTime: 0,
  name: null,
  description: '',
  id: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseProduct', 'changeEverything')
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

const contentRef = useTemplateRef<HTMLElement | null>('content');

const unwrapTitle = (objectItems: ModelOperation[]): OptionsObject[] =>
  objectItems.map(item => ({ key: item.name + '', value: item.name + '' }));

const handleSelect = selectedName => {
  const typeOperation = state.getTypeOperations.find(
    t => t.name === selectedName
  );
  state.name = typeOperation.id;
  state.preTime = typeOperation.preTimeMinute;
  state.helperTime = typeOperation.helperTimeMinute;
};

const instrumentTypeIndex = computed(() => {
  switch (state.attachmentType) {
    case 'instrumentMer':
      return 3;
    case 'instrumentOsn':
      return 2;
  }

  return 0;
});

const handlePrint = (): void => {
  if (contentRef.value) {
    printJS({
      printable: contentRef.value,
      type: 'html',
      targetStyles: ['*'],
      font_size: '14pt',

      documentTitle: 'Операции технологического процесса'
    });
  }
};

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

const saveOperation = async (): Promise<void> => {
  if (!state.formData) state.formData = new FormData();

  if (state.name === null) {
    showMessage('', 'Выберите вид операции', 'w');
    return;
  }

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
  let res;
  if (props.operation?.id && state.id) {
    state.formData.append('id', state.id);
    res = await operationStore.updateOperation(state.formData);
  } else {
    res = await operationStore.createOperation(state.formData);
  }
  state.formData = new FormData();

  if (res) {
    emits('unmount-save', res);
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

  emits('unmount-close');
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
    defaultOption.value = op.typeOperation.name;
  }

  state.openModal = true;
});
</script>

<style scoped>
.modal-yui-kit.modal-operation {
  width: 62%;
  overflow-x: hidden;
  padding: 30px 30px 30px;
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

h3 {
  margin: 0 0 14px;
  font-weight: 400;
  font-size: 18px;
  line-height: 100%;
}

.content_block {
  margin-bottom: 20px;
  & > div {
    display: flex;
    gap: 20px;

    & > div {
      margin-top: 20px;
      flex: 1;
    }
  }
}

table.table-yui-kit {
  overflow: hidden;
  width: 100%;

  color: #1d2433;

  & td.table-yui-kit__td {
    text-align: left;
  }

  & th.table-yui-kit__th,
  & td.table-yui-kit__td {
    padding: 11px 8px;
    font-size: 14px;
    border-right: 0;
  }
}

.btn-control > button {
  margin: 0;
  margin-top: 10px;
}

:deep(.btn-control_add > .button-yui-kit span) {
  display: inline-flex;
}

.modal-operation__select {
  & :deep(.filter__header) {
    max-height: 44px;
    max-width: max-content;
  }

  & :deep(.filter__options) {
    width: initial;
  }
}

:deep(.modal-yui-kit__modal-content) {
  display: flex;
  justify-content: space-between;
  flex-direction: column;

  gap: 30px;
}

.modal-operation__textarea {
  --background: var(--blue15) !important;
  min-width: 527px;
  width: 50%;
}

.base-modal__footer {
  position: sticky;

  bottom: 0;

  display: flex;
  justify-content: space-between;
  align-items: center;

  padding: 15px;
  gap: 20px;
  width: 100%;
  z-index: 10;
  background-color: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  position: relative;
  grid-auto-flow: column;
  gap: 20px;
  width: 100%;
}

.desctiption_block {
  margin-bottom: 30px;
}

.desctiption_block h3 {
  margin: 0 0 10px;
}

.base-modal__section-button :deep(.button-yui-kit span) {
  display: flex;
}

.base-modal__section-button {
  flex: 1 1 0;
}
.base-modal__section-button:last-child {
  display: flex;
  justify-content: flex-end;
}
</style>
