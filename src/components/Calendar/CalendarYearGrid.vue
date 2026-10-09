<template>
  <div class="calendar-year">
    <section
      v-for="month in months"
      :key="month.key"
      class="calendar-year__month"
      :class="{ 'calendar-year__month--current': month.isCurrent }"
    >
      <h2>{{ month.label }}</h2>

      <div aria-hidden="true" class="calendar-year__weekdays">
        <span
          v-for="(weekday, weekdayIndex) in weekdays"
          :key="`${weekday}-${weekdayIndex}`"
        >
          {{ weekday }}
        </span>
      </div>

      <div class="calendar-year__days">
        <template v-for="day in month.days" :key="day.key">
          <YPopover
            v-if="day.events.length"
            class="calendar-year__day-popover"
            :data-testid="`CalendarPage-Year-DayPopover-${day.key}`"
            :is-show="activePopoverDateKey === day.key"
            @close="emit('close-day', day.key)"
          >
            <template #trigger>
              <button
                class="calendar-year__day"
                type="button"
                :aria-label="yearDayAriaLabel(day)"
                :class="{
                  'calendar-year__day--outside': day.isOutside,
                  'calendar-year__day--today': day.isToday
                }"
                @click.stop="emit('toggle-day', day.key)"
              >
                <span class="calendar-year__day-value">
                  {{ day.date.getDate() }}
                </span>
                <YSkeleton
                  v-if="isLoading"
                  aria-hidden="true"
                  class="calendar-year__day-skeleton"
                />
                <span
                  v-else
                  aria-hidden="true"
                  class="calendar-year__day-event-indicator"
                />
              </button>
            </template>

            <div class="calendar-year-popover">
              <div class="calendar-year-popover__header">
                <strong class="calendar-year-popover__title">
                  {{ yearDayPopoverTitle(day.date) }}
                </strong>

                <button
                  aria-label="Закрыть"
                  class="calendar-year-popover__close"
                  data-testid="CalendarPage-Year-DayPopover-Close"
                  type="button"
                  @click.stop.prevent="emit('close-popover')"
                >
                  <YIcon name="cross-small" :height="16" :width="16" />
                </button>
              </div>

              <div class="calendar-year-popover__events">
                <YTooltip
                  v-for="event in day.events"
                  :key="event.id"
                  class="calendar-event-tooltip calendar-event-tooltip--year"
                  hint-class="calendar-event-tooltip__hint"
                  position="top-center"
                  size="small"
                  type="black"
                  :data-testid="`CalendarPage-Year-EventTooltip-${event.id}`"
                  :hint="event.title"
                  :hint-gap="0"
                >
                  <button
                    class="calendar-year-popover__event"
                    type="button"
                    :class="[
                      `calendar-year-popover__event--${event.type}`,
                      event.markType &&
                        `calendar-year-popover__event--mark-${event.markType}`
                    ]"
                    @click.stop="emit('open-event', event)"
                  >
                    <span v-if="event.type !== 'mark'">{{
                      formatEventTime(event)
                    }}</span>
                    <strong>{{ event.title }}</strong>
                  </button>
                </YTooltip>
              </div>
            </div>
          </YPopover>

          <button
            v-else
            class="calendar-year__day"
            type="button"
            :aria-label="yearDayAriaLabel(day)"
            :class="{
              'calendar-year__day--outside': day.isOutside,
              'calendar-year__day--today': day.isToday,
              'calendar-year__day--interactive': !isLoading
            }"
            :disabled="isLoading"
            @click="
              emit('create', {
                date: new Date(day.date),
                startAt: null,
                endAt: null
              })
            "
          >
            <span class="calendar-year__day-value">
              {{ day.date.getDate() }}
            </span>
            <YSkeleton
              v-if="isLoading && !day.isOutside"
              aria-hidden="true"
              class="calendar-year__day-skeleton"
            />
          </button>
        </template>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import type {
  ICalendarYearGridEmits,
  ICalendarYearGridProps
} from '@/views/Calendar/interfaces/calendar';

defineProps<ICalendarYearGridProps>();
const emit = defineEmits<ICalendarYearGridEmits>();
</script>

<style scoped>
.calendar-year {
  display: grid;
  box-sizing: border-box;
  grid-template-columns: repeat(4, 358px);
  justify-content: space-between;
  align-items: stretch;
  width: 100%;
  max-width: none;
  min-width: var(--calendar-year-content-width);
  margin: 0;
  padding: 0;
  column-gap: 0;
  row-gap: 20px;
  overflow-x: visible;
  background: var(--surface-overlay);
}

.calendar-year__month {
  display: flex;
  box-sizing: border-box;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  width: 358px;
  max-width: 358px;
  height: auto;
  min-width: 358px;
  padding: 15px;
  background: var(--surface-input-secondary);
  border-radius: 10px;
}

.calendar-year__month h2 {
  flex: 0 0 19px;
  width: 100%;
  height: 19px;
  margin: 0;
  color: var(--text-primary);
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  font-style: normal;
  font-weight: 700;
  line-height: 19px;
  letter-spacing: 0;
  text-align: center;
}

.calendar-year__month--current h2 {
  color: var(--text-brand);
}

.calendar-year__weekdays {
  display: grid;
  flex: 0 0 40px;
  grid-template-columns: repeat(7, 40px);
  width: 328px;
  height: 40px;
  margin-top: 10px;
  column-gap: 8px;
}

.calendar-year__weekdays span {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  color: var(--text-brand);
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 17px;
  letter-spacing: 0;
  text-align: center;
}

.calendar-year__days {
  display: grid;
  flex: none;
  grid-template-columns: repeat(7, 40px);
  grid-auto-rows: 40px;
  align-content: start;
  width: 328px;
  margin-top: 0;
  column-gap: 8px;
  row-gap: 0;
}

.calendar-year__day,
.calendar-year__day-popover {
  width: 40px;
  min-width: 40px;
  height: 40px;
}

.calendar-year__day {
  position: relative;
  display: flex;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 8px;
  color: var(--text-primary);
  background: var(--surface-input-secondary);
  border: none;
  border-radius: 0;
  cursor: default;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 17px;
  letter-spacing: 0;
}

.calendar-year__day-popover .calendar-year__day {
  cursor: pointer;
}

.calendar-year__day--interactive {
  cursor: pointer;
}

.calendar-year__day--outside {
  color: var(--text-disabled);
}

.calendar-year__day--today {
  color: var(--text-link);
  background: var(--surface-brand);
  border-radius: 20px;
  font-weight: 700;
}

.calendar-year__day-value {
  position: relative;
  z-index: 1;
  display: block;
  min-width: 18px;
  height: 17px;
  line-height: 17px;
  text-align: center;
}

.calendar-year__day-event-indicator,
.calendar-year__day-skeleton {
  position: absolute;
  top: 30px;
  left: 50%;
  display: block;
  width: 18px;
  height: 3px;
  border-radius: 2px;
  transform: translateX(-50%);
}

.calendar-year__day-event-indicator {
  background: var(--text-link);
}

.calendar-year__day-skeleton {
  min-height: 3px;
}

.calendar-year__day-popover :deep(.tooltip-yui-kit),
.calendar-year__day-popover :deep(.popover-yui-kit),
.calendar-year__day-popover :deep(.popover-yui-kit__wrapper) {
  width: 100%;
  height: 40px;
}

.calendar-year__day-popover :deep(.popover-yui-kit__wrapper) {
  color: inherit;
}

:global(.popover-yui-kit__content:has(.calendar-year-popover)) {
  overflow: visible;
  background: transparent;
  border-radius: 15px;
  box-shadow: none;
}

.calendar-year-popover {
  display: flex;
  box-sizing: border-box;
  width: 253px;
  flex-direction: column;
  gap: 10px;
  padding: 15px;
  background: var(--surface-overlay);
  border: 1px solid #9cbeff;
  border-radius: 15px;
  box-shadow: 0 4px 9.8px #0000000d;
}

.calendar-year-popover__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 223px;
  height: 19px;
}

.calendar-year-popover__title {
  color: var(--text-primary);
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  font-weight: 700;
  line-height: 19px;
  letter-spacing: 0;
}

.calendar-year-popover__close {
  width: 16px;
  min-width: 16px;
  max-width: 16px;
  height: 16px;
  min-height: 16px;
  max-height: 16px;
  padding: 0;
  color: var(--text-primary);
  background: transparent;
  border: none;
  border-radius: 0;
}

.calendar-year-popover__close:hover {
  color: var(--text-primary);
  background: transparent;
}

.calendar-year-popover__close :deep(.icon-yui-kit) {
  width: 16px;
  height: 16px;
  color: var(--text-primary);
}

.calendar-year-popover__events {
  display: flex;
  width: 233px;
  max-height: 280px;
  flex-direction: column;
  gap: 10px;
  margin-right: -10px;
  overflow-x: hidden;
  overflow-y: auto;
}

.calendar-year-popover__events::-webkit-scrollbar {
  width: 6px;
}

.calendar-year-popover__events::-webkit-scrollbar-button {
  width: 0;
  height: 0;
}

.calendar-year-popover__events::-webkit-scrollbar-track {
  background: linear-gradient(
    to right,
    transparent 0,
    transparent 3px,
    #f5f5f5 3px,
    #f5f5f5 6px
  );
  border-radius: 3px;
}

.calendar-year-popover__events::-webkit-scrollbar-thumb {
  min-height: 22px;
  background: var(--text-brand);
  background-clip: padding-box;
  border: 3px solid transparent;
  border-radius: 3px;
}

.calendar-event-tooltip--year {
  display: block;
  flex: 0 0 19px;
  width: 223px;
  height: 19px;
}

.calendar-event-tooltip--year .calendar-year-popover__event {
  width: 223px;
  height: 19px;
}

.calendar-year-popover__event {
  display: flex;
  box-sizing: border-box;
  flex: 0 0 19px;
  align-items: center;
  width: 223px;
  height: 19px;
  min-height: 19px;
  padding: 2px 5px 2px 3px;
  gap: 8px;
  overflow: hidden;
  text-align: left;
  background: var(--tag-blue-bg);
  border: none;
  border: 1px solid transparent;
  border-left: 2px solid transparent;
  border-radius: 0 10px 10px 0;
  cursor: pointer;
  font-family: 'Inter', sans-serif;
  letter-spacing: 0;
}

.calendar-year-popover__event span {
  flex: 0 0 69px;
  overflow: hidden;
  color: var(--calendar-link-stroke);
  font-size: 12px;
  font-weight: 400;
  line-height: 15px;
  white-space: nowrap;
}

.calendar-year-popover__event strong {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: var(--text-black);
  font-size: 12px;
  font-weight: 400;
  line-height: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.calendar-year-popover__event--meeting {
  background: var(--tag-blue-bg);
  border-color: var(--calendar-link-stroke);
}

.calendar-year-popover__event--board_task {
  background: #f0eafd;
}

.calendar-year-popover__event--board_task span {
  color: var(--calendar-purple-stroke);
}

.calendar-year-popover__event--mark {
  padding-left: 3px;
  border-color: transparent;
}

.calendar-year-popover__event--mark strong {
  font-weight: 500;
}
.calendar-year-popover__event--mark-holiday {
  background: var(--tag-redLight-bg);
  border-color: var(--status-error);
}
.calendar-year-popover__event--mark-day_off {
  background: var(--tag-blueLight-bg);
  border-color: var(--calendar-blue-stroke);
}
.calendar-year-popover__event--mark-sick_leave {
  background: var(--tag-orange-bg);
  border-color: var(--status-warning);
}
.calendar-year-popover__event--mark-shortened_day {
  background: var(--tag-pink-bg);
  border-color: var(--calendar-pink-stroke);
}

.calendar-year-popover__event--mark-vacation {
  background: var(--tag-green-bg);
  border-color: var(--status-success);
}
</style>
