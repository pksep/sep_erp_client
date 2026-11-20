<template>
  <div
    v-if="state.operation_list.length || isTableFetchError"
    :data-testid="props.dataTestid"
  >
    <MiniLoader
      v-if="state.loader"
      data-testid="OperationPathInfo-MiniLoader"
    />
    <YTable
      v-else
      class="operation-path-info__table"
      data-testid="OperationPathInfo-Table"
      data-tour-id="OperationPathInfo-Table"
      style="width: auto"
      :is-error="isTableFetchError"
      @error-handler="refreshTable"
    >
      <template #colspan>
        <!-- № -->
        <col style="width: 40px" />

        <!-- Операции -->
        <col style="width: 220px" />

        <col style="width: 180px" />
        <col style="width: 180px" />

        <!-- Начало работ по операции -->
        <col style="width: 90px" />

        <!-- Просрочка готовности начала работ, ч -->
        <col style="width: 90px" />

        <!-- Просрочка расчётного начала работ, ч -->
        <col style="width: 90px" />

        <!-- Расчётная дата начала работ -->
        <col style="width: 90px" />

        <!-- Дата требуемой готовности на операцию -->
        <col style="width: 90px" />

        <!-- Расчётная дата изготовления на операцию -->
        <col style="width: 90px" />

        <!-- Норма вр., на 1 шт, ч/мин -->
        <col style="width: 80px" />

        <!-- Норма вр., Итого ч/мин -->
        <col style="width: 80px" />

        <!-- Осталось в номро ч/мин -->
        <col style="width: 80px" />

        <!-- Готовность в % -->
        <col style="width: 80px" />

        <!-- Сделано, шт -->
        <col style="width: 85px" />

        <!-- Осталось сделать, шт -->
        <col style="width: 80px" />

        <!-- popover -->
        <col style="width: var(--operation-path-mark-actions-width)" />

        <!-- Дата исполнения -->
        <col style="width: var(--operation-path-mark-date-width)" />

        <!-- Кол-во сделано, шт -->
        <col style="width: var(--operation-path-mark-quantity-width)" />

        <!-- Исполнтиель -->
        <col style="width: var(--operation-path-mark-author-width)" />
      </template>

      <template #head>
        <YHeadTableRow
          data-testid="OperationPathInfo-TableRow"
          style="height: 30px"
        >
          <YTableTh
            colspan="16"
            data-testid="OperationPathInfo-TableHead-Operations"
            data-tour-id="OperationPathInfo-OperationsGroup"
          >
            Производственный путь
          </YTableTh>

          <YTableTh
            colspan="4"
            data-testid="OperationPathInfo-TableHead-Marks"
            data-tour-id="OperationPathInfo-MarksGroup"
          >
            Отметки
          </YTableTh>
        </YHeadTableRow>

        <YHeadTableRow
          data-testid="OperationPathInfo-TheadTableRow"
          style="height: 56px; color: var(--text-brand)"
        >
          <YTableTh
            data-testid="OperationPathInfo-TheadTableRow-Number"
            data-tour-id="OperationPathInfo-Number"
          >
            №
          </YTableTh>

          <YTableTh
            class="operation-path-info__operation-name"
            data-testid="OperationPathInfo-Thead-Operation"
            data-tour-id="OperationPathInfo-Column-Operacii-4"
          >
            Операции
          </YTableTh>

          <YTableTh data-tour-id="OperationPathInfo-User">Исполнитель</YTableTh>
          <YTableTh data-tour-id="OperationPathInfo-Equipment"
            >Оборудование</YTableTh
          >
          <YTableTh
            data-testid="OperationPathInfo-Thead-StartTime"
            data-tour-id="OperationPathInfo-Column-NachaloRabotPoOperacii-5"
          >
            Начало работ по операции
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-WorkStartReadinessDelay"
            data-tour-id="OperationPathInfo-WorkStartReadinessDelay"
          >
            <YTooltip
              class="operation-path-info__tooltip"
              data-testid="OperationPathInfo-Thead-WorkStartReadinessDelay-Tooltip"
              hint="Просрочка готовности начала работ, ч"
              position="top-right"
            >
              Просрочка готовности начала работ, ч
            </YTooltip>
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-CalculatedStartTimeDelay"
            data-tour-id="OperationPathInfo-CalculatedStartTimeDelay"
          >
            <YTooltip
              class="operation-path-info__tooltip"
              data-testid="OperationPathInfo-Thead-CalculatedStartTimeDelay-Tooltip"
              hint="Просрочка расчётного начала работ, ч"
              position="top-right"
            >
              Просрочка расчётного начала работ, ч
            </YTooltip>
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-CalculatedStartTime"
            data-tour-id="OperationPathInfo-CalculatedStartTime"
          >
            <YTooltip
              class="operation-path-info__tooltip"
              data-testid="OperationPathInfo-Thead-CalculatedStartTime-Tooltip"
              hint="Расчётная дата начала работ"
              position="top-right"
            >
              Расчётная дата начала работ
            </YTooltip>
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-RequiredTime"
            data-tour-id="OperationPathInfo-RequiredTime"
          >
            <YTooltip
              class="operation-path-info__tooltip"
              data-testid="OperationPathInfo-Thead-RequiredTime-Tooltip"
              hint="Дата требуемой готовности на операцию"
              position="top-right"
            >
              Дата требуемой готовности на операцию
            </YTooltip>
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-PlanedTime"
            data-tour-id="OperationPathInfo-PlannedTime"
          >
            <YTooltip
              class="operation-path-info__tooltip"
              data-testid="OperationPathInfo-Thead-PlanedTime-Tooltip"
              hint="Расчётная дата изготовления на операцию"
              position="top-right"
            >
              Расчётная дата изготовления на операцию
            </YTooltip>
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-TimeForm1"
            data-tour-id="OperationPathInfo-TimePerUnit"
          >
            Норма вр., на 1 шт, ч/мин
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-TimeNorm"
            data-tour-id="OperationPathInfo-TotalTime"
          >
            Норма вр., Итого ч/мин
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-Complete"
            data-tour-id="OperationPathInfo-RemainingTime"
          >
            Осталось в нормо ч/мин
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-Status"
            data-tour-id="OperationPathInfo-Readiness"
          >
            Готовность в %
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-Maked"
            data-tour-id="OperationPathInfo-Completed"
          >
            Сделано, шт
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-RemainsToDo"
            data-tour-id="OperationPathInfo-RemainingQuantity"
          >
            Осталось сделать, шт.
          </YTableTh>

          <YTableTh data-tour-id="OperationPathInfo-MarkActions" />

          <YTableTh
            data-testid="OperationPathInfo-Thead-DateExucator"
            data-tour-id="OperationPathInfo-MarkDate"
          >
            Дата исполнения
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-Make"
            data-tour-id="OperationPathInfo-MarkQuantity"
          >
            Кол-во сделано, шт.
          </YTableTh>

          <YTableTh
            data-testid="OperationPathInfo-Thead-Exucator"
            data-tour-id="OperationPathInfo-MarkExecutor"
          >
            Исполнитель
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #body>
        <template v-if="state.tableData.length > 0">
          <template v-for="obj in displayRows" :key="obj.rowKey">
            <YTableRow
              :class="{
                'operation-path-info__operation-row': true,
                'operation-path-info__row_ban': obj.brak,
                'selected-tr': state.selectedOperationId === obj.operation.id
              }"
              @click="handleClickRowOperation(obj.sourceOperation)"
            >
              <!-- № -->
              <YTableTd
                v-if="obj.isFirstOperationRow"
                class="center"
                data-testid="OperationPathInfo-Tbody-Number"
                :rowspan="obj.operationRowspan"
              >
                {{ obj.operation.idx }}
              </YTableTd>

              <!-- Операции -->
              <YTableTd
                v-if="obj.isFirstOperationRow"
                class="operation-path-info__operation-name"
                data-testid="OperationPathInfo-Tbody-FullName"
                :rowspan="obj.operationRowspan"
              >
                {{ obj.operation.full_name }}
              </YTableTd>

              <template v-if="obj.operation">
                <YTableTd
                  class="operation-path-info__resource"
                  :rowspan="obj.operation.rowSpan"
                >
                  <OperationPathResource
                    :entity-id="izdeles.id"
                    :is-assembly="isAssembly"
                    :operation="obj.operation"
                    :operations="state.operation_list"
                    :production-task-id="productionTaskId"
                    :search-query="searchQuery"
                    :split="obj.isSplit"
                    @unmount-refresh="emit('unmount-refresh')"
                  />
                </YTableTd>
                <YTableTd
                  class="operation-path-info__resource"
                  :rowspan="obj.operation.rowSpan"
                >
                  <OperationPathResource
                    equipment
                    :entity-id="izdeles.id"
                    :is-assembly="isAssembly"
                    :operation="obj.operation"
                    :operations="state.operation_list"
                    :production-task-id="productionTaskId"
                    :search-query="searchQuery"
                    :split="obj.isSplit"
                    @unmount-refresh="emit('unmount-refresh')"
                  />
                </YTableTd>

                <!-- Начало работ по операции -->
                <YTableTd
                  class="center operation-path-info__start-time"
                  data-testid="OperationPathInfo-Tbody-FullName"
                  :class="[
                    getPathOperationStartAlert(obj.operation).className,
                    getOperationPathWorkStartBorderClass(
                      obj.operation.workStartCalcType,
                      obj.operation.isManualStartTime
                    )
                  ]"
                  :rowspan="obj.operation.rowSpan"
                >
                  <template v-if="obj.operation.startTime">
                    <RouterLink
                      v-if="props?.izdeles?.detal"
                      class="link"
                      target="_blank"
                      :class="
                        getPathOperationStartAlert(obj.operation).className
                      "
                      :to="{
                        name: 'task-by-equipment',
                        params: {
                          equipmentId: obj.operation?.equipmentId || 'null',
                          taskId: 'null'
                        },
                        query: {
                          q: searchQuery,
                          qAutomatic: searchQuery,
                          qOperations: searchQuery
                        }
                      }"
                    >
                      {{ getLocalDateAndTime(obj.operation.startTime, true) }}
                    </RouterLink>

                    <RouterLink
                      v-else
                      class="link"
                      target="_blank"
                      :class="
                        getPathOperationStartAlert(obj.operation).className
                      "
                      :to="{
                        name: 'task-by-user',
                        params: {
                          userId: obj.operation?.userId || 'null',
                          taskId: 'null'
                        },
                        query: {
                          q: searchQuery,
                          qAutomatic: searchQuery,
                          qOperations: searchQuery
                        }
                      }"
                    >
                      {{ getLocalDateAndTime(obj.operation.startTime, true) }}
                    </RouterLink>
                  </template>

                  <div v-else>
                    {{ getLocalDateAndTime(obj.operation.startTime, true) }}
                  </div>
                  <OperationPathStartTimeControl
                    :operation="obj.operation"
                    @unmount-refresh="emit('unmount-refresh')"
                  />
                  <TableTimeAttentionIcon
                    v-if="getPathOperationStartAlert(obj.operation).tooltip"
                    class="operation-path-info__start-time-alert"
                    :tooltip="getPathOperationStartAlert(obj.operation).tooltip"
                  />
                </YTableTd>

                <!-- Просрочка готовности начала работ, ч -->
                <YTableTd
                  v-number-colored.isPositive
                  class="center"
                  data-testid="OperationPathInfo-Tbody-WorkStartReadinessDelay"
                  :rowspan="obj.operation.rowSpan"
                >
                  {{
                    getOperationDelayTime(
                      obj.operation,
                      'workStartReadinessDelay'
                    )
                  }}
                </YTableTd>

                <!-- Просрочка расчётного начала работ, ч -->
                <YTableTd
                  v-number-colored.isPositive
                  class="center"
                  data-testid="OperationPathInfo-Tbody-CalculatedStartTimeDelay"
                  :rowspan="obj.operation.rowSpan"
                >
                  {{
                    getOperationDelayTime(
                      obj.operation,
                      'calculatedStartTimeDelay'
                    )
                  }}
                </YTableTd>

                <!-- Расчётная дата начала работ -->
                <YTableTd
                  class="center"
                  data-testid="OperationPathInfo-Tbody-CalculatedStartTime"
                  :rowspan="obj.operation.rowSpan"
                >
                  {{
                    getLocalDateAndTime(obj.operation.calculatedStartTime, true)
                  }}
                </YTableTd>

                <!-- Дата требуемой готовности на операцию -->
                <YTableTd
                  class="center"
                  data-testid="OperationPathInfo-Tbody-FullName"
                  :rowspan="obj.operation.rowSpan"
                >
                  {{ getLocalDateAndTime(obj.operation.planReadyDate, true) }}
                </YTableTd>

                <!-- Расчётная дата изготовления на операцию -->
                <YTableTd
                  class="center"
                  data-testid="OperationPathInfo-Tbody-FullName"
                  :class="[
                    getAlertDateClass(
                      obj.operation.calculateNeedsTime,
                      obj.operation.planReadyDate
                    )
                  ]"
                  :rowspan="obj.operation.rowSpan"
                >
                  {{
                    getLocalDateAndTime(obj.operation.calculateNeedsTime, true)
                  }}
                </YTableTd>

                <!-- Норма времени на 1 шт.,час -->
                <YTableTd
                  class="center"
                  data-testid="OperationPathInfo-Tbody-worksHorsHandle"
                  :rowspan="obj.operation.rowSpan"
                >
                  {{ getTimeFromMinute(worksHorsHandle(obj.operation)) }}
                </YTableTd>

                <!-- Норма времени, итого -->
                <YTableTd
                  class="center"
                  data-testid="OperationPathInfo-Tbody-Izdeles"
                  :rowspan="obj.operation.rowSpan"
                >
                  {{
                    getTimeFromMinute(
                      worksHorsHandle(
                        obj.operation,
                        obj.operation.assignmentQuantity ??
                          props.productionTaskQuantity ??
                          props.izdeles.kolvo_shipments -
                            props.izdeles.kolvo_create
                      )
                    )
                  }}
                </YTableTd>

                <!-- Выполнено в нормо ч/мин -->
                <YTableTd
                  class="center"
                  data-testid="OperationPathInfo-Tbody-Marks"
                  :rowspan="obj.operation.rowSpan"
                >
                  {{
                    getTimeFromMinute(
                      worksHorsHandle(
                        obj.operation,
                        returnLeftToDoByMarks(obj.operation, props.izdeles)
                      )
                    )
                  }}
                </YTableTd>

                <!-- Готовность в % -->
                <YTableTd
                  data-testid="OperationPathInfo-Tbody-Status"
                  :rowspan="obj.operation.rowSpan"
                >
                  <div
                    class="td-flex"
                    :data-testid="`${props.dataTestid}-CircleProgress-Wrapper`"
                  >
                    <YCircularProgress
                      :data-testid="`${props.dataTestid}-CircleProgress`"
                      :percent="returnStatus(obj.operation)"
                    />
                    {{ returnStatus(obj.operation) + '%' }}
                  </div>
                </YTableTd>

                <!-- Сделано, шт. -->
                <YTableTd
                  class="center"
                  data-testid="OperationPathInfo-tbodysdelano-sh"
                  :rowspan="obj.operation.rowSpan"
                >
                  {{ returnKolvoCreateMark(obj.operation, false) }}
                </YTableTd>

                <!-- Осталось сделать, шт -->
                <YTableTd
                  class="center"
                  data-testid="OperationPathInfo-Tbody-MakeSh"
                  :rowspan="obj.operation.rowSpan"
                >
                  {{ returnLeftToDoByMarks(obj.operation, props.izdeles) }}
                </YTableTd>
              </template>
              <!-- Четыре общих столбца операции: их строки не связаны с долями ресурсов. -->
              <template v-if="obj.isFirstOperationRow && obj.marks.length">
                <YTableTd
                  class="operation-path-info__marks-cell"
                  colspan="4"
                  :rowspan="obj.operationRowspan"
                  :style="{ height: `${obj.marks.length * 40}px` }"
                  @click.stop
                >
                  <div
                    class="operation-path-info__marks-grid"
                    :style="{
                      gridTemplateRows: `repeat(${obj.marks.length}, minmax(min-content, 1fr))`
                    }"
                  >
                    <template
                      v-for="(mark, markIndex) in obj.marks"
                      :key="mark.id"
                    >
                      <div
                        v-for="column in 4"
                        :key="column"
                        class="operation-path-info__mark"
                        :class="{
                          'operation-path-info__mark-row': column === 1,
                          'operation-path-info__mark_next': markIndex > 0,
                          'operation-path-info__mark_author': column === 4,
                          'operation-path-info__mark_center':
                            column === 1 || column === 3,
                          'operation-path-info__mark_selected':
                            state.selectedMarkId === mark.id,
                          'operation-path-info__mark_hovered':
                            hoveredMarkId === mark.id
                        }"
                        :data-mark-id="mark.id"
                        :data-testid="
                          column === 2
                            ? 'OperationPathInfo-TbodyData-Build'
                            : column === 3
                              ? 'OperationPathInfo-TbodyKol-MakeShipped'
                              : column === 4
                                ? 'OperationPathInfo-Tbody-TheNumberOfMade'
                                : undefined
                        "
                        @click.stop="
                          column === 1
                            ? openPopover(mark.id)
                            : handleClickRowMark(mark)
                        "
                        @dblclick.stop="
                          column !== 1 &&
                            handleDoubleClickMark(mark, obj.sourceOperation)
                        "
                        @mouseenter="hoveredMarkId = mark.id"
                        @mouseleave="hoveredMarkId = null"
                      >
                        <YPopover
                          v-if="column === 1"
                          tooltip="Примечание и др."
                          :is-show="state.openPopover[mark.id]"
                          :options="[
                            {
                              value: 'Примечание',
                              function: () => openDescription(mark.description)
                            },
                            ...(mark.idx !== 1 || !props.isAssembly
                              ? [
                                  {
                                    value: 'Перенести в архив',
                                    function: () =>
                                      (state.confirmBunId = mark.id),
                                    style: 'color: var(--status-errorDark)'
                                  }
                                ]
                              : [])
                          ]"
                          @close="() => (state.openPopover[mark.id] = false)"
                        />
                        <template v-else-if="column === 2">{{
                          getLocalDate(mark.date_build, '-')
                        }}</template>
                        <template v-else-if="column === 3">{{
                          moreMinusNum(mark.kol - mark.quantity_shipped)
                        }}</template>
                        <template v-else>{{
                          mark?.user?.login || '-'
                        }}</template>
                      </div>
                    </template>
                  </div>
                </YTableTd>
              </template>
              <YTableTd
                v-else-if="obj.isFirstOperationRow"
                colspan="4"
                :rowspan="obj.operationRowspan"
                @click.stop
              />
            </YTableRow>
          </template>
        </template>
      </template>
    </YTable>
    <ModalDescription
      :data-testid="`OperationPathInfo-Modal-Description${state.description.id}`"
      :open="state.isShowDescription"
      :parametrs="state.description"
      @unmount-close="state.isShowDescription = false"
    />

    <ModalMark
      :data-testid="`OperationPathInfo-Modal-MarkUpdate${state.markId}`"
      :markId="state?.markId"
      :max-by-complect="state.complectOperation ? state.maxByComplect : null"
      :open="state.isShowMarkUpdateModal"
      :update="true"
      @close="unmountCloseModal"
      @unmount="unmountMarksUpdate"
    />
    <ModalMark
      :id="props?.izdeles.id || props?.metaloworkingId"
      :data-testid="`OperationPathInfo-ModalMark-Create${state.objId}`"
      :max-by-complect="state?.complectOperation ? state?.maxByComplect : null"
      :open="state.isShowMarkModal"
      :operation-id="state?.operationId"
      :tOperationId="state?.objOperationId"
      :typeIzd="state?.typeIzd"
      @close="unmountCloseModal"
      @unmount="unmountMarksCreate"
    />
  </div>

  <ModalConfirm
    :open="!!state.confirmBunId"
    @unmount-close="state.confirmBunId = null"
    @unmount-confirm="deleteMarkChild"
  >
    <template #title>Архив</template>

    <template #default>
      Вы уверены, что хотите перенести отметку в архив?
    </template>
  </ModalConfirm>
</template>
<script setup lang="ts">
import useException from '@/api/exception';
import ModalMark from '@/components/Sclad/ModalMark.vue';
import {
  EnumExclusionType,
  IzdType,
  ProductionOperationType,
  moreMinusNum,
  worksHors,
  returnKolvoCreateWorking,
  leftToDoByMarks,
  ModelOperation,
  ModelMarks,
  ModelTechProcess
} from '@pksep/zod-shared';
import ModalDescription from '@/UI/ModalDescription.vue';
import { isAbortError, showMessage } from '@/utils';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import useMarksApi from '@/api/marks';
import {
  IOperationPathInfoEmit,
  IOperationPathInfoProps,
  IOperationPathTaskOperation,
  IOperationPathDisplayRow,
  OperationPathQuantitySource,
  OperationPathDelayField,
  OperationWithDelay
} from '@/components/Sclad/interfaces/interfaces';
import useTechProcess from '@/api/tech-process';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { getTimeFromMinute } from '@/utils/time';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import {
  getOperationDateNeighbours,
  getOperationStartAlert
} from '@/utils/date/get-operation-date-alert';
import type {
  IOperationDateAlert,
  IOperationDateSequenceItem
} from '@/utils/date/interface/operation-date-alert';
import { isClientError } from '@pksep/reqi';
import OperationPathStartTimeControl from '@/components/ProductionTask/OperationPathStartTimeControl.vue';
import OperationPathResource from '@/components/ProductionTask/OperationPathResource.vue';
import { getOperationPathWorkStartBorderClass } from '@/utils/work-start-calc-filter';
import '@/components/ProductionTask/operation-path-work-start.css';

const marksApi = useMarksApi();
const { fetchGetTechProcess } = useTechProcess();
const { fetchExceptionPagination } = useException();

const props = withDefaults(defineProps<IOperationPathInfoProps>(), {
  isAssembly: false,
  isFetchError: false
});
const emit = defineEmits<IOperationPathInfoEmit>();
const hoveredMarkId = ref<number | null>(null);

const designationExclusions = ref<Set<string>>(new Set());
const loadedExclusionType = ref<IzdType | null>(null);
let latestExclusionRequestId = 0;

/** Определяет тип сущности по данным, используемым ссылками на задания. */
const entityType = computed((): IzdType | null => {
  // Приоритет совпадает с выбором ссылки и поискового текста в таблице.
  if (props.izdeles?.detal) return IzdType.detal;
  if (props.izdeles?.cbed) return IzdType.cbed;
  if (props.izdeles?.product) return IzdType.product;

  return null;
});

/** Возвращает наименование при пустом или исключённом обозначении. */
const searchQuery = computed((): string | undefined => {
  // Ссылка на оборудование относится к детали, а ссылка на исполнителя — к сборке или изделию.
  const entity =
    props.izdeles?.detal || props.izdeles?.cbed || props.izdeles?.product;
  const designation = entity?.designation;

  // Пустое обозначение, включая строку из пробелов, заменяем наименованием.
  if (!designation?.trim()) return entity?.name;

  // При отсутствии исключения сохраняем прежнее значение всех поисковых параметров.
  return loadedExclusionType.value === entityType.value &&
    designationExclusions.value.has(designation)
    ? entity.name || designation
    : designation;
});

/** Загружает все страницы исключений для типа текущей сущности. */
const loadDesignationExclusions = async (): Promise<void> => {
  // Тип выбираем из той же сущности, которая используется в ссылке на задания.
  const requestedEntityType = entityType.value;

  if (!requestedEntityType) return;

  const requestId = ++latestExclusionRequestId;
  const values = new Set<string>();
  let page = 0;
  let loadedCount = 0;
  let hasMore = true;

  try {
    // Запрашиваем страницы через тот же API, что использует экран настроек исключений.
    while (hasMore) {
      const response = await fetchExceptionPagination({
        entityType: requestedEntityType,
        page
      });

      // Для поиска по обозначению исключения по артикулу не подходят.
      response.rows.forEach(item => {
        if (item.exclusionType === EnumExclusionType.disignation) {
          values.add(item.exclusion);
        }
      });

      loadedCount += response.rows.length;

      // Пустая страница также останавливает загрузку при изменении списка на сервере.
      hasMore = response.rows.length > 0 && loadedCount < response.count;

      page += 1;
    }

    // Применяем список только после полной успешной загрузки.
    if (
      entityType.value === requestedEntityType &&
      requestId === latestExclusionRequestId
    ) {
      designationExclusions.value = values;
      loadedExclusionType.value = requestedEntityType;
    }
  } catch {
    // При недоступности списка ссылка продолжает искать по прежнему обозначению.
    if (
      entityType.value === requestedEntityType &&
      requestId === latestExclusionRequestId
    ) {
      designationExclusions.value = new Set();
      loadedExclusionType.value = null;
    }
  }
};

const state = reactive({
  description: '',
  isShowDescription: false,
  operation_list: [],
  tableData: [],
  complectOperation: null,

  markId: null,
  operationId: null,
  mark_data: null,
  objId: null,
  objOperationId: null,

  typeIzd: ProductionOperationType.metalworking,
  set_operation: null,

  selectedOperationId: null,
  selectedMarkId: null,

  loader: false,
  isTechProcessFetchError: false,
  openPopover: {},
  confirmBunId: null,
  maxByComplect: computed(() =>
    state.complectOperation?.marks?.reduce((prev, current) => {
      prev += moreMinusNum(current.kol - current.quantity_shipped);
      return prev;
    }, 0)
  ),

  isShowMarkUpdateModal: false,
  isShowMarkModal: false
});

const isTableFetchError = computed(
  () => props.isFetchError || state.isTechProcessFetchError
);

/** Строки ресурсов определяются долями, общий блок отметок занимает всю операцию. */
const displayRows = computed((): IOperationPathDisplayRow[] =>
  state.tableData.flatMap(obj => {
    const operation: IOperationPathTaskOperation = obj.operation;
    const assignments = operation.startTimeAssignments || [];
    const assignmentCount = assignments.length || 1;

    // Отметки остаются одним блоком операции и не дублируются между назначениями.
    return Array.from({ length: assignmentCount }, (_, index) => {
      const assignment = assignments[index];
      const marks = index === 0 ? obj.marks : [];

      return {
        rowKey: `operation-${operation.id}-row-${index}`,
        sourceOperation: operation,
        isFirstOperationRow: index === 0,
        isSplit: assignmentCount > 1,
        operationRowspan: assignmentCount,
        brak: obj.brak,
        marks,
        operation: {
          ...operation,
          ...(assignment
            ? {
                // Каждая ячейка берётся из одного назначения, без общих дат соседних долей.
                startTimeAssignments: [assignment],
                workStartCalcType:
                  assignment.workStartCalcType ?? operation.workStartCalcType,
                userId: assignment.userId,
                userLogin: assignment.userLogin,
                equipmentId: assignment.equipmentId,
                equipmentName: assignment.equipmentName,
                startTime: assignment.startTime,
                calculatedStartTime: assignment.calculatedStartTime ?? null,
                calculateNeedsTime: assignment.calculateNeedsTime ?? null,
                isManualStartTime: assignment.isManualStartTime,
                isRelevance: assignment.isRelevant,
                countCreated: assignment.countCreated ?? 0,
                assignmentQuantity: assignment.quantity,
                workStartReadinessDelay:
                  assignment.workStartReadinessDelay ?? null,
                calculatedStartTimeDelay:
                  assignment.calculatedStartTimeDelay ?? null
              }
            : {}),
          rowSpan: 1
        }
      };
    });
  })
);

/** Возвращает единое предупреждение начала для цвета ссылки и тултипа пути. */
const getPathOperationStartAlert = (
  operation: IOperationDateSequenceItem
): IOperationDateAlert => {
  // Граница берётся из загруженного производственного пути выбранного ПЗ.
  const { previous } = getOperationDateNeighbours(
    operation,
    state.operation_list
  );

  return getOperationStartAlert(
    operation.startTime,
    previous?.calculateNeedsTime
  );
};

/**
 * Возвращает отформатированную просрочку операции.
 * @param operation - Операция технологического процесса.
 * @param field - Поле просрочки.
 * @returns Просрочка в часах/минутах или прочерк.
 */
const getOperationDelayTime = (
  operation: OperationWithDelay,
  field: OperationPathDelayField
): string => {
  // API может не вернуть новую просрочку для старых или неполных данных.
  const value = operation[field];

  // Нулевые и отрицательные значения тоже отображаем как валидное время.
  return typeof value === 'number' ? getTimeHoursFromMinutes(value) : '-';
};

const unmountCloseModal = (): void => {
  state.isShowMarkModal = false;
  state.isShowMarkUpdateModal = false;
};

const unmountMarksUpdate = async (res): Promise<void> => {
  if (!res || res == 'closed') return null;
  await setTechProcess();
  emit('unmount-change-operations', state.operation_list);
};

const unmountMarksCreate = async (result): Promise<void> => {
  if (!result || result == 'closed') return null;
  if (result) await setTechProcess();
  emit('unmount-change-operations', state.operation_list);
};

/**
 * Обрабатывает клик по операции
 *
 * Устанавливает состояние активности на данную операцию
 * @param operation
 */
const handleClickRowOperation = (operation: ModelOperation): void => {
  setOperation(operation);
};

/**
 * Обрабатывает клик по отметке
 *
 * Устанавливает состояние активности на данную отметку
 * @param mark
 */
const handleClickRowMark = (mark: ModelMarks): void => {
  if (!props.isAssembly) setMark(mark);
};

/**
 * Обрабатывает двойной клик по отметке
 *
 * Открывает модальное окно отметки
 * @param mark
 */
const handleDoubleClickMark = (
  mark: ModelMarks,
  operation: ModelOperation
): void => {
  if (!(props.isAssembly && operation.idx === 1)) openMark(mark.id);
};

const addMark = operation => {
  const createdKol = returnKolvoCreateWorking(operation.marks, false);
  if (
    createdKol >=
    state.complectOperation?.marks?.reduce((prev, current) => {
      prev += moreMinusNum(current.kol - current.quantity_shipped);
      return prev;
    }, 0)
  )
    return showMessage(
      '',
      'Вы не можете создать большее количество отметок, чем в комплектации',
      'w'
    );

  state.set_operation = operation;
  const entity = {
    ...operation,
    ...props.izdeles,
    operationId: operation.id,
    description: operation.description,
    operation_id: operation.id,
    mark: operation.marks
  };
  state.objId = props.izdeles.id;
  state.operationId = operation.id;
  state.objOperationId = operation.tOperationId;
  state.mark_data = entity;
  state.selectedOperationId = null;
  state.isShowMarkModal = true;
};

/** Архивирует отметку и сохраняет прежние уведомления и события обновления. */
const deleteMarkChild = async (): Promise<void> => {
  state.loader = true;
  const res = await marksApi.fetchBanMarks(state.confirmBunId);
  state.loader = false;
  if (!res) {
    return showMessage('', 'Не получилось перенести отметку в архив', 'e');
  }

  showMessage('', 'Отметка успешно отправлена в архив', 's');
  emit('unmount-ban-mark', res);
  await setTechProcess();
  emit('unmount-change-operations', state.operation_list);
};

/** Возвращает изготовленное количество выбранного ПЗ или прежнюю сумму отметок. */
const returnKolvoCreateMark = (
  oper: IOperationPathTaskOperation | null | undefined,
  brak = true
): number => {
  if (!oper) return 0;

  // Сервер обогащает операции countCreated именно для переданного ПЗ.
  if (oper.assignmentQuantity !== undefined || props.productionTaskId)
    return Number(oper.countCreated ?? 0);

  return returnKolvoCreateWorking(oper.marks, brak);
};

/** Вычисляет остаток относительно выбранного количества без изменения складского расчёта. */
const returnLeftToDoByMarks = (
  oper: IOperationPathTaskOperation,
  izdeles: OperationPathQuantitySource
): number => {
  const quantity = oper.assignmentQuantity ?? props.productionTaskQuantity;

  if (quantity !== null && quantity !== undefined) {
    // Изготовленное в других ПЗ не уменьшает остаток текущего задания.
    return Math.max(quantity - returnKolvoCreateMark(oper, false), 0);
  }
  if (props.isAssembly) {
    return leftToDoByMarks(oper, izdeles);
  } else {
    return (
      props.izdeles.detal.production_ordered -
      returnKolvoCreateMark(oper, false)
    );
  }
};

/** Вычисляет готовность выбранного ПЗ либо прежнюю складскую готовность. */
const returnStatus = (oper: IOperationPathTaskOperation): number => {
  const quantity = oper.assignmentQuantity ?? props.productionTaskQuantity;

  if (quantity !== null && quantity !== undefined) {
    // Нулевое количество не создаёт NaN/Infinity в индикаторе.
    return quantity > 0
      ? Math.min(
          Math.round((returnKolvoCreateMark(oper, false) / quantity) * 100),
          100
        )
      : 0;
  }
  if (props.isAssembly) {
    const { kolvo_shipments, kolvo_create } = props.izdeles;
    const created = returnKolvoCreateMark(oper, false);
    const left = kolvo_shipments - kolvo_create;

    // Пустой заказ и превышение плана не выводят Infinity или процент выше 100.
    return left > 0
      ? Math.min(100, Math.max(0, Math.round((created / left) * 100)))
      : 0;
  } else {
    const ordered = Number(props.izdeles.detal.production_ordered || 0);

    return ordered > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round((returnKolvoCreateMark(oper, false) * 100) / ordered)
          )
        )
      : 0;
  }
};

const openMark = markId => {
  state.markId = markId;
  state.isShowMarkUpdateModal = true;
};

const openDescription = (des: string) => {
  state.isShowDescription = true;
  state.description = des;
};

const worksHorsHandle = (operation, kolvo_all = 1) => {
  return worksHors(operation, kolvo_all);
};

const setOperation = (operation: ModelOperation): void => {
  state.selectedOperationId = operation.id;
  state.selectedMarkId = null;
  emit('unmount-operation', operation);
};

const setMark = (mark: ModelMarks): void => {
  state.selectedOperationId = null;
  state.selectedMarkId = mark.id;
  emit('unmount-mark', mark);
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

/**
 * Подготавливает операции уже загруженного технологического процесса.
 *
 * @param techprocess Технологический процесс с операциями и отметками.
 */
const applyTechProcess = (techprocess: ModelTechProcess): boolean => {
  // Пустой процесс не может сформировать строки производственного пути.
  if (!techprocess) return false;

  // Подготавливаем операции и строки отдельно от текущего состояния.
  const operations: IOperationPathTaskOperation[] = [
    ...(techprocess.operations || [])
  ];
  const tableData = [];

  // Формируем строки операций и связанных отметок.
  operations.forEach((operation, index) => {
    // Сервер учитывает общие отметки без production_task_id и доли между заданиями.
    const marks = props.productionTaskId
      ? operation.productionTaskMarks ??
        (operation.marks || []).filter(
          mark => mark.production_task_id === props.productionTaskId
        )
      : operation.marks || [];
    const object = {
      ...operation,
      number: index + 1,
      rowSpan: marks.length + 1
    };
    const item = {
      operation: object,
      marks: []
    };

    marks.forEach(mark => {
      // Строка таблицы не должна изменять исходную отметку общего ответа API.
      const object = { ...mark, idx: operation.idx };
      item.marks.push(object);
    });
    tableData.push(item);
  });

  // Заменяем операции только после успешной подготовки данных.
  state.operation_list = operations;
  state.tableData = tableData.sort((a, b) => a.operation.idx - b.operation.idx);
  state.complectOperation = props.isAssembly
    ? operations.sort((a, b) => a?.idx - b?.idx)?.[0] || null
    : null;
  return true;
};

/**
 * Загружает операции активного технологического процесса.
 */
const setTechProcess = async (): Promise<boolean> => {
  // Не выполняем запрос без идентификатора технологического процесса.
  if (!props.tp?.id) return false;

  // Сбрасываем внутреннюю ошибку перед новой попыткой загрузки.
  state.isTechProcessFetchError = false;
  state.loader = true;

  try {
    // Загружаем технологический процесс с текущим id.
    const techprocess = await fetchGetTechProcess(props.tp.id);

    // Пустой ответ считаем ошибкой, сохраняя текущие операции.
    if (!techprocess) {
      state.isTechProcessFetchError = true;
      return false;
    }

    // После явного обновления применяем ответ тем же общим преобразованием.
    return applyTechProcess(techprocess);
  } catch (error) {
    // Отмененный запрос не должен отображаться как ошибка таблицы.
    if (isAbortError(error)) return false;

    // Сохраняем текущие операции и включаем состояние ошибки.
    state.isTechProcessFetchError = true;

    // Показываем сообщение API для известной клиентской ошибки.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return false;
    }

    throw error;
  } finally {
    // Гарантированно скрываем loader после завершения запроса.
    state.loader = false;
  }
};

/**
 * Повторяет внешний или внутренний запрос таблицы операций.
 */
const refreshTable = async (): Promise<void> => {
  // Ошибка родительской модалки требует повторить ее исходный запрос.
  if (props.isFetchError) {
    emit('unmount-refresh');
    return;
  }

  // Внутренняя ошибка повторяет загрузку текущего технологического процесса.
  await setTechProcess();
};

onMounted(() => {
  void loadDesignationExclusions();

  if (!props.tp) return;

  if (props.izdeles?.cbed_id) state.typeIzd = ProductionOperationType.assembly;
  else state.typeIzd = ProductionOperationType.metalworking;

  // Начальную таблицу строим из данных родителя без повторного HTTP-запроса.
  if (!applyTechProcess(props.tp)) return;
});

watch(
  () => [props.tp, props.productionTaskId],
  () => {
    // Смена ПЗ перечитывает строки из обогащённого ответа родительского окна.
    applyTechProcess(props.tp);
  }
);

watch(entityType, () => {
  // При смене типа не используем исключения предыдущей сущности.
  loadedExclusionType.value = null;
  designationExclusions.value = new Set();
  void loadDesignationExclusions();
});

defineExpose({
  setOperation,
  deleteMarkChild,
  addMark
});
</script>

<style scoped>
/* Предупреждение даты сохраняет цвет ошибки поверх общего оформления ссылки. */
.link.color_red {
  color: var(--status-errorDark);
}

.table-th {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.operation-path-info__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.head-table-row .marks_done > span:hover {
  color: #797979;
}

.marks_done > span {
  text-transform: uppercase;
  font-weight: bold;
  cursor: pointer;
}

.td-flex {
  display: flex;
  justify-content: center;
  gap: 10px;

  & > div {
    margin: 0;
  }
}

:deep(.table__table) {
  border-collapse: collapse !important;
}

.table-td {
  overflow-wrap: anywhere;
  hyphens: auto;
  border: 0.5px solid var(--border-table);
}

.border-right-none {
  border-right: none !important;
}

.table-row:last-child {
  .table-td {
    border-bottom: none !important;
  }
}

.selected-tr {
  background-color: var(--table-surface-hover);
}

/* Выбор строки остаётся видимым поверх цвета типа расчёта. */
.selected-tr {
  box-shadow: inset 3px 0 var(--text-link);
}

tr.operation-path-info__row_ban,
tr.operation-path-info__row_ban:hover {
  background-color: var(--table-surface-ban);
}

.operation-path-info__table td {
  height: 40px;
}

/* Rowspan задаёт общий блок операции, сетка равномерно делит его между отметками. */
.operation-path-info__table {
  --operation-path-mark-actions-width: 26px;
  --operation-path-mark-date-width: 90px;
  --operation-path-mark-quantity-width: 80px;
  --operation-path-mark-author-width: 140px;
}

.operation-path-info__table td.operation-path-info__marks-cell {
  padding: 0;
  background-color: var(--table-surface);
}

.operation-path-info__marks-grid {
  display: grid;
  height: 100%;
  margin: 0 -0.5px;
  grid-template-columns:
    var(--operation-path-mark-actions-width)
    var(--operation-path-mark-date-width)
    var(--operation-path-mark-quantity-width)
    minmax(var(--operation-path-mark-author-width), 1fr);
}

.operation-path-info__mark {
  display: flex;
  align-items: center;
  padding: 8px;
  box-sizing: border-box;
  border-right: 0.5px solid var(--border-table);
}

.operation-path-info__mark_next {
  border-top: 0.5px solid var(--border-table);
}

.operation-path-info__mark_author {
  border-right: 0;
}

.operation-path-info__mark_center {
  justify-content: center;
}

.operation-path-info__mark_hovered,
.operation-path-info__mark_selected {
  background-color: var(--table-surface-hover);
}

/* Общая отметка не должна подсвечивать первое назначение из-за rowspan ячеек. */
.operation-path-info__operation-row:has(
    .operation-path-info__marks-cell:hover
  ):not(.selected-tr, .operation-path-info__row_ban) {
  background-color: var(--table-surface);
}

.operation-path-info__operation-name {
  min-width: 200px;
}

/* Дата по центру, предупреждение слева снизу и календарь справа снизу — как в ПЗ. */
.operation-path-info__table td.operation-path-info__start-time {
  position: relative;
  min-width: 100px;
  padding: 28px 8px 32px;
}

.operation-path-info__start-time-alert {
  position: absolute;
  left: 8px;
  bottom: 8px;
}
</style>
