<template>
  <div
    ref="gridRef"
    class="calendar-grid"
    :class="{ 'calendar-grid--day': viewMode === 'day' }"
    :style="gridStyle"
  >
    <div class="calendar-grid__corner" />
    <div
      v-for="day in visibleDays"
      :key="day.toISOString()"
      class="calendar-grid__day-head"
      :class="{ today: isToday(day) }"
    >
      <div class="calendar-grid__day-head-date">
        <span>{{ weekdayLabel(day) }}</span>
        <strong>{{ day.getDate() }}</strong>
      </div>
      <div v-if="marksForDay(day).length" class="calendar-grid__day-marks">
        <button
          v-for="mark in marksForDay(day)"
          :key="mark.id"
          class="calendar-grid__day-mark"
          type="button"
          :class="`calendar-grid__day-mark--${mark.markType}`"
          @click="emit('open-event', mark)"
        >
          {{ mark.title }}
        </button>
      </div>
    </div>

    <div class="calendar-grid__times">
      <div v-for="slot in timeSlots" :key="slot" class="calendar-grid__time">
        {{ slot }}
      </div>
    </div>

    <div
      v-for="day in visibleDays"
      :key="`body-${day.toISOString()}`"
      class="calendar-grid__day"
      :class="{ today: isToday(day) }"
    >
      <div v-for="slot in timeSlots" :key="slot" class="calendar-grid__line" />
      <div
        v-if="isToday(day)"
        class="calendar-grid__now"
        :style="currentTimeStyle"
      />
      <YTooltip
        v-for="item in eventLayoutsForDay(day)"
        :key="item.event.id"
        class="calendar-event-tooltip calendar-event-tooltip--grid"
        hint-class="calendar-event-tooltip__hint"
        position="top-center"
        size="small"
        type="black"
        :class="{ 'calendar-event-tooltip--stacked': item.stacked }"
        :data-testid="`CalendarPage-EventTooltip-${item.event.id}`"
        :hint="item.event.title"
        :hint-gap="0"
        :style="item.style"
      >
        <button
          class="calendar-event"
          :class="[
            `calendar-event--${item.event.type}`,
            { 'calendar-event--stacked': item.stacked }
          ]"
          @click="emit('open-event', item.event)"
        >
          <span>{{ formatEventTime(item.event) }}</span>
          <strong>{{ item.event.title }}</strong>
          <small>{{ participantLabel(item.event) }}</small>
        </button>
      </YTooltip>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type {
  ICalendarTimeGridEmits,
  ICalendarTimeGridExpose,
  ICalendarTimeGridProps
} from '@/views/Calendar/interfaces/calendar';

defineProps<ICalendarTimeGridProps>();
const emit = defineEmits<ICalendarTimeGridEmits>();
const gridRef = ref<HTMLElement | null>(null);

/** Прокручивает временную сетку до переданного вертикального смещения. */
function scrollToOffset(offset: number): void {
  // Скролл принадлежит компоненту, поэтому наружу отдаем только безопасный метод.
  if (!gridRef.value) return;
  gridRef.value.scrollTop = offset;
}

defineExpose<ICalendarTimeGridExpose>({ scrollToOffset });
</script>

<style scoped>
.calendar-grid {
  display: grid;
  box-sizing: border-box;
  width: 100%;
  height: calc(100vh - 270px);
  height: calc(100dvh - 270px);
  min-height: 360px;
  grid-template-rows: minmax(40px, auto) auto;
  overflow: auto;
  overscroll-behavior: contain;
  background: #ffffff;
}

.calendar-grid__corner,
.calendar-grid__day-head {
  position: sticky;
  top: 0;
  z-index: 20;
  background: #ffffff;
  border-bottom: 1px solid #e7e7e7;
}

.calendar-grid__corner {
  left: 0;
  z-index: 21;
  border-right: 1px solid #e7e7e7;
}

.calendar-grid__day-head {
  display: flex;
  box-sizing: border-box;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  width: 100%;
  min-width: 0;
  min-height: 40px;
  padding: 5px 6px;
  gap: 4px;
  border-right: 1px solid #e7e7e7;
  font-family: 'Inter', sans-serif;
  letter-spacing: 0;
}

.calendar-grid__day-head-date {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 30px;
  gap: 5px;
}

.calendar-grid__day-head-date span {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 19px;
  height: 17px;
  color: #181818;
  font-size: 14px;
  font-weight: 600;
  line-height: 17px;
  text-align: center;
  text-transform: uppercase;
}

.calendar-grid__day-head-date strong {
  display: flex;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  width: 26px;
  min-width: 26px;
  height: 23px;
  padding: 2px;
  color: #181818;
  border-radius: 100px;
  font-size: 16px;
  font-weight: 600;
  line-height: 19px;
  text-align: center;
}

.calendar-grid__day-head.today {
  background: #ecf3ff;
}

.calendar-grid__day-head.today strong {
  color: #ffffff;
  background: #77a6ff;
}

.calendar-grid--day .calendar-grid__day-head {
  align-items: flex-start;
  padding-right: 10px;
  padding-left: 26px;
}

.calendar-grid--day .calendar-grid__day-head-date {
  justify-content: flex-start;
}

.calendar-grid__day-marks {
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 3px;
}

.calendar-grid__day-mark {
  width: 100%;
  height: 24px;
  padding: 3px 8px;
  overflow: hidden;
  color: #2f7f46;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  background: #e5f6e9;
  border: 0;
  border-left: 3px solid #65c466;
  border-radius: 0 7px 7px 0;
  font:
    500 12px/18px 'Inter',
    sans-serif;
}

.calendar-grid__day-mark--holiday {
  color: #d94e4e;
  background: #ffebeb;
  border-left-color: #ff6868;
}

.calendar-grid__day-mark--day_off {
  color: #407bff;
  background: #e9f0ff;
  border-left-color: #77a6ff;
}

.calendar-grid__day-mark--sick_leave {
  color: #bd7921;
  background: #fff2df;
  border-left-color: #ffb94a;
}

.calendar-grid__day-mark--shortened_day {
  color: #bd477a;
  background: #fce8f1;
  border-left-color: #e968a0;
}

.calendar-grid__times {
  position: sticky;
  left: 0;
  z-index: 10;
  grid-column: 1;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-right: 1px solid #e7e7e7;
}

.calendar-grid__time {
  display: flex;
  box-sizing: border-box;
  flex: 0 0 var(--calendar-grid-slot-height);
  align-items: center;
  justify-content: center;
  height: var(--calendar-grid-slot-height);
  padding: 0;
  color: #181818;
  border-bottom: 1px solid #e7e7e7;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
  text-align: center;
}

.calendar-grid__day {
  position: relative;
  min-width: 206px;
  height: var(--calendar-grid-day-height);
  background: #ffffff;
  border-right: 1px solid #e7e7e7;
}

.calendar-grid__day.today {
  background: #ffffff;
}

.calendar-grid__line {
  box-sizing: border-box;
  height: var(--calendar-grid-slot-height);
  border-bottom: 1px solid #e7e7e7;
}

.calendar-grid__now {
  position: absolute;
  right: 0;
  left: 0;
  z-index: 2;
  height: 12px;
  transform: translateY(-6px);
  pointer-events: none;
}

.calendar-grid__now::before {
  position: absolute;
  top: 0;
  left: 0;
  width: 12px;
  height: 12px;
  background: #ff6868;
  border-radius: 50%;
  content: '';
}

.calendar-grid__now::after {
  position: absolute;
  top: 4px;
  right: 0;
  left: 6px;
  height: 4px;
  background: #ff6868;
  border-radius: 2px;
  content: '';
}

.calendar-event-tooltip--grid {
  position: absolute;
  right: auto;
  left: 0;
  z-index: 4;
  display: block;
  box-sizing: border-box;
  width: 100%;
}

.calendar-event-tooltip--grid.calendar-event-tooltip--stacked {
  right: 0;
  left: 0;
}

.calendar-event-tooltip--grid .calendar-event {
  position: static;
  right: auto;
  left: auto;
  width: 100%;
  height: 100%;
  min-height: 0;
}

.calendar-event {
  position: absolute;
  right: 0;
  left: 0;
  z-index: 3;
  display: flex;
  box-sizing: border-box;
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-start;
  min-height: 60px;
  padding: 12px 10px 0 6px;
  gap: 5px;
  overflow: hidden;
  text-align: left;
  background: #d6e4ff;
  border: none;
  border-left: 4px solid #407bff;
  border-radius: 0 10px 10px 0;
  box-shadow: none;
  cursor: pointer;
  font-family: 'Inter', sans-serif;
  letter-spacing: 0;
}

.calendar-event span {
  order: 2;
  flex: none;
  width: 100%;
  height: 17px;
  overflow: hidden;
  color: #407bff;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.calendar-event strong {
  order: 1;
  flex: none;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  color: #181818;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.calendar-event small {
  display: none;
}

.calendar-event--meeting {
  background: #d6e4ff;
  border-left-color: #407bff;
}

.calendar-event--board_task {
  background: #f0eafd;
  border-left-color: #793aff;
}

.calendar-event--board_task span {
  color: #793aff;
}

.calendar-event--stacked {
  right: 0;
  left: 0;
  box-sizing: border-box;
  flex-direction: row;
  align-items: center;
  min-height: 19px;
  padding: 2px 5px;
  gap: 8px;
  background: #d6e4ff;
  border: none;
  border-left: 4px solid #407bff;
  border-radius: 0 10px 10px 0;
  box-shadow: none;
}

.calendar-event--stacked span {
  flex: none;
  color: #407bff;
  font-size: 12px;
  line-height: 15px;
  white-space: nowrap;
}

.calendar-event--stacked strong {
  flex: 1;
  min-width: 0;
  color: #181818;
  font-size: 12px;
  font-weight: 400;
  line-height: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.calendar-event--stacked small {
  display: none;
}
</style>
