<template>
  <BasePage class="production-model" data-testid="ProductionModel">
    <template #title>Симуляция</template>
    <div v-if="editing" class="model-tools">
      <YButton
        size="small"
        :disabled="saving || autoPlacing"
        :type="floorPlanOpen ? 'outline' : 'primary'"
        @click="floorPlanOpen = false"
        >Оборудование</YButton
      >
      <YButton
        size="small"
        :disabled="saving || autoPlacing || Boolean(placing)"
        :type="floorPlanOpen ? 'primary' : 'outline'"
        @click="floorPlanOpen = true"
        >Стены и зоны</YButton
      >
    </div>
    <div class="model-workspace">
      <ProductionFloorPlan
        v-if="editing && floorPlanOpen"
        :dimensions="dimensions"
        :disabled="!canEdit || saving || loading || autoPlacing"
        :stations="displayStations"
        :walls="walls"
        :zones="zones"
        @change="updateArchitecture"
      />
      <ProductionCanvas
        v-show="!editing || !floorPlanOpen"
        :activities="activities"
        :dimensions="dimensions"
        :editing="editing && canEdit && !saving && !loading && !autoPlacing"
        :operation-labels="operationLabels"
        :placing="displayPlacing"
        :selected-id="selectedId"
        :stations="displayStations"
        :walls="walls"
        :zones="zones"
        @add="openEquipmentPicker"
        @expand="expandField"
        @move="moveStation"
        @place="placeStation"
        @remove="removeStation"
        @rotate="rotateStation"
        @select="selectStation"
      />
    </div>
    <div class="model-actions" data-testid="ProductionModel-Actions">
      <YButton
        v-if="placing"
        size="small"
        type="secondary"
        @click="placing = null"
        >Отменить размещение</YButton
      >
      <template v-if="editing || dirty">
        <YButton
          v-if="editing && canEdit && canViewTasks"
          data-testid="ProductionModel-AutoPlace"
          size="small"
          type="primary"
          :disabled="
            saving ||
            loading ||
            autoPlacing ||
            catalogsLoading ||
            catalogsError ||
            addEquipmentOpen ||
            Boolean(placing)
          "
          @click="autoPlaceEquipment"
          >Расставить из имеющихся</YButton
        >
        <YButton
          data-testid="ProductionModel-Save"
          size="small"
          :disabled="saving || loading || autoPlacing || !dirty"
          @click="save"
          >Сохранить</YButton
        >
        <YButton
          class="cancel-editing-button"
          data-testid="ProductionModel-Cancel"
          size="small"
          type="outline"
          :disabled="saving"
          @click="cancelEditing"
          >Отменить</YButton
        >
      </template>
      <YButton
        v-else-if="canEdit"
        size="small"
        :disabled="loading || !snapshot"
        @click="editing = true"
        >Редактор планировки</YButton
      >
    </div>
  </BasePage>
  <Loader v-if="loading" />
  <ModalBaseEquipment
    v-if="addEquipmentOpen"
    class="production-model-equipment-picker"
    data-testid="ProductionModel-EquipmentPicker"
    get-one
    :list-equipment="placedEquipment"
    :open="addEquipmentOpen"
    @unmount-close="closeEquipmentPicker"
    @unmount-response="chooseEquipment"
  />
  <ModalConfirm
    v-if="cancelConfirmOpen"
    cancel-label="Продолжить"
    confirm-label="Отменить"
    data-testid="ProductionModel-CancelConfirm"
    standard-buttons
    :open="cancelConfirmOpen"
    @unmount-close="cancelConfirmOpen = false"
    @unmount-confirm="discardEditing"
  >
    <template #title>Отменить изменения планировки?</template>
    Оборудование, стены и зоны вернутся к сохранённой планировке. Общая карта не
    изменится.
  </ModalConfirm>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { onBeforeRouteLeave } from 'vue-router';
import { isConflictError } from '@pksep/reqi';
import type { ModelEquipment } from '@pksep/zod-shared';
import {
  DEFAULT_PRODUCTION_MODEL_DIMENSIONS,
  PRODUCTION_MODEL_EXPANSION_STEP,
  PRODUCTION_MODEL_MAX_SIZE,
  ProductionModelLayoutSchema,
  canPlaceStation,
  type ProductionModelSnapshot,
  type ProductionStation,
  type ProductionModelDimensions,
  type ProductionModelLayout,
  type ProductionWall,
  type ProductionZone
} from '@pksep/zod-shared/dist/production-model';
import {
  fetchProductionModel,
  saveProductionModel
} from '@/api/production-model';
import { usePermissionsStore } from '@/stores/permissions';

import { showMessage } from '@/utils/helpers/show-message';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalBaseEquipment from '@/components/Equipment/ModalBaseEquipment.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import {
  MAX_PRODUCTION_STATIONS,
  createEquipmentStation,
  equipmentPlacementDefaults,
  placeActiveEquipment
} from './equipment-placement';
import ProductionCanvas from './components/ProductionCanvas.vue';
import ProductionFloorPlan from './components/ProductionFloorPlan.vue';
import type { FloorPlanArchitecture } from './interface/floor-plan';
import { useProductionModelData } from './use-production-model-data';
import { getStationActivity } from './equipment-activity';
import type { GridPoint } from './interface';
import { resolveEquipmentPreview } from '@/components/Equipment/equipment-preview';
import useProductionTaskApi from '@/api/production-task';

const permissions = usePermissionsStore();
const productionTasks = useProductionTaskApi();
const canEdit = computed(() => permissions.can('production.tasks', 'update'));
const canViewTasks = computed(() =>
  permissions.can('production.tasks', 'view')
);
const stations = ref<ProductionStation[]>([]);
const walls = ref<ProductionWall[]>([]);
const zones = ref<ProductionZone[]>([]);
const floorPlanOpen = ref(false);
const dimensions = ref<ProductionModelDimensions>({
  ...DEFAULT_PRODUCTION_MODEL_DIMENSIONS
});
const snapshot = ref<ProductionModelSnapshot | null>(null);
const selectedId = ref<string | null>(null);
const placing = ref<ProductionStation | null>(null);
const editing = ref(false);
const addEquipmentOpen = ref(false);
const placementPoint = ref<GridPoint | null>(null);
const cancelConfirmOpen = ref(false);
const loading = ref(true);
const saving = ref(false);
const autoPlacing = ref(false);
let autoPlacementRequestId = 0;
const layoutError = ref('');
let layoutTimer: ReturnType<typeof setTimeout> | undefined;
let activityTimer: ReturnType<typeof setInterval> | undefined;
const now = ref(Date.now());
let disposed = false;
const dirty = computed(
  () =>
    Boolean(snapshot.value) &&
    (JSON.stringify(stations.value) !==
      JSON.stringify(snapshot.value.layout.stations) ||
      JSON.stringify(walls.value) !==
        JSON.stringify(snapshot.value.layout.walls ?? []) ||
      JSON.stringify(zones.value) !==
        JSON.stringify(snapshot.value.layout.zones ?? []) ||
      dimensions.value.columns !==
        (snapshot.value.layout.columns ??
          DEFAULT_PRODUCTION_MODEL_DIMENSIONS.columns) ||
      dimensions.value.rows !==
        (snapshot.value.layout.rows ??
          DEFAULT_PRODUCTION_MODEL_DIMENSIONS.rows))
);
const {
  equipment,
  operations,
  catalogsLoading,
  catalogsError,
  queues
} = useProductionModelData({ stations, canViewTasks });

const activities = computed(() =>
  Object.fromEntries(
    stations.value.map(station => [
      station.id,
      getStationActivity(
        station,
        queues.value[station.id],
        canViewTasks.value,
        now.value
      )
    ])
  )
);
const placedEquipment = computed(() =>
  stations.value.flatMap(station =>
    station.equipmentId === null ? [] : [{ id: station.equipmentId }]
  )
);

/** Актуальные имя и превью читаются из карточки; универсальное превью уточняется по её операциям. */
const displayStation = (station: ProductionStation): ProductionStation => {
  const item = equipment.value.find(item => item.id === station.equipmentId);

  if (!item) return station;

  const linkedNames = operations.value
    .filter(operation =>
      operation.equipments?.some(link => link.id === item.id)
    )
    .map(operation => operation.name);

  return {
    ...station,
    name: item.name,
    kind: resolveEquipmentPreview(
      'previewKind' in item ? item.previewKind : station.kind,
      linkedNames
    )
  };
};

/** Восстанавливает одновременно оборудование и размеры, включая старые карты без этих полей. */
const restoreLayout = (layout: ProductionModelLayout): void => {
  // Снимок в ref является Vue-прокси: восстанавливаем чистые JSON-данные, не сам прокси.
  stations.value = JSON.parse(JSON.stringify(layout.stations));
  walls.value = (layout.walls ?? []).map(wall => ({ ...wall }));
  zones.value = (layout.zones ?? []).map(zone => ({ ...zone }));
  dimensions.value = {
    columns: layout.columns ?? DEFAULT_PRODUCTION_MODEL_DIMENSIONS.columns,
    rows: layout.rows ?? DEFAULT_PRODUCTION_MODEL_DIMENSIONS.rows
  };
};

/** Редактор меняет только общий черновик и проходит ту же проверку, что сервер. */
const updateArchitecture = (plan: FloorPlanArchitecture): void => {
  if (
    !editing.value ||
    !canEdit.value ||
    saving.value ||
    loading.value ||
    autoPlacing.value
  )
    return;

  const result = ProductionModelLayoutSchema.safeParse({
    version: 1,
    ...dimensions.value,
    stations: stations.value,
    ...plan
  });
  if (!result.success) {
    showMessage('', result.error.issues[0].message, 'w');
    return;
  }

  walls.value = plan.walls;
  zones.value = plan.zones;
};

/** Добавляет четыре ряда выбранного края в черновик; публикация — только кнопкой сохранения. */
const expandField = (axis: keyof ProductionModelDimensions): void => {
  if (
    !canEdit.value ||
    !editing.value ||
    saving.value ||
    loading.value ||
    autoPlacing.value ||
    addEquipmentOpen.value ||
    placing.value
  )
    return;

  dimensions.value = {
    ...dimensions.value,
    [axis]: Math.min(
      PRODUCTION_MODEL_MAX_SIZE,
      dimensions.value[axis] + PRODUCTION_MODEL_EXPANSION_STEP
    )
  };
};

const displayStations = computed(() => stations.value.map(displayStation));
const displayPlacing = computed(() =>
  placing.value ? displayStation(placing.value) : null
);

/** Берёт названия из связей справочника, не угадывая операцию по виду станка или ПЗ. */
const operationLabel = (station: ProductionStation): string => {
  const linked = operations.value.filter(operation =>
    station.equipmentId !== null
      ? operation.equipments?.some(item => item.id === station.equipmentId)
      : operation.id === station.operationTypeId
  );
  const names = [...new Set(linked.map(operation => operation.name))];

  if (names.length) return names.join(' / ');
  if (catalogsLoading.value) return 'Загрузка…';
  if (catalogsError.value) return 'Операция недоступна';

  return 'Операция не указана';
};

const operationLabels = computed<Record<string, string>>(() =>
  Object.fromEntries(
    stations.value.map(station => [station.id, operationLabel(station)])
  )
);

/** Отмена или смена редактора не позволяет позднему ответу изменить новый черновик. */
const cancelAutoPlacement = (): void => {
  autoPlacementRequestId += 1;
  autoPlacing.value = false;
};

/** Одним штатным запросом получает активное оборудование и дополняет только локальный черновик. */
const autoPlaceEquipment = async (): Promise<void> => {
  if (
    !editing.value ||
    !canEdit.value ||
    !canViewTasks.value ||
    !snapshot.value ||
    saving.value ||
    loading.value ||
    autoPlacing.value ||
    catalogsLoading.value ||
    catalogsError.value ||
    addEquipmentOpen.value ||
    placing.value
  )
    return;

  autoPlacing.value = true;
  const requestId = ++autoPlacementRequestId;

  try {
    // Тот же источник, что у «ПЗ по оборудованию»: без фильтра операции или текущей даты.
    const response = await productionTasks.fetchTasksForAllEquipment();

    if (
      disposed ||
      requestId !== autoPlacementRequestId ||
      !editing.value ||
      !canEdit.value ||
      !canViewTasks.value
    )
      return;

    if (!Array.isArray(response?.unicalEquipmentsArray))
      throw new Error('Не получен список активного оборудования');

    const activeIds = response.unicalEquipmentsArray.map(
      item => item.equipmentId
    );
    const result = placeActiveEquipment(
      activeIds,
      equipment.value,
      stations.value,
      dimensions.value,
      walls.value
    );

    if (result.addedStations.length) {
      stations.value = result.stations;
      dimensions.value = result.dimensions;
    }

    const messages = [
      `Добавлено оборудования: ${result.addedStations.length}. Уже на карте: ${result.alreadyPlaced}.`
    ];

    if (result.unplacedEquipmentIds.length)
      messages.push(`Не хватило места: ${result.unplacedEquipmentIds.length}.`);

    if (result.unavailableEquipmentIds.length)
      messages.push(
        `Недоступно в базе оборудования: ${result.unavailableEquipmentIds.length}.`
      );

    if (!activeIds.length)
      messages.splice(
        0,
        1,
        'Нет оборудования с активными производственными заданиями.'
      );

    if (result.addedStations.length)
      messages.push('Нажмите «Сохранить», чтобы обновить общую карту.');

    showMessage(
      '',
      messages.join(' '),
      result.unplacedEquipmentIds.length ||
        result.unavailableEquipmentIds.length
        ? 'w'
        : result.addedStations.length
          ? 's'
          : 'i'
    );
  } catch {
    if (!disposed && requestId === autoPlacementRequestId)
      showMessage(
        '',
        'Не удалось получить оборудование с активными ПЗ. Планировка не изменена. Повторите запрос.',
        'e'
      );
  } finally {
    if (requestId === autoPlacementRequestId) autoPlacing.value = false;
  }
};

/** Запоминает выбранную свободную область; открытие базы ещё не меняет карту. */
const openEquipmentPicker = (point: GridPoint): void => {
  if (
    !canEdit.value ||
    !editing.value ||
    saving.value ||
    loading.value ||
    autoPlacing.value ||
    addEquipmentOpen.value ||
    stations.value.length >= MAX_PRODUCTION_STATIONS ||
    !canPlaceStation(
      { ...equipmentPlacementDefaults, ...point },
      stations.value,
      dimensions.value,
      walls.value
    )
  )
    return;

  placementPoint.value = { x: point.x, y: point.y };
  addEquipmentOpen.value = true;
};

/** Закрытие выбора не добавляет оборудование и не оставляет старую целевую область. */
const closeEquipmentPicker = (): void => {
  addEquipmentOpen.value = false;
  placementPoint.value = null;
};

/** Загрузка не подменяет черновик без явного согласия пользователя. */
const reloadLayout = async (): Promise<void> => {
  if (
    saving.value ||
    (dirty.value &&
      !window.confirm(
        'Загрузить общую версию? Неопубликованные изменения будут отменены.'
      ))
  )
    return;

  cancelAutoPlacement();
  loading.value = true;
  layoutError.value = '';

  try {
    const result = await fetchProductionModel();
    snapshot.value = result;
    restoreLayout(result.layout);
    selectedId.value = null;
    placing.value = null;
  } catch {
    layoutError.value =
      'Не удалось загрузить общую планировку. Проверьте соединение и повторите запрос.';
  } finally {
    loading.value = false;
  }
};

/** Не теряет черновик при отказе сервера или конфликте ревизий. */
const save = async (): Promise<void> => {
  if (!snapshot.value || saving.value || autoPlacing.value || !canEdit.value)
    return;

  const result = ProductionModelLayoutSchema.safeParse({
    version: 1,
    ...dimensions.value,
    stations: stations.value,
    walls: walls.value,
    zones: zones.value
  });
  if (!result.success) {
    showMessage('', result.error.issues[0].message, 'w');
    return;
  }

  saving.value = true;
  layoutError.value = '';

  try {
    const saved = await saveProductionModel({
      revision: snapshot.value.revision,
      layout: result.data
    });
    snapshot.value = saved;
    restoreLayout(saved.layout);
    editing.value = false;
    placing.value = null;
    showMessage('', 'Общая планировка сохранена', 's');
  } catch (error) {
    layoutError.value = isConflictError(error)
      ? 'Коллега уже сохранил новую версию карты. Ваш черновик не потерян. Загрузите общую версию перед дальнейшим редактированием.'
      : 'Сохранение не выполнено. Проверьте соединение, права и привязки к справочникам. Ваш черновик оставлен на экране; загрузка с сервера отменит его.';
  } finally {
    saving.value = false;
  }
};

/** Размещает существующее оборудование, не создавая и не меняя его карточку. */
const chooseEquipment = (item: ModelEquipment): void => {
  if (
    !addEquipmentOpen.value ||
    !canEdit.value ||
    !editing.value ||
    saving.value ||
    loading.value ||
    autoPlacing.value ||
    stations.value.length >= MAX_PRODUCTION_STATIONS ||
    !item?.id ||
    !item.name?.trim() ||
    item.ban
  )
    return;

  if (stations.value.some(station => station.equipmentId === item.id)) {
    showMessage('', 'Это оборудование уже размещено на карте.', 'w');
    return;
  }

  const station = createEquipmentStation(item);
  if (!station) return;

  equipment.value = [
    ...equipment.value.filter(existing => existing.id !== item.id),
    item
  ];

  addEquipmentOpen.value = false;
  placing.value = station;

  // Используем прежнюю проверку и добавление в черновик, теперь в заранее выбранную область.
  if (placementPoint.value) placeStation(placementPoint.value);
  placementPoint.value = null;
};

/** Проверяет свободные ячейки до добавления в локальный черновик. */
const placeStation = (point: GridPoint): void => {
  if (
    !placing.value ||
    !editing.value ||
    !canEdit.value ||
    saving.value ||
    loading.value ||
    autoPlacing.value ||
    stations.value.length >= MAX_PRODUCTION_STATIONS
  )
    return;

  const candidate = { ...placing.value, ...point };
  if (
    !canPlaceStation(candidate, stations.value, dimensions.value, walls.value)
  ) {
    showMessage(
      '',
      'Место не помещается: выберите свободные ячейки внутри цеха.',
      'w'
    );
    return;
  }

  stations.value = [...stations.value, candidate];
  selectedId.value = candidate.id;
  placing.value = null;
};

/** Выбор или его сброс меняет только активный станок, не затрагивая планировку. */
const selectStation = (id: string | null): void => {
  selectedId.value = id;
  placing.value = null;
};

/** Проверяет перенос мышью, не меняя сохранённые параметры места. */
const updateStation = (
  id: string,
  patch: Partial<ProductionStation>
): boolean => {
  if (!editing.value || saving.value || autoPlacing.value) return false;

  const previous = stations.value.find(station => station.id === id);
  if (!previous) return false;

  const candidate = { ...previous, ...patch };
  if (
    !canPlaceStation(
      candidate,
      stations.value,
      dimensions.value,
      walls.value
    ) ||
    candidate.width < 1 ||
    candidate.width > 4 ||
    candidate.depth < 1 ||
    candidate.depth > 4 ||
    !Number.isInteger(candidate.width) ||
    !Number.isInteger(candidate.depth)
  ) {
    showMessage(
      '',
      'Недопустимый размер или пересечение рабочих мест. Изменение отменено.',
      'w'
    );
    return false;
  }

  stations.value = stations.value.map(station =>
    station.id === id ? candidate : station
  );

  return true;
};

/** Изменяет координаты без изменения производственных назначений. */
const moveStation = (id: string, point: GridPoint): void => {
  updateStation(id, point);
};

/** Поворот меняет только ориентацию на карте и проходит общую проверку пересечений. */
const rotateStation = (id: string): void => {
  if (!canEdit.value || loading.value) return;

  const station = stations.value.find(item => item.id === id);
  if (!station) return;

  if (updateStation(id, { rotation: station.rotation === 0 ? 90 : 0 })) {
    selectedId.value = id;
  }
};

/** Убирает объект из черновика; оборудование, связи и задания в базе не удаляются. */
const removeStation = (id: string): void => {
  if (
    !canEdit.value ||
    !editing.value ||
    saving.value ||
    loading.value ||
    autoPlacing.value
  )
    return;

  stations.value = stations.value.filter(station => station.id !== id);
  if (selectedId.value === id) selectedId.value = null;
};

/** Штатное подтверждение не зависит от блокирующего браузерного window.confirm. */
const cancelEditing = (event: MouseEvent | KeyboardEvent): void => {
  if (event.type === 'keyup' || saving.value) return;

  cancelAutoPlacement();

  if (dirty.value) {
    cancelConfirmOpen.value = true;
    return;
  }

  discardEditing();
};

/** После подтверждения восстанавливает снимок без сохранения или иных серверных записей. */
const discardEditing = (): void => {
  if (saving.value) return;

  cancelAutoPlacement();
  restoreLayout(snapshot.value?.layout ?? { version: 1, stations: [] });
  editing.value = false;
  placing.value = null;
  selectedId.value = null;
  cancelConfirmOpen.value = false;
  closeEquipmentPicker();
  layoutError.value = '';
};

/** Защищает общий несохранённый черновик при обновлении или закрытии вкладки. */
const beforeUnload = (event: BeforeUnloadEvent): void => {
  if (!dirty.value) return;

  event.preventDefault();
  event.returnValue = '';
};

onBeforeRouteLeave(
  () => !dirty.value || window.confirm('Выйти без сохранения планировки?')
);
/** Подхватывает опубликованные коллегами версии, не трогая открытый редактор. */
const syncSharedLayout = async (): Promise<void> => {
  if (disposed) return;

  try {
    if (
      !document.hidden &&
      !editing.value &&
      !dirty.value &&
      !loading.value &&
      !saving.value
    ) {
      const result = await fetchProductionModel();
      if (
        !disposed &&
        !editing.value &&
        !dirty.value &&
        !loading.value &&
        result.revision !== snapshot.value?.revision
      ) {
        snapshot.value = result;
        restoreLayout(result.layout);
        if (!stations.value.some(station => station.id === selectedId.value))
          selectedId.value = null;
      }
    }
  } catch {
    // Не заменяем доступный снимок пустой картой при временном отказе сети.
  } finally {
    if (!disposed)
      layoutTimer = setTimeout(() => void syncSharedLayout(), 60000);
  }
};

onMounted(() => {
  void reloadLayout();
  // Смена планового интервала не ждёт следующего ответа сервера.
  activityTimer = setInterval(() => {
    now.value = Date.now();
  }, 15000);
  layoutTimer = setTimeout(() => void syncSharedLayout(), 60000);
  window.addEventListener('beforeunload', beforeUnload);
});
onUnmounted(() => {
  disposed = true;
  cancelAutoPlacement();
  clearTimeout(layoutTimer);
  clearInterval(activityTimer);
  window.removeEventListener('beforeunload', beforeUnload);
});
</script>

<style scoped>
.production-model-equipment-picker :deep(.modal-yui-kit__modal-content) {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.production-model-equipment-picker :deep(.tables) {
  width: 100%;
  min-width: 0;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.production-model-equipment-picker :deep(.base-pagination-table) {
  min-width: 0;
}
.production-model {
  color: var(--text-primary);
}
.model-tools {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}
.model-tools + .model-workspace :deep(.factory-canvas) {
  height: calc(100dvh - 258px);
}
.model-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 10px;
  flex-wrap: wrap;
}
/* Белый фон отмены только в обычном состоянии; нажатие/блокировка остаются штатными. */
.cancel-editing-button:not(:disabled):not(:active):not(.active) {
  background-color: var(--surface-overlay);
}
.model-workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}
.notice {
  font-size: 12px;
  line-height: 1.5;
  padding: 12px 16px;
  margin: 10px 0;
  border: 1px solid var(--border-hover);
  border-radius: 8px;
  background: var(--surface-brand);
}
.notice button {
  color: var(--text-link);
  text-decoration: underline;
  background: none;
  border: none;
  cursor: pointer;
  margin-left: 8px;
  font-size: inherit;
}
button:focus-visible {
  outline: 2px solid var(--text-link);
  outline-offset: 2px;
}
button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
