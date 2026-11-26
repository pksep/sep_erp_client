<template>
  <section class="floor-plan" data-testid="ProductionModel-FloorPlan">
    <div class="floor-plan__tools">
      <YButton
        size="small"
        :disabled="disabled"
        :type="tool === 'select' ? 'primary' : 'outline'"
        @click="setTool('select')"
        >Выбрать</YButton
      >
      <YButton
        size="small"
        :disabled="disabled || walls.length >= 300"
        :type="tool === 'wall' ? 'primary' : 'outline'"
        @click="setTool('wall')"
        >Стена</YButton
      >
      <YButton
        size="small"
        :disabled="disabled || zones.length >= 100"
        :type="tool === 'zone' ? 'primary' : 'outline'"
        @click="setTool('zone')"
        >Зона</YButton
      >
      <YButton
        size="small"
        type="outline"
        :disabled="disabled || !undo.length"
        @click="travel('undo')"
        >Отменить шаг</YButton
      >
      <YButton
        size="small"
        type="outline"
        :disabled="disabled || !redo.length"
        @click="travel('redo')"
        >Повторить шаг</YButton
      >
      <YButton
        size="small"
        type="outline"
        :disabled="disabled || !selected"
        @click="removeSelected"
        >Удалить</YButton
      >
      <div aria-label="Масштаб плана" class="floor-plan__zoom">
        <YButton
          aria-label="Уменьшить масштаб плана"
          size="small"
          type="outline"
          :disabled="zoom <= 1"
          @click="zoom = Math.max(1, zoom - 0.5)"
          >−</YButton
        >
        <span>{{ Math.round(zoom * 100) }}%</span>
        <YButton
          aria-label="Увеличить масштаб плана"
          size="small"
          type="outline"
          :disabled="zoom >= 4"
          @click="zoom = Math.min(4, zoom + 0.5)"
          >+</YButton
        >
      </div>
    </div>
    <p class="floor-plan__hint">
      {{ hint }} Esc отменяет действие. Для прохода оставьте промежуток между
      стенами.
    </p>
    <div class="floor-plan__workspace">
      <div class="floor-plan__viewport">
        <svg
          ref="svg"
          aria-label="План цеха: стены и зоны"
          class="floor-plan__map"
          role="application"
          tabindex="0"
          :class="{ 'is-drawing': tool !== 'select' }"
          :style="{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }"
          :viewBox="`-1 -1 ${dimensions.columns + 2} ${dimensions.rows + 2}`"
          @keydown="keyboard"
          @lostpointercapture="gesture = null"
          @pointercancel="cancelGesture"
          @pointerdown="pointerDown"
          @pointermove="pointerMove"
          @pointerup="pointerUp"
        >
          <defs>
            <pattern
              id="production-floor-grid"
              height="1"
              patternUnits="userSpaceOnUse"
              width="1"
            >
              <path class="floor-plan__grid" d="M1 0H0V1" />
            </pattern>
          </defs>
          <rect
            class="floor-plan__floor"
            x="0"
            y="0"
            :height="dimensions.rows"
            :width="dimensions.columns"
          />
          <g
            v-for="zone in preview.zones"
            :key="zone.id"
            class="floor-plan__zone"
            role="button"
            tabindex="0"
            :aria-label="`Зона: ${zone.name}`"
            :data-zone-id="zone.id"
            @keydown.enter.stop="selectObject('zone', zone.id)"
          >
            <rect
              :fill="zone.color"
              :height="zone.depth"
              :stroke="
                selected?.id === zone.id ? 'var(--text-link)' : zone.color
              "
              :width="zone.width"
              :x="zone.x"
              :y="zone.y"
            />
            <text
              text-anchor="middle"
              :x="zone.x + zone.width / 2"
              :y="zone.y + 0.65"
            >
              {{ zone.name }}
            </text>
            <title>{{ zone.name }}</title>
          </g>
          <rect
            fill="url(#production-floor-grid)"
            pointer-events="none"
            x="0"
            y="0"
            :height="dimensions.rows"
            :width="dimensions.columns"
          />
          <g
            v-for="station in stations"
            :key="station.id"
            class="floor-plan__station"
            pointer-events="none"
          >
            <rect
              rx="0.16"
              :height="stationFootprint(station).depth - 0.16"
              :width="stationFootprint(station).width - 0.16"
              :x="station.x + 0.08"
              :y="station.y + 0.08"
            />
            <text
              text-anchor="middle"
              :x="station.x + stationFootprint(station).width / 2"
              :y="station.y + stationFootprint(station).depth / 2"
            >
              {{
                station.name.length > 9
                  ? `${station.name.slice(0, 8)}…`
                  : station.name
              }}
            </text>
            <title>{{ station.name }}</title>
          </g>
          <g
            v-for="wall in preview.walls"
            :key="wall.id"
            aria-label="Стена"
            class="floor-plan__wall"
            role="button"
            tabindex="0"
            :class="{ selected: selected?.id === wall.id }"
            :data-wall-id="wall.id"
            @keydown.enter.stop="selectObject('wall', wall.id)"
          >
            <line
              class="floor-plan__wall-hit"
              :x1="wall.x1"
              :x2="wall.x2"
              :y1="wall.y1"
              :y2="wall.y2"
            />
            <line :x1="wall.x1" :x2="wall.x2" :y1="wall.y1" :y2="wall.y2" />
          </g>
          <circle
            v-if="start"
            fill="var(--text-link)"
            pointer-events="none"
            r="0.16"
            :cx="start.x"
            :cy="start.y"
          />
        </svg>
      </div>
      <aside class="floor-plan__properties">
        <template v-if="selectedZone">
          <label for="floor-zone-name">Название зоны</label>
          <div @focusout="finishZoneName" @keydown.enter="finishZoneName">
            <YInput
              v-model="zoneName"
              aria-label="Название зоны"
              input-id="floor-zone-name"
              :disabled="disabled"
              :maxlength="80"
            />
          </div>
          <label class="floor-plan__color"
            >Цвет зоны
            <input
              aria-label="Цвет зоны"
              type="color"
              :disabled="disabled"
              :value="selectedZone.color"
              @change="recolorZone"
          /></label>
        </template>
        <template v-else-if="selected?.kind === 'wall'">
          <span>Стена</span>
          <p>Перетащите стену на новое место или удалите выбранный отрезок.</p>
        </template>
        <span v-else>Выберите стену или зону на плане.</span>
        <div
          v-if="zones.length"
          aria-label="Зоны цеха"
          class="floor-plan__zones"
        >
          <YButton
            v-for="zone in zones"
            :key="zone.id"
            size="small"
            :disabled="disabled"
            :type="selected?.id === zone.id ? 'primary' : 'outline'"
            @click="selectObject('zone', zone.id)"
            >{{ zone.name }}</YButton
          >
        </div>
      </aside>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { v4 as uuid } from 'uuid';
import {
  ProductionModelLayoutSchema,
  stationFootprint
} from '@pksep/zod-shared/dist/production-model';
import { showMessage } from '@/utils/helpers/show-message';
import { moveFloorObject, wallBetween, zoneBetween } from '../floor-plan';
import type { GridPoint } from '../interface';
import type {
  FloorPlanArchitecture,
  FloorPlanGesture,
  FloorPlanProps,
  FloorPlanSelection,
  FloorPlanTool
} from '../interface/floor-plan';

const props = defineProps<FloorPlanProps>();
const emit = defineEmits<{
  (event: 'change', value: FloorPlanArchitecture): void;
}>();
const svg = ref<SVGSVGElement | null>(null);
const tool = ref<FloorPlanTool>('select');
const zoom = ref(1);
const selected = ref<FloorPlanSelection | null>(null);
const gesture = ref<FloorPlanGesture | null>(null);
const start = ref<GridPoint | null>(null);
const cursor = ref<GridPoint | null>(null);
const draftId = ref(uuid());
const undo = ref<FloorPlanArchitecture[]>([]);
const redo = ref<FloorPlanArchitecture[]>([]);
const current = computed(
  (): FloorPlanArchitecture => ({ walls: props.walls, zones: props.zones })
);
const selectedZone = computed(() =>
  selected.value?.kind === 'zone'
    ? props.zones.find(zone => zone.id === selected.value?.id)
    : undefined
);
const zoneName = ref('');
watch(selectedZone, zone => {
  zoneName.value = zone?.name ?? '';
});

/** Пустое название при редактировании допустимо; при завершении возвращается прежнее. */
const finishZoneName = (): void => {
  if (zoneName.value.trim()) renameZone(zoneName.value.trim());
  else zoneName.value = selectedZone.value?.name ?? '';
};
const hint = computed(() =>
  tool.value === 'wall'
    ? 'Проведите стену мышью или нажмите на начало и конец отрезка.'
    : tool.value === 'zone'
      ? 'Выделите зону мышью или нажмите на два противоположных угла.'
      : 'Выберите объект. Перетащите его, чтобы изменить расположение.'
);

/** Снимок истории не связан с реактивным черновиком или серверной версией. */
const clonePlan = (plan: FloorPlanArchitecture): FloorPlanArchitecture => ({
  walls: plan.walls.map(wall => ({ ...wall })),
  zones: plan.zones.map(zone => ({ ...zone }))
});

/** Предпросмотр использует те же координаты, которые попадут на сохранение. */
const proposed = (end: GridPoint): FloorPlanArchitecture => {
  if (gesture.value?.selection) {
    return moveFloorObject(current.value, gesture.value.selection, {
      x: end.x - gesture.value.start.x,
      y: end.y - gesture.value.start.y
    });
  }

  if (!start.value) return current.value;

  return tool.value === 'wall'
    ? {
        ...current.value,
        walls: [...props.walls, wallBetween(draftId.value, start.value, end)]
      }
    : {
        ...current.value,
        zones: [...props.zones, zoneBetween(draftId.value, start.value, end)]
      };
};

const preview = computed(
  (): FloorPlanArchitecture =>
    cursor.value && (start.value || gesture.value?.selection)
      ? proposed(cursor.value)
      : current.value
);

/** Проверяет общую схему до изменения черновика; ошибка показывается штатным уведомлением. */
const valid = (plan: FloorPlanArchitecture): boolean => {
  const result = ProductionModelLayoutSchema.safeParse({
    version: 1,
    ...props.dimensions,
    stations: props.stations,
    ...plan
  });
  if (!result.success) showMessage('', result.error.issues[0].message, 'w');

  return result.success;
};

/** Только корректное изменение становится отдельным отменяемым шагом. */
const commit = (plan: FloorPlanArchitecture): boolean => {
  if (
    props.disabled ||
    JSON.stringify(plan) === JSON.stringify(current.value) ||
    !valid(plan)
  )
    return false;

  undo.value = [...undo.value.slice(-49), clonePlan(current.value)];
  redo.value = [];
  emit('change', plan);

  return true;
};

/** Смена инструмента отменяет незавершённую линию, не удаляя готовые объекты. */
const setTool = (value: FloorPlanTool): void => {
  cancelGesture();
  tool.value = value;
  selected.value = null;
};

/** Выбор из списка или с клавиатуры использует тот же объект, что на плане. */
const selectObject = (kind: FloorPlanSelection['kind'], id: string): void => {
  if (props.disabled) return;

  setTool('select');
  selected.value = { kind, id };
};

/** Преобразует координаты указателя с учётом SVG-масштаба и привязки к узлам сетки. */
const pointAt = (event: PointerEvent): GridPoint | null => {
  const matrix = svg.value?.getScreenCTM();
  if (!matrix) return null;

  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
    matrix.inverse()
  );

  return {
    x: Math.max(0, Math.min(props.dimensions.columns, Math.round(point.x))),
    y: Math.max(0, Math.min(props.dimensions.rows, Math.round(point.y)))
  };
};

/** Стартует перенос выбранного объекта либо первый угол новой фигуры. */
const pointerDown = (event: PointerEvent): void => {
  if (props.disabled || event.button !== 0) return;

  const point = pointAt(event);
  if (!point) return;

  const target =
    event.target instanceof Element
      ? event.target.closest('[data-wall-id], [data-zone-id]')
      : null;
  if (tool.value === 'select') {
    const wallId = target?.getAttribute('data-wall-id');
    const zoneId = target?.getAttribute('data-zone-id');
    selected.value = wallId
      ? { kind: 'wall', id: wallId }
      : zoneId
        ? { kind: 'zone', id: zoneId }
        : null;
  } else if (!start.value) {
    start.value = point;
    draftId.value = uuid();
  }

  gesture.value = {
    pointerId: event.pointerId,
    start: point,
    end: point,
    selection: tool.value === 'select' ? selected.value : null
  };
  cursor.value = point;
  svg.value?.setPointerCapture(event.pointerId);
  svg.value?.focus({ preventScroll: true });
};

/** Движение меняет только предпросмотр до отпускания указателя. */
const pointerMove = (event: PointerEvent): void => {
  if (props.disabled || (!gesture.value && !start.value)) return;

  cursor.value = pointAt(event);
};

/** Поддерживает и протягивание, и выбор начала/конца двумя нажатиями. */
const pointerUp = (event: PointerEvent): void => {
  if (!gesture.value || props.disabled) return;

  const point = pointAt(event);
  if (!point) {
    cancelGesture();
    return;
  }

  if (tool.value === 'select') {
    if (gesture.value.selection) commit(proposed(point));
  } else if (
    start.value &&
    (start.value.x !== point.x || start.value.y !== point.y)
  ) {
    const plan = proposed(point);
    const kind = tool.value;
    const accepted = commit(plan);
    if (kind === 'zone' && accepted) {
      selected.value = { kind: 'zone', id: draftId.value };
      tool.value = 'select';
    }
    start.value = null;
  }

  gesture.value = null;
  svg.value?.releasePointerCapture(event.pointerId);
  cursor.value = null;
};

/** Отменяет только текущий жест; уже сделанные изменения сохраняются в черновике. */
const cancelGesture = (): void => {
  const pointerId = gesture.value?.pointerId;
  gesture.value = null;
  start.value = null;
  cursor.value = null;
  if (pointerId !== undefined && svg.value?.hasPointerCapture(pointerId))
    svg.value.releasePointerCapture(pointerId);
};

/** Удаляет выбранную стену или зону, не затрагивая находящееся внутри оборудование. */
const removeSelected = (): void => {
  if (!selected.value) return;

  commit({
    walls: props.walls.filter(wall => wall.id !== selected.value?.id),
    zones: props.zones.filter(zone => zone.id !== selected.value?.id)
  });
  selected.value = null;
};

/** Название обновляется как атрибут зоны, без создания справочника или назначения ПЗ. */
const renameZone = (name: string): void => {
  if (!selectedZone.value || !name.trim()) return;

  commit({
    ...current.value,
    zones: props.zones.map(zone =>
      zone.id === selectedZone.value?.id
        ? { ...zone, name: name.slice(0, 80) }
        : zone
    )
  });
};

/** Стандартный выбор цвета меняет только оформление выбранного участка. */
const recolorZone = (event: Event): void => {
  if (!(event.target instanceof HTMLInputElement) || !selectedZone.value)
    return;

  const color = event.target.value;
  commit({
    ...current.value,
    zones: props.zones.map(zone =>
      zone.id === selectedZone.value?.id ? { ...zone, color } : zone
    )
  });
};

/** Возвращает шаг, только если он совместим с текущим расположением оборудования. */
const travel = (direction: 'undo' | 'redo'): void => {
  if (props.disabled) return;

  cancelGesture();
  const source = direction === 'undo' ? undo : redo;
  const target = direction === 'undo' ? redo : undo;
  const plan = source.value.at(-1);
  if (!plan || !valid(plan)) return;

  source.value = source.value.slice(0, -1);
  target.value = [...target.value, clonePlan(current.value)];
  emit('change', clonePlan(plan));
  selected.value = null;
};

/** Клавиши карты не перехватывают ввод в полях названия и цвета. */
const keyboard = (event: KeyboardEvent): void => {
  if (event.key === 'Escape') cancelGesture();
  if (event.key === 'Delete' || event.key === 'Backspace') {
    event.preventDefault();
    removeSelected();
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    travel(event.shiftKey ? 'redo' : 'undo');
  }
};
</script>

<style scoped>
.floor-plan {
  display: flex;
  flex-direction: column;
  height: calc(100dvh - 270px);
  min-height: 400px;
  color: var(--text-primary);
}
.floor-plan__tools {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.floor-plan__zoom {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
.floor-plan__hint {
  color: var(--text-secondary);
  margin: 10px 0;
}
.floor-plan__workspace {
  display: flex;
  gap: 16px;
  flex: 1;
  min-height: 0;
}
.floor-plan__viewport {
  flex: 1;
  min-width: 0;
  overflow: auto;
}
.floor-plan__map {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 300px;
  touch-action: none;
  user-select: none;
  outline: none;
}
.floor-plan__map.is-drawing {
  cursor: crosshair;
}
.floor-plan__floor {
  fill: var(--surface-overlay);
  stroke: var(--border-table);
  stroke-width: 0.06;
}
.floor-plan__grid {
  fill: none;
  stroke: var(--border-table);
  stroke-width: 1;
  vector-effect: non-scaling-stroke;
}
.floor-plan__zone rect {
  fill-opacity: 0.22;
  stroke-width: 0.08;
}
.floor-plan__zone text {
  font-size: 0.85px;
  font-family: inherit;
  fill: var(--text-primary);
  pointer-events: none;
}
.floor-plan__station rect {
  fill: var(--surface-brand);
  stroke: var(--text-link);
  stroke-width: 0.04;
}
.floor-plan__station text {
  font-size: 0.55px;
  font-family: inherit;
  fill: var(--text-primary);
}
.floor-plan__wall {
  cursor: move;
  stroke: var(--text-secondary);
  stroke-width: 0.18;
  stroke-linecap: square;
}
.floor-plan__wall.selected {
  stroke: var(--text-link);
}
.floor-plan__wall .floor-plan__wall-hit {
  stroke: transparent;
  stroke-width: 0.6;
}
.floor-plan__zone {
  cursor: move;
}
.floor-plan__zone:focus-visible rect,
.floor-plan__wall:focus-visible {
  stroke: var(--text-link);
  outline: none;
}
.floor-plan__properties {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 220px;
  flex-shrink: 0;
  overflow: auto;
}
.floor-plan__properties p {
  color: var(--text-secondary);
}
.floor-plan__color {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.floor-plan__color input {
  width: 40px;
  height: 32px;
  border: 1px solid var(--border-table);
  background: var(--surface-overlay);
  cursor: pointer;
}
.floor-plan__zones {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
@media (max-width: 900px) {
  .floor-plan__workspace {
    flex-direction: column;
  }
  .floor-plan__properties {
    width: auto;
    max-height: 160px;
  }
  .floor-plan__zones {
    flex-direction: row;
    flex-wrap: wrap;
  }
}
</style>
