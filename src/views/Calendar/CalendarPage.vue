<template>
  <BasePage class="calendar-base-page" data-testid="CalendarPage">
    <template #title>{{ $tt('leftMenu.calendar') }}</template>

    <template #default>
      <div class="calendar-page">
        <section
          class="calendar-workspace"
          :class="`calendar-workspace--${currentViewMode}`"
        >
          <header class="calendar-toolbar">
            <div
              v-if="currentViewMode !== 'year'"
              class="calendar-toolbar__period calendar-toolbar__period--month"
            >
              <strong>{{ selectedMonthName }}</strong>
              <span>{{ selectedMonthYear }}</span>
            </div>
            <div
              v-else
              class="calendar-toolbar__period calendar-toolbar__period--year"
            >
              {{ selectedMonthYear }}
            </div>

            <div class="calendar-toolbar__actions">
              <div class="calendar-create">
                <YButton
                  class="calendar-create__button"
                  :size="SizesEnum.small"
                  :type="ButtonTypeEnum.primary"
                  @click="state.createModalOpen = true"
                >
                  <template #left-icon>
                    <YIcon name="plus" :height="16" :width="16" />
                  </template>
                  Создать
                </YButton>
              </div>

              <YButton
                class="calendar-toolbar__today"
                :size="SizesEnum.little"
                :type="ButtonTypeEnum.secondary"
                @click="goToday"
              >
                Сегодня
              </YButton>
              <YButton
                class="calendar-icon-button"
                :size="SizesEnum.little"
                :type="ButtonTypeEnum.minor"
                @click="shiftPeriod(-1)"
              >
                <svg
                  class="calendar-icon-button__svg"
                  fill="none"
                  height="16"
                  viewBox="0 0 16 16"
                  width="16"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12.6666 8H3.33331"
                    stroke="#181818"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M7.99998 12.6667L3.33331 8.00001L7.99998 3.33334"
                    stroke="#181818"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </YButton>
              <YButton
                class="calendar-icon-button"
                :size="SizesEnum.little"
                :type="ButtonTypeEnum.minor"
                @click="shiftPeriod(1)"
              >
                <svg
                  class="calendar-icon-button__svg"
                  fill="none"
                  height="16"
                  viewBox="0 0 16 16"
                  width="16"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M3.3334 8H12.6667"
                    stroke="#181818"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M8.00002 12.6667L12.6667 8.00001L8.00002 3.33334"
                    stroke="#181818"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </YButton>
              <YDropdown
                class="calendar-toolbar__select calendar-toolbar__select--view"
                :default-option="selectedViewModeLabel"
                :options="viewModeOptions"
                @change="onViewModeChange"
              />
              <YBaseFilter
                v-model="selectedProjectKey"
                class="calendar-toolbar__select calendar-toolbar__select--project"
                default-option="Все"
                title="Проект:"
                is-posible-to-clear
                is-search
                :options="projectOptions"
                @change="reloadWithFilters"
              />
            </div>
          </header>

          <div
            v-if="currentViewMode === 'day' || currentViewMode === 'week'"
            ref="calendarGridRef"
            class="calendar-grid"
            :style="calendarGridStyle"
          >
            <div class="calendar-grid__corner" />
            <div
              v-for="day in visibleDays"
              :key="day.toISOString()"
              class="calendar-grid__day-head"
              :class="{ today: isToday(day) }"
            >
              <span>{{ weekdayLabel(day) }}</span>
              <strong>{{ day.getDate() }}</strong>
            </div>

            <div class="calendar-grid__times">
              <div
                v-for="slot in timeSlots"
                :key="slot"
                class="calendar-grid__time"
              >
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
              />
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
                  @click="openEvent(item.event)"
                >
                  <span>{{ formatEventTime(item.event) }}</span>
                  <strong>{{ item.event.title }}</strong>
                  <small>{{ participantLabel(item.event) }}</small>
                </button>
              </YTooltip>
            </div>
          </div>

          <div v-else-if="currentViewMode === 'month'" class="calendar-month">
            <div class="calendar-month__inner">
              <div class="calendar-month__weekdays">
                <div
                  v-for="(weekday, index) in monthWeekdays"
                  :key="weekday"
                  class="calendar-month__weekday"
                  :class="{ weekend: index > 4 }"
                >
                  {{ weekday }}
                </div>
              </div>

              <div class="calendar-month__grid">
                <div
                  v-for="day in visibleMonthDays"
                  :key="day.toISOString()"
                  class="calendar-month__day"
                  :class="{
                    weekend: isWeekend(day),
                    outside: isOutsideSelectedMonth(day)
                  }"
                >
                  <div
                    class="calendar-month__date"
                    :class="{ today: isToday(day) }"
                  >
                    {{ day.getDate() }}
                  </div>

                  <div class="calendar-month__events">
                    <YTooltip
                      v-for="event in monthEventsForDay(day)"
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
                        :class="`calendar-month__event--${event.type}`"
                        @click="openEvent(event)"
                      >
                        <span>{{ formatEventTime(event) }}</span>
                        <strong>{{ event.title }}</strong>
                      </button>
                    </YTooltip>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="calendar-year">
            <section
              v-for="month in yearCalendarMonths"
              :key="month.key"
              class="calendar-year__month"
              :class="{ 'calendar-year__month--current': month.isCurrent }"
            >
              <h2>{{ month.label }}</h2>

              <div aria-hidden="true" class="calendar-year__weekdays">
                <span
                  v-for="(weekday, weekdayIndex) in yearWeekdays"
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
                    :is-show="state.yearPopoverDateKey === day.key"
                    @close="closeYearDayPopover(day.key)"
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
                        @click="toggleYearDayPopover(day.key)"
                      >
                        <span class="calendar-year__day-value">
                          {{ day.date.getDate() }}
                        </span>
                        <span class="calendar-year__day-markers">
                          <span
                            v-for="eventType in day.eventTypes"
                            :key="eventType"
                            class="calendar-year__day-marker"
                            :class="`calendar-year__day-marker--${eventType}`"
                          />
                        </span>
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
                          @click.stop.prevent="closeYearDayPopoverByButton"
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
                            :class="`calendar-year-popover__event--${event.type}`"
                            @click="openYearPopoverEvent(event)"
                          >
                            <span>{{ formatEventTime(event) }}</span>
                            <strong>{{ event.title }}</strong>
                          </button>
                        </YTooltip>
                      </div>
                    </div>
                  </YPopover>

                  <div
                    v-else
                    class="calendar-year__day"
                    :class="{
                      'calendar-year__day--outside': day.isOutside,
                      'calendar-year__day--today': day.isToday
                    }"
                  >
                    <span class="calendar-year__day-value">
                      {{ day.date.getDate() }}
                    </span>
                  </div>
                </template>
              </div>
            </section>
          </div>

          <div v-if="calendarStore.loading" class="calendar-loading">
            Загрузка календаря...
          </div>
        </section>
      </div>

      <YDialog
        class="calendar-create-dialog"
        height="260px"
        width="540px"
        :open="state.createModalOpen"
        @close="closeCreateModal"
      >
        <div class="calendar-create-options">
          <YCard
            v-if="isBoardTaskCreationEnabled"
            class="calendar-create-option"
            role="button"
            tabindex="0"
            @click="openProjectsForTask"
            @keydown.enter="openProjectsForTask"
            @keydown.space.prevent="openProjectsForTask"
          >
            <template #left>
              <svg
                aria-hidden="true"
                class="calendar-create-option__icon"
                fill="none"
                focusable="false"
                height="40"
                viewBox="0 0 40 40"
                width="40"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M30.3704 6.66675H9.62963C7.99324 6.66675 6.66667 7.99331 6.66667 9.62971V30.3705C6.66667 32.0069 7.99324 33.3334 9.62963 33.3334H30.3704C32.0068 33.3334 33.3333 32.0069 33.3333 30.3705V9.62971C33.3333 7.99331 32.0068 6.66675 30.3704 6.66675Z"
                  stroke="#77A6FF"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.70833"
                />
                <path
                  d="M18.3333 13.3333H11.6667V28.3333H18.3333V13.3333Z"
                  stroke="#77A6FF"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.70833"
                />
                <path
                  d="M28.3333 13.3333H21.6667V21.6666H28.3333V13.3333Z"
                  stroke="#77A6FF"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.70833"
                />
              </svg>
            </template>
            <span class="calendar-create-option__content">
              Задача<br />в SEP:Проекты
            </span>
          </YCard>

          <YCard
            class="calendar-create-option"
            role="button"
            tabindex="0"
            @click="startCreateMeeting"
            @keydown.enter="startCreateMeeting"
            @keydown.space.prevent="startCreateMeeting"
          >
            <template #left>
              <svg
                aria-hidden="true"
                class="calendar-create-option__icon"
                fill="none"
                focusable="false"
                height="40"
                viewBox="0 0 40 40"
                width="40"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M32.9477 18.662C33.0174 19.7413 33.0174 20.8589 32.9477 21.9382C32.5913 27.4532 28.2597 31.8463 22.8218 32.2077C20.9666 32.3311 19.0296 32.3308 17.1782 32.2077C16.5407 32.1654 15.8457 32.0132 15.2472 31.7667C14.5813 31.4925 14.2483 31.3553 14.0791 31.3761C13.9098 31.3969 13.6643 31.578 13.1733 31.9401C12.3075 32.5785 11.2168 33.0371 9.59925 32.9977C8.78134 32.9778 8.37238 32.9678 8.1893 32.6557C8.00621 32.3435 8.23423 31.9114 8.69028 31.0472C9.32277 29.8486 9.72351 28.4765 9.11628 27.377C8.07046 25.8066 7.18212 23.9468 7.05231 21.9382C6.98256 20.8589 6.98256 19.7413 7.05231 18.662C7.40873 13.1469 11.7403 8.75392 17.1782 8.39245C18.7414 8.28854 19.0656 8.27218 20.65 8.34383"
                  stroke="#77A6FF"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.95"
                />
                <path
                  d="M33 11.55C33 14.0629 30.9629 16.1 28.45 16.1C25.9371 16.1 23.9 14.0629 23.9 11.55C23.9 9.0371 25.9371 7 28.45 7C30.9629 7 33 9.0371 33 11.55Z"
                  stroke="#77A6FF"
                  stroke-width="1.95"
                />
              </svg>
            </template>
            <span class="calendar-create-option__content">
              Встреча<br />в SEP:ЧАТ
            </span>
          </YCard>
        </div>
      </YDialog>

      <ModalRight
        class="calendar-meeting-modal"
        data-testid="CalendarPage-MeetingModal"
        :class="{
          'calendar-meeting-modal--date-empty': !state.form.date,
          'calendar-meeting-modal--time-empty':
            !state.form.startAt && !state.form.endAt,
          'calendar-meeting-modal--participants-empty':
            !state.form.participantKeys.length
        }"
        :open="state.meetingModalOpen"
        @unmount-close="closeMeetingModal"
      >
        <form
          id="calendar-meeting-form"
          class="calendar-meeting-form"
          novalidate
          @submit.prevent
        >
          <input
            v-model="state.form.title"
            class="calendar-meeting-form__title"
            data-testid="CalendarPage-MeetingModal-Title"
            placeholder="Наименование встречи"
            :maxlength="MEETING_TITLE_MAX_LENGTH"
            @beforeinput="onMeetingTitleBeforeInput"
            @input="onMeetingTitleInput"
          />

          <div class="calendar-meeting-form__attributes">
            <div class="calendar-meeting-form__attribute">
              <div class="calendar-meeting-form__label">
                <YIcon
                  color="#757D8A"
                  name="calendar"
                  :height="16"
                  :width="16"
                />
                <span>Дата</span>
              </div>
              <YCalendar
                class="calendar-meeting-form__date"
                data-testid="CalendarPage-MeetingModal-Date-Calendar"
                is-small
                :set-date="state.form.date"
                @change="onFormDatePicked"
              />
            </div>

            <div class="calendar-meeting-form__attribute">
              <div class="calendar-meeting-form__label">
                <YIcon color="#757D8A" name="time" :height="16" :width="16" />
                <span>Время</span>
              </div>
              <div
                class="calendar-meeting-form__time-range"
                :class="{
                  'calendar-meeting-form__time-range--filled':
                    state.form.startAt || state.form.endAt
                }"
              >
                <YTimePicker
                  :key="`meeting-start-${state.timePickerResetKey}`"
                  hide-clear-button
                  :model-value="state.form.startAt"
                  @update:model-value="
                    value => onFormTimePicked('startAt', value)
                  "
                />
                <span class="calendar-meeting-form__time-dash">-</span>
                <YTimePicker
                  :key="`meeting-end-${state.timePickerResetKey}`"
                  hide-clear-button
                  :model-value="state.form.endAt"
                  @update:model-value="
                    value => onFormTimePicked('endAt', value)
                  "
                />
                <YButton
                  v-if="state.form.startAt || state.form.endAt"
                  aria-label="Очистить время"
                  class="calendar-meeting-form__time-clear"
                  data-testid="CalendarPage-MeetingModal-Time-Clear"
                  :size="SizesEnum.little"
                  :type="ButtonTypeEnum.ghost"
                  @click="clearMeetingTime"
                >
                  <YIcon name="cross-large" :height="16" :width="16" />
                </YButton>
              </div>
            </div>

            <div class="calendar-meeting-form__attribute">
              <div class="calendar-meeting-form__label">
                <YIcon
                  color="#757D8A"
                  name="task-assignees"
                  :height="16"
                  :width="16"
                />
                <span>Участники</span>
              </div>
              <YBaseFilter
                v-model="state.form.participantKeys"
                class="calendar-meeting-form__participants"
                default-option="Не выбран"
                is-posible-to-clear
                is-search
                is-show-mini-options
                :options="calendarStore.userOptions"
              />
            </div>
          </div>

          <div
            class="calendar-meeting-form__section calendar-meeting-form__call"
          >
            <div class="calendar-meeting-form__call-header">
              <label for="calendar-meeting-call-url">Ссылка на звонок:</label>
              <YTooltip
                class="calendar-meeting-form__call-copy-tooltip"
                hint="Копировать"
                position="top-right"
                :is-can-show="Boolean(state.form.callUrl.trim())"
              >
                <YIcon
                  class="calendar-meeting-form__call-copy"
                  data-testid="CalendarPage-MeetingModal-CallUrl-Copy"
                  name="copy"
                  :class="{
                    'calendar-meeting-form__call-copy--disabled':
                      !state.form.callUrl.trim()
                  }"
                  :height="24"
                  :width="24"
                  @click="copyMeetingCallUrl"
                />
              </YTooltip>
            </div>
            <YInput
              id="calendar-meeting-call-url"
              v-model="state.form.callUrl"
              class="calendar-meeting-form__call-input minor"
              data-testid="CalendarPage-MeetingModal-CallUrl"
              placeholder="Вставьте ссылку"
            />
          </div>

          <div
            class="calendar-meeting-form__section calendar-meeting-form__description"
          >
            <YTextarea
              v-model="state.form.description"
              data-testid="CalendarPage-MeetingModal-Description"
              placeholder="Описание встречи"
              type="minor"
            />
          </div>
        </form>

        <template #bottom>
          <div class="calendar-meeting-form__actions">
            <YButton
              v-if="state.editingEventId"
              class="calendar-meeting-form__delete-button"
              :size="SizesEnum.medium"
              :type="ButtonTypeEnum.outline"
              @click="deleteMeeting"
            >
              Удалить
            </YButton>
            <div class="calendar-meeting-form__actions-main">
              <YButton
                class="calendar-meeting-form__cancel-button"
                :size="SizesEnum.medium"
                :type="ButtonTypeEnum.outline"
                @click="closeMeetingModal"
              >
                Отменить
              </YButton>
              <YButton
                class="calendar-meeting-form__submit-button"
                :disabled="!isMeetingFormValid"
                :size="SizesEnum.medium"
                :type="ButtonTypeEnum.primary"
                @click="saveMeeting"
              >
                {{ state.editingEventId ? 'Сохранить' : 'Создать' }}
              </YButton>
            </div>
          </div>
        </template>
      </ModalRight>

      <ModalTask
        data-testid="ProjectPage-CreateTaskModal"
        draft-kind="task"
        :all-tasks="taskBoardStore.tasks"
        :column-id="state.taskColumnId"
        :open="state.taskModalOpen"
        :prefix="taskBoardStore.projectPrefix"
        :project-id="state.taskProjectId"
        :tag-options="taskBoardStore.projectTags"
        :users="taskBoardStore.usersOptions"
        @unmount-close="closeTaskModal"
        @unmount-save="handleCreateBoardTask"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref } from 'vue';
import { ButtonTypeEnum, SizesEnum } from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { ICalendarEvent, localizeCalendarError } from '@/api/calendar';
import { useCalendarStore } from '@/stores/calendar';
import { useTaskBoardStore } from '@/stores/task-board';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import { useCalendarSocket } from '@/views/Calendar/composables/useCalendarSocket';
import { useNotificationsStore } from '@/stores/notifications';
import ModalTask, {
  type ITaskSavePayload
} from '@/views/TaskBoard/ModalTask.vue';
import { deleteTaskDraft } from '@/views/TaskBoard/composables/useTaskDrafts';
import { showMessage } from '@/utils';
import { copyToClipboard } from '@/utils/copy-to-clipboard';

const DAY_START_HOUR = 0;
const DAY_END_HOUR = 24;
const DEFAULT_VISIBLE_HOUR = 8;
const GRID_TIME_COLUMN_WIDTH = 73;
const GRID_DAY_MIN_WIDTH = 206;
const SLOT_HEIGHT = 64;
const YEAR_CALENDAR_CELLS = 42;
const MEETING_TITLE_MAX_LENGTH = 300;
const MEETING_TITLE_LIMIT_WARNING_DELAY_MS = 1500;
const isBoardTaskCreationEnabled =
  import.meta.env.VITE_CALENDAR_BOARD_TASK_CREATION_ENABLED === 'true';

type CalendarViewMode = 'day' | 'week' | 'month' | 'year';

interface ICalendarEventLayout {
  event: ICalendarEvent;
  stacked: boolean;
  style: Record<string, string>;
}

interface IYearCalendarDay {
  date: Date;
  key: string;
  isOutside: boolean;
  isToday: boolean;
  events: ICalendarEvent[];
  eventTypes: ICalendarEvent['type'][];
}

interface IYearCalendarMonth {
  date: Date;
  key: string;
  label: string;
  isCurrent: boolean;
  days: IYearCalendarDay[];
}

const calendarStore = useCalendarStore();
const taskBoardStore = useTaskBoardStore();
const taskBoardProjectsStore = useTaskBoardProjectsStore();
const notificationsStore = useNotificationsStore();
const calendarSocket = useCalendarSocket();

const viewModeOptions = [
  { key: 'day', value: 'День' },
  { key: 'week', value: 'Неделя' },
  { key: 'month', value: 'Месяц' },
  { key: 'year', value: 'Год' }
];
const monthWeekdays = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];
const yearWeekdays = ['П', 'В', 'С', 'Ч', 'П', 'С', 'В'];

const selectedProjectKey = ref('');
const calendarGridRef = ref<HTMLElement | null>(null);
const selectedViewModeKey = ref<CalendarViewMode>('week');
let lastMeetingTitleLimitWarningAt = 0;

const selectedViewModeLabel = computed(() => {
  return (
    viewModeOptions.find(option => option.key === selectedViewModeKey.value)
      ?.value || viewModeOptions[1].value
  );
});

const state = reactive({
  createModalOpen: false,
  meetingModalOpen: false,
  taskModalOpen: false,
  taskProjectId: null as number | null,
  taskColumnId: null as number | null,
  editingEventId: null as string | null,
  yearPopoverDateKey: null as string | null,
  timePickerResetKey: 0,
  form: {
    title: '',
    description: '',
    callUrl: '',
    date: null as Date | null,
    startAt: '',
    endAt: '',
    participantKeys: [] as string[]
  }
});

const isMeetingFormValid = computed(
  () =>
    Boolean(state.form.title.trim()) &&
    state.form.title.trim().length <= MEETING_TITLE_MAX_LENGTH &&
    Boolean(state.form.date) &&
    Boolean(state.form.startAt) &&
    Boolean(state.form.endAt) &&
    isMeetingTimeRangeValid(state.form.startAt, state.form.endAt) &&
    state.form.participantKeys.length > 0 &&
    Boolean(state.form.callUrl.trim())
);

const timeSlots = computed(() =>
  Array.from({ length: DAY_END_HOUR - DAY_START_HOUR }, (_, index) => {
    return `${String(DAY_START_HOUR + index).padStart(2, '0')}:00`;
  })
);

const currentViewMode = computed<CalendarViewMode>(
  () => selectedViewModeKey.value || 'week'
);

const projectOptions = computed(() =>
  taskBoardProjectsStore.projects.map(project => ({
    key: String(project.id),
    value: project.title
  }))
);

const visibleDays = computed(() => {
  if (currentViewMode.value === 'day') {
    return [startOfDay(calendarStore.selectedDate)];
  }

  return calendarStore.weekDays;
});

const visibleMonthDays = computed(() => {
  const start = startOfMonthGrid(calendarStore.selectedDate);
  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start);
    day.setDate(day.getDate() + index);
    return day;
  });
});

const selectedMonthName = computed(() => {
  const month = calendarStore.selectedDate.toLocaleDateString('ru-RU', {
    month: 'long'
  });
  return capitalizeFirstLetter(month);
});

const selectedMonthYear = computed(() =>
  String(calendarStore.selectedDate.getFullYear())
);

const visibleMonths = computed(() =>
  Array.from({ length: 12 }, (_, index) => {
    const month = new Date(calendarStore.selectedDate);
    month.setMonth(index, 1);
    month.setHours(0, 0, 0, 0);
    return month;
  })
);

const yearCalendarMonths = computed<IYearCalendarMonth[]>(() => {
  const today = new Date();

  return visibleMonths.value.map(month => ({
    date: month,
    key: `${month.getFullYear()}-${month.getMonth()}`,
    label: capitalizeFirstLetter(monthLabel(month)),
    isCurrent:
      month.getFullYear() === today.getFullYear() &&
      month.getMonth() === today.getMonth(),
    days: yearDaysForMonth(month)
  }));
});

const calendarGridStyle = computed(() => ({
  gridTemplateColumns:
    currentViewMode.value === 'day'
      ? `${GRID_TIME_COLUMN_WIDTH}px minmax(0, 1fr)`
      : `${GRID_TIME_COLUMN_WIDTH}px repeat(${visibleDays.value.length}, minmax(${GRID_DAY_MIN_WIDTH}px, 1fr))`,
  '--calendar-grid-day-height': `${timeSlots.value.length * SLOT_HEIGHT}px`,
  '--calendar-grid-slot-height': `${SLOT_HEIGHT}px`
}));

const viewRange = computed(() => getViewRange(calendarStore.selectedDate));

const currentTimeStyle = computed(() => {
  const now = new Date();
  return {
    top: `${getMinutesOffset(now) * (SLOT_HEIGHT / 60)}px`
  };
});

onMounted(async () => {
  scrollCalendarToWorkday();
  await Promise.all([
    calendarStore.loadInitialData(),
    taskBoardProjectsStore.fetchProjects()
  ]);
  calendarSocket.connect();
  calendarSocket.onEventCreated(calendarStore.applyEventForCurrentUser);
  calendarSocket.onEventUpdated(calendarStore.applyEventForCurrentUser);
  calendarSocket.onEventDeleted(data => calendarStore.removeEvent(data.id));
});

function scrollCalendarToWorkday() {
  if (!calendarGridRef.value) return;
  calendarGridRef.value.scrollTop =
    (DEFAULT_VISIBLE_HOUR - DAY_START_HOUR) * SLOT_HEIGHT;
}

function notify(title: string, message: string, type: 's' | 'e' = 's') {
  notificationsStore.addUserActionNotified({
    id: Date.now(),
    title,
    message,
    type
  });
}

function notifyError(message: unknown, fallback: string) {
  notify('Ошибка', localizeCalendarError(message, fallback), 'e');
}

async function reloadWithFilters() {
  calendarStore.setProjectIds(
    selectedProjectKey.value ? [Number(selectedProjectKey.value)] : []
  );
  const result = await calendarStore.loadEvents({
    from: viewRange.value.from.toISOString(),
    to: viewRange.value.to.toISOString()
  });
  if (!result.ok) {
    notifyError(result.message, 'Не удалось обновить события календаря');
  }
}

async function reloadEvents() {
  const result = await calendarStore.loadEvents({
    from: viewRange.value.from.toISOString(),
    to: viewRange.value.to.toISOString()
  });
  if (!result.ok) {
    notifyError(result.message, 'Не удалось загрузить события календаря');
  }
}

function limitMeetingTitle(title: string) {
  return title.slice(0, MEETING_TITLE_MAX_LENGTH);
}

function notifyMeetingTitleLimitExceeded() {
  const now = Date.now();
  if (
    now - lastMeetingTitleLimitWarningAt <
    MEETING_TITLE_LIMIT_WARNING_DELAY_MS
  ) {
    return;
  }

  lastMeetingTitleLimitWarningAt = now;
  showMessage(
    '',
    `Название встречи не может быть длиннее ${MEETING_TITLE_MAX_LENGTH} символов`,
    'w'
  );
}

function onMeetingTitleBeforeInput(event: InputEvent) {
  if (
    event.isComposing ||
    event.inputType.startsWith('delete') ||
    event.inputType.startsWith('history')
  ) {
    return;
  }

  const input = event.target as HTMLInputElement;
  const insertText = event.data ?? event.dataTransfer?.getData('text') ?? '';
  const selectionStart = input.selectionStart ?? input.value.length;
  const selectionEnd = input.selectionEnd ?? selectionStart;
  const selectedLength = Math.max(0, selectionEnd - selectionStart);

  if (!insertText && input.value.length < MEETING_TITLE_MAX_LENGTH) {
    return;
  }

  const nextLength = input.value.length - selectedLength + insertText.length;
  if (nextLength > MEETING_TITLE_MAX_LENGTH) {
    notifyMeetingTitleLimitExceeded();
  }
}

function onMeetingTitleInput(event: Event) {
  const input = event.target as HTMLInputElement;
  const limitedTitle = limitMeetingTitle(input.value);

  if (input.value !== limitedTitle) {
    notifyMeetingTitleLimitExceeded();
    input.value = limitedTitle;
  }

  state.form.title = limitedTitle;
}

function isValidMeetingCallUrl(callUrl: string) {
  try {
    const url = new URL(callUrl);
    return ['http:', 'https:'].includes(url.protocol) && Boolean(url.hostname);
  } catch {
    return false;
  }
}

function onFormDatePicked(date: Date | null) {
  if (!date) {
    state.form.date = null;
    return;
  }

  state.form.date = date;
  if (state.form.startAt) {
    state.form.startAt = mergeDateAndTime(date, state.form.startAt);
  }
  if (state.form.endAt) {
    state.form.endAt = mergeDateAndTime(date, state.form.endAt);
  }
}

function onFormTimePicked(field: 'startAt' | 'endAt', value: string | null) {
  if (!value) {
    state.form[field] = '';
    return;
  }

  const nextValue = state.form.date
    ? mergeDateAndTime(state.form.date, value)
    : value;
  const startAt = field === 'startAt' ? nextValue : state.form.startAt;
  const endAt = field === 'endAt' ? nextValue : state.form.endAt;

  if (startAt && endAt && !isMeetingTimeRangeValid(startAt, endAt)) {
    clearMeetingTime();
    notify(
      'Недопустимое время',
      'Начало встречи не может быть позже окончания',
      'e'
    );
    return;
  }

  state.form[field] = nextValue;
}

function clearMeetingTime() {
  state.form.startAt = '';
  state.form.endAt = '';
  state.timePickerResetKey += 1;
}

function shiftPeriod(direction: -1 | 1) {
  closeYearDayPopover();
  const date = new Date(calendarStore.selectedDate);

  if (currentViewMode.value === 'day') {
    date.setDate(date.getDate() + direction);
  } else if (currentViewMode.value === 'month') {
    date.setMonth(date.getMonth() + direction);
  } else if (currentViewMode.value === 'year') {
    date.setFullYear(date.getFullYear() + direction);
  } else {
    date.setDate(date.getDate() + direction * 7);
  }

  calendarStore.setSelectedDate(date);
  reloadEvents();
}

async function onViewModeChange(mode: string) {
  closeYearDayPopover();
  selectedViewModeKey.value = mode as CalendarViewMode;
  reloadEvents();
  await nextTick();
  scrollCalendarToWorkday();
}

function goToday() {
  closeYearDayPopover();
  calendarStore.setSelectedDate(new Date());
  reloadEvents();
}

function startCreateMeeting() {
  state.createModalOpen = false;

  state.editingEventId = null;
  state.form = {
    title: '',
    description: '',
    callUrl: '',
    date: null,
    startAt: '',
    endAt: '',
    participantKeys: []
  };
  state.meetingModalOpen = true;
}

/** Возвращает выбранный проект или единственный доступный проект. */
function resolveTaskProjectId(): number | null {
  const selectedProjectId = Number(selectedProjectKey.value);
  if (Number.isInteger(selectedProjectId) && selectedProjectId > 0) {
    return selectedProjectId;
  }

  return taskBoardProjectsStore.projects.length === 1
    ? taskBoardProjectsStore.projects[0].id
    : null;
}

/** Открывает существующий ProjectPage task modal для целевой доски. */
async function openProjectsForTask() {
  state.createModalOpen = false;

  const projectId = resolveTaskProjectId();
  if (!projectId) {
    notify(
      'Не выбран проект',
      'Выберите проект в фильтре календаря перед созданием задачи',
      'e'
    );
    return;
  }

  state.taskModalOpen = false;
  state.taskProjectId = projectId;
  state.taskColumnId = null;

  const [infoResult, tagsResult, usersResult] = await Promise.all([
    taskBoardStore.loadProjectInfo(projectId),
    taskBoardStore.loadProjectTags(projectId),
    taskBoardStore.loadUsers()
  ]);
  const failedResult = [infoResult, tagsResult, usersResult].find(
    result => !result.ok
  );

  if (failedResult) {
    notifyError(failedResult.message, 'Не удалось загрузить данные проекта');
    return;
  }

  const boardsResult = await taskBoardStore.loadBoards(projectId);
  if (!boardsResult.ok) {
    notifyError(boardsResult.message, 'Не удалось загрузить доски проекта');
    return;
  }

  const targetColumn = taskBoardStore.boardColumns[0];
  if (!targetColumn) {
    notify(
      'Невозможно создать задачу',
      'В выбранном проекте нет доски с колонками',
      'e'
    );
    return;
  }

  state.taskColumnId = targetColumn.id;
  state.taskModalOpen = true;
}

function closeCreateModal() {
  state.createModalOpen = false;
}

/** Закрывает task modal и очищает выбранный контекст доски. */
function closeTaskModal() {
  state.taskModalOpen = false;
  state.taskProjectId = null;
  state.taskColumnId = null;
}

/** Сопоставляет локальные Board user ID с ERP user ID по логину. */
function getCalendarAssigneeIds(boardAssigneeIds: string[]): number[] {
  const calendarUserIdsByLogin = new Map(
    calendarStore.users.map(user => [user.login.trim().toLowerCase(), user.id])
  );
  const boardUsersById = new Map(
    taskBoardStore.usersOptions.map(user => [user.key, user.hint || user.value])
  );

  return Array.from(
    new Set(
      boardAssigneeIds
        .map(userId => boardUsersById.get(userId)?.trim().toLowerCase())
        .map(login => (login ? calendarUserIdsByLogin.get(login) : undefined))
        .filter((userId): userId is number => userId !== undefined)
    )
  );
}

/** Создаёт Board-задачу и сразу публикует её в календарях исполнителей. */
async function handleCreateBoardTask(payload: ITaskSavePayload) {
  const projectId = state.taskProjectId;
  const columnId = state.taskColumnId;

  if (!projectId || !columnId) {
    notify('Ошибка', 'Не удалось определить проект и колонку задачи', 'e');
    return;
  }

  if (!payload.dueDate) {
    notify(
      'Не указана дата',
      'Укажите дату выполнения, чтобы задача появилась в календаре',
      'e'
    );
    return;
  }

  const calendarAssigneeIds = getCalendarAssigneeIds(payload.assigneeIds);
  if (
    payload.assigneeIds.length > 0 &&
    calendarAssigneeIds.length !== new Set(payload.assigneeIds).size
  ) {
    notify(
      'Ошибка пользователей',
      'Не удалось сопоставить исполнителей задачи с пользователями ERP',
      'e'
    );
    return;
  }

  const taskResult = await taskBoardStore.createTask(columnId, {
    title: payload.title,
    description: payload.description,
    priority: payload.priority,
    approvalStatus: payload.approvalStatus,
    dueDate: payload.dueDate,
    assigneeIds: payload.assigneeIds,
    tags: payload.tags
  });

  if (!taskResult.ok || !taskResult.data) {
    notifyError(taskResult.message, 'Не удалось создать задачу');
    return;
  }

  const task = taskResult.data;
  const calendarResult = await calendarStore.upsertTaskRef({
    taskId: task.id,
    taskNumber: task.taskNumber,
    projectId,
    boardId: taskBoardStore.selectedBoardId || undefined,
    columnId,
    title: payload.title.trim(),
    description: payload.description.trim() || undefined,
    dueDate: payload.dueDate.toISOString(),
    hasExplicitTime: false,
    assigneeIds: calendarAssigneeIds,
    priority: payload.priority || undefined,
    tagIds: payload.tags.map(Number).filter(Number.isInteger),
    approvalStatus: payload.approvalStatus || undefined
  });

  await deleteTaskDraft({
    projectId,
    columnId,
    taskId: null,
    parentTaskId: null,
    modalKind: 'task'
  });
  closeTaskModal();

  if (!calendarResult.ok) {
    const calendarError = localizeCalendarError(
      calendarResult.message,
      'не удалось связаться с сервисом календаря'
    );
    notify(
      'Задача создана',
      `Задача сохранена в доске, но не добавлена в календарь: ${calendarError}`,
      'e'
    );
    return;
  }

  notify('Успешно', 'Задача создана и добавлена в календарь');
}

function openEvent(event: ICalendarEvent) {
  calendarStore.setSelectedEvent(event.id);
  if (event.type === 'meeting') {
    openMeetingModal(event);
  }
}

function toggleYearDayPopover(dateKey: string) {
  state.yearPopoverDateKey =
    state.yearPopoverDateKey === dateKey ? null : dateKey;
}

function closeYearDayPopover(dateKey?: string) {
  if (dateKey && state.yearPopoverDateKey !== dateKey) return;
  state.yearPopoverDateKey = null;
}

function closeYearDayPopoverByButton() {
  closeYearDayPopover();

  requestAnimationFrame(() => {
    document.documentElement.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window
      })
    );
  });
}

function openYearPopoverEvent(event: ICalendarEvent) {
  closeYearDayPopover();
  openEvent(event);
}

function openMeetingModal(event: ICalendarEvent) {
  state.editingEventId = event.id;
  state.form = {
    title: limitMeetingTitle(event.title),
    description: event.description || '',
    callUrl: event.callUrl || '',
    date: new Date(event.startAt),
    startAt: new Date(event.startAt).toISOString(),
    endAt: new Date(event.endAt).toISOString(),
    participantKeys: event.participants.map(participant =>
      String(participant.userId)
    )
  };
  state.meetingModalOpen = true;
}

function closeMeetingModal() {
  state.meetingModalOpen = false;
  state.editingEventId = null;
}

function copyMeetingCallUrl() {
  const callUrl = state.form.callUrl.trim();
  if (!callUrl) {
    showMessage('', 'Ссылка на звонок не заполнена', 'w');
    return;
  }

  copyToClipboard(callUrl, 'Ссылка', 'скопирована');
}

async function saveMeeting() {
  if (!isMeetingFormValid.value) return;

  const title = limitMeetingTitle(state.form.title.trim());
  const callUrl = state.form.callUrl.trim();
  if (!isValidMeetingCallUrl(callUrl)) {
    showMessage(
      '',
      'Укажите корректную ссылку на звонок. Ссылка должна начинаться с http:// или https://',
      'w'
    );
    return;
  }

  const payload = {
    title,
    description: state.form.description.trim() || undefined,
    startAt: state.form.startAt,
    endAt: state.form.endAt,
    callUrl,
    participantUserIds: state.form.participantKeys.map(Number).filter(Boolean)
  };

  const result = state.editingEventId
    ? await calendarStore.updateMeeting(state.editingEventId, payload)
    : await calendarStore.createMeeting(payload);

  if (!result.ok) {
    notifyError(result.message, 'Не удалось сохранить встречу');
    return;
  }

  notify('Успешно', result.message);
  closeMeetingModal();
}

async function deleteMeeting() {
  if (!state.editingEventId) return;
  const result = await calendarStore.deleteMeeting(state.editingEventId);
  if (!result.ok) {
    notifyError(result.message, 'Не удалось удалить встречу');
    return;
  }
  notify('Успешно', result.message);
  closeMeetingModal();
}

function eventsForDay(day: Date): ICalendarEvent[] {
  return calendarStore.events.filter(event =>
    isSameDay(new Date(event.startAt), day)
  );
}

function compareEventsByTime(
  left: ICalendarEvent,
  right: ICalendarEvent
): number {
  const startDifference =
    new Date(left.startAt).getTime() - new Date(right.startAt).getTime();
  if (startDifference !== 0) return startDifference;

  const endDifference =
    new Date(left.endAt).getTime() - new Date(right.endAt).getTime();
  return endDifference || left.id.localeCompare(right.id);
}

function monthEventsForDay(day: Date): ICalendarEvent[] {
  return [...eventsForDay(day)].sort(compareEventsByTime);
}

/** Формирует фиксированную шестинедельную сетку месяца для годового режима. */
function yearDaysForMonth(month: Date): IYearCalendarDay[] {
  // Определяем смещение первого дня месяца относительно понедельника.
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  // Всегда отображаем шесть недель, включая даты соседних месяцев.
  const cellsCount = YEAR_CALENDAR_CELLS;
  const gridStart = new Date(firstDay);
  gridStart.setDate(gridStart.getDate() - mondayOffset);

  return Array.from({ length: cellsCount }, (_, index) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    const isOutside = date.getMonth() !== month.getMonth();
    const events = isOutside
      ? []
      : [...eventsForDay(date)].sort(compareEventsByTime);
    const eventTypes: ICalendarEvent['type'][] = [];

    if (events.some(event => event.type === 'meeting')) {
      eventTypes.push('meeting');
    }
    if (events.some(event => event.type === 'board_task')) {
      eventTypes.push('board_task');
    }

    return {
      date,
      key: localDateKey(date),
      isOutside,
      isToday: isToday(date),
      events,
      eventTypes
    };
  });
}

function eventStyle(event: ICalendarEvent) {
  const start = new Date(event.startAt);
  const end = new Date(event.endAt);
  const duration = Math.max(30, (end.getTime() - start.getTime()) / 60000);
  return {
    top: `${getMinutesOffset(start) * (SLOT_HEIGHT / 60)}px`,
    height: `${Math.max(34, duration * (SLOT_HEIGHT / 60) - 4)}px`
  };
}

function eventLayoutsForDay(day: Date): ICalendarEventLayout[] {
  const events = [...eventsForDay(day)].sort(compareEventsByTime);
  const layouts: ICalendarEventLayout[] = [];
  let overlapGroup: ICalendarEvent[] = [];
  let overlapGroupEnd = Number.NEGATIVE_INFINITY;

  const appendOverlapGroup = () => {
    if (!overlapGroup.length) return;

    const columnWidth = 100 / overlapGroup.length;

    overlapGroup.forEach((event, index) => {
      const style = eventStyle(event);
      layouts.push({
        event,
        stacked: false,
        style: {
          ...style,
          left: `${index * columnWidth}%`,
          width: `${columnWidth}%`
        }
      });
    });

    overlapGroup = [];
    overlapGroupEnd = Number.NEGATIVE_INFINITY;
  };

  events.forEach(event => {
    const eventStart = new Date(event.startAt).getTime();
    const eventEnd = new Date(event.endAt).getTime();

    if (overlapGroup.length && eventStart >= overlapGroupEnd) {
      appendOverlapGroup();
    }

    overlapGroup.push(event);
    overlapGroupEnd = Math.max(overlapGroupEnd, eventEnd);
  });

  appendOverlapGroup();
  return layouts;
}

function getMinutesOffset(date: Date): number {
  const minutes = (date.getHours() - DAY_START_HOUR) * 60 + date.getMinutes();
  return Math.max(0, Math.min(minutes, (DAY_END_HOUR - DAY_START_HOUR) * 60));
}

function mergeDateAndTime(date: Date, iso: string): string {
  const time = iso ? new Date(iso) : new Date();
  const next = new Date(date);
  next.setHours(time.getHours(), time.getMinutes(), 0, 0);
  return next.toISOString();
}

function isMeetingTimeRangeValid(startAt: string, endAt: string): boolean {
  const start = new Date(startAt);
  const end = new Date(endAt);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return false;
  }

  const startMinutes = start.getHours() * 60 + start.getMinutes();
  const endMinutes = end.getHours() * 60 + end.getMinutes();
  return startMinutes <= endMinutes;
}

function localDateKey(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');
}

function capitalizeFirstLetter(value: string): string {
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}

function yearDayPopoverTitle(date: Date): string {
  const dateLabel = date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long'
  });
  const weekday = date
    .toLocaleDateString('ru-RU', { weekday: 'short' })
    .replace('.', '')
    .toUpperCase();
  return `${dateLabel} ${weekday}`;
}

function yearDayAriaLabel(day: IYearCalendarDay): string {
  const dateLabel = day.date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  if (!day.events.length) return dateLabel;
  return `${dateLabel}, событий: ${day.events.length}`;
}

function monthLabel(date: Date): string {
  return date.toLocaleDateString('ru-RU', {
    month: 'long'
  });
}

function getViewRange(date: Date): { from: Date; to: Date } {
  if (currentViewMode.value === 'day') {
    const from = startOfDay(date);
    const to = new Date(from);
    to.setDate(to.getDate() + 1);
    return { from, to };
  }

  if (currentViewMode.value === 'month') {
    const from = startOfMonthGrid(date);
    const to = new Date(from);
    to.setDate(to.getDate() + 42);
    return {
      from,
      to
    };
  }

  if (currentViewMode.value === 'year') {
    const from = new Date(date.getFullYear(), 0, 1);
    const to = new Date(date.getFullYear() + 1, 0, 1);
    return { from, to };
  }

  return {
    from: calendarStore.weekStart,
    to: calendarStore.weekEnd
  };
}

function startOfDay(date: Date): Date {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function startOfMonthGrid(date: Date): Date {
  const start = startOfMonth(date);
  const mondayOffset = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - mondayOffset);
  return start;
}

function weekdayLabel(date: Date): string {
  return date.toLocaleDateString('ru-RU', { weekday: 'short' });
}

function formatEventTime(event: ICalendarEvent): string {
  return `${formatTime(event.startAt)}-${formatTime(event.endAt)}`;
}

function formatTime(value: string): string {
  return new Date(value).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

function participantLabel(event: ICalendarEvent): string {
  if (event.type === 'board_task') return 'SEP:Проекты';
  const count = event.participants.length;
  if (!count) return 'Без участников';
  return `${count} участн.`;
}

function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

function isWeekend(date: Date): boolean {
  return date.getDay() === 0 || date.getDay() === 6;
}

function isOutsideSelectedMonth(date: Date): boolean {
  const selectedDate = calendarStore.selectedDate;
  return (
    date.getFullYear() !== selectedDate.getFullYear() ||
    date.getMonth() !== selectedDate.getMonth()
  );
}

function isSameDay(left: Date, right: Date): boolean {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}
</script>

<style scoped>
.calendar-base-page :deep(.base-page__title) {
  box-sizing: border-box;
  width: 100%;
  padding: 20px 0 15px;
}

.calendar-page {
  width: 100%;
  min-height: calc(100vh - 120px);
}

.calendar-workspace {
  --calendar-year-content-width: 1575px;
  --calendar-month-content-width: 896px;
  position: relative;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 0 30px 30px;
  overflow: hidden;
  background: var(--white);
  border: none;
  border-radius: 0;
}

.calendar-toolbar {
  display: flex;
  box-sizing: border-box;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 85px;
  min-height: 85px;
  margin-bottom: 0;
  padding: 30px 0 15px;
  background: var(--white);
  border-bottom: none;
}

.calendar-toolbar__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  margin-left: auto;
}

.calendar-toolbar__period {
  color: var(--text-black);
  font-size: 13px;
  font-weight: 700;
  line-height: 16px;
  margin-left: 0;
  white-space: nowrap;
}

.calendar-toolbar__period--month {
  display: flex;
  align-items: center;
  height: 29px;
  gap: 5px;
  font-family: 'Inter', sans-serif;
  font-size: 24px;
  font-weight: 700;
  line-height: 29px;
  letter-spacing: 0;
}

.calendar-toolbar__period--month strong {
  color: #181818;
  font-weight: 700;
}

.calendar-toolbar__period--month span {
  color: #b8b8b8;
  font-weight: 700;
}

.calendar-toolbar__period--year {
  height: 29px;
  color: #b8b8b8;
  font-family: 'Inter', sans-serif;
  font-size: 24px;
  font-weight: 700;
  line-height: 29px;
  letter-spacing: 0;
}

.calendar-workspace--month .calendar-toolbar {
  width: 100%;
  min-width: var(--calendar-month-content-width);
  padding-right: 0;
  padding-left: 0;
  border-bottom: none;
}

.calendar-workspace--month {
  overflow-x: auto;
  overflow-y: hidden;
}

.calendar-workspace--month .calendar-toolbar__period {
  margin-left: 0;
}

.calendar-workspace--year {
  overflow-x: auto;
  overflow-y: hidden;
}

.calendar-workspace--year .calendar-toolbar {
  width: 100%;
  max-width: var(--calendar-year-content-width);
  min-width: var(--calendar-year-content-width);
  height: 85px;
  min-height: 85px;
  margin: 0 auto;
  padding: 30px 0 15px;
}

.calendar-workspace--year .calendar-toolbar__actions {
  height: 40px;
  gap: 10px;
}

.calendar-workspace--year .calendar-toolbar__period--year {
  height: 40px;
  line-height: 40px;
}

.calendar-toolbar__select {
  --filter-padding: 0 12px;
  height: 40px;
}

.calendar-toolbar__select :deep(.filter__header) {
  display: flex;
  align-items: center;
  min-height: 40px;
  height: 40px;
  width: 100%;
  max-width: none;
  background: var(--white);
  border: 1px solid #9cbeff;
  border-radius: 5px;
  color: #181818;
  gap: 6px;
  box-shadow: 0 1px 2px #1018280a;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.calendar-toolbar__select--view {
  --width: 111px;
  width: 111px;
}

.calendar-toolbar__select--view :deep(.filter__header) {
  justify-content: center;
}

.calendar-toolbar__select--view :deep(.filter__header-title:empty) {
  display: none;
}

.calendar-toolbar__select--view :deep(.filter__header-tooltip) {
  margin: 0 auto;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__current) {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 111px;
  height: 40px;
  min-height: 40px;
  padding: 0 14px 0 10px;
  gap: 5px;
  color: #181818;
  background: #ffffff;
  border: 1px solid #9cbeff;
  border-radius: 5px;
  box-shadow: none;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__current:hover),
.calendar-toolbar__select--view
  :deep(.select-list-yui-kit__current.active-yui-kit) {
  border-color: #9cbeff;
}

.calendar-toolbar__select--view :deep(.dropdown-yui-kit__text) {
  flex: 0 1 auto;
  width: auto;
  min-width: 0;
  height: 17px;
  padding: 0;
  color: #181818;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
  letter-spacing: 0;
  white-space: nowrap;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__current svg) {
  width: 16px;
  height: 16px;
  color: #181818;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__list) {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 111px;
  max-height: none;
  margin-top: 5px;
  padding: 10px 5px;
  gap: 5px;
  background: #ffffff;
  border: 1px solid #9cbeff;
  border-radius: 5px;
  box-shadow: none;
  overflow: hidden;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__item) {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 30px;
  margin: 0;
  padding: 3px 10px;
  color: #181818;
  background: transparent;
  border-radius: 5px;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__item:first-child) {
  margin-top: 0;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__item:hover),
.calendar-toolbar__select--view :deep(.select-list-yui-kit__item.active),
.calendar-toolbar__select--view
  :deep(.select-list-yui-kit__item.active-yui-kit) {
  background: #edf3ff;
}

.calendar-toolbar__select--view :deep(.options__item) {
  width: 100%;
  color: inherit;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
  letter-spacing: 0;
}

.calendar-toolbar__select--project {
  width: 112px;
  height: 40px;
}

.calendar-toolbar__select :deep(.filter__header:hover) {
  border-color: #9cbeff;
}

.calendar-toolbar__select :deep(.filter__header-title) {
  color: #181818;
  font-size: 14px;
  font-weight: 500;
  line-height: 17px;
}

.calendar-toolbar__select :deep(.filter__header-title__active) {
  color: #181818;
}

.calendar-toolbar__select :deep(.filter__header-tooltip) {
  display: flex;
  align-items: center;
}

.calendar-toolbar__select :deep(.badges-text) {
  color: #181818;
  font-size: 12px;
  font-weight: 700;
  line-height: 15px;
}

.calendar-toolbar__select :deep(.base-yui-kit) {
  max-width: none;
  border-radius: 5px;
}

.calendar-toolbar__select :deep(.base-yui-kit span) {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 26px;
  padding: 5px 9px;
  color: #181818;
  background: #f2f4f7;
  border-radius: 5px;
}

.calendar-toolbar__select--view :deep(.base-yui-kit span) {
  min-width: 70px;
  min-height: 30px;
  padding: 7px 12px;
}

.calendar-toolbar__select :deep(.blue-yui-kit span) {
  background: #f2f4f7;
}

.calendar-toolbar__select :deep(.blue-yui-kit span),
.calendar-toolbar__select :deep(.blue-yui-kit .badges-text) {
  color: #181818;
}

.calendar-toolbar__select--project :deep(.filter__header) {
  box-sizing: border-box;
  justify-content: flex-start;
  min-height: 40px;
  height: 40px;
  padding: 12px 10px;
  gap: 5px;
  background: #ffffff;
  border: 1px solid #e7e7e7;
  border-radius: 5px;
  box-shadow: none;
}

.calendar-toolbar__select--project :deep(.filter__header:hover) {
  border-color: #e7e7e7;
}

.calendar-toolbar__select--project :deep(.filter__header-title),
.calendar-toolbar__select--project :deep(.filter__header-title__active) {
  width: 54px;
  height: 17px;
  color: #757d8a;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
}

.calendar-toolbar__select--project :deep(.filter__header-tooltip) {
  flex: none;
}

.calendar-toolbar__select--project :deep(.base-yui-kit) {
  flex: none;
}

.calendar-toolbar__select--project :deep(.base-yui-kit span),
.calendar-toolbar__select--project :deep(.blue-yui-kit span) {
  width: 33px;
  min-width: 33px;
  height: 20px;
  min-height: 20px;
  padding: 2px 5px;
  gap: 10px;
  background: #e7e7e7;
  border-radius: 5px;
}

.calendar-toolbar__select--project :deep(.badges-text),
.calendar-toolbar__select--project :deep(.blue-yui-kit .badges-text) {
  width: 23px;
  height: 15px;
  color: #757d8a;
  font-size: 12px;
  font-weight: 700;
  line-height: 15px;
}

.calendar-icon-button {
  width: 42px;
  height: 40px;
  min-height: 40px;
  padding: 0;
  justify-content: center;
  color: #181818;
  background: var(--white);
  border: 1px solid #9cbeff;
  border-radius: 5px;
  box-shadow: none;
  gap: 0;
}

.calendar-icon-button:hover {
  background: var(--white);
  border-color: #9cbeff;
}

.calendar-icon-button__svg {
  display: block;
  flex: none;
  width: 16px;
  height: 16px;
}

.calendar-toolbar__today {
  width: 80px;
  height: 40px;
  min-height: 40px;
  justify-content: center;
  padding: 0;
  color: #181818;
  background: var(--white);
  border: 1px solid #9cbeff;
  border-radius: 5px;
  font-size: 14px;
  font-weight: 500;
  line-height: 17px;
  box-shadow: none;
}

.calendar-toolbar__today:hover {
  color: #181818;
  background: var(--white);
  border-color: #9cbeff;
}

.calendar-create {
  position: relative;
}

.calendar-create__button {
  width: 110px;
  height: 40px;
  min-height: 40px;
  justify-content: center;
  padding: 0;
  background: #6690ff;
  border: none;
  border-radius: 5px;
  color: var(--white);
  font-size: 14px;
  font-weight: 700;
  line-height: 17px;
  gap: 8px;
  box-shadow: none;
}

.calendar-create__button:hover {
  background: #5485f5;
}

.calendar-create__button :deep(span) {
  display: flex;
  align-items: center;
  color: var(--white);
}

.calendar-create__button :deep(.icon-yui-kit) {
  width: 16px;
  height: 16px;
  color: var(--white);
}

.calendar-grid {
  display: grid;
  box-sizing: border-box;
  width: 100%;
  height: calc(100vh - 270px);
  height: calc(100dvh - 270px);
  min-height: 360px;
  grid-template-rows: 40px auto;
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
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 100%;
  min-width: 0;
  height: 40px;
  padding: 5px 0;
  border-right: 1px solid #e7e7e7;
  font-family: 'Inter', sans-serif;
  letter-spacing: 0;
}

.calendar-grid__day-head span {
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

.calendar-grid__day-head strong {
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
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

.calendar-workspace--day .calendar-grid__day-head {
  justify-content: flex-start;
  padding: 5px 0 5px 26px;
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
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  height: var(--calendar-grid-slot-height);
  flex: 0 0 var(--calendar-grid-slot-height);
  padding: 0;
  color: #181818;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
  text-align: center;
  border-bottom: 1px solid #e7e7e7;
}

.calendar-grid__day {
  position: relative;
  min-width: 206px;
  height: var(--calendar-grid-day-height);
  border-right: 1px solid #e7e7e7;
  background: #ffffff;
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

:global(.calendar-event-tooltip__hint.tooltip-yui-kit__hint) {
  box-sizing: border-box;
  z-index: 1000;
  width: min(326px, calc(100vw - 16px));
  max-width: min(326px, calc(100vw - 16px));
  height: 33px;
  padding: 8px 16px;
  overflow: hidden;
  color: #ffffff;
  background: #262a38;
  border-radius: 8px;
  filter: none;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
  letter-spacing: 0;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:global(.calendar-event-tooltip__hint.tooltip-yui-kit__hint::before) {
  width: 18px;
  height: 11px;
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
  gap: 5px;
  min-height: 60px;
  padding: 12px 10px 0 6px;
  overflow: hidden;
  text-align: left;
  background: #d6e4ff;
  border: none;
  border-left: 4px solid #407bff;
  border-radius: 0 10px 10px 0;
  cursor: pointer;
  box-shadow: none;
  font-family: 'Inter', sans-serif;
  letter-spacing: 0;
}

.calendar-event span {
  order: 2;
  width: 100%;
  height: 17px;
  flex: none;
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
  width: 100%;
  min-width: 0;
  flex: none;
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
  gap: 8px;
  min-height: 19px;
  padding: 2px 5px;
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

.calendar-month {
  box-sizing: border-box;
  width: 100%;
  min-width: var(--calendar-month-content-width);
  padding: 0;
  overflow-x: visible;
  background: #ffffff;
}

.calendar-month__inner {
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
  color: #181818;
  font-size: 14px;
  font-weight: 700;
  line-height: 17px;
}

.calendar-month__grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(128px, 1fr));
  grid-template-rows: repeat(6, 102px);
  overflow: hidden;
  background: #ffffff;
  border: 1px solid #e7e7e7;
  border-radius: 10px;
}

.calendar-month__day {
  min-width: 0;
  overflow: hidden;
  background: #ffffff;
}

.calendar-month__day:not(:nth-child(7n)) {
  border-right: 1px solid #e7e7e7;
}

.calendar-month__day:not(:nth-last-child(-n + 7)) {
  border-bottom: 1px solid #e7e7e7;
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
  color: #181818;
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
  color: #ffffff;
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
  flex: 0 0 19px;
  align-items: center;
  box-sizing: border-box;
  width: 100%;
  height: 19px;
  min-height: 19px;
  gap: 8px;
  padding: 2px 5px;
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
  color: #181818;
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

.calendar-month__event:hover {
  filter: brightness(0.98);
}

.calendar-year {
  display: grid;
  box-sizing: border-box;
  grid-template-columns: repeat(4, 358px);
  justify-content: space-between;
  align-items: stretch;
  column-gap: 0;
  row-gap: 20px;
  width: var(--calendar-year-content-width);
  max-width: var(--calendar-year-content-width);
  min-width: var(--calendar-year-content-width);
  margin: 0 auto;
  padding: 0;
  overflow-x: visible;
  background: #ffffff;
}

.calendar-year__month {
  display: flex;
  box-sizing: border-box;
  justify-content: flex-start;
  align-items: center;
  width: 358px;
  max-width: 358px;
  height: auto;
  min-width: 358px;
  flex-direction: column;
  padding: 15px;
  background: #f8f9fd;
  border-radius: 10px;
}

.calendar-year__month h2 {
  flex: 0 0 19px;
  width: 100%;
  height: 19px;
  margin: 0;
  color: #181818;
  font-family: 'Inter', sans-serif;
  font-style: normal;
  font-size: 16px;
  font-weight: 700;
  line-height: 19px;
  letter-spacing: 0;
  text-align: center;
}

.calendar-year__month--current h2 {
  color: #77a6ff;
}

.calendar-year__weekdays {
  display: grid;
  flex: 0 0 40px;
  grid-template-columns: repeat(7, 40px);
  column-gap: 8px;
  width: 328px;
  height: 40px;
  margin-top: 10px;
}

.calendar-year__weekdays span {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  color: #77a6ff;
  font-family: 'Inter', sans-serif;
  font-style: normal;
  font-size: 14px;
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
  column-gap: 8px;
  row-gap: 0;
  align-content: start;
  width: 328px;
  margin-top: 0;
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
  color: #181818;
  background: #f8f9fd;
  border: none;
  border-radius: 0;
  cursor: default;
  font-family: 'Inter', sans-serif;
  font-style: normal;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
  letter-spacing: 0;
}

.calendar-year__day-popover .calendar-year__day {
  cursor: pointer;
}

.calendar-year__day--outside {
  color: #b8b8b8;
}

.calendar-year__day--today {
  color: #77a6ff;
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

.calendar-year__day-markers {
  position: absolute;
  top: 30px;
  left: 50%;
  display: flex;
  flex-direction: column;
  gap: 2px;
  transform: translateX(-50%);
}

.calendar-year__day-marker {
  display: block;
  width: 18px;
  height: 3px;
  border-radius: 2px;
}

.calendar-year__day-marker--meeting {
  background: #407bff;
}

.calendar-year__day-marker--board_task {
  background: #793aff;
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
  background: #ffffff;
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
  color: #181818;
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
  color: #181818;
  background: transparent;
  border: none;
  border-radius: 0;
}

.calendar-year-popover__close:hover {
  color: #181818;
  background: transparent;
}

.calendar-year-popover__close :deep(.icon-yui-kit) {
  width: 16px;
  height: 16px;
  color: #181818;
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
  background: #77a6ff;
  background-clip: padding-box;
  border-left: 3px solid transparent;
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
  gap: 8px;
  padding: 2px 5px 2px 3px;
  overflow: hidden;
  text-align: left;
  background: #d6e4ff;
  border: none;
  border-left: 2px solid #407bff;
  border-radius: 0 10px 10px 0;
  cursor: pointer;
  font-family: 'Inter', sans-serif;
  letter-spacing: 0;
}

.calendar-year-popover__event span {
  flex: 0 0 69px;
  overflow: hidden;
  color: #407bff;
  font-size: 12px;
  font-weight: 400;
  line-height: 15px;
  white-space: nowrap;
}

.calendar-year-popover__event strong {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  color: #181818;
  font-size: 12px;
  font-weight: 400;
  line-height: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.calendar-year-popover__event--board_task {
  background: #f0eafd;
  border-left-color: #793aff;
}

.calendar-year-popover__event--board_task span {
  color: #793aff;
}

.calendar-loading {
  position: absolute;
  right: 16px;
  bottom: 16px;
  padding: 8px 12px;
  color: var(--text-neutral-color);
  background: var(--white);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  box-shadow: 0 4px 14px #0000000d;
  font-size: 13px;
}

.calendar-meeting-modal {
  --calendar-meeting-date-width: 156px;
  --calendar-meeting-time-width: 164px;
  --calendar-meeting-participants-width: 150px;
}

.calendar-meeting-modal--date-empty {
  --calendar-meeting-date-width: 99px;
}

.calendar-meeting-modal--time-empty {
  --calendar-meeting-time-width: 119px;
}

.calendar-meeting-modal--participants-empty {
  --calendar-meeting-participants-width: 95px;
}

.calendar-meeting-modal :deep(.modal-yui-kit__modal-content) {
  width: min(587px, 100vw) !important;
  min-width: min(587px, 100vw);
}

.calendar-meeting-modal :deep(.modal-right__content) {
  min-height: 100%;
  padding: 30px;
}

.calendar-meeting-modal :deep(.modal-right__main) {
  gap: 0;
}

.calendar-create-options {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  width: 100%;
  height: 100%;
}

.calendar-create-option {
  width: 220px;
  height: 140px;
  color: #181818;
  text-align: left;
  --font-size: 14px;
}

.calendar-create-option__icon {
  flex: none;
  width: 40px;
  height: 40px;
}

.calendar-create-option__content {
  display: block;
  color: #181818;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
}

.calendar-meeting-form {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 683px;
  color: #181818;
  background: #ffffff;
}

.calendar-meeting-form__title {
  width: 100%;
  margin: 0 0 17px;
  padding: 4px 0 0;
  color: #181818;
  background: transparent;
  border: none;
  outline: none;
  font-family: inherit;
  font-size: 20px;
  font-weight: 400;
  line-height: 24px;
}

.calendar-meeting-form__title::placeholder {
  color: #b8b8b8;
  opacity: 1;
}

.calendar-meeting-form__attributes {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e7e7e7;
}

.calendar-meeting-form__attribute {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 34px;
}

.calendar-meeting-form__label {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  color: #757d8a;
  font-size: 14px;
  font-weight: 700;
  line-height: 17px;
}

.calendar-meeting-form__date {
  width: var(--calendar-meeting-date-width);
  margin-left: auto;
}

.calendar-meeting-form__date :deep(.date-picker-yui-kit__header-btn) {
  box-sizing: border-box;
  flex-wrap: nowrap;
  align-items: center;
  width: var(--calendar-meeting-date-width);
  height: 34px;
  min-height: 34px;
  max-height: 34px;
  padding: 4px;
  gap: 5px;
}

.calendar-meeting-form__date :deep(.date-picker-yui-kit__header-btn > span) {
  flex: 1 1 auto;
  min-width: 0;
  line-height: 17px;
  white-space: nowrap;
}

.calendar-meeting-form__date :deep(.date-picker-close-yui-kit) {
  box-sizing: border-box;
  flex: 0 0 24px;
  width: 24px;
  min-width: 24px;
  max-width: 24px;
  height: 24px;
  min-height: 24px;
  max-height: 24px;
  padding: 4px;
  border: 0;
}

.calendar-meeting-form__date :deep(.date-picker-close-yui-kit .icon-yui-kit) {
  width: 16px;
  height: 16px;
  font-size: 16px;
}

.calendar-meeting-form__date :deep(.date-picker-yui-kit__wrapper) {
  position: relative;
  z-index: 100;
}

.calendar-meeting-modal :deep(.popover-content:has(.date-picker-yui-kit)) {
  z-index: 9999;
  max-width: calc(100vw - 60px);
  max-height: calc(100vh - 20px);
  overflow: auto;
  translate: calc(var(--calendar-meeting-date-width) - 100%) 0;
}

.calendar-meeting-form__time-range {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  width: var(--calendar-meeting-time-width);
  height: 34px;
  margin-left: auto;
  padding: 0 6px;
  border: 1px solid #e7e7e7;
  border-radius: 10px;
}

.calendar-meeting-form__time-range :deep(.time-picker-select) {
  height: 32px;
  padding: 0;
  border: none;
  border-radius: 0;
}

.calendar-meeting-form__time-range :deep(.time-picker-select-content) {
  min-width: 0;
  padding: 4px 0;
  justify-content: center;
  gap: 0;
}

.calendar-meeting-form__time-range
  :deep(.time-picker-select-content > .icon-yui-kit) {
  display: none;
}

.calendar-meeting-form__time-range
  :deep(.time-picker-select:first-child .time-picker-select-content) {
  gap: 7px;
}

.calendar-meeting-form__time-range
  :deep(
    .time-picker-select:first-child .time-picker-select-content > .icon-yui-kit
  ) {
  display: block;
  flex: none;
  width: 20px;
  height: 20px;
  font-size: 20px;
}

.calendar-meeting-form__time-dash {
  margin: 0 5px 0 6px;
  color: #757d8a;
  font-size: 14px;
  line-height: 17px;
}

.calendar-meeting-form__time-range :deep(.time-picker-select-content > span) {
  flex: none;
  color: #757d8a;
  white-space: nowrap;
}

.calendar-meeting-form__time-clear {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 20px;
  min-width: 20px;
  max-width: 20px;
  height: 20px;
  min-height: 20px;
  max-height: 20px;
  margin-left: auto;
  padding: 2px;
  color: #757d8a;
  background: #ffffff;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.calendar-meeting-form__time-clear:hover {
  background: #f8f9fd;
}

.calendar-meeting-form__time-range--filled {
  padding: 4px;
}

.calendar-meeting-form__time-range--filled
  :deep(.time-picker-select:first-child) {
  flex: 0 0 68px;
  width: 68px;
}

.calendar-meeting-form__time-range--filled
  :deep(.time-picker-select:not(:first-child)) {
  flex: 0 0 39px;
  width: 39px;
}

.calendar-meeting-form__time-range--filled :deep(.time-picker-select),
.calendar-meeting-form__time-range--filled :deep(.time-picker-select-content) {
  box-sizing: border-box;
  height: 24px;
}

.calendar-meeting-form__time-range--filled :deep(.time-picker-select-content) {
  width: 100%;
  padding: 0;
}

.calendar-meeting-form__time-range--filled
  :deep(.time-picker-select:first-child .time-picker-select-content) {
  gap: 5px;
}

.calendar-meeting-form__time-range--filled
  :deep(.time-picker-select-content > span) {
  flex: 0 0 39px;
  width: 39px;
  overflow: hidden;
  line-height: 17px;
  text-align: center;
  white-space: nowrap;
}

.calendar-meeting-form__time-range--filled
  :deep(
    .time-picker-select:first-child .time-picker-select-content > .icon-yui-kit
  ) {
  flex: 0 0 24px;
  width: 24px;
  height: 24px;
  font-size: 24px;
}

.calendar-meeting-form__time-range--filled .calendar-meeting-form__time-dash {
  flex: 0 0 10px;
  width: 10px;
  margin: 0 5px;
  text-align: center;
}

.calendar-meeting-form__time-range--filled .calendar-meeting-form__time-clear {
  width: 24px;
  height: 24px;
  margin-left: auto;
  padding: 4px;
  color: #181818;
}

.calendar-meeting-form__participants {
  --filter-padding: 7px 10px;
  width: var(--calendar-meeting-participants-width);
  margin-left: auto;
}

.calendar-meeting-form__participants :deep(.select-list-yui-kit) {
  --width: fit-content;
}

.calendar-meeting-form__participants :deep(.filter__header) {
  box-sizing: border-box;
  width: var(--calendar-meeting-participants-width);
  height: 34px;
  padding: 6px 9px;
  border: 1px solid #e7e7e7;
  border-radius: 10px;
}

.calendar-meeting-form__participants
  :deep(.filter__header .base-yui-kit.default-yui-kit span) {
  box-sizing: border-box;
  justify-content: center;
  width: 75px;
  height: 20px;
  padding: 2px 5px;
  background: #e7e7e7;
}

.calendar-meeting-form__participants
  :deep(.filter__header .base-yui-kit.blue-yui-kit span) {
  box-sizing: border-box;
  justify-content: center;
  width: 82px;
  height: 20px;
  padding: 2px 5px;
  color: #407bff;
  background: #d6e4ff;
  font-size: 12px;
  font-weight: 700;
  line-height: 15px;
}

.calendar-meeting-form__participants :deep(.filter__count) {
  color: #757d8a;
  font-size: 14px;
  font-weight: 400;
  line-height: 18px;
}

.calendar-meeting-form__participants :deep(.filter__cross) {
  flex: none;
  width: 20px;
  height: 20px;
  color: #757d8a;
  background: #ffffff;
  border-radius: 5px;
}

.calendar-meeting-form__participants :deep(.filter__header-title:empty) {
  display: none;
}

.calendar-meeting-form__participants :deep(.filter__header:hover) {
  background: #f2f7ff;
  border-color: transparent;
}

.calendar-meeting-form__participants :deep(.filter__values),
.calendar-meeting-form__participants :deep(.filter__options) {
  right: 0;
  left: auto;
}

.calendar-meeting-form__participants :deep(.filter__options) {
  right: 30px !important;
  left: auto !important;
  width: min(334px, calc(100vw - 60px));
  max-width: calc(100vw - 60px);
  max-height: min(390px, calc(100vh - 210px));
  transform: none !important;
}

.calendar-meeting-form__section {
  border-bottom: 1px solid #e7e7e7;
}

.calendar-meeting-form__call {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 10px 0 14px;
}

.calendar-meeting-form__call-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  width: 100%;
  height: 24px;
}

.calendar-meeting-form__call label {
  color: #757d8a;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 600;
  line-height: 17px;
}

.calendar-meeting-form__call-input {
  width: 100%;
}

.calendar-meeting-form__call
  :deep(.calendar-meeting-form__call-input.input-yui-kit) {
  height: 44px;
  background: #f8f9fd;
  border-radius: 5px;
}

.calendar-meeting-form__call
  :deep(.calendar-meeting-form__call-input.input-yui-kit::before) {
  border-color: transparent;
}

.calendar-meeting-form__call-input :deep(.input-yui-kit__input) {
  color: #181818;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
}

.calendar-meeting-form__call-copy-tooltip {
  display: flex;
  flex: none;
  width: 24px;
  height: 24px;
}

.calendar-meeting-form__call-copy {
  flex: none;
  color: #757d8a;
  cursor: pointer;
}

.calendar-meeting-form__call-copy:hover {
  color: #407bff;
}

.calendar-meeting-form__call-copy--disabled {
  color: #b8b8b8;
  cursor: default;
}

.calendar-meeting-form__call-copy--disabled:hover {
  color: #b8b8b8;
}

.calendar-meeting-form__description {
  position: relative;
  flex: none;
  box-sizing: border-box;
  height: 364px;
  min-height: 364px;
  padding: 0;
  border-bottom: none;
}

.calendar-meeting-form__description::after {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 1;
  height: 1px;
  background: #e7e7e7;
  content: '';
  pointer-events: none;
}

.calendar-meeting-form__description :deep(.input-yui-kit) {
  height: 100%;
  min-height: 364px;
  display: block;
  background: #ffffff;
}

.calendar-meeting-form__description :deep(.input-yui-kit::before) {
  border-color: transparent !important;
}

.calendar-meeting-form__description :deep(.input-yui-kit__input) {
  width: 100%;
  height: 100%;
  min-height: 364px;
  padding: 20px 15px;
  color: #181818;
  background: #ffffff;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
}

.calendar-meeting-form__description :deep(.input-yui-kit__input::placeholder) {
  color: #b8b8b8;
  opacity: 1;
}

.calendar-meeting-form__actions {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.calendar-meeting-form__actions-main {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
}

.calendar-meeting-form__actions :deep(.button-yui-kit) {
  box-sizing: border-box;
  justify-content: center;
  height: 50px;
  min-height: 50px;
  max-height: 50px;
  padding: 16px 13px;
  border-radius: 5px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
  letter-spacing: 0;
}

.calendar-meeting-form__actions :deep(.calendar-meeting-form__delete-button),
.calendar-meeting-form__actions-main
  :deep(.calendar-meeting-form__cancel-button) {
  width: 94px;
  min-width: 94px;
  max-width: 94px;
  color: #181818;
  background: #ffffff;
  border: 1px solid #9cbeff;
}

.calendar-meeting-form__actions-main
  :deep(.calendar-meeting-form__submit-button) {
  width: 100px;
  min-width: 100px;
  max-width: 100px;
  color: #ffffff;
  background: #77a6ff;
  border: none;
}

.calendar-meeting-form__actions-main
  :deep(.calendar-meeting-form__submit-button:disabled) {
  color: #757d8a;
  background: #f5f5f5;
  border: none;
}

@media (max-width: 820px) {
  .calendar-workspace {
    padding: 0 20px 20px;
  }

  .calendar-toolbar {
    height: auto;
  }

  .calendar-toolbar__actions {
    justify-content: flex-start;
    flex-wrap: wrap;
    margin-left: 0;
  }

  .calendar-meeting-modal :deep(.modal-right__content) {
    padding: 20px;
  }

  .calendar-meeting-modal :deep(.popover-content:has(.date-picker-yui-kit)) {
    max-width: calc(100vw - 40px);
  }

  .calendar-meeting-form__participants :deep(.filter__options) {
    right: 20px !important;
    width: min(334px, calc(100vw - 40px));
    max-width: calc(100vw - 40px);
  }

  .calendar-meeting-form__attribute {
    gap: 10px;
  }
}
</style>
