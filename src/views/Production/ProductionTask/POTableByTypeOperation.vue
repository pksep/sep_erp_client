<template>
  <div data-testid="POTableByTypeOperation-Container">
    <YTable
      data-testid="POTableByTypeOperation-Table"
      style="max-height: calc(100vh - 240px)"
    >
      <template #colspan>
        <!-- № -->
        <col style="width: 40px" />

        <!-- Изображение -->
        <col style="width: 95px" />

        <!-- Обозначение -->
        <col style="width: 140px" />

        <!-- Наименование -->
        <col style="width: 180px" />

        <!-- Выбранное кол-во -->
        <col style="width: 80px" />

        <!-- Исполнители -->
        <col style="width: 140px" />

        <!-- Оборудование -->
        <col style="width: 175px" />
      </template>

      <template #head>
        <YHeadTableRow
          data-testid="POTableByTypeOperation-TableHeadRow"
          style="height: 66px"
        >
          <YTableTh
            data-testid="POTableByTypeOperation-TableHeadNumber"
            data-tour-id="POTableByTypeOperation-Column-Element-1"
          >
            №
          </YTableTh>

          <YTableTh
            data-testid="POTableByTypeOperation-TableHeadImage"
            data-tour-id="POTableByTypeOperation-Column-Izobrazhenie-2"
          >
            Изображение
          </YTableTh>

          <YTableTh
            data-testid="POTableByTypeOperation-TableHeadDesignation"
            data-tour-id="POTableByTypeOperation-Column-Oboznachenie-3"
          >
            Обозначение
          </YTableTh>

          <YTableTh
            data-testid="POTableByTypeOperation-TableHeadName"
            data-tour-id="POTableByTypeOperation-Column-Naimenovanie-4"
          >
            Наименование
          </YTableTh>

          <YTableTh
            data-testid="POTableByTypeOperation-TableHeadQuantity"
            data-tour-id="POTableByTypeOperation-Column-VybrannoeKolVo-5"
          >
            <span class="table-by-type-operation__quantity-title">
              Выбранное<br />
              кол-во
            </span>
          </YTableTh>
          <YTableTh
            data-testid="POTableByTypeOperation-TableHeadExecutors"
            data-tour-id="POTableByTypeOperation-Column-Ispolniteli-6"
          >
            Исполнители
          </YTableTh>
          <YTableTh
            data-testid="POTableByTypeOperation-TableHeadEquipment"
            data-tour-id="POTableByTypeOperation-Column-Oborudovanie-7"
          >
            Оборудование
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #body>
        <YTableRow
          v-for="(item, inx) of props.items"
          :key="item.id"
          :data-testid="`POTableByTypeOperation-TableRow${item.id}`"
        >
          <YTableTd
            class="center"
            data-testid="POTableByTypeOperation-TableNumber"
          >
            {{ inx + 1 }}
          </YTableTd>

          <YTableTd
            class="center"
            data-testid="POTableByTypeOperation-TableImage"
          >
            <TableImage
              class="table-by-type-operation__image"
              data-testid="POTableByTypeOperation-TableImageAvailable"
              :ava-alt="'Enitity Image'"
              :ava-path="item.entity.ava_path"
            />
          </YTableTd>

          <YTableTd data-testid="POTableByTypeOperation-TableDesignation">
            {{ item.entity.designation }}
          </YTableTd>

          <YTableTd
            v-permission-disabled="getCatalogEntityViewPermission(item.typeIzd)"
            class="link"
            data-testid="POTableByTypeOperation-TableName"
            @click="handleOpenEntityModal(item)"
          >
            <TableNameCell
              :attention="item.entity?.attention"
              :description="item.entity?.description"
              :discontinued="item.entity?.discontinued"
            >
              {{ item.entity.name }}
            </TableNameCell>
          </YTableTd>

          <YTableTd
            class="center"
            data-testid="POTableByTypeOperation-TableQuantity"
          >
            {{ item.myQuantity }}
            <template
              v-if="parallelAssignmentsEnabled && item.extraAssignments?.length"
            >
              <div class="table-by-type-operation__share">
                Основной: {{ getPrimaryQuantity(item) }}
              </div>
              <YInputNumber
                v-for="(assignment, assignmentIndex) in item.extraAssignments"
                :key="assignmentIndex"
                v-model="assignment.quantity"
                class="minor table-by-type-operation__share-input"
                size="small"
                is-integer
                :max="Math.max(1, Number(item.myQuantity) - 1)"
                :min="1"
              />
            </template>
          </YTableTd>

          <YTableTd
            class="center"
            data-testid="POTableByTypeOperation-TableExecutors"
          >
            <YBaseFilter
              class="editor__information-responsible table-by-type-operation__filter"
              data-testid="POTableByTypeOperation-TableExecutorsMultiselect"
              data-tour-id="POTableByTypeOperation-Filter-Filtr1-1"
              default-option="Не выбран"
              is-search
              :model-value="defaultUser?.[inx]?.login || ''"
              :options="state.getUsersForMultiselect"
              @change="val => handleSelectUser(val, item)"
            />
            <template v-if="parallelAssignmentsEnabled">
              <div
                v-for="(assignment, assignmentIndex) in item.extraAssignments ||
                []"
                :key="assignmentIndex"
                class="table-by-type-operation__share"
              >
                <YBaseFilter
                  class="table-by-type-operation__filter"
                  default-option="Исполнитель"
                  is-search
                  :model-value="getUserLogin(assignment.userId)"
                  :options="getExtraUserOptions(item, assignmentIndex)"
                  @change="
                    val => handleSelectExtraUser(val, item, assignmentIndex)
                  "
                />
                <YButton
                  type="outline"
                  @click="removeExtraAssignment(item, assignmentIndex)"
                >
                  Убрать
                </YButton>
              </div>
              <YButton
                class="table-by-type-operation__add"
                type="outline"
                @click="addExtraAssignment(item)"
              >
                Добавить исполнителя
              </YButton>
            </template>
          </YTableTd>

          <YTableTd
            class="center"
            data-testid="POTableByTypeOperation-EquipmentSelect"
          >
            <YBaseFilter
              v-model="defaultEquipment[`${item.id}-${inx}`]"
              class="table-by-type-operation__filter"
              data-testid="POTableByTypeOperation-TableExecutorsMultiselect"
              data-tour-id="POTableByTypeOperation-Filter-Filtr2-2"
              default-option="Не выбран"
              tooltip-position="top-right"
              is-posible-to-clear
              is-search
              :options="getEquipmentOptions(item)"
              @change="val => handleSelectEquipment(val, item)"
              @disabled-click="val => handleSelectDisabledValue(val)"
            />
            <div
              v-for="(
                assignment, assignmentIndex
              ) in parallelAssignmentsEnabled &&
              item.typeIzd === EntityTypes.detal
                ? item.extraAssignments || []
                : []"
              :key="assignmentIndex"
              class="table-by-type-operation__share"
            >
              <YBaseFilter
                class="table-by-type-operation__filter"
                default-option="Оборудование"
                is-search
                :model-value="assignment.equipmentId || ''"
                :options="getExtraEquipmentOptions(item, assignmentIndex)"
                @change="
                  val => handleSelectExtraEquipment(val, item, assignmentIndex)
                "
              />
            </div>
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <ModalProduct
      :id="state.entityId"
      :data-testid="`CommonTable-ModalProduct${state.entityId}`"
      :open="state.isShowProductModal"
      @unmount-close="unmountCloseModal"
    />
    <ModalCbed
      :id="state.entityId"
      :data-testid="`CommonTable-ModalCbed${state.entityId}`"
      :open="state.isShowCbedModal"
      @unmount-close="unmountCloseModal"
    />
    <ModalDetal
      :id="state.entityId"
      :data-testid="`CommonTable-ModalDetal${state.entityId}`"
      :open="state.isShowDetalModal"
      @unmount-close="unmountCloseModal"
    />
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, computed, ref } from 'vue';
import { useUsersStore } from '@/stores/users';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { EntityTypes } from '@pksep/zod-shared';
import { useEquipmentStore } from '@/stores/equipment';
import TableImage from '@/UI/TableImage.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { showMessage } from '@/utils';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';
import { PARALLEL_ASSIGNMENTS_ENABLED } from '@/utils/production-task-parallel-assignments';
import { IParallelAssignmentDraft } from './interfaces/parallel-assignment';
import type { IProductionTaskItem } from './CreateProductionTask/interfaces/production-task-extenstions';
import type {
  IPOTableByTypeOperationProps,
  IOperationUserOption,
  IOperationEquipmentOption
} from './interfaces/operation-resource-table';

const usersStore = useUsersStore();
const equipmentStore = useEquipmentStore();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();
const defaultUser = ref<(IOperationUserOption | null | undefined)[] | null>(
  null
);
const defaultEquipment = ref<Record<string, number | ''>>({});
const parallelAssignmentsEnabled = PARALLEL_ASSIGNMENTS_ENABLED;
const props = withDefaults(defineProps<IPOTableByTypeOperationProps>(), {
  usedEquipmentsByEntityId: () => ({}),
  qualifiedUsersOnly: false
});

const state = reactive({
  getUsersForMultiselect: [] as IOperationUserOption[],
  getEquipmentsForMultiselect: [] as IOperationEquipmentOption[],
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  getUsers: computed(() => usersStore.getUsers),
  getEquipments: computed(() => equipmentStore.allEquipment),
  entityId: null as number | null,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowCbedModal: false
});

/** Возвращает количество, оставшееся основному исполнителю. */
const getPrimaryQuantity = (item: IProductionTaskItem): number =>
  Number(item.myQuantity) -
  (item.extraAssignments || []).reduce(
    (sum: number, assignment: IParallelAssignmentDraft) =>
      sum + Number(assignment.quantity || 0),
    0
  );

/** Возвращает подпись выбранного дополнительного исполнителя. */
const getUserLogin = (userId: number | null): string =>
  state.getUsersForMultiselect.find(user => user.id === userId)?.login || '';

/** Показывает только квалифицированных сотрудников и блокирует повторы. */
const getExtraUserOptions = (
  item: IProductionTaskItem,
  currentIndex: number
): IOperationUserOption[] => {
  const usedIds = new Set<number>([
    ...(item.selectedUsers || []),
    ...(item.extraAssignments || [])
      .filter((_, index: number) => index !== currentIndex)
      .map((assignment: IParallelAssignmentDraft) => assignment.userId)
      .filter((id: number | null): id is number => Boolean(id))
  ]);

  return state.getUsersForMultiselect
    .filter(user => user.used)
    .map(user => ({
      ...user,
      disabled: item.typeIzd !== EntityTypes.detal && usedIds.has(user.id)
    }));
};

/** Добавляет ручное распределение одной единицы новому исполнителю. */
const addExtraAssignment = (item: IProductionTaskItem): void => {
  if (getPrimaryQuantity(item) <= 1) {
    showMessage('', 'Основному исполнителю должна остаться хотя бы 1 шт.', 'w');
    return;
  }

  if (!getExtraUserOptions(item, -1).some(user => !user.disabled)) {
    showMessage('', 'Нет свободного квалифицированного исполнителя', 'w');
    return;
  }

  item.extraAssignments ||= [];
  item.extraAssignments.push({ userId: null, equipmentId: null, quantity: 1 });
};

/** Удаляет дополнительное назначение из текущей операции. */
const removeExtraAssignment = (
  item: IProductionTaskItem,
  index: number
): void => {
  item.extraAssignments.splice(index, 1);
};

/** Проверяет уникальность исполнителя внутри одной операции. */
const handleSelectExtraUser = (
  val: string,
  item: IProductionTaskItem,
  index: number
): void => {
  const user = state.getUsersForMultiselect.find(
    candidate => candidate.used && candidate.login === val
  );

  if (
    !user ||
    getExtraUserOptions(item, index).find(option => option.id === user.id)
      ?.disabled
  ) {
    showMessage('', 'Исполнитель уже назначен на эту операцию', 'w');
    return;
  }

  item.extraAssignments[index].userId = user.id;
};

/** Блокирует оборудование, уже занятое в этой производственной позиции. */
const getExtraEquipmentOptions = (
  item: IProductionTaskItem,
  currentIndex: number
): IOperationEquipmentOption[] => {
  const usedIds = new Set<number>([
    ...(item.selectedEquipments || []),
    ...(item.extraAssignments || [])
      .filter((_, index: number) => index !== currentIndex)
      .map((assignment: IParallelAssignmentDraft) => assignment.equipmentId)
      .filter((id: number | null): id is number => Boolean(id))
  ]);

  return state.getEquipmentsForMultiselect.map(equipment => ({
    ...equipment,
    disabled:
      isEquipmentDisabledForItem(item, equipment.id) ||
      usedIds.has(equipment.id)
  }));
};

/** Записывает оборудование дополнительного назначения после проверки. */
const handleSelectExtraEquipment = (
  val: string,
  item: IProductionTaskItem,
  index: number
): void => {
  const equipmentId = Number(val);
  const option = getExtraEquipmentOptions(item, index).find(
    equipment => equipment.id === equipmentId
  );

  if (!option || option.disabled) {
    showMessage('', 'Оборудование уже используется в этой позиции', 'w');
    return;
  }

  item.extraAssignments[index].equipmentId = equipmentId;
};

/**
 * Закрывает модалки сущностей и очищает выбранную сущность.
 */
const unmountCloseModal = (): void => {
  // Закрываем модалку сборки.
  state.isShowCbedModal = false;
  // Закрываем модалку изделия.
  state.isShowProductModal = false;
  // Сбрасываем идентификатор открытой сущности.
  state.isShowDetalModal = false;
  state.entityId = null;
};

/**
 * Записывает выбранного исполнителя в позицию операции.
 *
 * @param val - Логин выбранного пользователя из фильтра.
 * @param item - Позиция операции, в которую нужно записать исполнителя.
 */
const handleSelectUser = (val: string, item: IProductionTaskItem): void => {
  // Ищем пользователя по логину из списка options.
  const user = state.getUsersForMultiselect.find(user => user.login === val);
  if (
    user &&
    item.typeIzd !== EntityTypes.detal &&
    (item.extraAssignments || []).some(
      (assignment: IParallelAssignmentDraft) => assignment.userId === user.id
    )
  ) {
    showMessage('', 'Исполнитель уже назначен на эту операцию', 'w');
    return;
  }
  // Записываем id пользователя или очищаем выбор, если значение сброшено.
  item.selectedUsers = user ? [user.id] : [];
  if (defaultUser.value) {
    defaultUser.value[props.items.indexOf(item)] = user || null;
  }
};

/**
 * Показывает предупреждение при клике по заблокированному оборудованию.
 *
 * @param val - id оборудования, по которому кликнули в фильтре.
 */
const handleSelectDisabledValue = (val: string): void => {
  // Ищем оборудование в базовом списке options.
  const equipment = state.getEquipmentsForMultiselect.find(
    equipment => equipment.id === +val
  );
  // Если оборудование не найдено, предупреждение показать невозможно.
  if (!equipment) return;

  // Показываем пользователю причину блокировки оборудования.
  showMessage(
    '',
    `Нельзя выбрать ${equipment.name} , т.к. используется в другой операции`,
    'w'
  );
};

/**
 * Записывает выбранное оборудование в позицию операции.
 *
 * @param val - id выбранного оборудования из фильтра.
 * @param item - Позиция операции, в которую нужно записать оборудование.
 */
const handleSelectEquipment = (
  val: string,
  item: IProductionTaskItem
): void => {
  // Если значение очищено, сбрасываем выбранное оборудование.
  if (!val) {
    item.selectedEquipments = [];
    return;
  }

  // Не записываем оборудование, занятое другой операцией этой детали.
  if (isEquipmentDisabledForItem(item, +val)) {
    handleSelectDisabledValue(val);
    return;
  }

  if (
    (item.extraAssignments || []).some(
      (assignment: IParallelAssignmentDraft) => assignment.equipmentId === +val
    )
  ) {
    showMessage('', 'Оборудование уже используется в этой операции', 'w');
    return;
  }

  // Ищем оборудование по id из списка options.
  const equipment = state.getEquipmentsForMultiselect.find(
    equipment => equipment.id === +val
  );

  // Записываем id оборудования или очищаем выбор, если значение сброшено.
  item.selectedEquipments = equipment ? [equipment.id] : [];
};

/**
 * Возвращает занятое оборудование по этой же детали внутри текущей операции.
 *
 * @param item - Позиция операции, для которой нужно найти соседние назначения.
 * @returns Список id оборудования, выбранного в других строках этой же детали.
 */
const getUsedEquipmentIdsInCurrentOperation = (
  item: IProductionTaskItem
): number[] => {
  // Без id сущности нельзя связать одинаковую деталь между строками.
  if (!item.entity?.id) return [];

  // Ищем другие строки текущей операции с этой же сущностью детали.
  return props.items
    .filter(position => position !== item)
    .filter(position => position.typeIzd === EntityTypes.detal)
    .filter(position => position.entity?.id === item.entity.id)
    .flatMap(position => [
      ...(position.selectedEquipments || []),
      ...(position.extraAssignments || [])
        .map((assignment: IParallelAssignmentDraft) => assignment.equipmentId)
        .filter((id: number | null): id is number => Boolean(id))
    ]);
};

/**
 * Проверяет, заблокировано ли оборудование для позиции операции.
 *
 * @param item - Позиция операции, для которой проверяется оборудование.
 * @param equipmentId - id оборудования, которое нужно проверить.
 * @returns true, если оборудование занято в другой операции этой же детали.
 */
const isEquipmentDisabledForItem = (
  item: IProductionTaskItem,
  equipmentId: number
): boolean => {
  // Для сборок и изделий правило блокировки оборудования не применяется.
  if (item.typeIzd !== EntityTypes.detal) return false;

  // Без id сущности нельзя связать одинаковую деталь между операциями.
  if (!item.entity?.id) return false;

  // Получаем оборудование, занятое другими операциями этой же детали.
  const usedEquipmentIdsByOtherOperations =
    props.usedEquipmentsByEntityId[item.entity.id] || [];

  // Получаем оборудование, занятое другой строкой текущей операции этой же детали.
  const usedEquipmentIdsByCurrentOperation =
    getUsedEquipmentIdsInCurrentOperation(item);

  // Объединяем внешние и текущие занятые станки без дублей.
  const usedEquipmentIds = Array.from(
    new Set([
      ...usedEquipmentIdsByOtherOperations,
      ...usedEquipmentIdsByCurrentOperation
    ])
  );

  // Оборудование заблокировано, если оно уже выбрано в другой операции детали.
  return usedEquipmentIds.includes(equipmentId);
};

/**
 * Возвращает список оборудования с disabled-статусом для конкретной позиции.
 *
 * @param item - Позиция операции, для которой строится список оборудования.
 * @returns Options для YBaseFilter с учетом занятости оборудования по детали.
 */
const getEquipmentOptions = (
  item: IProductionTaskItem
): IOperationEquipmentOption[] => {
  // Возвращаем новый список, чтобы disabled пересчитывался отдельно для строки.
  return state.getEquipmentsForMultiselect.map(equipment => ({
    ...equipment,
    // Блокируем только станки, занятые в других операциях этой же детали.
    disabled:
      isEquipmentDisabledForItem(item, equipment.id) ||
      (item.extraAssignments || []).some(
        (assignment: IParallelAssignmentDraft) =>
          assignment.equipmentId === equipment.id
      )
  }));
};

/**
 * Выставляет позиции первое доступное оборудование по умолчанию.
 *
 * @param item - Позиция операции, для которой нужно выставить оборудование.
 * @param index - Индекс позиции в таблице для синхронизации v-model фильтра.
 */
const setDefaultAvailableEquipment = (
  item: IProductionTaskItem,
  index: number
): void => {
  // Получаем текущее выбранное оборудование позиции.
  const selectedEquipmentId = item.selectedEquipments?.[0];

  // Проверяем, есть ли текущее оборудование в options текущего типа операции.
  const isSelectedInOptions = state.getEquipmentsForMultiselect.some(
    equipment => equipment.id === selectedEquipmentId
  );

  // Проверяем, можно ли оставить текущее выбранное оборудование.
  const isSelectedAvailable =
    selectedEquipmentId &&
    isSelectedInOptions &&
    !isEquipmentDisabledForItem(item, selectedEquipmentId);

  if (!isSelectedAvailable) {
    // Ищем первое оборудование, которое не заблокировано для этой позиции.
    const firstAvailableEquipment = getEquipmentOptions(item).find(
      equipment => !equipment.disabled
    );

    // Записываем доступное оборудование или очищаем выбор, если вариантов нет.
    item.selectedEquipments = firstAvailableEquipment
      ? [firstAvailableEquipment.id]
      : [];
  }

  // Синхронизируем значение фильтра с актуальным выбранным оборудованием.
  defaultEquipment.value[`${item.id}-${index}`] = item.selectedEquipments?.[0]
    ? +item.selectedEquipments[0]
    : '';
};

/**
 * Открывает модалку сущности позиции операции.
 *
 * @param item - Позиция операции, по которой нужно открыть карточку сущности.
 */
const handleOpenEntityModal = (item: IProductionTaskItem): void => {
  if (!canViewCatalogEntity(item.typeIzd)) return;

  // Запоминаем тип сущности для выбора нужной модалки.

  // Открываем модалку сборки.
  if (item.typeIzd === EntityTypes.cbed) {
    state.isShowCbedModal = true;
  }

  // Открываем модалку изделия.
  if (item.typeIzd === EntityTypes.product) {
    state.isShowProductModal = true;
  }

  if (item.typeIzd === EntityTypes.detal) {
    state.isShowDetalModal = true;
  }
  state.entityId = item.entity.id;
};

/**
 * Загружает исполнителей и оборудование для типа операции при открытии таблицы.
 */
onMounted(async () => {
  // Получаем исполнителей, связанных с текущим типом операции.
  const usersResult = await usersStore.getUsersByTypeOperation(
    props.typeOperationId
  );

  if (usersResult) {
    const userIds = new Set<number>(usersResult.map(user => user.id));

    const responsibleUsers: IOperationUserOption[] = [];
    const otherUsers: IOperationUserOption[] = [];

    for (const user of state.getUsers) {
      if (userIds.has(user.id)) {
        responsibleUsers.push({
          ...user,
          key: user.login,
          value: user.login,
          used: true
        });
      } else {
        otherUsers.push({
          ...user,
          key: user.login,
          value: user.login,
          used: false
        });
      }
    }

    props.items.forEach(item => {
      // В строгом режиме заменяем унаследованное невалидное назначение.
      const hasQualifiedSelection = item.selectedUsers.some(userId =>
        userIds.has(userId)
      );

      if (props.qualifiedUsersOnly && !hasQualifiedSelection) {
        item.selectedUsers = responsibleUsers[0]
          ? [responsibleUsers[0].id]
          : [];
        return;
      }

      if (item.selectedUsers.length === 0 && responsibleUsers[0]) {
        item.selectedUsers = [responsibleUsers[0].id];
      }
    });

    // При разделении backend принимает только квалифицированных исполнителей.
    const availableUsers = props.qualifiedUsersOnly
      ? responsibleUsers
      : [...responsibleUsers, ...otherUsers];

    state.getUsersForMultiselect = availableUsers.sort(
      (a, b) =>
        Number(b.used) - Number(a.used) || a.login.localeCompare(b.login)
    );

    defaultUser.value = props.items
      .map(item => item.selectedUsers)
      .map(item =>
        state.getUsersForMultiselect.find(user => user.id === item[0])
      );
  }

  // Обновляем общий справочник оборудования перед построением options.
  await equipmentStore.fetchAllEquipment(true);

  // Получаем оборудование, связанное с текущим типом операции.
  const equipmentResult = await equipmentStore.getEquipmentsByTypeOperation(
    props.typeOperationId
  );

  if (equipmentResult) {
    const equipmentIds = new Set<number>(
      equipmentResult.map(equipment => equipment.id)
    );
    const responsibleEquipments: IOperationEquipmentOption[] = [];

    for (const equipment of state.getEquipments) {
      if (equipmentIds.has(equipment.id)) {
        responsibleEquipments.push({
          ...equipment,
          key: String(equipment.id),
          value: equipment.name,
          used: true
        });
      }
    }

    state.getEquipmentsForMultiselect = [...responsibleEquipments].sort(
      (a, b) => a.name.localeCompare(b.name)
    );

    props.items.forEach((item, inx) => {
      // Для каждой позиции выбираем default, который не находится в disabled.
      setDefaultAvailableEquipment(item, inx);
    });
  }
});
</script>

<style scoped>
:deep(.filter__header) {
  padding: 6px 10px !important;
  max-width: 150px !important;
}
:deep(.filter__header-title) {
  display: none;
}

.table-by-type-operation__image {
  --width: 85px;
  --height: 75px;
}

.table-by-type-operation__quantity-title {
  white-space: nowrap;
}

.table-by-type-operation__filter {
  width: 100%;
  min-width: 0;
  margin: 0 auto;
}

.table-by-type-operation__filter :deep(.filter__header) {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  max-width: 100% !important;
}
</style>
