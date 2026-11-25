<template>
  <section class="widget-dashboard">
    <slot name="toolbar" :add-widget="addWidget">
      <WidgetAddDropdown :widgets="widgets" :layout="layout" @add="addWidget" />
    </slot>
    <p v-if="!layout.length">
      Нет активных графиков. Добавьте их через выпадающий список.
    </p>
    <WidgetGrid
      class="widget-dashboard__grid"
      :layout="layout"
      :minimum-size="minimumSize"
      @update:layout="value => emit('update:layout', value)"
    >
      <template #default="{ item }">
        <div class="widget-dashboard__widget">
          <div class="sensor-dashboard__header">
            <div class="sensor-dashboard__title">
              <slot
                name="title"
                :label="widgets.find(widget => widget.id === item.i)?.label"
              >
                <strong>{{
                  widgets.find(widget => widget.id === item.i)?.label
                }}</strong>
              </slot>
            </div>
            <YIcon
              class="sensor-dashboard__move"
              :name="IconNameEnum.move"
              :height="18"
              :width="18"
            />
            <button
              class="sensor-dashboard__interactive"
              type="button"
              :aria-label="`Убрать ${widgets.find(widget => widget.id === item.i)?.label}`"
              @click.stop="removeWidget(item.i)"
            >
              <YIcon
                :name="IconNameEnum.deleteSmall"
                :height="24"
                :width="24"
              />
            </button>
          </div>
          <div class="widget-dashboard__content"><slot :id="item.i" /></div>
        </div>
      </template>
    </WidgetGrid>
  </section>
</template>
<script setup lang="ts">
import { Icon as YIcon, IconNameEnum } from '@pksep/yui';
import WidgetGrid from './WidgetGrid.vue';
import WidgetAddDropdown from './WidgetAddDropdown.vue';
import { findWidgetPosition } from './layout';
import type {
  WidgetDashboardProps,
  WidgetLayoutItem
} from './interface/widgets';

const props = defineProps<WidgetDashboardProps>();
const emit = defineEmits<{
  (event: 'update:layout', value: WidgetLayoutItem[]): void;
}>();

/** Повторно использует поиск свободного места из SmartPress. */
function addWidget(id: string): void {
  const widget = props.widgets.find(widget => widget.id === id);
  if (!widget || props.layout.some(item => item.i === widget.id)) return;
  const position = findWidgetPosition(props.layout, widget.w, widget.h);
  emit('update:layout', [
    ...props.layout,
    { ...position, w: widget.w, h: widget.h, i: widget.id }
  ]);
}

/** Удаляет размещение, сохраняя виджет доступным для нового добавления. */
function removeWidget(id: string): void {
  emit(
    'update:layout',
    props.layout.filter(item => item.i !== id)
  );
}

/** Использует ограничения размеров конкретного виджета. */
function minimumSize(id: string): { w: number; h: number } {
  const widget = props.widgets.find(widget => widget.id === id);

  return { w: widget?.minW || 3, h: widget?.minH || 3 };
}
</script>
<style scoped>
.widget-dashboard {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
  height: 100%;
}
.widget-dashboard__widget {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 8px;
  background: var(--surface-overlay);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
.sensor-dashboard__header {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 34px;
  padding: 6px 10px;
  cursor: grab;
  border-bottom: 1px solid var(--border-secondary);
}
.sensor-dashboard__title {
  flex: 1;
  min-width: 0;
}
.sensor-dashboard__move,
.sensor-dashboard__interactive {
  opacity: 0;
  pointer-events: none;
}
.widget-dashboard__widget:hover .sensor-dashboard__move,
.widget-dashboard__widget:hover .sensor-dashboard__interactive,
.widget-dashboard__widget:focus-within .sensor-dashboard__move,
.widget-dashboard__widget:focus-within .sensor-dashboard__interactive {
  opacity: 1;
  pointer-events: auto;
}
.sensor-dashboard__interactive {
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
}
.widget-dashboard__content {
  flex: 1;
  min-height: 0;
  padding: 8px;
}
</style>
