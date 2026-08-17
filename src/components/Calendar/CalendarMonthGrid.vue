<template>
  <div class="calendar-month">
    <div class="calendar-month__inner">
      <div class="calendar-month__weekdays">
        <div
          v-for="(weekday, index) in weekdays"
          :key="weekday"
          class="calendar-month__weekday"
          :class="{ weekend: index > 4 }"
        >
          {{ weekday }}
        </div>
      </div>

      <div class="calendar-month__grid">
        <div
          v-for="day in visibleDays"
          :key="day.toISOString()"
          class="calendar-month__day"
          :class="{
            weekend: isWeekend(day),
            outside: isOutsideSelectedMonth(day)
          }"
        >
          <div class="calendar-month__date" :class="{ today: isToday(day) }">
            {{ day.getDate() }}
          </div>

          <div class="calendar-month__events">
            <YTooltip
              v-for="event in eventsForDay(day)"
              :key="event.id"
              class="calendar-event-tooltip calendar-event-tooltip--month"
              hint-class="calendar-event-tooltip__hint"
              position="top-center"
              size="small"
              type="black"
              :data-testid="`CalendarPage-Month-EventTooltip-${event.id}`"
              :hint="event.title"
              :hint-gap="0"
            >
              <button
                class="calendar-month__event"
                type="button"
                :class="[
                  `calendar-month__event--${event.type}`,
                  event.markType &&
                    `calendar-month__event--mark-${event.markType}`
                ]"
                @click="emit('open-event', event)"
              >
                <span v-if="event.type !== 'mark'">{{
                  formatEventTime(event)
                }}</span>
                <strong>{{ event.title }}</strong>
              </button>
            </YTooltip>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type {
  ICalendarMonthGridEmits,
  ICalendarMonthGridProps
} from '@/views/Calendar/interfaces/calendar';

defineProps<ICalendarMonthGridProps>();
const emit = defineEmits<ICalendarMonthGridEmits>();
</script>

<style scoped>
.calendar-month {
  box-sizing: border-box;
  width: 100%;
  max-width: none;
  min-width: var(--calendar-month-content-width);
  margin: 0;
  padding: 0;
  overflow-x: visible;
  background: var(--surface-overlay);
}

.calendar-month__inner {
  width: 100%;
  max-width: none;
  min-width: var(--calendar-month-content-width);
}

.calendar-month__weekdays {
  display: grid;
  grid-template-columns: repeat(7, minmax(128px, 1fr));
  height: 34px;
}

.calendar-month__weekday {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 700;
  line-height: 17px;
}

.calendar-month__grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(128px, 1fr));
  grid-template-rows: repeat(6, 102px);
  overflow: hidden;
  background: var(--surface-overlay);
  border: 1px solid var(--border-table);
  border-radius: 10px;
}

.calendar-month__day {
  min-width: 0;
  overflow: hidden;
  background: var(--surface-overlay);
}

.calendar-month__day:not(:nth-child(7n)) {
  border-right: 1px solid var(--border-table);
}

.calendar-month__day:not(:nth-last-child(-n + 7)) {
  border-bottom: 1px solid var(--border-table);
}

.calendar-month__day.weekend {
  background: #f8f9fd;
}

.calendar-month__date {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin: 0 auto;
  color: var(--text-primary);
  border-radius: 50%;
  font-size: 14px;
  font-weight: 700;
  line-height: 17px;
}

.calendar-month__day.outside .calendar-month__date {
  color: #b8b8b8;
  font-weight: 400;
}

.calendar-month__date.today {
  color: var(--surface-overlay);
  background: #77a6ff;
  font-weight: 400;
}

.calendar-month__events {
  display: flex;
  height: 80px;
  flex-direction: column;
  gap: 1px;
  overflow-x: hidden;
  overflow-y: auto;
}

.calendar-month__events::-webkit-scrollbar {
  width: 6px;
}

.calendar-month__events::-webkit-scrollbar-button {
  width: 0;
  height: 0;
}

.calendar-month__events::-webkit-scrollbar-track {
  background: linear-gradient(
    to right,
    transparent 0,
    transparent 3px,
    #f5f5f5 3px,
    #f5f5f5 6px
  );
  border-radius: 3px;
}

.calendar-month__events::-webkit-scrollbar-thumb {
  min-height: 22px;
  background: #77a6ff;
  background-clip: padding-box;
  border-left: 3px solid transparent;
  border-radius: 3px;
}

.calendar-event-tooltip--month {
  display: block;
  flex: 0 0 19px;
  width: 100%;
  height: 19px;
}

.calendar-event-tooltip--month .calendar-month__event {
  width: 100%;
  height: 19px;
}

.calendar-month__event {
  display: flex;
  box-sizing: border-box;
  flex: 0 0 19px;
  align-items: center;
  width: 100%;
  height: 19px;
  min-height: 19px;
  padding: 2px 5px;
  gap: 8px;
  overflow: hidden;
  text-align: left;
  background: #d6e4ff;
  border: none;
  border-radius: 0 10px 10px 0;
  cursor: pointer;
  font-family: 'Inter', sans-serif;
  letter-spacing: 0;
}

.calendar-month__event--meeting {
  padding-left: 3px;
  background: #d6e4ff;
  border-left: 2px solid #407bff;
}

.calendar-month__event span {
  flex: 0 0 69px;
  width: 69px;
  overflow: hidden;
  color: #407bff;
  font-size: 12px;
  font-weight: 400;
  line-height: 15px;
  white-space: nowrap;
}

.calendar-month__event strong {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 400;
  line-height: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.calendar-month__event--board_task {
  background: #f0eafd;
}

.calendar-month__event--board_task span {
  color: #793aff;
}

.calendar-month__event--mark {
  padding-left: 5px;
  background: #d8f2da;
  border-left: 2px solid #0fbe3f;
}

.calendar-month__event--mark strong {
  color: #0fbe3f;
  font-weight: 500;
}
.calendar-month__event--mark-holiday {
  background: #ffefee;
  border-left-color: #ff6868;
}
.calendar-month__event--mark-holiday strong {
  color: #ff6868;
}
.calendar-month__event--mark-day_off {
  background: #c8f8ff;
  border-left-color: #3ad8ff;
}
.calendar-month__event--mark-day_off strong {
  color: #3ad8ff;
}
.calendar-month__event--mark-sick_leave {
  background: #ffebc1;
  border-left-color: #ffb833;
}
.calendar-month__event--mark-sick_leave strong {
  color: #ffb833;
}
.calendar-month__event--mark-shortened_day {
  background: #fedae9;
  border-left-color: #fe3a8b;
}
.calendar-month__event--mark-shortened_day strong {
  color: #fe3a8b;
}

.calendar-month__event:hover {
  filter: brightness(0.98);
}
</style>
