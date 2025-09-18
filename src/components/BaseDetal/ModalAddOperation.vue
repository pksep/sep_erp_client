<template>
  <YModal :open="state.openModal" @close="closeModal" class="modal-operation">
    <div
      ref="content"
      id="modal-operation-content"
      class="modal-operation__content"
    >
      <h3 class="modal-operation__title">
        {{ props.operation?.id ? 'Изменение' : 'Добавление' }} операции
        технологического процесса
      </h3>
      <div>
        <div class="modal-operation__header">
          <div>
            <div
              v-if="operation?.idx !== 1 || props.entityType === IzdType.detal"
            >
              <span>Выбор операции:</span>
              <div>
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

          <div>
            <div>
              <span>Подготовительное время, н.м.:</span>
              <span>{{ state.preTime }}</span>
            </div>
            <div>
              <span>Вспомогательное время, н.м.:</span>
              <span>{{ state.helperTime }}</span>
            </div>
            <div>
              <span>Основное время, н.м.:</span>
              <YInputNumber class="initial" min="0" v-model="state.mainTime" />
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
          <div>
            <div>
              <h3>Выбор оборудования</h3>
              <div class="table-yui-kit__border">
                <table class="table-yui-kit">
                  <thead class="table-yui-kit__thead">
                    <tr class="table-yui-kit__tr">
                      <th class="table-yui-kit__th colored">
                        Выбранное оборудование
                      </th>
                    </tr>
                  </thead>
                  <tbody class="table-yui-kit__tbody">
                    <tr
                      class="table-yui-kit__tr"
                      v-for="item of state.eqList"
                      :key="item.id"
                    >
                      <td class="table-yui-kit__td">{{ item.name }}</td>
                    </tr>

                    <tr
                      v-if="state.eqList.length === 0"
                      class="table-yui-kit__tr"
                    >
                      <td class="table-yui-kit__td">-</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div class="btn-control btn-control_add" v-if="state.hasAcess">
                <YButton size="small" @click="addAttachment('eq')">
                  <template v-slot:left-icon>
                    <YIcon width="16" height="16" name="plus16" />
                  </template>
                  Добавить
                </YButton>
              </div>
            </div>
            <div>
              <h3>Выбор инструмента</h3>
              <div class="table-yui-kit__border">
                <table class="table-yui-kit">
                  <thead class="table-yui-kit__thead">
                    <tr class="table-yui-kit__tr">
                      <th class="table-yui-kit__th colored">
                        Выбранный инструмент
                      </th>
                    </tr>
                  </thead>
                  <tbody class="table-yui-kit__tbody">
                    <tr
                      class="table-yui-kit__tr"
                      v-for="item of state.instrumentList"
                      :key="item.id"
                    >
                      <td class="table-yui-kit__td">{{ item.name }}</td>
                    </tr>
                    <tr
                      v-if="state.instrumentList.length === 0"
                      class="table-yui-kit__tr"
                    >
                      <td class="table-yui-kit__td">-</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div class="btn-control btn-control_add" v-if="state.hasAcess">
                <YButton size="small" @click="addAttachment('instrument')">
                  <template v-slot:left-icon>
                    <YIcon width="16" height="16" name="plus16" />
                  </template>
                  Добавить
                </YButton>
              </div>
            </div>
          </div>
          <div>
            <div>
              <h3>Выбор оснастки</h3>
              <div class="table-yui-kit__border">
                <table class="table-yui-kit">
                  <thead class="table-yui-kit__thead">
                    <tr class="table-yui-kit__tr">
                      <th class="table-yui-kit__th colored">
                        Выбранная оснастка
                      </th>
                    </tr>
                  </thead>
                  <tbody class="table-yui-kit__tbody">
                    <tr
                      class="table-yui-kit__tr"
                      v-for="item of state.instrumentOsnList"
                      :key="item.id"
                    >
                      <td class="table-yui-kit__td">{{ item.name }}</td>
                    </tr>
                    <tr
                      v-if="state.instrumentOsnList.length === 0"
                      class="table-yui-kit__tr"
                    >
                      <td class="table-yui-kit__td">-</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div class="btn-control btn-control_add" v-if="state.hasAcess">
                <YButton size="small" @click="addAttachment('instrumentOsn')">
                  <template v-slot:left-icon>
                    <YIcon width="16" height="16" name="plus16" />
                  </template>
                  Добавить
                </YButton>
              </div>
            </div>
            <div>
              <h3>Выбор мерительного интрумента</h3>
              <div class="table-yui-kit__border">
                <table class="table-yui-kit">
                  <thead class="table-yui-kit__thead">
                    <tr class="table-yui-kit__tr">
                      <th class="table-yui-kit__th colored">
                        Выбранный мерительный инструмент
                      </th>
                    </tr>
                  </thead>
                  <tbody class="table-yui-kit__tbody">
                    <tr
                      class="table-yui-kit__tr"
                      v-for="item of state.instrumentMerList"
                      :key="item.id"
                    >
                      <td class="table-yui-kit__td">{{ item.name }}</td>
                    </tr>
                    <tr
                      v-if="state.instrumentMerList.length === 0"
                      class="table-yui-kit__tr"
                    >
                      <td class="table-yui-kit__td">-</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div class="btn-control btn-control_add" v-if="state.hasAcess">
                <YButton size="small" @click="addAttachment('instrumentMer')">
                  <template v-slot:left-icon>
                    <YIcon width="16" height="16" name="plus16" />
                  </template>
                  Добавить
                </YButton>
              </div>
            </div>
          </div>
        </div>
        <div class="desctiption_block">
          <div>
            <h3>Описание/Примечание</h3>
            <YTextarea
              class="initial modal-operation__textarea"
              maxlength="250"
              v-model="state.description"
              placeholder="Введите примечание"
            />
          </div>
        </div>
      </div>
    </div>

    <div class="base-modal__footer">
      <div class="base-modal__section-button"></div>

      <div class="base-modal__section-button base-modal__section-button-return">
        <YButton @click="closeModal" type="outline">Отменить</YButton>
        <YButton @click="saveOperation">Сохранить</YButton>
      </div>

      <div class="base-modal__section-button">
        <YButton
          class="base-modal__button base-modal__button_print"
          @click="handlePrint"
          type="outline"
        >
          <template #left-icon>
            <YIcon name="printer" width="16" height="16" />
          </template>

          <template #default>Печатать</template>
        </YButton>
      </div>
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
import { IModalAddOperationProps } from '@/components/BaseDetal/interfaces/interfaces';
import SelectAttachmentModal from '@/components/Company/SelectAttachmentModal.vue';
import { IzdType, ModelOperation } from '@sep-erp-server/zod-shared';
import { OptionsObject } from '@/utils/types/types';
import printJS from 'print-js';
import { showMessage } from '@/utils';
import { RecourcesEntityEnum } from '@/utils/enums';
const authStore = useAuthStore();
const operationStore = useOperationStore();
const props = withDefaults(defineProps<IModalAddOperationProps>(), {});
const emits = defineEmits(['close']);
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

const saveOperation = () => {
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
  if (props.operation?.id && state.id) {
    state.formData.append('id', state.id);
    operationStore.updateOperation(state.formData);
  } else {
    operationStore.createOperation(state.formData);
  }
  state.formData = new FormData();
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

  emits('close');
};

onMounted(async () => {
  await operationStore.getAllTypeOperations();

  if (props.operation?.id) {
    const op = await operationStore.fetchOneOperationById(props.operation.id);
    console.error(op);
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
