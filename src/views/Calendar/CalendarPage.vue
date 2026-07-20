<template>
  <BasePage data-testid="CalendarPage">
    <template #title>{{ $tt('leftMenu.calendar') }}</template>

    <template #default>
      <div class="calendar-page">
        <section class="calendar-workspace">
          <header class="calendar-toolbar">
            <div class="calendar-toolbar__period">{{ periodLabel }}</div>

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
            v-if="currentViewMode !== 'year'"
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
              <button
                v-for="event in eventsForDay(day)"
                :key="event.id"
                class="calendar-event"
                :class="`calendar-event--${event.type}`"
                :style="eventStyle(event)"
                @click="openEvent(event)"
              >
                <span>{{ formatEventTime(event) }}</span>
                <strong>{{ event.title }}</strong>
                <small>{{ participantLabel(event) }}</small>
              </button>
            </div>
          </div>

          <div v-else class="calendar-year">
            <button
              v-for="month in visibleMonths"
              :key="month.toISOString()"
              class="calendar-year__month"
              @click="openMonth(month)"
            >
              <strong>{{ monthLabel(month) }}</strong>
              <span>{{ eventsForMonth(month).length }} событий</span>
              <div class="calendar-year__events">
                <div
                  v-for="event in eventsForMonth(month).slice(0, 3)"
                  :key="event.id"
                  class="calendar-year__event"
                  :class="`calendar-year__event--${event.type}`"
                >
                  {{ event.title }}
                </div>
              </div>
            </button>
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

      <YDialog
        class="calendar-meeting-dialog"
        width="720px"
        :open="state.meetingModalOpen"
        @close="closeMeetingModal"
      >
        <form class="calendar-meeting-form" @submit.prevent="saveMeeting">
          <header class="calendar-modal-header calendar-meeting-form__header">
            <h3>
              {{
                state.editingEventId ? 'Изменить встречу' : 'Создать встречу'
              }}
            </h3>
            <button
              aria-label="Закрыть"
              class="calendar-modal-close"
              type="button"
              @click="closeMeetingModal"
            >
              <YIcon name="cross-large" :height="16" :width="16" />
            </button>
          </header>

          <div class="calendar-meeting-form__body">
            <div class="calendar-meeting-form__field">
              <span>Название</span>
              <YInput
                v-model="state.form.title"
                placeholder="Название встречи"
                required
              />
            </div>

            <div class="calendar-meeting-form__row">
              <div
                class="calendar-meeting-form__field calendar-meeting-form__date"
              >
                <span>Дата</span>
                <YCalendar
                  is-small
                  :set-date="state.form.date"
                  @change="onFormDatePicked"
                />
              </div>
              <div
                class="calendar-meeting-form__field calendar-meeting-form__time"
              >
                <span>Начало</span>
                <YTimePicker v-model="state.form.startAt" hide-clear-button />
              </div>
              <div
                class="calendar-meeting-form__field calendar-meeting-form__time"
              >
                <span>Окончание</span>
                <YTimePicker v-model="state.form.endAt" hide-clear-button />
              </div>
            </div>

            <div class="calendar-meeting-form__field">
              <span>Участники</span>
              <YBaseFilter
                v-model="state.form.participantKeys"
                default-option="Все"
                title="Участники:"
                is-posible-to-clear
                is-search
                is-show-mini-options
                :options="calendarStore.userOptions"
              />
            </div>

            <div class="calendar-meeting-form__field">
              <span>Ссылка</span>
              <YInput v-model="state.form.callUrl" placeholder="https://..." />
            </div>

            <div class="calendar-meeting-form__field">
              <span>Описание</span>
              <YTextarea
                v-model="state.form.description"
                placeholder="Описание встречи"
              />
            </div>
          </div>

          <footer class="calendar-meeting-form__actions">
            <YButton
              v-if="state.editingEventId"
              :size="SizesEnum.little"
              :type="ButtonTypeEnum.reject"
              @click.prevent="deleteMeeting"
            >
              Удалить
            </YButton>
            <div class="calendar-meeting-form__actions-main">
              <YButton
                :size="SizesEnum.little"
                :type="ButtonTypeEnum.ghost"
                @click.prevent="closeMeetingModal"
              >
                Отмена
              </YButton>
              <YButton
                :disabled="!state.form.title.trim()"
                :size="SizesEnum.little"
                :type="ButtonTypeEnum.primary"
              >
                {{ state.editingEventId ? 'Сохранить' : 'Создать' }}
              </YButton>
            </div>
          </footer>
        </form>
      </YDialog>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ButtonTypeEnum, SizesEnum } from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import { ICalendarEvent } from '@/api/calendar';
import { useCalendarStore } from '@/stores/calendar';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import { useCalendarSocket } from '@/views/Calendar/composables/useCalendarSocket';
import { useNotificationsStore } from '@/stores/notifications';

const DAY_START_HOUR = 8;
const DAY_END_HOUR = 20;
const SLOT_HEIGHT = 72;

type CalendarViewMode = 'day' | 'week' | 'month' | 'year';

const router = useRouter();
const calendarStore = useCalendarStore();
const taskBoardProjectsStore = useTaskBoardProjectsStore();
const notificationsStore = useNotificationsStore();
const calendarSocket = useCalendarSocket();

const viewModeOptions = [
  { key: 'day', value: 'День' },
  { key: 'week', value: 'Неделя' },
  { key: 'month', value: 'Месяц' },
  { key: 'year', value: 'Год' }
];

const selectedProjectKey = ref('');
const selectedViewModeKey = ref<CalendarViewMode>('week');

const selectedViewModeLabel = computed(() => {
  return (
    viewModeOptions.find(option => option.key === selectedViewModeKey.value)
      ?.value || viewModeOptions[1].value
  );
});

const state = reactive({
  createModalOpen: false,
  meetingModalOpen: false,
  editingEventId: null as string | null,
  form: {
    title: '',
    description: '',
    callUrl: '',
    date: new Date(),
    startAt: '',
    endAt: '',
    participantKeys: [] as string[]
  }
});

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

  if (currentViewMode.value === 'month') {
    const start = startOfMonth(calendarStore.selectedDate);
    const end = endOfMonth(calendarStore.selectedDate);
    const days: Date[] = [];
    const cursor = new Date(start);

    while (cursor < end) {
      days.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }

    return days;
  }

  return calendarStore.weekDays;
});

const visibleMonths = computed(() =>
  Array.from({ length: 12 }, (_, index) => {
    const month = new Date(calendarStore.selectedDate);
    month.setMonth(index, 1);
    month.setHours(0, 0, 0, 0);
    return month;
  })
);

const calendarGridStyle = computed(() => ({
  gridTemplateColumns: `64px repeat(${visibleDays.value.length}, minmax(120px, 1fr))`
}));

const viewRange = computed(() => getViewRange(calendarStore.selectedDate));

const periodLabel = computed(() => {
  const start = viewRange.value.from;
  const end = new Date(viewRange.value.to);
  end.setDate(end.getDate() - 1);

  if (currentViewMode.value === 'day') {
    return start.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  if (currentViewMode.value === 'month') {
    return start.toLocaleDateString('ru-RU', {
      month: 'long',
      year: 'numeric'
    });
  }

  if (currentViewMode.value === 'year') {
    return String(start.getFullYear());
  }

  return `${formatShortDate(start)} - ${formatShortDate(end)}`;
});

const currentTimeStyle = computed(() => {
  const now = new Date();
  return {
    top: `${getMinutesOffset(now) * (SLOT_HEIGHT / 60)}px`
  };
});

onMounted(async () => {
  await Promise.all([
    calendarStore.loadInitialData(),
    taskBoardProjectsStore.fetchProjects()
  ]);
  calendarSocket.connect();
  calendarSocket.onEventCreated(calendarStore.applyEvent);
  calendarSocket.onEventUpdated(calendarStore.applyEvent);
  calendarSocket.onEventDeleted(data => calendarStore.removeEvent(data.id));
});

function notify(title: string, message: string, type: 's' | 'e' = 's') {
  notificationsStore.addUserActionNotified({
    id: Date.now(),
    title,
    message,
    type
  });
}

async function reloadWithFilters() {
  calendarStore.setProjectIds(
    selectedProjectKey.value ? [Number(selectedProjectKey.value)] : []
  );
  const result = await calendarStore.loadEvents({
    from: viewRange.value.from.toISOString(),
    to: viewRange.value.to.toISOString()
  });
  if (!result.ok) notify('Ошибка', result.message, 'e');
}

async function reloadEvents() {
  const result = await calendarStore.loadEvents({
    from: viewRange.value.from.toISOString(),
    to: viewRange.value.to.toISOString()
  });
  if (!result.ok) notify('Ошибка', result.message, 'e');
}

function onFormDatePicked(date: Date | null) {
  if (!date) return;
  state.form.date = date;
  state.form.startAt = mergeDateAndTime(date, state.form.startAt);
  state.form.endAt = mergeDateAndTime(date, state.form.endAt);
}

function shiftPeriod(direction: -1 | 1) {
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

function onViewModeChange(mode: string) {
  selectedViewModeKey.value = mode as CalendarViewMode;
  reloadEvents();
}

function goToday() {
  calendarStore.setSelectedDate(new Date());
  reloadEvents();
}

function startCreateMeeting() {
  state.createModalOpen = false;
  const start = new Date(calendarStore.selectedDate);
  start.setHours(10, 0, 0, 0);
  const end = new Date(start);
  end.setHours(11, 0, 0, 0);

  state.editingEventId = null;
  state.form = {
    title: '',
    description: '',
    callUrl: '',
    date: new Date(start),
    startAt: start.toISOString(),
    endAt: end.toISOString(),
    participantKeys: []
  };
  state.meetingModalOpen = true;
}

function openProjectsForTask() {
  state.createModalOpen = false;
  router.push({ name: 'projects' });
}

function closeCreateModal() {
  state.createModalOpen = false;
}

function openEvent(event: ICalendarEvent) {
  calendarStore.setSelectedEvent(event.id);
  if (event.type === 'meeting') {
    openMeetingModal(event);
  }
}

function openMeetingModal(event: ICalendarEvent) {
  state.editingEventId = event.id;
  state.form = {
    title: event.title,
    description: event.description || '',
    callUrl: event.callUrl || '',
    date: new Date(event.startAt),
    startAt: new Date(event.startAt).toISOString(),
    endAt: new Date(event.endAt).toISOString(),
    participantKeys: event.participants
      .filter(participant => !participant.isOrganizer)
      .map(participant => String(participant.userId))
  };
  state.meetingModalOpen = true;
}

function closeMeetingModal() {
  state.meetingModalOpen = false;
  state.editingEventId = null;
}

async function saveMeeting() {
  const payload = {
    title: state.form.title.trim(),
    description: state.form.description.trim() || undefined,
    startAt: state.form.startAt,
    endAt: state.form.endAt,
    callUrl: state.form.callUrl.trim() || undefined,
    participantUserIds: state.form.participantKeys.map(Number).filter(Boolean)
  };

  const result = state.editingEventId
    ? await calendarStore.updateMeeting(state.editingEventId, payload)
    : await calendarStore.createMeeting(payload);

  if (!result.ok) {
    notify('Ошибка', result.message, 'e');
    return;
  }

  notify('Успешно', result.message);
  closeMeetingModal();
}

async function deleteMeeting() {
  if (!state.editingEventId) return;
  const result = await calendarStore.deleteMeeting(state.editingEventId);
  if (!result.ok) {
    notify('Ошибка', result.message, 'e');
    return;
  }
  notify('Успешно', result.message);
  closeMeetingModal();
}

function openMonth(month: Date) {
  calendarStore.setSelectedDate(month);
  selectedViewModeKey.value = 'month';
  reloadEvents();
}

function eventsForDay(day: Date): ICalendarEvent[] {
  return calendarStore.events.filter(event =>
    isSameDay(new Date(event.startAt), day)
  );
}

function eventsForMonth(month: Date): ICalendarEvent[] {
  return calendarStore.events.filter(event => {
    const start = new Date(event.startAt);
    return (
      start.getFullYear() === month.getFullYear() &&
      start.getMonth() === month.getMonth()
    );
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

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short'
  });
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
    return {
      from: startOfMonth(date),
      to: endOfMonth(date)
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

function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 1);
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

function isSameDay(left: Date, right: Date): boolean {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}
</script>

<style scoped>
.calendar-page {
  min-height: calc(100vh - 120px);
}

.calendar-workspace {
  position: relative;
  min-width: 0;
  overflow: hidden;
  background: var(--white);
  border: 1px solid var(--border-color);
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
  background: var(--white);
  border-bottom: 1px solid var(--border-color);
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
  margin-left: 2px;
  white-space: nowrap;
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
  padding: 0 14px;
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
  flex: none;
  width: 35px;
  height: 17px;
  padding: 0;
  color: #181818;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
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
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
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
  grid-template-rows: 62px auto;
  overflow-x: auto;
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
  color: var(--text-neutral-color);
  font-size: 12px;
  text-transform: uppercase;
}

.calendar-grid__day-head strong {
  color: var(--text-black);
  font-size: 20px;
}

.calendar-grid__day-head.today strong {
  color: var(--primary-color);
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
  color: var(--text-black);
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

.calendar-year {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
  padding: 12px;
  background: #f8f9fd;
}

.calendar-year__month {
  display: flex;
  min-height: 148px;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  text-align: left;
  background: var(--white);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  cursor: pointer;
}

.calendar-year__month:hover {
  border-color: var(--border-primary-color);
}

.calendar-year__month strong {
  color: var(--text-black);
  font-size: 15px;
  text-transform: capitalize;
}

.calendar-year__month span {
  color: var(--text-neutral-color);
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
  color: var(--text-black);
  border-radius: 5px;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.calendar-year__event--meeting {
  background: #eaf2ff;
}

.calendar-year__event--board_task {
  background: #f0eafd;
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

.calendar-meeting-dialog :deep(.dialog-yui-kit__dialog-content) {
  align-items: stretch;
  justify-content: stretch;
}

.calendar-meeting-form {
  display: flex;
  flex-direction: column;
  width: 100%;
  color: #181818;
  background: #ffffff;
}

.calendar-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 0 16px;
  border-bottom: 1px solid #e7e7e7;
}

.calendar-modal-header h3 {
  margin: 0;
  color: #181818;
  font-size: 20px;
  font-weight: 700;
  line-height: 24px;
}

.calendar-modal-close {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  color: #757d8a;
  background: transparent;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.calendar-modal-close:hover {
  background: #f4f7fb;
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
  gap: 0;
}

.calendar-meeting-form__body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px 0;
}

.calendar-meeting-form__row {
  display: grid;
  grid-template-columns: minmax(180px, 1fr) 120px 120px;
  gap: 10px;
  align-items: end;
}

.calendar-meeting-form__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.calendar-meeting-form__field > span {
  color: #757d8a;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
}

.calendar-meeting-form__field :deep(input),
.calendar-meeting-form__field :deep(textarea) {
  color: #181818;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
}

.calendar-meeting-form__field :deep(.filter__header) {
  min-height: 40px;
  height: 40px;
  border: 1px solid #e7e7e7;
  border-radius: 5px;
}

.calendar-meeting-form__date :deep(.date-picker-yui-kit) {
  width: 100%;
}

.calendar-meeting-form__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 0 0;
  border-top: 1px solid #e7e7e7;
}

.calendar-meeting-form__actions-main {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  margin-left: auto;
}

@media (max-width: 820px) {
  .calendar-toolbar__actions {
    justify-content: flex-start;
    flex-wrap: wrap;
    margin-left: 0;
  }

  .calendar-meeting-form__row {
    grid-template-columns: 1fr;
  }

  .calendar-meeting-form__actions {
    align-items: stretch;
    flex-direction: column;
  }

  .calendar-meeting-form__actions-main {
    width: 100%;
  }
}
</style>
