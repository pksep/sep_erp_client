<template>
  <div
    v-if="!modalForm || selectedRow"
    class="production-task-operation-assignments"
    :class="{
      'production-task-operation-assignments--compact': compact,
      'production-task-operation-assignments--modal': modalForm
    }"
  >
    <template v-if="modalForm">
      <section class="operation-split-editor">
        <h3>Изменить исполнителя</h3>
        <p
          v-if="fullTransfer || fullTransferDraft"
          class="production-task-operation-assignments__hint"
        >
          Всё количество передаётся новому исполнителю без разделения.
          Выполнение и оборудование сохранятся.
        </p>
        <p class="operation-split-available">
          <span>*</span>Доступно для передачи {{ maxTransferQuantity }} шт
        </p>
        <YBaseFilter
          v-if="sourceOptions.length > 1"
          class="operation-split-source"
          default-option="Не выбрано"
          title="Из назначения:"
          :disabled="saving || disabled || !selectedRow || !!fullTransferDraft"
          :model-value="sourceAssignmentId ? String(sourceAssignmentId) : ''"
          :options="sourceOptions"
          @change="sourceAssignmentId = Number($event)"
        />
        <div class="operation-split-resource-row">
          <YBaseFilter
            default-option="Не выбран"
            title="Исполнитель:"
            is-search
            :disabled="
              saving || disabled || !selectedRow || !!fullTransferDraft
            "
            :model-value="userId ? String(userId) : ''"
            :options="userOptions"
            @change="userId = Number($event)"
          />
          <YInputNumber
            v-model.number="quantity"
            aria-label="Количество новому исполнителю"
            class="minor"
            data-testid="OperationSplit-Quantity"
            size="small"
            is-integer
            :disabled="
              saving || disabled || !selectedRow || !!fullTransferDraft
            "
            :max="Math.max(0, maxTransferQuantity)"
            :min="0"
          />
        </div>
        <YBaseFilter
          v-if="
            !fullTransfer &&
            !fullTransferDraft &&
            task.working_type === StockOrderType.metall
          "
          default-option="Не выбрано"
          title="Оборудование:"
          is-search
          :disabled="saving || disabled || !selectedRow"
          :model-value="equipmentId ? String(equipmentId) : ''"
          :options="equipmentOptions"
          @change="equipmentId = Number($event)"
          @unmount-pagination="paginateEquipment(typeOperationId)"
        />
        <p
          v-if="
            !fullTransfer &&
            !fullTransferDraft &&
            selectedRow &&
            !sourceResourceAssigned
          "
          class="production-task-operation-assignments__hint"
        >
          Перед разделением назначьте исходного исполнителя и оборудование для
          металлообработки.
        </p>
        <p
          v-else-if="
            selectedRow && !userOptions.some(option => !option.disabled)
          "
          class="production-task-operation-assignments__hint"
        >
          Нет другого доступного исполнителя.
        </p>
        <YButton
          class="operation-split-add"
          data-testid="OperationSplit-Add"
          size="small"
          :disabled="!canSubmit || saving"
          @click="addDraft"
          ><YIcon name="plus-small" />Добавить</YButton
        >
      </section>

      <YTable
        v-if="currentAssignments.length || drafts.length"
        class="operation-split-table operation-split-preview"
        data-testid="OperationSplit-PreviewTable"
      >
        <template #colspan
          ><col />
          <col style="width: 21.2%" />
          <col style="width: 21.2%" />
          <col style="width: 40px"
        /></template>
        <template #head
          ><YHeadTableRow
            ><YTableTh>Исполнитель</YTableTh
            ><YTableTh>Заказанное<br />кол-во</YTableTh
            ><YTableTh>Выполнено</YTableTh><YTableTh /></YHeadTableRow
        ></template>
        <template #body>
          <YTableRow
            v-for="assignment in previewAssignments"
            :key="`saved-${assignment.id}`"
          >
            <YTableTd
              >{{ getUserName(assignment.user_id, selectedRow)
              }}<span
                v-if="assignment.equipment_id"
                class="operation-split-equipment"
              >
                / оборудование №{{ assignment.equipment_id }}</span
              ></YTableTd
            >
            <YTableTd class="center">{{
              assignment.quantity - getDraftQuantity(assignment.id)
            }}</YTableTd>
            <YTableTd class="center">{{ assignment.count_created }}</YTableTd>
            <YTableTd
              ><YButton
                class="operation-split-remove"
                size="small"
                type="ghost"
                :aria-label="`Удалить назначение: ${getUserName(assignment.user_id, selectedRow)}`"
                :disabled="!canRemoveAssignment(assignment.id)"
                @click="removeAssignment(assignment.id)"
                ><YIcon name="trash" /></YButton
            ></YTableTd>
          </YTableRow>
          <YTableRow v-for="draft in drafts" :key="draft.key">
            <YTableTd
              >{{ getUserName(draft.userId, selectedRow)
              }}<span
                v-if="draft.equipmentId"
                class="operation-split-equipment"
              >
                / оборудование №{{ draft.equipmentId }}</span
              ></YTableTd
            >
            <YTableTd
              ><YInputNumber
                v-model.number="draft.quantity"
                class="minor"
                size="small"
                is-integer
                :aria-label="`Количество: ${getUserName(draft.userId, selectedRow)}`"
                :disabled="saving || disabled || draft.fullTransfer"
                :max="getDraftLimit(draft)"
                :min="1"
            /></YTableTd>
            <YTableTd class="center">{{ getDraftCompleted(draft) }}</YTableTd>
            <YTableTd
              ><YButton
                class="operation-split-remove"
                size="small"
                type="ghost"
                :aria-label="`Удалить назначение: ${getUserName(draft.userId, selectedRow)}`"
                :disabled="saving || disabled"
                @click="removeDraft(draft.key)"
                ><YIcon name="trash" /></YButton
            ></YTableTd>
          </YTableRow>
        </template>
      </YTable>
      <p
        v-if="removedAssignmentIds.length"
        class="production-task-operation-assignments__hint"
      >
        Количество удалённых назначений возвращено основному исполнителю.
        Нажмите «Сохранить», чтобы применить изменения.
      </p>
    </template>
    <template v-else>
      <div
        v-for="row in rows"
        :key="row.operation.id"
        class="production-task-operation-assignments__row"
      >
        <div v-if="!modalForm">
          {{ row.label }} — {{ row.operation.operation?.full_name }}
        </div>
        <div
          v-if="modalForm"
          class="production-task-operation-assignments__current"
        >
          <h3>Текущие назначения</h3>
          <YTable>
            <template #head>
              <YHeadTableRow>
                <YTableTh>Исполнитель</YTableTh>
                <YTableTh v-if="task.working_type === StockOrderType.metall"
                  >Оборудование</YTableTh
                >
                <YTableTh>Количество</YTableTh>
                <YTableTh>Выполнено</YTableTh>
              </YHeadTableRow>
            </template>
            <template #body>
              <YTableRow
                v-for="assignment in currentAssignments"
                :key="assignment.id"
              >
                <YTableTd>{{
                  assignment.user_id
                    ? getUserName(assignment.user_id, row)
                    : 'Не назначен'
                }}</YTableTd>
                <YTableTd v-if="task.working_type === StockOrderType.metall">{{
                  assignment.equipment_id
                    ? `№${assignment.equipment_id}`
                    : 'Не назначено'
                }}</YTableTd>
                <YTableTd>{{ assignment.quantity }} шт.</YTableTd>
                <YTableTd>{{ assignment.count_created }} шт.</YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </div>
        <div v-else-if="row.operation.assignments?.length">
          <div
            v-for="assignment in row.operation.assignments"
            :key="assignment.id"
            class="production-task-operation-assignments__share"
          >
            {{ getUserName(assignment.user_id, row)
            }}<template v-if="assignment.equipment_id">
              / оборудование №{{ assignment.equipment_id }}</template
            >: {{ assignment.count_created }} / {{ assignment.quantity }} шт.
          </div>
        </div>
        <YButton
          v-if="selectedOperationId !== row.operation.id"
          type="outline"
          :disabled="disabled || !row.operation.is_relevance"
          @click="selectOperation(row.operation.id)"
        >
          Разделить операцию
        </YButton>
        <div v-else class="production-task-operation-assignments__form">
          <h3
            v-if="modalForm"
            class="production-task-operation-assignments__section-title"
          >
            Новое назначение
          </h3>
          <span
            v-if="!sourceResourceAssigned"
            class="production-task-operation-assignments__hint"
          >
            Перед разделением назначьте исходного исполнителя и оборудование для
            металлообработки.
          </span>
          <label
            v-if="row.operation.assignments?.length"
            class="production-task-operation-assignments__field"
          >
            <span v-if="modalForm"
              >Из какого назначения передать количество</span
            >
            <YBaseFilter
              default-option="Исходное назначение"
              :disabled="saving || disabled"
              :model-value="
                sourceAssignmentId ? String(sourceAssignmentId) : ''
              "
              :options="sourceOptions"
              @change="sourceAssignmentId = Number($event)"
            />
          </label>
          <label class="production-task-operation-assignments__field">
            <span v-if="modalForm">Количество новому исполнителю</span>
            <YInputNumber
              v-model.number="quantity"
              class="minor"
              size="small"
              is-integer
              :disabled="saving || disabled"
              :max="Math.max(1, maxTransferQuantity)"
              :min="1"
            />
            <span
              v-if="modalForm"
              class="production-task-operation-assignments__hint"
              >Доступно для передачи: {{ maxTransferQuantity }} шт.</span
            >
          </label>
          <label class="production-task-operation-assignments__field">
            <span v-if="modalForm">Новый исполнитель</span>
            <YBaseFilter
              default-option="Новый исполнитель"
              is-search
              :disabled="saving || disabled"
              :model-value="userId ? String(userId) : ''"
              :options="userOptions"
              @change="userId = Number($event)"
            />
          </label>
          <span
            v-if="!userOptions.some(option => !option.disabled)"
            class="production-task-operation-assignments__hint"
          >
            Нет другого доступного исполнителя.
          </span>
          <label
            v-if="task.working_type === StockOrderType.metall"
            class="production-task-operation-assignments__field"
          >
            <span v-if="modalForm">Новое оборудование</span>
            <YBaseFilter
              default-option="Новое оборудование"
              is-search
              :disabled="saving || disabled"
              :model-value="equipmentId ? String(equipmentId) : ''"
              :options="equipmentOptions"
              @change="equipmentId = Number($event)"
              @unmount-pagination="paginateEquipment(typeOperationId)"
            />
          </label>
          <div class="production-task-operation-assignments__actions">
            <YButton :disabled="!canSubmit || saving" @click="submitSplit">
              {{
                modalForm ? 'Разделить операцию' : `Назначить ${quantity} шт.`
              }}
            </YButton>
            <YButton type="outline" :disabled="saving" @click="cancelSplit">
              Отмена
            </YButton>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import useProductionTask from '@/api/production-task';
import type {
  IOperationAssignmentRow,
  IOperationAssignmentDraft,
  IOperationAssignmentInput,
  OperationAssignmentsPayload,
  IOperationAssignment,
  IOperationAssignmentsProps,
  IOperationAssignmentsEmit
} from '@/components/Production/interface/operation-assignment-split';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import useUsersFilter from '@/extensions/users/use-users-filter';
import type { IOption } from '@/components/interface';
import { useEquipmentStore } from '@/stores/equipment';
import { showMessage } from '@/utils';
import { PARALLEL_ASSIGNMENTS_ENABLED } from '@/utils/production-task-parallel-assignments';
import { isClientError } from '@pksep/reqi';
import { ModelEquipment, StockOrderType } from '@pksep/zod-shared';
import { computed, onMounted, ref, watch } from 'vue';

const props = defineProps<IOperationAssignmentsProps>();
const emit = defineEmits<IOperationAssignmentsEmit>();
const { fetchSplitOperationPosition, fetchSetResponsibleToProductionTaskItem } =
  useProductionTask();
const { loadUsersForFilter, state: usersState, getUserById } = useUsersFilter();
const equipmentStore = useEquipmentStore();
const {
  loadEquipmentForFilter,
  paginate: paginateEquipment,
  state: equipmentState
} = useEquipemntesFilter(undefined, { includeAllEquipment: true });

const selectedOperationId = ref<number | null>(null);
const sourceAssignmentId = ref<number | null>(null);
const quantity = ref(props.modalForm ? 0 : 1);
const userId = ref<number | null>(null);
const equipmentId = ref<number | null>(null);
const saving = ref(false);
const drafts = ref<IOperationAssignmentDraft[]>([]);
const removedAssignmentIds = ref<number[]>([]);
const equipmentPositionsByTypeOperationId = ref<
  Record<number, Map<number, number>>
>({});
let draftKey = 0;

/** Возвращает только сохранённые операции открытого ПЗ. */
const rows = computed<IOperationAssignmentRow[]>(() =>
  props.task.production_operation_pos
    .filter(
      position =>
        !props.productionOperationPosId ||
        position.id === props.productionOperationPosId
    )
    .flatMap(position => {
      const workingPosition = props.task.workingPosition.find(
        item => item.id === (position.ass_id || position.metall_id)
      );
      const entity =
        workingPosition?.product ||
        workingPosition?.cbed ||
        workingPosition?.detal;
      const label = entity?.name || `Позиция №${position.id}`;

      return (position.operation_positions || [])
        .filter(
          operation =>
            !props.operationPositionId ||
            operation.id === props.operationPositionId
        )
        .map(operation => ({
          operation,
          position,
          label
        }));
    })
);

/** Находит выбранную операцию в актуальных данных карточки. */
const selectedRow = computed<IOperationAssignmentRow | undefined>(() =>
  rows.value.find(row => row.operation.id === selectedOperationId.value)
);

/** Отображает сохранённые доли либо единственное исходное назначение без изменения данных. */
const savedAssignments = computed<IOperationAssignment[]>(() => {
  const row = selectedRow.value;
  if (!row) return [];

  return row.operation.assignments?.length
    ? row.operation.assignments
        .filter(assignment => !assignment.ban)
        .slice()
        .sort(
          (left, right) => left.priority - right.priority || left.id - right.id
        )
    : [
        {
          id: row.operation.id,
          priority: 0,
          user_id: row.operation.user_id,
          equipment_id: row.operation.equipment_id,
          quantity: row.position.quantity,
          count_created: row.operation.count_created,
          is_relevance: row.operation.is_relevance
        }
      ];
});

/** Предварительно возвращает количество первому назначению, не меняя данные карточки. */
const currentAssignments = computed<IOperationAssignment[]>(() => {
  const saved = savedAssignments.value;
  if (!removedAssignmentIds.value.length) return saved;
  const removedIds = new Set(removedAssignmentIds.value);
  const returnedQuantity = saved
    .filter(assignment => removedIds.has(assignment.id))
    .reduce((sum, assignment) => sum + assignment.quantity, 0);
  let remainingMarks = saved.reduce(
    (sum, assignment) => sum + assignment.count_created,
    0
  );

  return saved
    .filter(assignment => !removedIds.has(assignment.id))
    .map(assignment => {
      const assignedQuantity =
        assignment.quantity +
        (assignment.id === saved[0]?.id ? returnedQuantity : 0);
      const completed = Math.min(assignedQuantity, remainingMarks);
      remainingMarks -= completed;

      return {
        ...assignment,
        quantity: assignedQuantity,
        count_created: completed,
        is_relevance: completed < assignedQuantity
      };
    });
});

/** Возвращает идентификатор типа операции для штатного фильтра станков. */
const typeOperationId = computed<number | undefined>(
  () => selectedRow.value?.operation.operation?.tOperationId
);

/** Показывает выбор исходной доли с её фактическим остатком. */
const sourceOptions = computed(() =>
  (selectedRow.value ? currentAssignments.value : []).map(assignment => ({
    key: String(assignment.id),
    value: `${getUserName(assignment.user_id, selectedRow.value)}${assignment.equipment_id ? ` / оборудование №${assignment.equipment_id}` : ''}: ${assignment.count_created} / ${assignment.quantity} шт.`,
    disabled: !assignment.is_relevance || assignment.ban
  }))
);

/** Разрешает всё назначение целиком либо прежнее доступное количество для дробления. */
const maxTransferQuantity = computed<number>(() => {
  const row = selectedRow.value;
  if (!row) return 0;

  const assignment = currentAssignments.value.find(
    item => item.id === sourceAssignmentId.value
  );
  const sourceQuantity = assignment?.quantity ?? row.position.quantity;
  const completed = assignment?.count_created ?? row.operation.count_created;

  // Целиком переносим только отдельное назначение, не смешивая независимые запросы.
  if (
    props.modalForm &&
    !drafts.value.length &&
    !removedAssignmentIds.value.length
  ) {
    return sourceQuantity;
  }

  return Math.max(
    0,
    sourceQuantity -
      Math.max(1, completed) -
      getDraftQuantity(sourceAssignmentId.value ?? row.operation.id)
  );
});

/** Не допускает создание доли без ответственного у исходного назначения. */
const sourceResourceAssigned = computed<boolean>(() => {
  const row = selectedRow.value;
  const source =
    row?.operation.assignments?.find(
      assignment => assignment.id === sourceAssignmentId.value
    ) ?? row?.operation;

  return Boolean(
    source?.user_id &&
      (props.task.working_type !== StockOrderType.metall || source.equipment_id)
  );
});

/** Показывает всех сотрудников с отметкой привязки и прежней блокировкой повторов. */
const userOptions = computed<IOption<string>[]>(() => {
  const row = selectedRow.value;
  const assignedIds = new Set(
    props.task.working_type === StockOrderType.ass
      ? row?.operation.assignments?.length
        ? currentAssignments.value.map(assignment => assignment.user_id)
        : [row?.operation.user_id]
      : []
  );

  // Штатный фильтр поднимает прикреплённых сотрудников и помечает их через used.
  return (usersState.optionsByTypeOperationId[typeOperationId.value] || []).map(
    option => ({
      ...option,
      disabled:
        assignedIds.has(Number(option.key)) ||
        (props.task.working_type === StockOrderType.ass &&
          drafts.value.some(draft => draft.userId === Number(option.key)))
    })
  );
});

/** Блокирует оборудование, уже занятое этой позицией ПЗ. */
const equipmentOptions = computed(() => {
  const currentTypeOperationId = typeOperationId.value || 0;
  const positions =
    equipmentPositionsByTypeOperationId.value[currentTypeOperationId];

  // Ждём сохранённый порядок, прежде чем выбирать первый доступный станок.
  if (!positions) return [];

  const position = selectedRow.value?.position;
  const usedIds = new Set(
    (position?.operation_positions || [])
      .filter(operation => !operation.ban)
      .flatMap(operation => {
        return operation.assignments?.length
          ? operation.assignments
              .filter(
                assignment =>
                  !assignment.ban &&
                  !removedAssignmentIds.value.includes(assignment.id)
              )
              .map(assignment => assignment.equipment_id)
          : [operation.equipment_id];
      })
  );

  return [
    ...(equipmentState.optionsByTypeOperationId[currentTypeOperationId] || [])
  ]
    .sort(
      (left, right) =>
        (positions.get(Number(left.key)) ?? Number.MAX_SAFE_INTEGER) -
        (positions.get(Number(right.key)) ?? Number.MAX_SAFE_INTEGER)
    )
    .map(option => ({
      ...option,
      disabled:
        option.disabled ||
        usedIds.has(Number(option.key)) ||
        drafts.value.some(draft => draft.equipmentId === Number(option.key))
    }));
});

/** Проверяет форму перед отправкой того же контракта, что проверяет сервер. */
const canSubmit = computed<boolean>(() => {
  const source = currentAssignments.value.find(
    item =>
      item.id === (sourceAssignmentId.value ?? selectedRow.value?.operation.id)
  );

  return (
    canTransfer.value ||
    Boolean(
      PARALLEL_ASSIGNMENTS_ENABLED &&
        drafts.value.length < 100 &&
        !props.disabled &&
        sourceResourceAssigned.value &&
        selectedRow.value?.operation.is_relevance &&
        (!selectedRow.value?.operation.assignments?.length ||
          currentAssignments.value.some(
            assignment =>
              assignment.id === sourceAssignmentId.value &&
              assignment.is_relevance
          )) &&
        userId.value &&
        userOptions.value.some(
          option => Number(option.key) === userId.value && !option.disabled
        ) &&
        (props.task.working_type !== StockOrderType.metall ||
          equipmentOptions.value.some(
            option =>
              Number(option.key) === equipmentId.value && !option.disabled
          )) &&
        Number.isInteger(quantity.value) &&
        quantity.value >= 1 &&
        quantity.value <= maxTransferQuantity.value &&
        // Выполненные изделия остаются источнику при частичном разделении.
        quantity.value <=
          (source?.quantity ?? 0) - Math.max(1, source?.count_created ?? 0)
    )
  );
});

/** Суммирует черновики только из выбранного исходного назначения. */
function getDraftQuantity(sourceId: number): number {
  return drafts.value
    .filter(
      draft =>
        (draft.sourceAssignmentId ?? selectedRow.value?.operation.id) ===
        sourceId
    )
    .reduce((sum, draft) => sum + draft.quantity, 0);
}

/** Сохраняет выполненные изделия в предпросмотре полного переназначения. */
function getDraftCompleted(draft: IOperationAssignmentDraft): number {
  if (!draft.fullTransfer) return 0;

  return (
    currentAssignments.value.find(
      item =>
        item.id ===
        (draft.sourceAssignmentId ?? selectedRow.value?.operation.id)
    )?.count_created ?? 0
  );
}

/** Ограничивает редактирование строки фактическим остатком исходного назначения. */
function getDraftLimit(draft: IOperationAssignmentDraft): number {
  const row = selectedRow.value;
  if (!row) return 1;
  const sourceId = draft.sourceAssignmentId ?? row.operation.id;
  const source = currentAssignments.value.find(
    assignment => assignment.id === sourceId
  );
  if (!source) return 1;

  // Полный перенос хранится одной неизменяемой строкой; его можно отменить удалением.
  if (draft.fullTransfer) return source.quantity;

  return Math.max(
    0,
    source.quantity -
      Math.max(1, source.count_created || 0) -
      getDraftQuantity(sourceId) +
      draft.quantity
  );
}

/** Добавляет строку предварительного распределения без запроса к серверу. */
function addDraft(): void {
  if (!canSubmit.value || saving.value || !userId.value) return;

  drafts.value.push({
    key: ++draftKey,
    ...(sourceAssignmentId.value
      ? { sourceAssignmentId: sourceAssignmentId.value }
      : {}),
    userId: userId.value,
    equipmentId: canTransfer.value
      ? currentAssignments.value.find(
          item =>
            item.id ===
            (sourceAssignmentId.value ?? selectedRow.value.operation.id)
        )?.equipment_id ?? null
      : equipmentId.value,
    quantity: quantity.value,
    ...(canTransfer.value ? { fullTransfer: true } : {})
  });
  quantity.value = 0;
  userId.value = null;
  equipmentId.value = null;
}

/** Удаляет только ещё не сохранённую строку, возвращая её количество источнику. */
function removeDraft(key: number): void {
  if (saving.value || props.disabled) return;

  drafts.value = drafts.value.filter(draft => draft.key !== key);
}

/** Основное назначение и источник уже добавленного черновика защищены от удаления. */
function canRemoveAssignment(id: number): boolean {
  return Boolean(
    PARALLEL_ASSIGNMENTS_ENABLED &&
      props.modalForm &&
      selectedRow.value &&
      !selectedRow.value.operation.ban &&
      !props.disabled &&
      !saving.value &&
      !fullTransferDraft.value &&
      selectedRow.value.operation.assignments?.length &&
      id !== savedAssignments.value[0]?.id &&
      currentAssignments.value.some(assignment => assignment.id === id) &&
      !drafts.value.some(draft => draft.sourceAssignmentId === id)
  );
}

/** Помечает сохранённую дополнительную долю к удалению до общего сохранения формы. */
function removeAssignment(id: number): void {
  if (!canRemoveAssignment(id)) return;

  removedAssignmentIds.value.push(id);
  if (sourceAssignmentId.value === id) {
    sourceAssignmentId.value = savedAssignments.value[0]?.id ?? null;
    quantity.value = 0;
    userId.value = null;
    equipmentId.value = null;
  }
}

/** Проверяет черновики с теми же ограничениями количества и уникальности ресурсов. */
const draftsValid = computed<boolean>(() => {
  if (
    !drafts.value.length ||
    !selectedRow.value?.operation.is_relevance ||
    props.disabled
  )
    return false;

  if (fullTransferDraft.value) {
    return (
      drafts.value.length === 1 &&
      !removedAssignmentIds.value.length &&
      canTransferAssignment(fullTransferDraft.value)
    );
  }

  const resourceKeys = new Set<number>();

  return drafts.value.every(draft => {
    const source = currentAssignments.value.find(
      assignment =>
        assignment.id ===
        (draft.sourceAssignmentId ?? selectedRow.value.operation.id)
    );
    const resourceKey =
      props.task.working_type === StockOrderType.ass
        ? draft.userId
        : draft.equipmentId;
    if (
      !source ||
      !resourceKey ||
      resourceKeys.has(resourceKey) ||
      !Number.isInteger(draft.quantity) ||
      draft.quantity < 1 ||
      draft.quantity > getDraftLimit(draft)
    )
      return false;

    resourceKeys.add(resourceKey);
    return true;
  });
});

/** Проверяет смену исполнителя всего выбранного назначения, включая его отметки. */
function canTransferAssignment(input: IOperationAssignmentInput): boolean {
  const row = selectedRow.value;
  const source = savedAssignments.value.find(
    item => item.id === (input.sourceAssignmentId ?? row?.operation.id)
  );

  // Количество должно совпадать с сохранённым источником, без возврата удалённых долей.
  return Boolean(
    props.modalForm &&
      !props.disabled &&
      row?.operation.is_relevance &&
      !row.operation.ban &&
      source?.is_relevance &&
      source.quantity > 0 &&
      input.quantity === source.quantity &&
      input.userId &&
      input.userId !== source.user_id &&
      (usersState.optionsByTypeOperationId[typeOperationId.value] || []).some(
        option => Number(option.key) === input.userId && !option.disabled
      ) &&
      (props.task.working_type !== StockOrderType.ass ||
        !savedAssignments.value.some(item => item.user_id === input.userId))
  );
}

/** Распознаёт введённое полное количество без отдельного переключателя режима. */
const fullTransfer = computed<boolean>(() => {
  const source = currentAssignments.value.find(
    item =>
      item.id === (sourceAssignmentId.value ?? selectedRow.value?.operation.id)
  );

  return Boolean(
    props.modalForm &&
      !drafts.value.length &&
      !removedAssignmentIds.value.length &&
      source &&
      quantity.value > 0 &&
      quantity.value === source.quantity
  );
});

/** Находит добавленный в таблицу полный перенос до общего сохранения формы. */
const fullTransferDraft = computed<IOperationAssignmentDraft | undefined>(() =>
  drafts.value.find(draft => draft.fullTransfer)
);

/** Заменяет исходную строку полным переносом, не показывая нулевую долю. */
const previewAssignments = computed<IOperationAssignment[]>(() =>
  currentAssignments.value.filter(
    assignment =>
      !fullTransferDraft.value ||
      assignment.id !==
        (fullTransferDraft.value.sourceAssignmentId ??
          selectedRow.value?.operation.id)
  )
);

/** Разрешает прямое сохранение полного количества только выбранному новому исполнителю. */
const canTransfer = computed<boolean>(
  () =>
    fullTransfer.value &&
    canTransferAssignment({
      sourceAssignmentId: sourceAssignmentId.value ?? undefined,
      userId: userId.value,
      equipmentId: equipmentId.value,
      quantity: quantity.value
    })
);

/** Разрешает сохранить добавленные строки или заполненную строку, как во втором состоянии макета. */
const canSave = computed<boolean>(() =>
  props.modalForm
    ? PARALLEL_ASSIGNMENTS_ENABLED &&
      !props.disabled &&
      (removedAssignmentIds.value.length > 0 ||
        draftsValid.value ||
        canSubmit.value) &&
      (!drafts.value.length || draftsValid.value) &&
      // Предвыбранные ресурсы без количества не создают незавершённую строку.
      (!quantity.value || canSubmit.value)
    : canSubmit.value
);

/** Собирает совместимый запрос: все новые строки записываются одной транзакцией. */
function getSplitPayload(): OperationAssignmentsPayload {
  const pending = drafts.value.map(draft => ({
    ...(draft.sourceAssignmentId
      ? { sourceAssignmentId: draft.sourceAssignmentId }
      : {}),
    userId: draft.userId,
    equipmentId: draft.equipmentId,
    quantity: draft.quantity
  }));
  // Пустая строка с ресурсами по умолчанию не входит в пакет сохранения.
  if (!props.modalForm || quantity.value > 0)
    pending.push({
      ...(sourceAssignmentId.value
        ? { sourceAssignmentId: sourceAssignmentId.value }
        : {}),
      userId: userId.value,
      equipmentId: equipmentId.value,
      quantity: quantity.value
    });
  const [first, ...additionalAssignments] = pending;

  // Пакет без legacy-полей не может частично сохраниться на старой версии сервера.
  if (removedAssignmentIds.value.length) {
    return {
      assignments: pending,
      removeAssignmentIds: [...removedAssignmentIds.value]
    };
  }

  return {
    ...first,
    ...(additionalAssignments.length ? { additionalAssignments } : {})
  };
}

/** Возвращает имя любого сотрудника, сохраняя резервное имя из связи операции. */
function getUserName(id: number, row?: IOperationAssignmentRow): string {
  // Неприкреплённые сотрудники присутствуют в общем справочнике фильтра.
  return (
    getUserById(id)?.login ||
    row?.operation.operation?.typeOperation?.users?.find(user => user.id === id)
      ?.login ||
    `Исполнитель №${id}`
  );
}

/** Открывает форму и загружает штатные списки исполнителей и оборудования. */
async function selectOperation(operationPositionId: number): Promise<void> {
  if (saving.value) return;
  selectedOperationId.value = operationPositionId;
  sourceAssignmentId.value = selectedRow.value?.operation.assignments?.length
    ? currentAssignments.value.find(item => item.is_relevance)?.id || null
    : null;
  drafts.value = [];
  removedAssignmentIds.value = [];
  quantity.value = props.modalForm ? 0 : 1;
  userId.value = null;
  // Показываем оборудование выбранного исходного назначения, а не первую опцию.
  equipmentId.value =
    currentAssignments.value.find(
      assignment => assignment.id === sourceAssignmentId.value
    )?.equipment_id ??
    selectedRow.value?.operation.equipment_id ??
    null;

  const selectedTypeOperationId = typeOperationId.value;

  // Тип операции влияет на зелёную отметку, а не на доступность сотрудника.
  await loadUsersForFilter(typeOperationId.value);

  if (
    props.task.working_type === StockOrderType.metall &&
    selectedTypeOperationId
  ) {
    // Полный справочник сохраняет доступ к неприкреплённым станкам и отметки used.
    await loadEquipmentForFilter(selectedTypeOperationId);

    if (!equipmentPositionsByTypeOperationId.value[selectedTypeOperationId]) {
      try {
        // Канонический запрос возвращает оборудование в порядке типа операции.
        const sortedEquipments: ModelEquipment[] =
          await equipmentStore.getEquipmentsByTypeOperation(
            selectedTypeOperationId
          );

        equipmentPositionsByTypeOperationId.value[selectedTypeOperationId] =
          new Map(
            sortedEquipments.map((equipment, index) => [equipment.id, index])
          );
      } catch {
        // Если порядок недоступен, сохраняем исходный порядок списка.
        equipmentPositionsByTypeOperationId.value[selectedTypeOperationId] =
          new Map();
      }
    }
  }
}

/** Сохраняет разделение или смену основного исполнителя и запрашивает обновление ПЗ. */
async function submitSplit(): Promise<void> {
  if (saving.value || !canSave.value || !selectedOperationId.value) return;

  // Фиксируем выбранное назначение до запроса и обновления данных владельцем окна.
  const transfer =
    fullTransferDraft.value ??
    (canTransfer.value
      ? {
          sourceAssignmentId: sourceAssignmentId.value ?? undefined,
          userId: userId.value
        }
      : null);

  saving.value = true;
  emit('saving-change', true);

  try {
    if (transfer) {
      const responsible = {
        productionPosId: selectedOperationId.value,
        userId: transfer.userId
      };

      // Для сохранённой доли передаём её ID; обычная операция меняет основной ресурс.
      if (transfer.sourceAssignmentId) {
        await fetchSetResponsibleToProductionTaskItem(
          responsible,
          transfer.sourceAssignmentId
        );
      } else {
        await fetchSetResponsibleToProductionTaskItem(responsible);
      }
    } else {
      await fetchSplitOperationPosition(
        selectedOperationId.value,
        getSplitPayload()
      );
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    saving.value = false;
    emit('saving-change', false);
  }

  // Уведомляем владельца после снятия блокировки: успешное сохранение уже можно закрывать.
  selectedOperationId.value = null;
  showMessage(
    '',
    transfer
      ? 'Исполнитель операции изменён'
      : removedAssignmentIds.value.length
        ? 'Назначения операции обновлены'
        : 'Операция разделена',
    's'
  );
  emit('updated');
}

/** Закрывает модальную форму или сворачивает прежнюю форму производственного пути. */
function cancelSplit(): void {
  if (saving.value) return;

  if (props.modalForm) emit('cancel');
  else selectedOperationId.value = null;
}

// Владелец окна использует штатный нижний блок ModalRight.
defineExpose({ save: submitSplit });

watch(
  [userOptions, equipmentOptions],
  /** Выбирает исполнителя по умолчанию, сохраняя выбор оборудования пользователя. */
  (): void => {
    if (!props.modalForm || !selectedRow.value) return;

    // Заполняем только пустой выбор, сохраняя ресурс, выбранный пользователем.
    if (userId.value === null) {
      const firstUser = userOptions.value.find(option => !option.disabled);

      userId.value = firstUser ? Number(firstUser.key) : null;
    }
  }
);

watch(canSave, ready => emit('submit-ready', ready), { immediate: true });
watch(
  () => drafts.value.length + removedAssignmentIds.value.length,
  count => emit('draft-change', count > 0)
);

watch(
  () => props.task,
  () => {
    selectedOperationId.value = null;
  }
);

onMounted(() => {
  // Производственный путь открывает форму сразу для выбранной операции.
  if (props.openOnMount && props.operationPositionId) {
    void selectOperation(props.operationPositionId);
  }
});
</script>

<style scoped>
.production-task-operation-assignments__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
}

.production-task-operation-assignments__share {
  font-size: 12px;
}

.production-task-operation-assignments__hint {
  width: 100%;
  font-size: 12px;
  color: var(--text-secondary);
}

.production-task-operation-assignments__form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.production-task-operation-assignments__field {
  display: grid;
  gap: 8px;
}

.production-task-operation-assignments__actions {
  display: flex;
  gap: 12px;
}

.production-task-operation-assignments--modal {
  display: flex;
  flex-direction: column;
  gap: 15px;
  min-width: 0;
  max-width: 100%;
}

.operation-split-table {
  width: 100%;
  min-width: 0;
  max-width: 100%;
}
.operation-split-table :deep(.scroll-wrapper__horizont-wrapper),
.operation-split-table :deep(.scroll-wrapper__vertical-wrapper),
.operation-split-table :deep(.scroll-wrapper__slot) {
  min-width: 0;
  max-width: 100%;
}
.operation-split-table :deep(.scroll-wrapper__slot) {
  overflow-x: hidden;
}
.operation-split-table :deep(.table__table) {
  width: 100%;
  table-layout: fixed;
}
.operation-split-table :deep(th) {
  height: 40px;
  padding: 5px;
  font-size: 14px;
  line-height: 16px;
  text-align: center;
}
.operation-split-table :deep(td) {
  height: 40px;
  padding: 5px;
  font-size: 14px;
}
.operation-split-table :deep(td:nth-child(2)),
.operation-split-table :deep(td:nth-child(3)) {
  text-align: center;
}
.operation-split-table :deep(fieldset.input-yui-kit) {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  grid-template-columns: minmax(0, 1fr) min-content;
}
.operation-split-table :deep(.input-yui-kit__input) {
  width: 100%;
  min-width: 0;
}
.operation-split-editor {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}
.operation-split-editor h3 {
  margin: 0;
  font-size: 18px;
  line-height: 22px;
  font-weight: 400;
}
.operation-split-available {
  margin: -2px 0 0;
  font-size: 14px;
  line-height: 18px;
}
.operation-split-available span {
  color: var(--text-status-critical, #ff3b30);
}
.operation-split-resource-row {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  gap: 10px;
  align-items: start;
}
.operation-split-resource-row > * {
  min-width: 0;
  max-width: 100%;
}
.operation-split-editor :deep(.filter__header) {
  --filter-padding: 11px 10px;
  box-sizing: border-box;
  max-width: 100%;
}
.operation-split-resource-row :deep(fieldset.input-yui-kit) {
  height: 44px;
  grid-template-columns: minmax(0, 1fr) min-content;
}
.operation-split-resource-row :deep(.input-yui-kit__input) {
  padding: 10px 14px;
  width: 100%;
  min-width: 0;
}
.operation-split-add {
  align-self: flex-end;
  height: 40px;
  min-height: 40px;
  width: 118px;
}
.operation-split-equipment {
  color: var(--text-secondary);
}
.operation-split-remove {
  color: var(--text-status-critical, #ff3b30);
}
.operation-split-preview :deep(td:last-child) {
  padding: 0;
  text-align: center;
  vertical-align: middle;
}
.operation-split-preview :deep(td:last-child button) {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  min-height: 32px;
  margin-inline: auto;
  padding: 4px;
}
.operation-split-preview :deep(td:last-child svg) {
  width: 18px;
  height: 18px;
}
.operation-split-preview :deep(td:nth-child(2)) {
  padding: 2px 5px;
}

@media (max-width: 480px) {
  .operation-split-resource-row {
    grid-template-columns: minmax(0, 1fr);
  }
}

.production-task-operation-assignments--compact
  .production-task-operation-assignments__row {
  flex-direction: column;
  align-items: flex-start;
}

.production-task-operation-assignments--compact
  .production-task-operation-assignments__form {
  width: min(100%, 620px);
}
</style>
