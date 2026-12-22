<template>
  <BasePage
    class="calendar-base-page"
    data-testid="CalendarPage"
    @unmount-support="startThisTour"
  >
    <template #title>{{ $tt('leftMenu.calendar') }}</template>

    <template #default>
      <div class="calendar-page" data-tour-id="Calendar-Workspace">
        <section
          class="calendar-workspace"
          :class="`calendar-workspace--${currentViewMode}`"
          :data-tour-id="CALENDAR_SCROLLABLE_GRID_TOUR_IDS[currentViewMode]"
          @wheel.ctrl.prevent="onCalendarZoomWheel"
        >
          <CalendarToolbar
            v-model:selected-project-key="selectedProjectKey"
            v-model:selected-user-keys="selectedUserKeys"
            :current-view-mode="currentViewMode"
            :project-options="projectOptions"
            :selected-month-name="selectedMonthName"
            :selected-month-year="selectedMonthYear"
            :selected-view-mode-label="selectedViewModeLabel"
            :show-user-filter="isAdmin"
            :user-options="calendar.userOptions"
            :view-mode-options="viewModeOptions"
            @create="openCreateModal()"
            @project-change="reloadWithProjectFilter"
            @shift="shiftPeriod"
            @today="goToday"
            @user-change="reloadWithUserFilter"
            @view-mode-change="onViewModeChange"
          />

          <CalendarTimeGrid
            v-if="currentViewMode === 'day' || currentViewMode === 'week'"
            ref="calendarGridRef"
            data-tour-id="Calendar-TimeGrid"
            :current-time-style="currentTimeStyle"
            :event-layouts-for-day="eventLayoutsForDay"
            :format-event-time="formatEventTime"
            :grid-style="calendarGridStyle"
            :is-loading="calendar.loading"
            :is-today="isToday"
            :is-weekend="isWeekend"
            :participant-label="participantLabel"
            :time-slots="timeSlots"
            :view-mode="currentViewMode"
            :visible-days="visibleDays"
            :weekday-label="weekdayLabel"
            @create="openCreateModal"
            @open-event="openEvent"
          />

          <CalendarMonthGrid
            v-else-if="currentViewMode === 'month'"
            :events-for-day="monthEventsForDay"
            :format-event-time="formatEventTime"
            :is-loading="calendar.loading"
            :is-outside-selected-month="isOutsideSelectedMonth"
            :is-today="isToday"
            :is-weekend="isWeekend"
            :visible-days="visibleMonthDays"
            :weekdays="monthWeekdays"
            @create="openCreateModal"
            @open-event="openEvent"
          />

          <CalendarYearGrid
            v-else
            :active-popover-date-key="state.yearPopoverDateKey"
            :format-event-time="formatEventTime"
            :is-loading="calendar.loading"
            :months="yearCalendarMonths"
            :weekdays="yearWeekdays"
            :year-day-aria-label="yearDayAriaLabel"
            :year-day-popover-title="yearDayPopoverTitle"
            @close-day="closeYearDayPopover"
            @close-popover="closeYearDayPopoverByButton"
            @create="openCreateModal"
            @open-event="openYearPopoverEvent"
            @toggle-day="toggleYearDayPopover"
          />
        </section>
      </div>

      <BaseModal
        class="calendar-create-dialog"
        height="260px"
        :data-tour-id="
          state.createModalOpen ? 'CalendarCreate-Main' : undefined
        "
        :open="state.createModalOpen"
        :width="isBoardTaskCreationEnabled ? '760px' : '540px'"
        @close="closeCreateModal"
      >
        <BaseTitle
          class="calendar-create-dialog__title"
          data-testid="CalendarCreate-Title"
          @unmount-support="startCreateTour"
        >
          Создание события
        </BaseTitle>

        <div class="calendar-create-options">
          <YCard
            v-if="isBoardTaskCreationEnabled"
            v-permission-disabled="CALENDAR_BOARD_TASK_CREATE_POLICY"
            class="calendar-create-option"
            data-tour-id="CalendarCreate-Task"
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
            v-permission-disabled="CALENDAR_PERMISSIONS.create"
            class="calendar-create-option"
            data-tour-id="CalendarCreate-Meeting"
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

          <YCard
            v-permission-disabled="CALENDAR_MARK_ADMIN_POLICY"
            class="calendar-create-option"
            data-tour-id="CalendarCreate-Mark"
            role="button"
            tabindex="0"
            @click="startCreateMark"
            @keydown.enter="startCreateMark"
            @keydown.space.prevent="startCreateMark"
          >
            <template #left>
              <svg
                aria-hidden="true"
                class="calendar-create-option__icon"
                fill="none"
                height="40"
                viewBox="0 0 40 40"
                width="40"
              >
                <path
                  d="M20 33.333c7.364 0 13.333-5.97 13.333-13.333S27.364 6.667 20 6.667 6.667 12.636 6.667 20 12.636 33.333 20 33.333Z"
                  stroke="#77A6FF"
                  stroke-width="1.708"
                />
                <path
                  d="M20 13.333v7.5M20 26.667h.013"
                  stroke="#77A6FF"
                  stroke-linecap="round"
                  stroke-width="1.95"
                />
              </svg>
            </template>
            <span class="calendar-create-option__content">Отметка</span>
          </YCard>
        </div>
      </BaseModal>

      <CalendarMeetingModal
        :event="editingMeetingEvent"
        :initial-context="createContext"
        :open="state.meetingModalOpen"
        :user-options="calendar.userOptions"
        @close="closeMeetingModal"
        @delete="deleteMeeting"
        @save="saveMeeting"
      />
      <CalendarMarkModal
        :event="editingMarkEvent"
        :initial-context="createContext"
        :open="state.markModalOpen"
        :users="calendar.users"
        @close="closeMarkModal"
        @delete="deleteMark"
        @save="saveMark"
      />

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
import BasePage from '@/components/BasePage/BasePage.vue';
import { localizeCalendarError } from '@/api/calendar';
import type { ICalendarEvent } from '@/api/calendar';
import CalendarMonthGrid from '@/components/Calendar/CalendarMonthGrid.vue';
import CalendarTimeGrid from '@/components/Calendar/CalendarTimeGrid.vue';
import CalendarToolbar from '@/components/Calendar/CalendarToolbar.vue';
import CalendarYearGrid from '@/components/Calendar/CalendarYearGrid.vue';
import CalendarMarkModal from '@/components/Calendar/CalendarMarkModal.vue';
import CalendarMeetingModal from '@/components/Calendar/CalendarMeetingModal.vue';
import type { ICalendarMeetingSubmitPayload } from '@/components/Calendar/interfaces/calendar-meeting';
import type { ICalendarMarkSubmitPayload } from '@/components/Calendar/interfaces/calendar-mark';
import {
  clearCalendarEventId,
  getCalendarEventId
} from '@/components/Calendar/utils/calendar-event-link';
import type {
  CalendarViewMode,
  ICalendarCreateContext,
  ICalendarEventLayout,
  ICalendarEventLayoutCandidate,
  ICalendarTimeGridExpose,
  IYearCalendarDay,
  IYearCalendarMonth
} from '@/views/Calendar/interfaces/calendar';
import { useCalendarState } from './composables/use-calendar-state';
import { useAuthStore } from '@/stores/auth';
import { useTaskBoardStore } from '@/stores/task-board';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import { usePermissionsStore } from '@/stores/permissions';
import { useCalendarSocket } from '@/views/Calendar/composables/useCalendarSocket';
import { useNotificationsStore } from '@/stores/notifications';
import ModalTask, {
  type ITaskSavePayload
} from '@/views/TaskBoard/ModalTask.vue';
import { deleteTaskDraft } from '@/views/TaskBoard/composables/useTaskDrafts';
import { useTour } from '@/extensions/use-tour';
import type { TourStep } from '@/stores/onboarding';
import { calendarTour } from '@/views/Calendar/calendar.tour';
import { calendarCreateTour } from './calendar-create.tour';
import { layoutCalendarEventColumns } from '@/components/Calendar/utils/calendar-time-grid-layout';
import { floatingCalendarDateFromIso } from '@/utils/date/floating-calendar-date';
import {
  CALENDAR_BOARD_TASK_CREATE_POLICY,
  CALENDAR_MARK_ADMIN_POLICY,
  CALENDAR_PERMISSIONS,
  PROJECTS_PERMISSIONS
} from '@/utils/permissions/permission-policies';
import BaseModal from '@/UI/Modal/BaseModal.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';

const CALENDAR_SCROLLABLE_GRID_TOUR_IDS: Partial<
  Record<CalendarViewMode, string>
> = {
  month: 'Calendar-MonthGrid',
  year: 'Calendar-YearGrid'
};

const DAY_START_HOUR = 0;
const DAY_END_HOUR = 24;
const DEFAULT_VISIBLE_HOUR = 8;
const MARK_DISPLAY_START_HOUR = 8;
const MARK_DISPLAY_DURATION_MINUTES = 60;
const GRID_TIME_COLUMN_WIDTH = 73;
const GRID_DAY_MIN_WIDTH = 206;
const SLOT_HEIGHT = 64;
const YEAR_CALENDAR_CELLS = 42;
const CALENDAR_ZOOM_WHEEL_COOLDOWN_MS = 300;
const CALENDAR_ZOOM_MODES: CalendarViewMode[] = [
  'year',
  'month',
  'week',
  'day'
];
const isBoardTaskCreationEnabled =
  import.meta.env.VITE_CALENDAR_BOARD_TASK_CREATION_ENABLED === 'true';

const calendar = useCalendarState();
const authStore = useAuthStore();
const taskBoardStore = useTaskBoardStore();
const taskBoardProjectsStore = useTaskBoardProjectsStore();
const permissionsStore = usePermissionsStore();
const notificationsStore = useNotificationsStore();
const calendarSocket = useCalendarSocket();
const { startThisTour } = useTour('calendar-tour', getVisibleCalendarTour);
const { startThisTour: startCreateTour } = useTour(
  'calendar-create-tour',
  calendarCreateTour
);

/** Исключает из тура календаря цели, скрытые стилями интерфейса. */
function getVisibleCalendarTour(): TourStep[] {
  return calendarTour.filter(({ attachTo }) => {
    const target = document.querySelector(attachTo.element);
    // Скрытый стилями фильтр остаётся в DOM, но не имеет видимой области.
    return Boolean(target?.getClientRects().length);
  });
}

const viewModeOptions = [
  { key: 'day', value: 'День' },
  { key: 'week', value: 'Неделя' },
  { key: 'month', value: 'Месяц' },
  { key: 'year', value: 'Год' }
];
const monthWeekdays = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];
const yearWeekdays = ['П', 'В', 'С', 'Ч', 'П', 'С', 'В'];

const selectedProjectKey = ref('');
const selectedUserKeys = ref<string[]>([]);
const calendarGridRef = ref<ICalendarTimeGridExpose | null>(null);
const selectedViewModeKey = ref<CalendarViewMode>('week');
const deepLinkedEvent = ref<ICalendarEvent | null>(null);
const createContext = ref<ICalendarCreateContext | null>(null);
let lastCalendarZoomWheelAt = 0;

const selectedViewModeLabel = computed(() => {
  return (
    viewModeOptions.find(option => option.key === selectedViewModeKey.value)
      ?.value || viewModeOptions[1].value
  );
});

const state = reactive({
  createModalOpen: false,
  meetingModalOpen: false,
  markModalOpen: false,
  taskModalOpen: false,
  taskProjectId: null as number | null,
  taskColumnId: null as number | null,
  editingEventId: null as string | null,
  editingMarkEventId: null as string | null,
  yearPopoverDateKey: null as string | null
});

const editingMeetingEvent = computed(getEditingMeetingEvent);

const editingMarkEvent = computed(
  () =>
    calendar.events.find(event => event.id === state.editingMarkEventId) ||
    (deepLinkedEvent.value?.id === state.editingMarkEventId
      ? deepLinkedEvent.value
      : null) ||
    null
);

const timeSlots = computed(() =>
  Array.from({ length: DAY_END_HOUR - DAY_START_HOUR }, (_, index) => {
    return `${String(DAY_START_HOUR + index).padStart(2, '0')}:00`;
  })
);

const currentViewMode = computed<CalendarViewMode>(
  () => selectedViewModeKey.value || 'week'
);

const isAdmin = computed(
  () => Number(authStore.getAuth?.role?.id || authStore.getAuth?.rolesId) === 1
);

const projectOptions = computed(() =>
  taskBoardProjectsStore.projects.map(project => ({
    key: String(project.id),
    value: project.title
  }))
);

const visibleDays = computed(() => {
  if (currentViewMode.value === 'day') {
    return [startOfDay(calendar.selectedDate)];
  }

  return calendar.weekDays;
});

const visibleMonthDays = computed(() => {
  const start = startOfMonthGrid(calendar.selectedDate);
  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start);
    day.setDate(day.getDate() + index);
    return day;
  });
});

const selectedMonthName = computed(() => {
  const month = calendar.selectedDate.toLocaleDateString('ru-RU', {
    month: 'long'
  });
  return capitalizeFirstLetter(month);
});

const selectedMonthYear = computed(() =>
  String(calendar.selectedDate.getFullYear())
);

const visibleMonths = computed(() =>
  Array.from({ length: 12 }, (_, index) => {
    const month = new Date(calendar.selectedDate);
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

const viewRange = computed(() => getViewRange(calendar.selectedDate));

const currentTimeStyle = computed(() => {
  const now = new Date();
  return {
    top: `${getMinutesOffset(now) * (SLOT_HEIGHT / 60)}px`
  };
});

onMounted(async () => {
  scrollCalendarToWorkday();
  await Promise.all([
    calendar.loadInitialData(),
    // Проекты нужны только включённому сценарию создания Board-задачи.
    isBoardTaskCreationEnabled &&
    permissionsStore.canRequirement(PROJECTS_PERMISSIONS.view)
      ? taskBoardProjectsStore.fetchProjects()
      : Promise.resolve()
  ]);
  await openDeepLinkedEvent();
  calendarSocket.connect();
  calendarSocket.onEventCreated(calendar.applyEventForCurrentUser);
  calendarSocket.onEventUpdated(calendar.applyEventForCurrentUser);
  calendarSocket.onEventDeleted(data => calendar.removeEvent(data.id));
  calendarSocket.onCommentCreated(data =>
    calendar.applyComment(data.eventId, data.comment)
  );
});

/** Открывает событие из ссылки после загрузки начального состояния календаря. */
async function openDeepLinkedEvent(): Promise<void> {
  const eventId = getCalendarEventId();
  if (!eventId) return;

  const result = await calendar.loadEvent(eventId);
  if (!result.ok || !result.data) {
    notifyError(result.message, 'Не удалось открыть событие по ссылке');
    return;
  }

  calendar.setSelectedDate(eventBoundaryDate(result.data, 'startAt'));
  await reloadEvents();
  deepLinkedEvent.value = result.data;
  openEvent(result.data);
}

function scrollCalendarToWorkday() {
  if (!calendarGridRef.value) return;
  calendarGridRef.value.scrollToOffset(
    (DEFAULT_VISIBLE_HOUR - DAY_START_HOUR) * SLOT_HEIGHT
  );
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

async function reloadWithProjectFilter() {
  calendar.setProjectIds(
    selectedProjectKey.value ? [Number(selectedProjectKey.value)] : []
  );
  const result = await calendar.loadEvents({
    from: viewRange.value.from.toISOString(),
    to: viewRange.value.to.toISOString()
  });
  if (!result.ok) {
    notifyError(result.message, 'Не удалось обновить события календаря');
  }
}

async function reloadWithUserFilter() {
  calendar.setUserIds(
    selectedUserKeys.value
      .map(Number)
      .filter(userId => Number.isInteger(userId) && userId > 0)
  );
  await reloadEvents();
}

async function reloadEvents() {
  const result = await calendar.loadEvents({
    from: viewRange.value.from.toISOString(),
    to: viewRange.value.to.toISOString()
  });
  if (!result.ok) {
    notifyError(result.message, 'Не удалось загрузить события календаря');
  }
}

function shiftPeriod(direction: -1 | 1) {
  closeYearDayPopover();
  const date = new Date(calendar.selectedDate);

  if (currentViewMode.value === 'day') {
    date.setDate(date.getDate() + direction);
  } else if (currentViewMode.value === 'month') {
    date.setMonth(date.getMonth() + direction);
  } else if (currentViewMode.value === 'year') {
    date.setFullYear(date.getFullYear() + direction);
  } else {
    date.setDate(date.getDate() + direction * 7);
  }

  calendar.setSelectedDate(date);
  reloadEvents();
}

async function onViewModeChange(mode: string) {
  closeYearDayPopover();
  selectedViewModeKey.value = mode as CalendarViewMode;
  reloadEvents();
  await nextTick();
  scrollCalendarToWorkday();
}

function onCalendarZoomWheel(event: WheelEvent): void {
  if (!event.deltaY) return;

  const now = Date.now();
  if (now - lastCalendarZoomWheelAt < CALENDAR_ZOOM_WHEEL_COOLDOWN_MS) {
    return;
  }

  const currentModeIndex = CALENDAR_ZOOM_MODES.indexOf(currentViewMode.value);
  const direction = event.deltaY < 0 ? 1 : -1;
  const nextModeIndex = Math.max(
    0,
    Math.min(CALENDAR_ZOOM_MODES.length - 1, currentModeIndex + direction)
  );

  const nextMode = CALENDAR_ZOOM_MODES[nextModeIndex];
  if (!nextMode || nextMode === currentViewMode.value) return;

  lastCalendarZoomWheelAt = now;
  void onViewModeChange(nextMode);
}

function goToday() {
  closeYearDayPopover();
  calendar.setSelectedDate(new Date());
  reloadEvents();
}

/** Открывает выбор типа события с контекстом выбранной ячейки или без него. */
function openCreateModal(context: ICalendarCreateContext | null = null): void {
  // Клонируем даты, чтобы формы не могли изменить данные календарной сетки.
  createContext.value = context
    ? {
        date: new Date(context.date),
        startAt: context.startAt ? new Date(context.startAt) : null,
        endAt: context.endAt ? new Date(context.endAt) : null
      }
    : null;
  // После фиксации контекста открываем прежний выбор типа создаваемого события.
  state.createModalOpen = true;
}

/** Открывает чистую форму создания встречи. */
function startCreateMeeting(): void {
  // Закрываем окно выбора типа создаваемого события.
  state.createModalOpen = false;
  // Сбрасываем идентификатор, чтобы модалка перешла в режим создания.
  state.editingEventId = null;
  // Открываем самостоятельный компонент формы встречи.
  state.meetingModalOpen = true;
}
function startCreateMark(): void {
  // Создание отметок является системной возможностью администратора.
  if (!permissionsStore.canRequirement(CALENDAR_MARK_ADMIN_POLICY)) return;

  state.createModalOpen = false;
  state.editingMarkEventId = null;
  state.markModalOpen = true;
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
  // Контекст ячейки относится только к встречам и отметкам из этой задачи.
  createContext.value = null;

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
  // Закрытый выбор не должен влиять на следующее создание через кнопку.
  createContext.value = null;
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
    calendar.users.map(user => [user.login.trim().toLowerCase(), user.id])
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
  const calendarResult = await calendar.upsertTaskRef({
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
  calendar.setSelectedEvent(event.id);
  if (event.type === 'meeting') {
    openMeetingModal(event);
    return;
  }
  if (event.type === 'mark') {
    openMarkModal(event);
  }
}

/** Открывает выбранную отметку для редактирования. */
function openMarkModal(event: ICalendarEvent): void {
  state.editingMarkEventId = event.id;
  state.markModalOpen = true;
}

/** Закрывает форму отметки и очищает выбранное событие. */
function closeMarkModal(): void {
  state.markModalOpen = false;
  state.editingMarkEventId = null;
  deepLinkedEvent.value = null;
  calendar.setSelectedEvent(null);
  clearCalendarEventId();
  // Начальная дата использована и не переносится в следующую форму.
  createContext.value = null;
}

/** Создаёт или обновляет отметку. */
async function saveMark(payload: ICalendarMarkSubmitPayload): Promise<void> {
  // Не отправляем создание или изменение отметки от неадминистратора.
  if (!permissionsStore.canRequirement(CALENDAR_MARK_ADMIN_POLICY)) return;

  const result = state.editingMarkEventId
    ? await calendar.updateMark(state.editingMarkEventId, payload)
    : await calendar.createMark(payload);

  if (!result.ok) {
    notifyError(result.message, 'Не удалось сохранить отметку');
    return;
  }

  notify('Успешно', result.message);
  closeMarkModal();
}

/** Архивирует открытую отметку. */
async function deleteMark(eventId: string): Promise<void> {
  // Архивирование отметки не отправляется без разрешения роли.
  if (!permissionsStore.canRequirement(CALENDAR_PERMISSIONS.archive)) return;

  const result = await calendar.deleteMark(eventId);
  if (!result.ok) {
    notifyError(result.message, 'Не удалось архивировать отметку');
    return;
  }
  notify('Успешно', result.message);
  closeMarkModal();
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

/** Возвращает редактируемую встречу из store или deep-link состояния. */
function getEditingMeetingEvent(): ICalendarEvent | null {
  // Сначала ищем актуальную версию события в основном списке календаря.
  const storedEvent = calendar.events.find(
    event => event.id === state.editingEventId
  );
  // Store остаётся приоритетным источником данных после socket-обновлений.
  if (storedEvent) return storedEvent;

  // Deep-link событие используется, пока оно ещё не попало в текущий диапазон.
  if (deepLinkedEvent.value?.id === state.editingEventId) {
    return deepLinkedEvent.value;
  }

  // В режиме создания и при отсутствии события передаём null.
  return null;
}

/** Открывает выбранную встречу для редактирования. */
function openMeetingModal(event: ICalendarEvent): void {
  // Сохраняем идентификатор для вычисления props самостоятельной модалки.
  state.editingEventId = event.id;
  // Компонент сам заполнит форму из переданного события.
  state.meetingModalOpen = true;
}

/** Закрывает форму встречи и очищает выбранное событие. */
function closeMeetingModal(): void {
  // Скрываем модалку и сбрасываем режим редактирования.
  state.meetingModalOpen = false;
  state.editingEventId = null;
  // Очищаем временное deep-link событие и выбор в store.
  deepLinkedEvent.value = null;
  calendar.setSelectedEvent(null);
  // Удаляем идентификатор события из URL после закрытия.
  clearCalendarEventId();
  // Начальный интервал использован и не переносится в следующую форму.
  createContext.value = null;
}

/** Создаёт или обновляет встречу из payload модального компонента. */
async function saveMeeting(
  payload: ICalendarMeetingSubmitPayload
): Promise<void> {
  // Наличие идентификатора определяет операцию обновления или создания.
  const result = state.editingEventId
    ? await calendar.updateMeeting(state.editingEventId, payload)
    : await calendar.createMeeting(payload);

  // Ошибка API оставляет форму открытой для исправления или повторной попытки.
  if (!result.ok) {
    notifyError(result.message, 'Не удалось сохранить встречу');
    return;
  }

  // После успешной операции показываем прежнее уведомление и закрываем форму.
  notify('Успешно', result.message);
  closeMeetingModal();
}

/** Архивирует встречу по идентификатору из модального компонента. */
async function deleteMeeting(eventId: string): Promise<void> {
  // Архивирование встречи не отправляется без разрешения роли.
  if (!permissionsStore.canRequirement(CALENDAR_PERMISSIONS.archive)) return;

  // Передаём в store идентификатор, подтверждённый открытым событием модалки.
  const result = await calendar.deleteMeeting(eventId);
  // Ошибка API не закрывает модалку и сохраняет пользовательский контекст.
  if (!result.ok) {
    notifyError(result.message, 'Не удалось архивировать встречу');
    return;
  }
  // Успешное архивирование завершает прежний сценарий закрытием формы.
  notify('Успешно', result.message);
  closeMeetingModal();
}

function eventsForDay(day: Date): ICalendarEvent[] {
  const dayStart = startOfDay(day);
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate() + 1);
  return calendar.events.filter(event => {
    const eventStart = eventBoundaryDate(event, 'startAt');
    const eventEnd = eventBoundaryDate(event, 'endAt');
    return eventStart < dayEnd && eventEnd > dayStart;
  });
}

/** Возвращает границу события, сохраняя плавающую календарную дату отметки. */
function eventBoundaryDate(
  event: ICalendarEvent,
  boundary: 'startAt' | 'endAt'
): Date {
  // У отметок ISO-дата является календарным днём, а не абсолютным временем.
  if (event.type === 'mark') {
    return floatingCalendarDateFromIso(event[boundary]);
  }

  // Встречи и задачи продолжают учитывать часовой пояс как раньше.
  return new Date(event[boundary]);
}

function compareEventsByTime(
  left: ICalendarEvent,
  right: ICalendarEvent
): number {
  const startDifference =
    eventBoundaryDate(left, 'startAt').getTime() -
    eventBoundaryDate(right, 'startAt').getTime();
  if (startDifference !== 0) return startDifference;

  const endDifference =
    eventBoundaryDate(left, 'endAt').getTime() -
    eventBoundaryDate(right, 'endAt').getTime();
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

    return {
      date,
      key: localDateKey(date),
      isOutside,
      isToday: !isOutside && isToday(date),
      events
    };
  });
}

/** Возвращает визуальный интервал события внутри дневной временной сетки. */
function eventDisplayRange(event: ICalendarEvent, day: Date) {
  if (event.type !== 'mark') {
    return {
      start: new Date(event.startAt),
      end: new Date(event.endAt)
    };
  }

  const start = startOfDay(day);
  start.setHours(MARK_DISPLAY_START_HOUR, 0, 0, 0);
  const end = new Date(
    start.getTime() + MARK_DISPLAY_DURATION_MINUTES * 60 * 1000
  );

  return { start, end };
}

/** Формирует размеры и вертикальную позицию события во временной сетке. */
function eventStyle(event: ICalendarEvent, day: Date) {
  const { start, end } = eventDisplayRange(event, day);
  const duration = Math.max(30, (end.getTime() - start.getTime()) / 60000);
  return {
    top: `${getMinutesOffset(start) * (SLOT_HEIGHT / 60)}px`,
    height: `${Math.max(34, duration * (SLOT_HEIGHT / 60) - 4)}px`
  };
}

function eventLayoutsForDay(day: Date): ICalendarEventLayout[] {
  const candidates: ICalendarEventLayoutCandidate[] = eventsForDay(day)
    .filter(event => event.type === 'mark' || !event.allDay)
    .map(event => {
      const range = eventDisplayRange(event, day);
      return {
        event,
        start: range.start.getTime(),
        end: range.end.getTime()
      };
    });

  return layoutCalendarEventColumns(candidates).map(layout => {
    const columnWidth = 100 / layout.columnCount;
    return {
      event: layout.event,
      stacked: false,
      style: {
        ...eventStyle(layout.event, day),
        left: `${layout.columnIndex * columnWidth}%`,
        width: `${layout.columnSpan * columnWidth}%`,
        zIndex: 4 + layout.layer
      }
    };
  });
}

function getMinutesOffset(date: Date): number {
  const minutes = (date.getHours() - DAY_START_HOUR) * 60 + date.getMinutes();
  return Math.max(0, Math.min(minutes, (DAY_END_HOUR - DAY_START_HOUR) * 60));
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
    from: calendar.weekStart,
    to: calendar.weekEnd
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
  if (event.type === 'mark') return '';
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
  if (event.type === 'mark') {
    const user = calendar.users.find(item => item.id === event.ownerUserId);
    return user?.initial || user?.login || 'Сотрудник';
  }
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
  const selectedDate = calendar.selectedDate;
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
  box-sizing: border-box;
  width: 100%;
  min-height: calc(100vh - 120px);
  padding-top: 10px;
  container: calendar-page / inline-size;
}

.calendar-workspace {
  --calendar-year-content-width: 1575px;
  --calendar-month-content-width: 896px;
  position: relative;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 0 30px 30px;
  background: var(--surface-overlay);
  border: 1px solid var(--border-table);
  border-radius: 8px;
}

.calendar-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  min-height: 72px;
  padding: 12px;
  background: var(--surface-overlay);
}

.calendar-toolbar__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  margin-left: auto;
}

.calendar-toolbar__period {
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 700;
  line-height: 16px;
  margin-left: 2px;
  white-space: nowrap;
}

.calendar-toolbar__period--month {
  display: flex;
  align-items: baseline;
  gap: 5px;
  font-size: 20px;
  line-height: 24px;
}

.calendar-toolbar__period--month strong {
  color: var(--text-primary);
  font-weight: 700;
}

.calendar-toolbar__period--month span {
  color: var(--text-secondary);
  font-weight: 400;
}

.calendar-workspace--month .calendar-toolbar {
  padding: 0 12px;
  border-bottom: none;
}

.calendar-workspace--month .calendar-toolbar__period {
  margin-left: 0;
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
  border: 1px solid var(--border-hover);
  border-radius: 5px;
  color: var(--text-primary);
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
  padding: 0 14px;
  gap: 5px;
  color: var(--text-primary);
  background: var(--surface-overlay);
  border: 1px solid var(--border-hover);
  border-radius: 5px;
  box-shadow: none;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__current:hover),
.calendar-toolbar__select--view
  :deep(.select-list-yui-kit__current.active-yui-kit) {
  border-color: var(--border-hover);
}

.calendar-toolbar__select--view :deep(.dropdown-yui-kit__text) {
  flex: none;
  width: 35px;
  height: 17px;
  padding: 0;
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__current svg) {
  width: 16px;
  height: 16px;
  color: var(--text-primary);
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
  background: var(--surface-overlay);
  border: 1px solid var(--border-hover);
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
  color: var(--text-primary);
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
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
}

.calendar-toolbar__select--project {
  width: 112px;
  height: 40px;
}

.calendar-toolbar__select :deep(.filter__header:hover) {
  border-color: var(--border-hover);
}

.calendar-toolbar__select :deep(.filter__header-title) {
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 500;
  line-height: 17px;
}

.calendar-toolbar__select :deep(.filter__header-title__active) {
  color: var(--text-primary);
}

.calendar-toolbar__select :deep(.filter__header-tooltip) {
  display: flex;
  align-items: center;
}

.calendar-toolbar__select :deep(.badges-text) {
  color: var(--text-primary);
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
  color: var(--text-primary);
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
  color: var(--text-primary);
}

.calendar-toolbar__select--project :deep(.filter__header) {
  box-sizing: border-box;
  justify-content: flex-start;
  min-height: 40px;
  height: 40px;
  padding: 12px 10px;
  gap: 5px;
  background: var(--surface-overlay);
  border: 1px solid var(--border-table);
  border-radius: 5px;
  box-shadow: none;
}

.calendar-toolbar__select--project :deep(.filter__header:hover) {
  border-color: var(--border-table);
}

.calendar-toolbar__select--project :deep(.filter__header-title),
.calendar-toolbar__select--project :deep(.filter__header-title__active) {
  width: 54px;
  height: 17px;
  color: var(--text-secondary);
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
  background: var(--border-table);
  border-radius: 5px;
}

.calendar-toolbar__select--project :deep(.badges-text),
.calendar-toolbar__select--project :deep(.blue-yui-kit .badges-text) {
  width: 23px;
  height: 15px;
  color: var(--text-secondary);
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
  color: var(--text-primary);
  background: var(--white);
  border: 1px solid var(--border-hover);
  border-radius: 5px;
  box-shadow: none;
  gap: 0;
}

.calendar-icon-button:hover {
  background: var(--white);
  border-color: var(--border-hover);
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
  color: var(--text-primary);
  background: var(--white);
  border: 1px solid var(--border-hover);
  border-radius: 5px;
  font-size: 14px;
  font-weight: 500;
  line-height: 17px;
  box-shadow: none;
}

.calendar-toolbar__today:hover {
  color: var(--text-primary);
  background: var(--white);
  border-color: var(--border-hover);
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
  border: none;
  border-radius: 0;
}

.calendar-workspace--month,
.calendar-workspace--year {
  overflow-x: auto;
  overflow-y: hidden;
}

.calendar-grid__corner,
.calendar-grid__day-head {
  position: sticky;
  top: 0;
  z-index: 4;
  background: var(--white);
  border-bottom: 1px solid var(--border-color);
}

.calendar-grid__corner {
  left: 0;
  z-index: 5;
  border-right: 1px solid var(--border-color);
}

.calendar-grid__day-head {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 3px;
  padding: 8px 10px;
  border-right: 1px solid var(--border-color);
}

.calendar-grid__day-head span {
  color: var(--text-secondary);
  font-size: 12px;
  text-transform: uppercase;
}

.calendar-grid__day-head strong {
  color: var(--text-primary);
  font-size: 20px;
}

.calendar-grid__day-head.today strong {
  color: var(--text-primary);
}

.calendar-grid__times {
  position: sticky;
  left: 0;
  z-index: 3;
  grid-column: 1;
  display: flex;
  flex-direction: column;
  background: var(--white);
  border-right: 1px solid var(--border-color);
}

.calendar-grid__time {
  height: 72px;
  padding: 8px 8px 0 0;
  color: var(--text-light-color);
  font-size: 12px;
  text-align: right;
  border-bottom: 1px solid var(--border-color);
}

.calendar-grid__day {
  position: relative;
  min-width: 120px;
  height: 864px;
  border-right: 1px solid var(--border-color);
  background: var(--white);
}

.calendar-grid__day.today {
  background: #fbfdff;
}

.calendar-grid__line {
  height: 72px;
  border-bottom: 1px solid var(--border-color);
}

.calendar-grid__now {
  position: absolute;
  right: 0;
  left: 0;
  z-index: 2;
  height: 2px;
  background: #ff4d4f;
}

.calendar-event {
  position: absolute;
  right: 6px;
  left: 6px;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 6px 8px;
  overflow: hidden;
  text-align: left;
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
  box-shadow: 0 4px 10px #0000000d;
}

.calendar-event span,
.calendar-event small {
  font-size: 11px;
  line-height: 14px;
}

.calendar-event strong {
  overflow: hidden;
  color: var(--text-primary);
  font-size: 12px;
  line-height: 16px;
  text-overflow: ellipsis;
}

.calendar-event--meeting {
  background: #eaf2ff;
  border-color: #bcd3ff;
}

.calendar-event--board_task {
  background: #f0eafd;
  border-color: #d9c8fb;
}

.calendar-event--stacked {
  right: 0;
  left: 0;
  box-sizing: border-box;
  z-index: 5;
  width: min(326px, calc(100vw - 16px));
  max-width: min(326px, calc(100vw - 16px));
  height: 33px;
  padding: 8px 16px;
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
  color: var(--text-disabled);
  font-weight: 400;
}

.calendar-month__date.today {
  color: var(--surface-overlay);
  background: #262a38;
  border-radius: 8px;
  cursor: pointer;
}

.calendar-year__month:hover {
  border-color: var(--border-hover);
}

.calendar-year__month strong {
  color: var(--text-primary);
  font-size: 15px;
  text-transform: capitalize;
}

.calendar-year__month span {
  color: var(--text-secondary);
  font-size: 12px;
}

.calendar-year__events {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.calendar-year__event {
  overflow: hidden;
  padding: 5px 7px;
  color: var(--text-primary);
  border-radius: 5px;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:global(.calendar-event-tooltip__hint.tooltip-yui-kit__hint::before) {
  width: 18px;
  height: 11px;
}

.calendar-create-dialog {
  background-color: var(--table-surface-header);
}

.calendar-create-dialog__title {
  position: absolute;
  top: 18px;
  left: 24px;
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
  color: var(--text-primary);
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
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
}

@media (max-width: 820px) {
  .calendar-workspace {
    padding: 0 20px 20px;
  }
}

@media (max-width: 820px) {
  .calendar-workspace {
    padding: 0 20px 20px;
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

@container calendar-page (max-width: 820px) {
  .calendar-workspace {
    padding: 0 16px 16px;
  }
}

@container calendar-page (max-width: 480px) {
  .calendar-workspace {
    padding: 0 12px 12px;
  }
}
</style>
