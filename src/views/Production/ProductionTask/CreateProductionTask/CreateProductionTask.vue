<template>
  <BasePage
    data-testid="CreateProductionTask-Container"
    data-tour-id="CreateProductionTask-Main"
    @unmount-support="startThisTour"
  >
    <template #default>
      <Loader v-if="state.loader" data-testid="CreateProductionTask-Loader" />
      <PageSteps
        ref="stepsRef"
        :class="{ 'in-modal': state.inModal }"
        :disabled-next="stepsDisabled"
        :disabled-prev="isDecomposition && stepsRef?.activeStep === 2"
        :initial-step="isDecomposition ? 2 : 1"
        :translate-x="state.inModal ? -20 : isCollapsedMenu ? 40 : -20"
        @step-change="unmountStep"
      >
        <template #1>
          <BaseTitle
            v-if="!state.inModal"
            class="create-production-task__title"
            style="padding-block: 10px 15px"
            @unmount-support="startThisTour"
          >
            Создание производственного задания
          </BaseTitle>
          <BaseTitle
            v-else
            class="create-production-task__title-modal"
            data-testid="CreateProductionTask-SelectPositionsTitle"
            @unmount-support="emits('unmount-support')"
          >
            {{ isDecomposition ? 'Разделить ПЗ' : 'Выбрать позиции для ПЗ' }}
          </BaseTitle>
          <CreateProductionTaskSection
            ref="taskSectionRef"
            v-model="state"
            data-tour-id="CreateProductionTask-Step-1"
            v-bind="props"
            @unmount-positions="handleUnmountPositions"
          />
        </template>
        <template #2>
          <div
            class="create-production-task step-2"
            data-tour-id="CreateProductionTask-Step-2"
            style="margin-top: 10px"
          >
            <BaseTitle
              v-if="!state.inModal"
              class="create-production-task__title"
              data-testid="CreateProductionTask-title"
              @unmount-support="startThisTour"
            >
              Выбранные позиции
            </BaseTitle>
            <div
              class="create-production-task__content create-production-task__selected-content"
              data-testid="CreateProductionTask-SelectedContent"
              data-tour-id="CreateProductionTask-SelectedPositions"
            >
              <BaseTitle
                v-if="state.inModal"
                class="create-production-task__title create-production-task__selected-title"
                data-testid="CreateProductionTask-title"
                @unmount-support="emits('unmount-support')"
              >
                Выбранные позиции
              </BaseTitle>
              <div class="create-production-task__table">
                <CommonTable
                  data-testid="CreateProductionTask-CommonTable-SelectedPositions"
                  :change-priory-idx="true"
                  :delete-position="true"
                  :items="state.selectedPositionPO"
                  :type-working="state.productionOperationType"
                  @unmount-change-position="
                    items => deletePositionWithSteps(items)
                  "
                  @unmount-search="handleSearch"
                />
              </div>
            </div>
            <YButton
              class="create-production-task__button"
              data-tour-id="CreateProductionTask-Button-SformirovatOperacii-1"
              size="small"
              :disabled="!canGenerateOperations"
              @click="
                () => {
                  updateOperationListWithSteps();
                }
              "
            >
              Сформировать операции
            </YButton>
          </div>
        </template>
        <template #3>
          <div
            class="create-production-task step-3"
            data-tour-id="CreateProductionTask-Step-3"
            :style="{ 'margin-top': state.inModal ? 0 : '10px' }"
          >
            <BaseTitle
              v-if="!state.inModal"
              class="create-production-task__title"
              @unmount-support="startThisTour"
            >
              Назначение операций
            </BaseTitle>
            <div
              class="create-production-task__content"
              :style="{ display: state.inModal ? 'block' : 'grid' }"
            >
              <div data-tour-id="CreateProductionTask-Operations">
                <OperationTable
                  title="Операции"
                  :data-testid="`CreateProductionTask-OperationTable-${state.productionOperationType}`"
                  :in-modal="state.inModal"
                  :operations="operations"
                  :refresh-operations="
                    props.productionTaskId && !isDecomposition
                      ? refreshOperationAssignments
                      : undefined
                  "
                  :work-type="state.productionOperationType"
                />
              </div>
              <div v-if="!state.inModal">
                <div class="left_block" style="gap: 10px; margin-bottom: 15px">
                  <span data-testid="CreateProductionTask-DateLabel"
                    >Дата выполнения ПЗ:
                  </span>
                  <YCalendar
                    v-model="state.dueDate"
                    class="create-production-task__content__calendar"
                    data-testid="CreateProductionTask-DatePicter"
                    data-tour-id="CreateProductionTask-DueDate"
                    size="small"
                    from-today-time
                    is-small
                  />
                </div>
                <span data-testid="CreateProductionTask-TextareaLabel"
                  >Описание/Примечание:
                </span>
                <YTextarea
                  v-model="state.description"
                  class="create-production-task__content__textarea"
                  data-testid="CreateProductionTask-Textarea"
                  data-tour-id="CreateProductionTask-Field-VvediteOpisanie-1"
                  maxlength="250"
                  placeholder="Введите описание"
                  type="secondary"
                />
              </div>
            </div>

            <YButton
              v-if="!state.inModal"
              v-permission-disabled="{
                resource: 'production.tasks',
                action: 'create'
              }"
              class="create-production-task__button"
              data-testid="CreateProductionTaskFooter-SaveButton"
              data-tour-id="CreateProductionTask-Button-SohranitPz-2"
              size="small"
              :disabled="
                !isOperationsWithUsers(operations) || state.isFectching
              "
              @click="createProductionTask(operations)"
            >
              Сохранить ПЗ
            </YButton>
            <div
              v-else
              class="create-production-task__action-buttons center_block"
            >
              <YButton
                v-permission-disabled="{
                  resource: 'production.tasks',
                  action: 'create'
                }"
                class="create-production-task__button"
                data-testid="CreateProductionTaskFooter-SaveButton"
                data-tour-id="CreateProductionTask-Button-Otmenit-3"
                type="outline"
                :disabled="props.submitting || state.isFectching"
                @click="handlePreviousOperationStep"
              >
                Отменить
              </YButton>
              <YButton
                class="create-production-task__button"
                data-testid="CreateProductionTaskFooter-SaveButton"
                data-tour-id="CreateProductionTask-Button-DekompozirovatPz-4"
                :disabled="
                  !isOperationsWithUsers(operations) ||
                  state.isFectching ||
                  props.submitting
                "
                @click="handleModalSubmit"
              >
                {{ isDecomposition ? 'Разделить ПЗ' : 'Сохранить ПЗ' }}
              </YButton>
            </div>
            <TaskByUsersTable
              v-if="state.userPositions.length"
              data-testid="CreateProductionTask-TaskByUsersTable"
              :user-positions="state.userPositions"
            />
          </div>
        </template>
      </PageSteps>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { getCreateProductionTaskTour } from './create-production-task.tour';
import { useTemplateRef, computed, ref, watch } from 'vue';
import CommonTable from '@/views/Production/ProductionTask/CreateProductionTask/CommonTable.vue';
import OperationTable from '@/views/Production/ProductionTask/OperationTable.vue';
import TaskByUsersTable from '@/views/Production/ProductionTask/TaskByUsersTable';
import CreateProductionTaskSection from './CreateProductionTaskSection.vue';
import { useRoute } from 'vue-router';
import { useGlobalStore } from '@/stores/global';
import { useMainCreateProductionTask } from '@/views/Production/ProductionTask/CreateProductionTask/extenstions/use-main-create-production-task';
import {
  copyObject,
  ProductionTaskDecompositionPositionZodType,
  SplitProductionTaskDtoZodType,
  SplitProductionTaskOperationAssignmentDtoZodType,
  StockOrderType
} from '@pksep/zod-shared';
import {
  CreateProductionTaskMode,
  ICreateProductionTask
} from './interfaces/interface';
import BasePage from '@/components/BasePage/BasePage.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import PageSteps from '@/components/BasePage/PageSteps.vue';
import { useFormatPosition } from '@/extensions/production-task/use-format-position';
import { showMessage } from '@/utils';
import type { TourStep } from '@/stores/onboarding';
import type { IUniqueOperation } from './interfaces/production-task-extenstions';

const route = useRoute();

const emits = defineEmits<{
  (e: 'unmount-add-position', positionIds: number[]): void;
  (e: 'unmount-decomposition', result: SplitProductionTaskDtoZodType): void;
  (e: 'unmount-support'): void;
}>();
const props = withDefaults(defineProps<ICreateProductionTask>(), {
  mode: CreateProductionTaskMode.create,
  decompositionPositions: () => []
});

const stepsRef =
  useTemplateRef<InstanceType<(typeof PageSteps)['default']>>('stepsRef');
const taskSectionRef =
  useTemplateRef<InstanceType<typeof CreateProductionTaskSection>>(
    'taskSectionRef'
  );

const {
  state,
  handleSearch,
  handleAddPositions,
  deletePosition,
  createProductionTask,
  addingProductionTask,
  refreshSelectedOperations,
  updateOperationList
} = useMainCreateProductionTask({
  props,
  productionOperationType: route.params.productionType as any,
  emits
});

const isOperationStep = ref<boolean>(false);

const globalStore = useGlobalStore();

const operations = computed(() => {
  return state.productionOperationType === StockOrderType.metall
    ? state.uniqueOperationsMo
    : state.uniqueOperationsAss;
});

const isDecomposition = computed(
  () => props.mode === CreateProductionTaskMode.decomposition
);

/** Проверяет актуальность операций при добавлении позиций в существующее ПЗ. */
const refreshOperationAssignments = async (): Promise<void> => {
  // Штатное обновление сохраняет назначения только неизменённых операций.
  const needsReassignment = await refreshSelectedOperations(true);

  if (needsReassignment) {
    showMessage(
      '',
      'Технологический процесс изменился. Операции обновлены. Назначьте исполнителей и оборудование для новых и изменённых операций.',
      'w'
    );
  }
};

/**
 * Автоматически выбирает единственную позицию и открывает этап количества.
 * @param positions - Актуальные позиции, подготовленные родительской модалкой.
 */
const synchronizeDecompositionPosition = (
  positions: ProductionTaskDecompositionPositionZodType[]
): void => {
  // Обычный мастер создания ПЗ сохраняет ручной выбор первого этапа.
  if (!isDecomposition.value) return;

  // Очищаем прежний выбор перед повторным открытием мастера.
  state.selectedAvailablePositions = [];
  state.selectedPositionPO = [];
  state.items = copyObject(positions);
  isOperationStep.value = false;

  // Неполные входные данные не переводят мастер на пустой следующий этап.
  if (state.items.length !== 1) return;

  // Переиспользуем штатное перемещение отмеченной строки в выбранные позиции.
  state.items[0].isSelected = true;
  handleAddPositions();

  // Поздняя загрузка сущности на внешних страницах также переводит мастер вперёд.
  stepsRef.value?.goToStep(2);
};

watch(
  () => props.decompositionPositions,
  positions => synchronizeDecompositionPosition(positions),
  { immediate: true, flush: 'post' }
);

/** Определяет наличие выбранного ненулевого объёма для формирования операций. */
const canGenerateOperations = computed((): boolean => {
  // Достаточно одной выбранной позиции с количеством больше нуля.
  return state.selectedPositionPO.some(item => Number(item.myQuantity) > 0);
});

/** Обновляет данные мастера после перехода на выбранный шаг. */
const unmountStep = (step: number): void => {
  // После возврата к выбору позиций заполняем таблицу, если все строки уже добавлены.
  if (step === 1) {
    void taskSectionRef.value?.ensureAvailablePositions();
  }

  // На шаге операций сохраняем прежнее формирование списка операций.
  if (step === 3) {
    updateOperationList();
  }
};

/** Определяет, можно ли сохранить позиции с актуальными назначенными операциями. */
const isOperationsWithUsers = (
  operationsParam: IUniqueOperation[]
): boolean => {
  // Пустой список после удаления операций не должен разрешать сохранение ПЗ.
  if (!operationsParam?.length) return false;

  if (
    state.selectedPositionPO.some(item => item.expectedOperations?.length === 0)
  ) {
    return false;
  }

  return operationsParam.every(item => {
    if (!item.productionOperatioins) return false;
    return item.productionOperatioins.every(op => op.selectedUsers?.length > 0);
  });
};

const isCollapsedMenu = computed(() => globalStore.getCollapsedMenu);

const deletePositionWithSteps = (items): void => {
  deletePosition(items);
  isOperationStep.value = false;
  if (
    stepsRef.value?.activeStep === 2 &&
    state.selectedPositionPO.length === 0
  ) {
    stepsRef.value?.prevStep();
  }
};

const stepsDisabled = computed(() => {
  if (stepsRef.value?.activeStep === 1 && state.selectedPositionPO.length > 0)
    return false;
  if (stepsRef.value?.activeStep === 2 && isOperationStep.value) return false;
  return true;
});

const updateOperationListWithSteps = (): void => {
  // Не допускаем переход к операциям при нулевом выбранном количестве.
  if (!canGenerateOperations.value) return;

  updateOperationList();
  stepsRef.value?.nextStep();
  isOperationStep.value = true;
};

const handleUnmountPositions = () => {
  stepsRef.value?.nextStep();
};

/**
 * Возвращает мастер с шага операций к выбранным позициям.
 * Для всех модальных режимов сохраняется штатная навигация PageSteps.
 */
const handlePreviousOperationStep = (): void => {
  // Переходим на предыдущий шаг без сброса назначений пользователя.
  stepsRef.value?.prevStep();
};

/**
 * Формирует контракт разделения из штатного выбора позиций и операций.
 * @returns Позиции исходного ПЗ с количеством и выбранными назначениями.
 */
const buildDecompositionResult = (): SplitProductionTaskDtoZodType | null => {
  // Используем тот же formatter, что и обычное создание производственного задания.
  const formattedPositions = useFormatPosition(
    state.selectedPositionPO.map((item, idx) => ({ ...item, idx })),
    operations.value
  );

  const resultPositions: SplitProductionTaskDtoZodType['positions'] = [];

  for (const position of formattedPositions) {
    // Связываем техническую операцию с исходной operation_position.
    const sourceAssignments = position.decompositionOperationAssignments || {};
    const assignmentsByOperationId = new Map<
      number,
      SplitProductionTaskOperationAssignmentDtoZodType
    >();

    for (const operationPosition of position.operationPositions || []) {
      // Formatter может вернуть дубль одной технической операции; сохраняем один.
      if (assignmentsByOperationId.has(operationPosition.id)) continue;

      const sourceAssignment = sourceAssignments[operationPosition.id];
      const selectedUserId = Number(operationPosition.employeeIds?.[0]);
      const selectedEquipmentId = Number(operationPosition.equipmentIds?.[0]);

      if (!sourceAssignment?.operationPositionId || !selectedUserId) {
        showMessage('', 'Выберите исполнителя для всех операций', 'w');
        return null;
      }

      if (
        state.productionOperationType === StockOrderType.metall &&
        !selectedEquipmentId
      ) {
        showMessage('', 'Выберите оборудование для всех операций', 'w');
        return null;
      }

      assignmentsByOperationId.set(operationPosition.id, {
        operationPositionId: sourceAssignment.operationPositionId,
        userId: selectedUserId,
        equipmentId: selectedEquipmentId || null
      });
    }

    resultPositions.push({
      productionOperationPosId: Number(position.productionOperationPosId),
      quantity: Number(position.myQuantity),
      operationAssignments: Array.from(assignmentsByOperationId.values())
    });
  }

  return { positions: resultPositions };
};

/** Завершает текущий модальный сценарий штатного мастера создания ПЗ. */
const handleModalSubmit = async (): Promise<void> => {
  // Разделение выполняет родительская карточка; её блокировка действует до ответа.
  if (props.submitting || state.isFectching) return;

  if (!isDecomposition.value) {
    // Штатное сохранение добавляемых позиций также обрабатывает конфликт техпроцесса.
    await addingProductionTask(operations.value);
    return;
  }

  const result = buildDecompositionResult();

  // Некорректные назначения остаются на шаге операций для исправления.
  if (!result) return;

  emits('unmount-decomposition', result);
};

/** Подключает подсказки к видимой секции мастера создания ПЗ. */
const visibleTour = computed((): TourStep[] => {
  const activeStep = stepsRef.value?.activeStep ?? 1;
  const stepSelector = `[data-tour-id="CreateProductionTask-Step-${activeStep}"]`;
  const tour = getCreateProductionTaskTour(state.productionOperationType);
  const currentSteps: TourStep[] = [];

  // Скрытые секции остаются в DOM, в том числе ещё одна таблица с теми же полями.
  for (const step of tour) {
    const { element } = step.attachTo;

    if (element === '[data-tour-id="CreateProductionTask-Main"]') {
      currentSteps.push(step);
      continue;
    }

    if (element.includes('PageSteps-Button-')) {
      if (activeStep !== 1) currentSteps.push(step);
      continue;
    }

    const scopedStep = {
      ...step,
      attachTo: { ...step.attachTo, element: `${stepSelector} ${element}` }
    };

    // На втором этапе выводим подсказку к выбранным позициям перед столбцами.
    if (
      activeStep === 2 &&
      element === '[data-tour-id="CreateProductionTask-SelectedPositions"]'
    ) {
      currentSteps.splice(1, 0, scopedStep);
      continue;
    }

    currentSteps.push(scopedStep);
  }

  return currentSteps;
});

const { startThisTour } = useTour('create-production-task-tour', visibleTour);

defineExpose({ visibleTour });
</script>

<style scoped>
.modal-pt-sort .create-production-task__content {
  padding: 10px;
}
.create-production-task {
  --height: calc(100vh - 105px);
  padding: 15px;
  background-color: var(--surface-overlay);
  border-radius: 10px;

  & .create-production-task__content {
    background-color: var(--surface-overlay);
    border-radius: 10px;
    height: calc(var(--height) - 226px);

    & .create-production-task__switch {
      width: fit-content;
      margin-bottom: 10px;
    }

    & .create-production-task__content__calendar {
      & :deep(.button-yui-kit) {
        min-height: 24px;
        padding: 5px;
      }
      & :deep(.date-picker-yui-kit__header-btn) {
        padding-left: 10px;
      }
    }
  }

  & .create-production-task__button {
    margin-top: 10px;
    margin-left: auto;
  }

  &.step-2 {
    height: calc(var(--height) - 37px);

    & .create-production-task__content {
      height: calc(var(--height) - 154px);
      margin-top: 10px;
    }
  }

  &.step-3 {
    background-color: transparent;
    padding: 0;

    & .create-production-task__content {
      padding: 0;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      height: fit-content;

      & > div {
        background-color: var(--surface-overlay);
        border-radius: 10px;
        padding: 15px;
      }

      & .create-production-task__button {
        margin: 15px 0 0 0;
      }

      & .create-production-task__content__textarea {
        margin-top: 15px;
        max-width: 510px;
      }
    }

    & .create-production-task__action-buttons {
      /* Панель занимает место в потоке и не перекрывает карточки операций. */
      position: static;
      margin-top: auto;
      flex-shrink: 0;
      width: 100%;
      gap: 20px;
      padding: 15px;

      background-color: var(--surface-input-primary);

      border-radius: 10px;

      border: 0.5px solid var(--border-table);

      & button {
        margin: 0;
        min-height: 50px;
      }
    }
  }
}

.step-3 span,
.create-production-task__title {
  padding: 0 0 10px;
  margin: 0;
  font-size: var(--base-page-font-size, 18px);
  font-weight: 400;
  line-height: 100%;
  letter-spacing: 0;
}

.step-3 span {
  padding: 0;
}

.create-production-task__selected-title {
  --base-title-font-size: var(--base-page-font-size, 18px);

  & :deep(.base-title__title) {
    font-weight: inherit;
  }
}

.in-modal {
  position: relative;
  & .create-production-task {
    padding: 0;
    --height: calc(100vh - 0px);
    background-color: transparent;
  }
  & .create-production-task__title-modal {
    --base-title-font-size: 1.17em;

    font-weight: 700;
    margin: 0 0 15px;
  }

  & .step-2 {
    margin-top: 0 !important;

    & .create-production-task__content {
      margin-top: 0 !important;
      height: calc(var(--height) - 103px);
    }
  }

  & .step-3 .create-production-task__content {
    margin-top: 0 !important;

    & > div {
      background-color: var(--surface-overlay);
    }
  }

  & .step-3 {
    /* При коротком списке сохраняем кнопки внизу области модального окна. */
    display: flex;
    flex-direction: column;
    min-height: calc(100dvh - 2 * var(--modal-right-vertical-padding, 30px));
  }
}

.header-block {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  max-height: 100px;

  @media screen and (width <= 1500px) {
    max-height: 150px;
  }

  @media screen and (width <= 1080px) {
    max-height: 200px;
  }
}

:deep(.create-production-task__table .scroll-wrapper) {
  max-height: calc(var(--height) - 295px);
}

:deep(.create-production-task__selected-content .scroll-wrapper) {
  max-height: calc(var(--height) - 155px);
}

:deep(.in-modal .create-production-task__selected-content .scroll-wrapper) {
  max-height: calc(var(--height) - 165px);
}

:deep(.in-modal .create-production-task__table .scroll-wrapper__slot:focus) {
  outline: none;
}

:deep(.create-production-task__table .table-th) {
  height: 66px;
}

:deep(.create-production-task .filter) {
  gap: 15px;
}

:deep(.order-filter-settings__table) {
  height: calc(100vh - 400px);
}
</style>
