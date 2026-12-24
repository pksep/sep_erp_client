<template>
  <div class="board-filters" data-testid="BoardFilters-filter">
    <div class="filter">
      <div>
        <YTooltip
          id="board-filter-calendar"
          data-tour-id="BoardFilters-Calendar"
          position="top-center"
          style="z-index: 10"
          :hint="tooltipTextDate"
        >
          <YCalendar
            is-range
            :data-testid="`BoardFilters-Calendar`"
            :range="state.filterObject.range"
            @change="unmountDatepickerRange"
          />
        </YTooltip>
        <YBaseFilter
          id="board-filter-employees"
          v-model="state.defaultOption"
          data-tour-id="BoardFilters-Employees"
          default-option="Все"
          style="min-width: 146px; width: fit-content"
          title="Сотрудники:"
          is-posible-to-clear
          is-search
          :options="usersOptions"
          @change="handleSelectUser"
        />
        <YFilterTag
          v-if="props.workingType === StockOrderType.ass"
          data-testid="BoardFilters-AssemblyType"
          data-tour-id="BoardFilters-AssemblyType"
          title="Тип:"
          :multiply="false"
          :options="assemblyTypeOptions"
          :selected-values="[state.filterObject.assemblyType]"
          @change="handleAssemblyTypeChange"
        />
        <YBaseFilter
          id="board-filter-operations"
          v-model="state.defaultSelectedOperations"
          class="board-filters__operation-filter"
          data-tour-id="BoardFilters-Operations"
          default-option="Все"
          no-option-text="Все"
          title="Тип операции:"
          is-posible-to-clear
          is-search
          :options="state.operations"
          @change="unmountWorkingOperation"
        />

        <OrderFilter
          id="board-filter-orders"
          class="board-filters__order-filter"
          data-testid="BoardFilters-OrderFilter"
          data-tour-id="BoardFilters-OrderFilter"
          :selected-ids="state.selectedOrderIds"
          :type-entity="state.filterObject.byOrder.customer || undefined"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="typeOrderFiltering"
        />
        <ParentFilter
          id="board-filter-parents"
          class="board-filters__parent-filter"
          data-tour-id="BoardFilters-Parents"
          multiple
          :initial-ids="state.initialParentIds"
          :is-show-detal="workingType === StockOrderType.metall ? true : false"
          @unmount-select="unmountParentFilter"
        />
        <ProductionFilter
          id="board-filter-production"
          class="board-filters__production-filter"
          data-testid="BoardFilters-ProductionFilter"
          data-tour-id="ProductionFilter"
          :selected-ids="state.filterObject.childrenByProductionTaskIds"
          @unmount-select="selectProductionTask"
        />

        <Chip
          v-if="props.workingType === StockOrderType.ass"
          v-model="state.filterObject.isReadnessToComplectation"
          class="board-filters__redness"
          data-tour-id="BoardFilters-Readiness"
          name="rendess"
          :disabled="isDisabled"
          :value="true"
        >
          Готовность к комплектации ({{
            props.type === OnlineBoardEnum.onlineBoard
              ? countReandessToComplectation
              : countProductionReandessToComplectation
          }})
        </Chip>

        <SettingsChip
          v-model="settingsModel"
          data-testid="BoardFilters-Settings"
          data-tour-id="BoardFilters-Settings"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  watch
} from 'vue';
import {
  IStateBoardFilter,
  IBoardFilterProps
} from '@/components/OnlineBoard/interfaces/interface';
import { useRoute } from 'vue-router';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import { useUsersStore } from '@/stores/users';
import {
  AssembleIzdEnum,
  EntityTypes,
  EnumSubdivision,
  StockOrderType
} from '@pksep/zod-shared';
import { useOperationStore } from '@/stores/operation';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import ProductionFilter from '@/components/OnlineBoard/ProductionFilter.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import type { IParentItems } from '@/UI/interfaces/parent-filter';
import Chip from '@/UI/Chips/Chip.vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { OnlineBoardEnum } from '@/utils/enums';
import { BadgesTypeEnum, type IRangeForDatePicker } from '@pksep/yui';
import { OptionsObject } from '@/utils/types/types';
import SettingsChip from '@/UI/Chips/SettingsChip/SettingsChip.vue';
import useUsers from '@/api/users';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { showMessage } from '@/utils/helpers/show-message';

const route = useRoute();
const userStore = useUsersStore();
const { fetchGetUserById } = useUsers();
const operationStore = useOperationStore();
const productionTask = useProductionTaskStore();

const props = defineProps<IBoardFilterProps>();

const emit = defineEmits(['unmount']);

const countReandessToComplectation = computed(
  () => productionTask.getOnlineBoardReandessToComplectation
);

const countProductionReandessToComplectation = computed(
  () => productionTask.getOnlineBoardProductionReandessToComplectation
);

const settingsModel = defineModel<boolean>('settings');

const assemblyTypeOptions = [
  {
    label: 'Сборка',
    value: AssembleIzdEnum.cbed,
    type: BadgesTypeEnum.contrastBlue
  },
  {
    label: 'Изделие',
    value: AssembleIzdEnum.product,
    type: BadgesTypeEnum.contrastBlue
  }
];

const state = reactive<IStateBoardFilter>({
  keyModalUser: null,
  defaultOption: [],
  defaultSelectedOperations: [],
  initialParentIds: [],
  selectedOrderIds: [],
  filterObject: {
    range: props.initialFilters?.range || { start: null, end: null },
    productionWorkType: props.workingType,
    assemblyType: props.initialFilters?.assemblyType || AssembleIzdEnum.all,
    typeOperationIds: props.initialFilters?.typeOperationIds || [],
    employeIds: props.initialFilters?.employeIds || [],
    searchStr: '',
    byParents: props.initialFilters?.byParents || {
      productIds: [],
      cbedIds: [],
      detalIds: []
    },
    byOrder: {
      customer: props.initialFilters?.byOrder?.customer || null,
      orderId: props.initialFilters?.byOrder?.orderId || null
    },
    isReadnessToComplectation:
      props.initialFilters?.isReadnessToComplectation || false,
    userByProductioinTask: props.initialFilters?.userByProductioinTask || {
      filterIt: !!route.query.userIdByProductionTask,
      userId: Number(route.query.userIdByProductionTask),
      productionTaskIds: []
    },
    childrenByProductionTaskIds:
      props.initialFilters?.childrenByProductionTaskIds || []
  },
  selectProductionTasks: [],
  userInformation: null,
  operations: []
});

let operationRequestId = 0;
let isUnmounted = false;

/**
 * Приводит фильтр заказов к массиву id, чтобы компонент OrderFilter
 * смог восстановить выбранные элементы из query.
 */
const getSelectedOrderIds = (): number[] => {
  const orderId = state.filterObject.byOrder.orderId;
  if (!orderId) return [];
  return Array.isArray(orderId) ? orderId : [orderId];
};

/**
 * Собирает parent-фильтр в плоский список сущностей для initial-ids.
 */
const getInitialParentIds = (): IParentItems[] => [
  ...state.filterObject.byParents.cbedIds.map(id => ({
    id,
    type: EntityTypes.cbed as EntityTypes
  })),
  ...state.filterObject.byParents.productIds.map(id => ({
    id,
    type: EntityTypes.product as EntityTypes
  })),
  ...state.filterObject.byParents.detalIds.map(id => ({
    id,
    type: EntityTypes.detal as EntityTypes
  }))
];

/**
 * Восстанавливает отображаемые логины для фильтра сотрудников из query.
 * Фильтр хранит id пользователей, а UI ожидает массив логинов.
 */
const getInitialEmployeeLogins = (): string[] => {
  if (!state.filterObject.employeIds.length) return [];

  const selectedEmployeeIds = new Set(state.filterObject.employeIds);

  return userStore.getUsers
    .filter(user => selectedEmployeeIds.has(user.id))
    .map(user => user.login);
};

const getUsers = computed(() => userStore.getUsers);

const usersOptions = computed<OptionsObject[]>(() => {
  let options: OptionsObject[] = [];

  options = getUsers.value.map(item => {
    let isCurrentType = false;

    if (props.workingType) {
      isCurrentType =
        props.workingType === StockOrderType.metall &&
        item.subdivision === EnumSubdivision.Metaloworking;

      isCurrentType =
        (props.workingType === StockOrderType.ass &&
          item.subdivision === EnumSubdivision.Assemble) ||
        isCurrentType;
    }

    return { key: item.login, value: item.login, used: isCurrentType };
  });

  options = options.sort(a => (a.used ? -1 : 1));

  return options;
});

/** Загружает варианты операций и подписи для сохранённых ID. */
const fetchOperations = async (): Promise<void> => {
  const requestId = ++operationRequestId;
  const operationResult = await operationStore
    .getAllTypeOperationsStatic({ forWorking: props.workingType })
    .catch((error: unknown) => (isAbortError(error) ? undefined : null));

  // При смене вида работ подписи должны соответствовать последнему запросу.
  if (
    isUnmounted ||
    requestId !== operationRequestId ||
    operationResult === undefined
  ) {
    return;
  }

  state.operations = (operationResult ?? []).map(operation => ({
    key: operation.name,
    value: operation.name,
    id: operation.id
  }));
  state.defaultSelectedOperations = state.operations
    .filter(operation =>
      state.filterObject.typeOperationIds?.includes(operation.id)
    )
    .map(operation => operation.key);

  if (operationResult === null) {
    showMessage('', 'Не удалось загрузить типы операций табло', 'e');
  }
};

/** Загружает список сотрудников и, при активном фильтре по ПЗ, выбранного сотрудника. */
const fetchEmployees = async (): Promise<void> => {
  const { employeIds, userByProductioinTask } = state.filterObject;
  const [usersResult, selectedUserResult] = await Promise.allSettled([
    userStore.getAllUsers({ light: true, checkedCache: false }),
    userByProductioinTask.filterIt
      ? fetchGetUserById({
          id: userByProductioinTask.userId,
          attributes: ['id', 'tabel', 'login'],
          includes: []
        })
      : null
  ]);

  if (isUnmounted) return;

  // Успешный ответ используем даже при сбое второго запроса.
  if (
    [usersResult, selectedUserResult].some(
      result => result.status === 'rejected' && !isAbortError(result.reason)
    )
  ) {
    showMessage('', 'Не удалось загрузить данные сотрудников табло', 'e');
  }

  // Самостоятельный выбор пользователя важнее подписей из начальных фильтров.
  if (employeIds !== state.filterObject.employeIds) return;

  state.userInformation =
    selectedUserResult.status === 'fulfilled' ? selectedUserResult.value : null;
  const initialUser = userStore.getUsers.find(
    user => user.id === state.userInformation?.id
  );

  state.defaultOption = getInitialEmployeeLogins();

  if (!state.defaultOption.length && initialUser) {
    state.defaultOption = [initialUser.login];
  }
};

/** Обновляет тип позиций и возвращает «Все» при очистке фильтра. */
const handleAssemblyTypeChange = (values: string[]): void => {
  // Принимаем только два типа сборочного производства из штатного фильтра.
  const value = values[0];
  state.filterObject.assemblyType =
    value === AssembleIzdEnum.cbed || value === AssembleIzdEnum.product
      ? value
      : AssembleIzdEnum.all;

  emit('unmount', state.filterObject);
};

watch(
  () => props.workingType,
  () => {
    void fetchOperations();
    state.filterObject.isReadnessToComplectation = false;
  }
);

watch(
  () => state.filterObject.isReadnessToComplectation,
  async () => {
    await nextTick();
    emit('unmount', state.filterObject);
  }
);

const unmountWorkingOperation = (operationNames?: string) => {
  if (typeof operationNames === 'string') {
    const names = new Set(operationNames.split(','));

    state.filterObject.typeOperationIds = state.operations
      .filter(item => names.has(item.key))
      .map(item => item?.id);
  } else {
    state.filterObject.typeOperationIds = [];
  }

  emit('unmount', state.filterObject);
};

const selectProductionTask = (ids: number[]): void => {
  if (!ids) return;
  state.filterObject.childrenByProductionTaskIds = ids;
  return emit('unmount', state.filterObject);
};

const unmountDatepickerRange = (range: IRangeForDatePicker): void => {
  state.filterObject.range = range;
  emit('unmount', state.filterObject);
};

const handleSelectUser = (val: string) => {
  if (!val?.length) {
    state.filterObject.employeIds = [];
    emit('unmount', state.filterObject);
    return;
  }
  const logins = new Set(val.split(','));

  state.filterObject.employeIds = getUsers.value
    .filter(item => logins.has(item.login))
    .map(user => user?.id);

  emit('unmount', state.filterObject);
  state.keyModalUser = null;
};

/** Согласует выбор панели и фильтр табло, включая автоматический сброс отгрузок. */
const unmountSelectOrderFilter = (ids: number[]): void => {
  // Возвращаем панели актуальные ID после ручного или автоматического изменения.
  state.selectedOrderIds = [...ids];
  state.filterObject.byOrder.orderId = ids.length ? ids : null;
  if (!state.filterObject.byOrder.customer) {
    state.filterObject.byOrder.customer = OrderTypeEnum.buyer;
  }
  emit('unmount', state.filterObject);
};

const unmountParentFilter = async (data: IParentItems[]): Promise<void> => {
  state.filterObject.byParents = {
    productIds: [],
    cbedIds: [],
    detalIds: []
  };

  data.forEach(item => {
    if (item.type === EntityTypes.product) {
      state.filterObject.byParents.productIds.push(item.id);
    } else if (item.type === EntityTypes.cbed) {
      state.filterObject.byParents.cbedIds.push(item.id);
    } else if (item.type === EntityTypes.detal) {
      state.filterObject.byParents.detalIds.push(item.id);
    }
  });

  emit('unmount', state.filterObject);
};

const typeOrderFiltering = (filter: OrderTypeEnum): void => {
  state.filterObject.byOrder.customer = filter;
  state.filterObject.byOrder.orderId = null;
  emit('unmount', state.filterObject);
};

onMounted(() => {
  // Заказы и родительские позиции уже известны из исходных фильтров.
  state.selectedOrderIds = getSelectedOrderIds();
  state.initialParentIds = getInitialParentIds();

  // Таблица может запросить строки сразу по ID, ещё до загрузки подписей.
  emit('unmount', state.filterObject);

  void fetchEmployees();
  void fetchOperations();
});

onBeforeUnmount(() => {
  // Поздние ответы не должны показывать уведомления после закрытия табло.
  isUnmounted = true;
});
</script>

<style scoped>
.filter {
  display: grid;
  gap: 10px;
  & > div {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    align-items: flex-start;

    @media screen and (width <= 1500px) {
      flex-wrap: wrap-reverse;
    }
  }
}

.board-filters__order-filter {
  z-index: 9;
  --order-filter-table-height: calc(100vh - 326px);
}

.board-filters__production-filter {
  z-index: 9;
  --order-filter-table-height: calc(100vh - 326px);
}

:deep(.parent-filter) {
  --width: 400px;
}

:deep(.date-picker-yui-kit__header-btn .button-yui-kit) {
  padding: 0;
  min-height: fit-content;
}

.order-filter {
  padding-block: 9px;
}

:deep(.filter__header) {
  height: 44px;
  max-width: 310px !important;
}

.board-filters__redness {
  align-self: center;
}

.board-filters__operation-filter {
  --width: auto;
}
</style>
