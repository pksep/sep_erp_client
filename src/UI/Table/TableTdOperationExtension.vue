<template>
  <YTableTd
    class="table-td-operation"
    :class="tdClass"
    :data-testid
    :style="{ height: cellHeight }"
    @mouseenter="openPreview"
  >
    <Teleport :disabled="!isExpanded" :to="previewTarget">
      <div
        v-if="isExpanded"
        class="table-td-operation__backdrop"
        :data-testid="`${dataTestid}-Backdrop`"
      />
      <div
        ref="card"
        class="table-td-operation__wrapper"
        :class="[
          tdClass,
          { 'table-td-operation__wrapper_expanded': isExpanded }
        ]"
        :data-testid="`${dataTestid}-Wrapper`"
        :style="previewStyle"
        @click="forwardPreviewClick"
        @mouseleave="closePreview"
      >
        <div class="table-td-operation__info">
          <div v-if="id" class="table-td-operation__time-wrapper">
            <YIcon
              class="table-td-operation__icon"
              height="12"
              name="time"
              width="12"
            />

            <YTooltip
              class="table-td-operation__tootlip table-td-operation__tootlip"
              hint-class="table-td-operation__hint_planed"
              :hint="tooltipPlannedTime"
              :position="positionTooltip"
            >
              <div class="table-td-operation__time">
                {{ getTimeHoursAndMinutes(Math.max(0, executionTime || 0)) }}
              </div>
            </YTooltip>
          </div>

          <div v-if="id" class="table-td-operation__tootlip_count-wrapper">
            <YTooltip
              class="table-td-operation__tootlip table-td-operation__tootlip_count"
              :hint="tootlipCount"
              :position="positionTooltip"
            >
              <div class="table-td-operation__count-ellipsis-wrapper">
                <div
                  class="table-td-operation__count"
                  :data-testid="`${dataTestid}-Wrapper-Count`"
                >
                  {{ finishedCount }}/{{ count }}
                </div>
              </div>
            </YTooltip>
          </div>
        </div>

        <div
          class="table-td-operation__name"
          :class="{ link: props.id }"
          @click="props.id && handleClickOnOperation()"
        >
          <div class="table-td-operation__name-content">
            <slot v-if="props.id"></slot>

            <template v-else> - </template>
          </div>
        </div>

        <div class="table-td-operation__bottom">
          <div
            v-if="dateExecute"
            class="table-td-operation__date"
            :class="{
              'table-td-operation__date_red':
                dateAlert.className || isNotExistTime
            }"
          >
            {{ getLocalDateAndTime(dateExecute, true) }}
          </div>

          <div class="table-td-operation__icons">
            <template v-if="id">
              <div class="table-td-operation__icon-wrapper">
                <TableTimeAttentionIcon
                  v-if="dateAlert.tooltip"
                  class="table-td-operation__tooltip"
                  :position-tooltip="positionTooltip"
                  :tooltip="dateAlert.tooltip"
                />
              </div>

              <YTooltip
                v-if="isShowMaterialInfo"
                class="table-td-operation__tootlip"
                :hint="tooltipStorage"
                :position="positionTooltip"
              >
                <div class="table-td-operation__icon-wrapper">
                  <YIcon
                    class="table-td-operation__icon"
                    height="18"
                    name="materials"
                    width="18"
                  />

                  <YIcon
                    v-if="isHasMaterial"
                    class="table-td-operation__icon table-td-operation__icon_plus"
                    height="18"
                    name="plus"
                    width="18"
                  />

                  <YIcon
                    v-else
                    class="table-td-operation__icon table-td-operation__icon_cross"
                    height="18"
                    name="cross-large"
                    width="18"
                  />
                </div>
              </YTooltip>

              <div class="table-td-operation__icon-wrapper">
                <TableIsNotExistTimeIcon
                  v-if="isNotExistTime"
                  class="table-td-operation__tooltip"
                  :position-tooltip
                />
              </div>
            </template>
          </div>

          <div v-if="id" class="table-td-operation__delays">
            <div class="table-td-operation__delays-title">Просрочка:</div>

            <div
              v-for="delay in delayItems"
              :key="delay.field"
              class="table-td-operation__delay"
              :data-testid="`${dataTestid}-Delay-${delay.field}`"
              :title="`${delay.label}: ${formatOperationDelay(delay.value)}`"
            >
              <span class="table-td-operation__delay-short">{{
                delay.shortLabel
              }}</span>
              <span class="table-td-operation__delay-label">{{
                delay.label
              }}</span>
              <span
                class="table-td-operation__delay-value"
                :class="{
                  'table-td-operation__delay-value_overdue':
                    typeof delay.value === 'number' && delay.value < 0,
                  'table-td-operation__delay-value_ready':
                    typeof delay.value === 'number' && delay.value >= 0
                }"
              >
                {{ formatOperationDelay(delay.value) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </YTableTd>
</template>

<script lang="ts">
// Все экземпляры ячейки делят один просмотр, даже в разных таблицах и диалогах.
let closeActivePreview: (() => void) | null = null;
</script>

<script setup lang="ts">
import {
  ITableTdOperationEmit,
  ITableTdOperationExtensionProps,
  ITableOperationDelayItem
} from '@/UI/Table/interface';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { getTimeHoursAndMinutes } from '@/utils/time';
import { getOperationEndAlert } from '@/utils/date/get-operation-date-alert';
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import type { CSSProperties } from 'vue';

defineOptions({
  name: 'TableTdOperation'
});

const props = withDefaults(defineProps<ITableTdOperationExtensionProps>(), {
  hoursMinutesFormat: true,
  dataTestid: 'TableTdOperation',
  isShowMaterialInfo: false,
  dateExecute: undefined,
  isHasMaterial: false,
  positionTooltip: 'bottom-left'
});

const emit = defineEmits<ITableTdOperationEmit>();

const card = ref<HTMLElement | null>(null);
const cell = ref<HTMLElement | null>(null);
const cellHeight = ref<string>();
const isExpanded = ref(false);
const previewStyle = ref<CSSProperties>({});
const previewTarget = ref<string | HTMLElement>('body');

let previewRevision = 0;

/** Показывает просрочку в чч:мм, сохраняя отсутствие значения. */
const formatOperationDelay = (minutes?: number | null): string => {
  // Отсутствие даты нельзя подменять нулевой просрочкой.
  if (typeof minutes !== 'number' || !Number.isFinite(minutes)) return '—';

  return getTimeHoursAndMinutes(minutes);
};

/** Использует просрочки операции из API без повторного расчёта дат на клиенте. */
const delayItems = computed<ITableOperationDelayItem[]>(() => [
  {
    field: 'workStartReadinessDelay',
    label: 'Готовности начала работ, чч:мм',
    shortLabel: 'Гот.',
    value: props.operationDelays?.workStartReadinessDelay
  },
  {
    field: 'calculatedStartTimeDelay',
    label: 'Расчётного начала работ, чч:мм',
    shortLabel: 'Расч.',
    value: props.operationDelays?.calculatedStartTimeDelay
  },
  {
    field: 'productionDelay',
    label: 'Изготовления, чч:мм',
    shortLabel: 'Изг.',
    value: props.operationDelays?.productionDelay
  }
]);

/** Возвращает карточку в таблицу и снимает обработчики открытого просмотра. */
const closePreview = (): void => {
  // Отменяем и незавершённое позиционирование после nextTick.
  previewRevision += 1;

  if (closeActivePreview === closePreview) closeActivePreview = null;

  // Подписки существуют только у раскрытой карточки, а не у каждой строки таблицы.
  window.removeEventListener('scroll', closePreview, true);
  window.removeEventListener('resize', closePreview, false);
  window.removeEventListener('keydown', handlePreviewKeydown, false);
  window.removeEventListener('pointermove', handlePreviewPointer, true);
  window.removeEventListener('pointerdown', handlePreviewPointer, true);
  window.removeEventListener('blur', closePreview, false);
  isExpanded.value = false;
  previewStyle.value = {};
  cellHeight.value = undefined;
};

/** Закрывает просмотр с клавиатуры, сохраняя остальные сочетания приложения. */
const handlePreviewKeydown = (event: KeyboardEvent): void => {
  // Escape позволяет убрать затемнение без перемещения указателя.
  if (event.key === 'Escape') closePreview();
};

/** Закрывает просмотр вне карточки, даже если Teleport прервал mouseleave. */
const handlePreviewPointer = (event: PointerEvent): void => {
  const target = event.target;

  // Исходная ячейка остаётся допустимой областью во время переноса карточки.
  if (
    target instanceof Node &&
    (card.value?.contains(target) || cell.value?.contains(target))
  )
    return;

  closePreview();
};

/** Раскрывает ту же карточку поверх прокручиваемой таблицы в пределах окна. */
const openPreview = async (event: MouseEvent): Promise<void> => {
  // Пустые позиции не раскрываются и не получают статусную рамку.
  if (!props.id || isEmpty.value || isExpanded.value) return;

  const target = event.currentTarget;

  if (!(target instanceof HTMLElement)) return;

  // Предыдущая карточка закрывается синхронно, не полагаясь на события мыши.
  closeActivePreview?.();
  closeActivePreview = closePreview;

  const revision = ++previewRevision;

  const rect = target.getBoundingClientRect();
  const width = Math.min(Math.max(rect.width, 310), window.innerWidth - 16);

  // Сохраняем высоту строки до переноса содержимого, включая высокий соседний контент.
  cell.value = target;
  cellHeight.value = `${rect.height}px`;
  previewTarget.value = target.closest('dialog') || 'body';
  previewStyle.value = {
    width: `${width}px`,
    left: `${Math.max(8, Math.min(rect.left + (rect.width - width) / 2, window.innerWidth - width - 8))}px`,
    top: `${Math.max(8, rect.top - 20)}px`
  };
  isExpanded.value = true;

  // Подписываемся до nextTick: Escape, прокрутка и смена окна могут прийти сразу.
  window.addEventListener('scroll', closePreview, true);
  window.addEventListener('resize', closePreview);
  window.addEventListener('keydown', handlePreviewKeydown);
  window.addEventListener('pointermove', handlePreviewPointer, {
    capture: true,
    passive: true
  });
  window.addEventListener('pointerdown', handlePreviewPointer, true);
  window.addEventListener('blur', closePreview);

  await nextTick();

  // Устаревший вызов не должен менять повторно открытую или другую карточку.
  if (revision !== previewRevision || !isExpanded.value || !card.value) return;

  // Измеряем реальный текст, чтобы карточка оставалась видна у нижнего края окна.
  const height = card.value.getBoundingClientRect().height;
  previewStyle.value.top = `${Math.max(8, Math.min(rect.top - 20, window.innerHeight - height - 8))}px`;
};

/** Сохраняет обработчики клика по td после переноса карточки через Teleport. */
const forwardPreviewClick = (event: MouseEvent): void => {
  // Клик названия уже испускает unmount-click; здесь восстанавливаем только DOM-всплытие.
  if (isExpanded.value) {
    cell.value?.dispatchEvent(new MouseEvent('click', event));
    // Убираем карточку и затемнение при переходе к подробностям операции.
    closePreview();
  }
};

// Виртуальная таблица может переиспользовать компонент для другой операции.
watch(() => props.id, closePreview);
onBeforeUnmount(closePreview);

const isStartedOperation = computed(
  () =>
    props.count > 0 &&
    props.finishedCount > 0 &&
    props.finishedCount < props.count
);

const isFinishedOperation = computed(() => props.finishedCount >= props.count);

const isQueueOperation = computed(
  () => props.finishedCount === 0 && props.count > 0
);

/** Пустой столбец может получить количество изделия без самой операции. */
const isEmpty = computed((): boolean => {
  // В табло по ПЗ count общий для строки, поэтому проверяем также id операции.
  return (
    !props.id ||
    props.count === undefined ||
    props.count === null ||
    props.count === 0
  );
});

/** Объединяет причины подкраски и текст предупреждения окончания операции. */
const dateAlert = computed(() => {
  // Начало и окончание относятся к этой операции, границы — к её соседям.
  return getOperationEndAlert(
    props.dateExecute,
    props.isCorrectDate,
    props.startTime,
    props.prevDateExecute,
    props.nextStartTime
  );
});

/** Основное время сохраняет отдельное существующее предупреждение. */
const isNotExistTime = computed(() => !props.mainTime || props.mainTime <= 0);

const tootlipCount = computed(
  () => `Сделано ${props.finishedCount || 0} из ${props.count || 0}`
);

const tooltipPlannedTime = computed<string>(() => 'Оставшееся время в чч:мм');

const tooltipStorage = computed(() => {
  if (props.isHasMaterial) return 'Материал есть на складе';
  return 'Материала недостаточно для производства';
});

const tdClass = computed(() => [
  {
    'table-td-operation_started': isStartedOperation.value,
    'table-td-operation_finished': isFinishedOperation.value,
    'table-td-operation_queue': isQueueOperation.value,
    'table-td-operation_empty': isEmpty.value
  }
]);

/** Передаёт существующее событие открытия операции её потребителю. */
const handleClickOnOperation = (): void => {
  // Идентификатор и контракт события остаются прежними.
  emit('unmount-click', props.id);
};
</script>

<style scoped>
td.table-td.table-td-operation,
td.table-yui-kit__td.table-td-operation {
  text-align: center;
  position: relative;
  vertical-align: top;
  padding: 0;
  min-width: 162px;
  /* Высота td позволяет карточке с height: 100% заполнить всю высоту строки. */
  height: var(--table-td-operation-min-height, 155px);
  min-height: var(--table-td-operation-min-height, 155px);
}

.table-td-operation__wrapper {
  --operation-border: transparent;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: 5px;
  width: 100%;
  /* Ширину задаёт td; повторный минимум вытесняет рамку за его границу. */
  min-width: 0;
  min-height: var(--table-td-operation-min-height, 155px);
  height: 100%;
  box-sizing: border-box;
  padding: 5px;
  margin: 0;
  border: 2px solid var(--operation-border);
  color: var(--text-primary);
}

.table-td-operation__count {
  font-weight: 700;
}

.table-td-operation_finished {
  --operation-border: var(--status-success);
}

.table-td-operation_started {
  --operation-border: var(--calendar-link-stroke);
}

.table-td-operation_queue {
  --operation-border: var(--calendar-orange-stroke, var(--orange-color));
}

.table-td-operation_empty {
  --operation-border: transparent;
}

.table-td-operation__backdrop {
  position: fixed;
  inset: 0;
  z-index: 18;
  background: rgb(24 32 44 / 40%);
  pointer-events: none;
}

.table-td-operation__wrapper_expanded {
  position: fixed;
  z-index: 19;
  height: auto;
  min-height: 220px;
  max-height: calc(100vh - 16px);
  padding: 10px;
  overflow: auto;
  text-align: center;
  /* Фон нужен только при раскрытии; в строке видна подсветка самой таблицы. */
  background-color: var(--table-surface);
}

.table-td-operation__wrapper_expanded .table-td-operation__info,
.table-td-operation__wrapper_expanded .table-td-operation__date {
  font-size: 14px;
}

.table-td-operation__wrapper_expanded .table-td-operation__name-content {
  display: block;
  overflow: visible;
  font-size: 16px;
}

.table-td-operation__delays {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  padding-top: 4px;
  border-top: 1px solid var(--border-table);
}

.table-td-operation__delays-title,
.table-td-operation__delay-label {
  display: none;
}

.table-td-operation__delay {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.table-td-operation__delay-short {
  font-size: 10px;
  font-weight: 600;
}

.table-td-operation__delay-value {
  font-size: 12px;
  font-weight: 600;
  overflow-wrap: normal;
  word-break: normal;
  white-space: nowrap;
}

.table-td-operation__delay-value_overdue {
  color: var(--status-errorDark);
}

.table-td-operation__delay-value_ready {
  color: var(--status-success);
}

.table-td-operation__wrapper_expanded .table-td-operation__delays {
  grid-template-columns: 1fr;
  gap: 5px;
  text-align: left;
}

.table-td-operation__wrapper_expanded .table-td-operation__delays-title,
.table-td-operation__wrapper_expanded .table-td-operation__delay-label {
  display: block;
  font-size: 14px;
  font-weight: 600;
}

.table-td-operation__wrapper_expanded .table-td-operation__delay {
  flex-direction: row;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}

.table-td-operation__wrapper_expanded .table-td-operation__delay-short {
  display: none;
}

.table-td-operation__wrapper_expanded .table-td-operation__delay-value {
  font-size: 14px;
  white-space: nowrap;
}

.table-td-operation__info {
  display: flex;
  justify-content: space-between;
  min-width: 0;
  gap: 5px;
  align-self: stretch;
  margin: 0;

  font-size: 12px;
  font-weight: 700;
}

.table-td-operation__time-wrapper {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  flex-shrink: 0;
}

.table-td-operation__tootlip_count-wrapper {
  display: block;
  min-width: 0;
  max-width: 50px;
  margin-left: auto;
  flex: 0 1 auto;
  overflow: hidden;
  text-overflow: ellipsis;
}

.table-td-operation__tootlip_count {
  display: block;
  min-width: 0;
  max-width: 100%;
}

.table-td-operation__count-ellipsis-wrapper {
  display: block;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
}

.table-td-operation__count {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
  max-width: 100%;
}

.table-td-operation__date {
  color: var(--status-success);
  font-size: 12px;
}

.table-td-operation__icons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 18px;
}

.table-td-operation__icons .table-td-operation__tooltip {
  position: static;
}

.table-td-operation__icons .table-td-operation__icon-wrapper {
  flex: 1 1 0;
}

.table-td-operation__icons .table-td-operation__icon-wrapper:first-child {
  display: flex;
  justify-content: flex-start;
}

.table-td-operation__icons .table-td-operation__icon-wrapper:last-child {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.table-td-operation__name {
  display: flex;
  align-items: center;
  align-self: stretch;
  justify-self: stretch;
  min-height: 0;
  height: 100%;
  width: 100%;
  margin: 0;
  text-align: center;
}

.table-td-operation__name-content {
  display: -webkit-box;
  width: 100%;
  min-height: 0;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  padding-bottom: 1px;

  font-size: 14px;
}

:global(.table-td-operation__hint_planed) {
  width: 246px !important;
  text-align: center;
}

:global(.table-td-operation__hint_late) {
  width: 339px !important;
  text-align: center;
}

.table-td-operation__icon_plus {
  color: var(--success-color);
}

.table-td-operation__icon_cross,
.table-td-operation__date_red {
  color: var(--status-errorDark);
}

.table-td-operation__bottom {
  display: flex;
  flex-direction: column;
  gap: 5px;
  align-self: stretch;
  margin: 0;
  text-align: center;
}

:is([data-theme='dark'], .theme-dark) .table-td-operation__name.link {
  color: var(--text-primary);
}
</style>
