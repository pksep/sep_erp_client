<template>
  <YScrollWrapper class="calendar-grid-wrapper">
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
        :class="{
          today: isToday(day),
          weekend: viewMode === 'week' && isWeekend(day)
        }"
      >
        <div class="calendar-grid__day-head-date">
          <span>{{ weekdayLabel(day) }}</span>
          <strong>{{ day.getDate() }}</strong>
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
        <div
          v-for="slot in timeSlots"
          :key="slot"
          class="calendar-grid__line"
          :class="{ 'calendar-grid__line--interactive': !isLoading }"
          @click="!isLoading && emit('create', createSlotContext(day, slot))"
        >
          <YSkeleton
            v-if="isLoading"
            aria-hidden="true"
            class="calendar-grid__skeleton"
          />
        </div>
        <div
          v-if="isToday(day)"
          class="calendar-grid__now"
          :style="currentTimeStyle"
        />
        <template v-if="!isLoading">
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
                item.event.type === 'mark'
                  ? `calendar-event--mark-${item.event.markType}`
                  : '',
                { 'calendar-event--stacked': item.stacked }
              ]"
              @click.stop="emit('open-event', item.event)"
            >
              <span>{{ formatEventTime(item.event) }}</span>
              <strong>{{ item.event.title }}</strong>
              <small>{{ participantLabel(item.event) }}</small>
            </button>
          </YTooltip>
        </template>
      </div>
    </div>
  </YScrollWrapper>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type {
  ICalendarCreateContext,
  ICalendarTimeGridEmits,
  ICalendarTimeGridExpose,
  ICalendarTimeGridProps
} from '@/views/Calendar/interfaces/calendar';

defineProps<ICalendarTimeGridProps>();
const emit = defineEmits<ICalendarTimeGridEmits>();
const gridRef = ref<HTMLElement | null>(null);

/** Формирует контекст создания для выбранного часового слота. */
function createSlotContext(day: Date, slot: string): ICalendarCreateContext {
  // Извлекаем начало слота из уже отображаемой подписи времени.
  const [hours, minutes] = slot.split(':').map(Number);
  // Клонируем день, чтобы не изменять входной массив видимых дат.
  const startAt = new Date(day);
  startAt.setHours(hours, minutes, 0, 0);
  // Встреча из временной сетки по умолчанию занимает ровно один час.
  const endAt = new Date(startAt.getTime() + 60 * 60 * 1000);

  // Дата нужна отметке, а точный интервал — форме встречи.
  return { date: new Date(day), startAt, endAt };
}

/** Прокручивает временную сетку до переданного вертикального смещения. */
function scrollToOffset(offset: number): void {
  // Скролл принадлежит компоненту, поэтому наружу отдаем только безопасный метод.
  if (!gridRef.value) return;
  gridRef.value.scrollTop = offset;
}

defineExpose<ICalendarTimeGridExpose>({ scrollToOffset });
</script>

<style scoped>
.calendar-grid-wrapper {
  /* Удерживаем слои сетки под меню шапки и выпадающими фильтрами. */
  isolation: isolate;
  height: calc(100vh - 270px);
  height: calc(100dvh - 270px);
  --scroll-track-margin-top: 40px;
  --scroll-slot-border: transparent;
  --scroll-border-radius: 0;
}

.calendar-grid {
  display: grid;
  box-sizing: border-box;
  width: 100%;
  min-height: 360px;
  grid-template-rows: minmax(40px, auto) auto;
  background: var(--surface-overlay);
}

.calendar-grid__corner,
.calendar-grid__day-head {
  position: sticky;
  top: 0;
  z-index: 8;
  background: var(--surface-overlay);
  border-bottom: 2px solid var(--border-table);
}

.calendar-grid__corner {
  left: 0;
  z-index: 9;
  border-right: 2px solid var(--border-table);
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
  border-right: 2px solid var(--border-table);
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
  color: var(--text-primary);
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
  color: var(--text-primary);
  border-radius: 100px;
  font-size: 16px;
  font-weight: 600;
  line-height: 19px;
  text-align: center;
}

.calendar-grid__day-head.today {
  background: var(--action-secondary-pressed-bg);
}

.calendar-grid__day-head.weekend .calendar-grid__day-head-date span,
.calendar-grid__day-head.weekend:not(.today)
  .calendar-grid__day-head-date
  strong {
  color: var(--text-brand);
}

.calendar-grid__day-head.today strong {
  color: var(--text-on-brand);
  background: var(--action-primary-bg);
}

.calendar-grid--day .calendar-grid__day-head {
  align-items: flex-start;
  padding-right: 10px;
  padding-left: 26px;
}

.calendar-grid--day .calendar-grid__day-head-date {
  justify-content: flex-start;
}

.calendar-grid__times {
  position: sticky;
  left: 0;
  z-index: 7;
  grid-column: 1;
  display: flex;
  flex-direction: column;
  background: var(--surface-overlay);
  border-right: 2px solid var(--border-table);
}

.calendar-grid__time {
  display: flex;
  box-sizing: border-box;
  flex: 0 0 var(--calendar-grid-slot-height);
  align-items: center;
  justify-content: center;
  height: var(--calendar-grid-slot-height);
  padding: 0;
  color: var(--text-primary);
  border-bottom: 2px solid var(--border-table);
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
  background: var(--surface-overlay);
  border-right: 2px solid var(--border-table);
}

.calendar-grid__day.today {
  background: var(--surface-overlay);
}

.calendar-grid__line {
  position: relative;
  box-sizing: border-box;
  height: var(--calendar-grid-slot-height);
  border-bottom: 2px solid var(--border-table);
}

.calendar-grid__line--interactive {
  cursor: pointer;
}

.calendar-grid__skeleton {
  position: absolute;
  inset: 6px;
  width: calc(100% - 12px);
  height: calc(100% - 12px);
  min-height: 0;
  border-radius: 8px;
  border-radius: 0 10px 10px 0;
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
  --calendar-event-accent: transparent;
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
  background: var(--tag-blue-bg);
  border: 1px solid var(--calendar-event-accent);
  border-left-width: 4px;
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
  color: var(--calendar-link-stroke);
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
  color: var(--text-black);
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
  --calendar-event-accent: var(--calendar-link-stroke);
  background: var(--tag-blue-bg);
}

.calendar-event--board_task {
  background: #f0eafd;
}

.calendar-event--board_task span {
  color: var(--calendar-purple-stroke);
}

.calendar-event--mark {
  --calendar-event-accent: transparent;
  gap: 0;
}

.calendar-event--mark span {
  display: none;
}

.calendar-event--mark-holiday {
  --calendar-event-accent: var(--status-error);
  background: var(--tag-redLight-bg);
}

.calendar-event--mark-day_off {
  --calendar-event-accent: var(--calendar-blue-stroke);
  background: var(--tag-blueLight-bg);
}

.calendar-event--mark-sick_leave {
  --calendar-event-accent: var(--status-warning);
  background: var(--tag-orange-bg);
}

.calendar-event--mark-shortened_day {
  --calendar-event-accent: var(--calendar-pink-stroke);
  background: var(--tag-pink-bg);
}

.calendar-event--mark-vacation {
  --calendar-event-accent: var(--status-success);
  background: var(--tag-green-bg);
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
  border: 1px solid var(--calendar-event-accent);
  border-left-width: 4px;
  border-radius: 0 10px 10px 0;
  box-shadow: none;
}

.calendar-event--stacked span {
  flex: none;
  font-size: 12px;
  line-height: 15px;
  white-space: nowrap;
}

.calendar-event--stacked strong {
  flex: 1;
  min-width: 0;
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
