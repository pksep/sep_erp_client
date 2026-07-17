<template>
  <BasePage data-testid="CalendarPage">
    <template #title>{{ $tt('leftMenu.calendar') }}</template>

    <template #default>
      <div class="calendar-page">
        <aside class="calendar-sidebar">
          <div class="calendar-sidebar__section">
            <div class="calendar-sidebar__date">
              <span>{{ formattedMonth }}</span>
              <strong>{{ selectedDayLabel }}</strong>
            </div>
            <YCalendar
              :set-date="calendarStore.selectedDate"
              is-small
              @change="onDatePicked"
            />
          </div>

          <div class="calendar-sidebar__section">
            <div class="calendar-sidebar__section-title">События дня</div>
            <div v-if="selectedDayEvents.length" class="calendar-agenda">
              <button
                v-for="event in selectedDayEvents"
                :key="event.id"
                class="calendar-agenda__item"
                :class="`calendar-agenda__item--${event.type}`"
                @click="openEvent(event)"
              >
                <span>{{ formatEventTime(event) }}</span>
                <strong>{{ event.title }}</strong>
              </button>
            </div>
            <div v-else class="calendar-empty">На этот день ничего нет</div>
          </div>

          <div v-if="selectedEvent" class="calendar-sidebar__section">
            <div class="calendar-sidebar__section-title">Выбрано</div>
            <div class="calendar-details">
              <div class="calendar-details__type">
                {{ selectedEvent.type === 'meeting' ? 'Встреча' : 'Задача' }}
              </div>
              <h3>{{ selectedEvent.title }}</h3>
              <p>{{ formatEventRange(selectedEvent) }}</p>
              <p v-if="selectedEvent.description">
                {{ selectedEvent.description }}
              </p>
              <a
                v-if="selectedEvent.callUrl"
                :href="selectedEvent.callUrl"
                target="_blank"
                rel="noreferrer"
              >
                Открыть ссылку
              </a>
              <YButton
                v-if="selectedEvent.type === 'meeting'"
                :size="SizesEnum.little"
                :type="ButtonTypeEnum.outline"
                @click="openMeetingModal(selectedEvent)"
              >
                Редактировать
              </YButton>
            </div>
          </div>
        </aside>

        <section class="calendar-workspace">
          <header class="calendar-toolbar">
            <div class="calendar-toolbar__period">{{ periodLabel }}</div>

            <div class="calendar-toolbar__actions">
              <div class="calendar-create">
                <YButton
                  :size="SizesEnum.small"
                  :type="ButtonTypeEnum.primary"
                  class="calendar-create__button"
                  @click="state.createMenuOpen = !state.createMenuOpen"
                >
                  <template #left-icon>
                    <YIcon name="plus" :width="16" :height="16" />
                  </template>
                  Создать
                </YButton>
                <div v-if="state.createMenuOpen" class="calendar-create__menu">
                  <button @click="startCreateMeeting">
                    <strong>Встреча в SEP:CHAT</strong>
                    <span>Событие хранится в сервисе календаря</span>
                  </button>
                  <button @click="openProjectsForTask">
                    <strong>Задача в SEP:Проекты</strong>
                    <span>Создание через доску проекта</span>
                  </button>
                </div>
              </div>

              <YButton
                :size="SizesEnum.little"
                :type="ButtonTypeEnum.secondary"
                class="calendar-toolbar__today"
                @click="goToday"
              >
                Сегодня
              </YButton>
              <YButton
                :size="SizesEnum.little"
                :type="ButtonTypeEnum.minor"
                class="calendar-icon-button"
                @click="shiftPeriod(-1)"
              >
                <svg
                  class="calendar-icon-button__svg"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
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
                :size="SizesEnum.little"
                :type="ButtonTypeEnum.minor"
                class="calendar-icon-button"
                @click="shiftPeriod(1)"
              >
                <svg
                  class="calendar-icon-button__svg"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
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
                title="Проект:"
                default-option="Все"
                :options="projectOptions"
                is-search
                is-posible-to-clear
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
        :open="state.meetingModalOpen"
        width="560px"
        class="calendar-dialog"
        @close="closeMeetingModal"
      >
        <form class="calendar-form" @submit.prevent="saveMeeting">
          <header class="calendar-form__header">
            <div>
              <span>{{ state.editingEventId ? 'Редактирование' : 'Новая встреча' }}</span>
              <h3>Встреча в календаре</h3>
            </div>
            <YButton
              v-if="state.editingEventId"
              :size="SizesEnum.little"
              :type="ButtonTypeEnum.reject"
              @click.prevent="deleteMeeting"
            >
              Удалить
            </YButton>
          </header>

          <YInput
            v-model="state.form.title"
            input-message="Название"
            placeholder="Например, синхронизация по проекту"
            required
          />

          <div class="calendar-form__row">
            <div class="calendar-form__date">
              <span>Дата</span>
              <YCalendar
                :set-date="state.form.date"
                is-small
                @change="onFormDatePicked"
              />
            </div>
            <div class="calendar-form__time">
              <span>Начало</span>
              <YTimePicker v-model="state.form.startAt" hide-clear-button />
            </div>
            <div class="calendar-form__time">
              <span>Окончание</span>
              <YTimePicker v-model="state.form.endAt" hide-clear-button />
            </div>
          </div>

          <YBaseFilter
            v-model="state.form.participantKeys"
            title="Участники"
            default-option="Участники"
            :options="calendarStore.userOptions"
            is-search
            is-posible-to-clear
            is-show-mini-options
          />

          <YInput
            v-model="state.form.callUrl"
            input-message="Ссылка"
            placeholder="https://..."
          />

          <YTextarea
            v-model="state.form.description"
            input-message="Описание"
            placeholder="Короткая повестка встречи"
          />

          <footer class="calendar-form__actions">
            <YButton
              :size="SizesEnum.little"
              :type="ButtonTypeEnum.ghost"
              @click.prevent="closeMeetingModal"
            >
              Отмена
            </YButton>
            <YButton
              :size="SizesEnum.little"
              :type="ButtonTypeEnum.primary"
              :disabled="!state.form.title.trim()"
            >
              Сохранить
            </YButton>
          </footer>
        </form>
      </YDialog>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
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
const { selectedEvent } = storeToRefs(calendarStore);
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
  createMenuOpen: false,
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

const formattedMonth = computed(() =>
  calendarStore.selectedDate.toLocaleDateString('ru-RU', {
    month: 'long',
    year: 'numeric'
  })
);

const selectedDayLabel = computed(() =>
  calendarStore.selectedDate.toLocaleDateString('ru-RU', {
    day: 'numeric',
    weekday: 'long'
  })
);

const selectedDayEvents = computed(() =>
  eventsForDay(calendarStore.selectedDate)
);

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

function onDatePicked(date: Date | null) {
  if (!date) return;
  calendarStore.setSelectedDate(date);
  reloadEvents();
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
  state.createMenuOpen = false;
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
  state.createMenuOpen = false;
  router.push({ name: 'projects' });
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
  return calendarStore.events.filter(event => isSameDay(new Date(event.startAt), day));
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

function formatEventRange(event: ICalendarEvent): string {
  return `${new Date(event.startAt).toLocaleDateString('ru-RU')} ${formatEventTime(event)}`;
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
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 16px;
  min-height: calc(100vh - 120px);
}

.calendar-sidebar,
.calendar-workspace {
  background: var(--white);
  border: 1px solid var(--border-color);
  border-radius: 8px;
}

.calendar-sidebar {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 14px;
}

.calendar-sidebar__section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.calendar-sidebar__date {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: var(--text-neutral-color);
  font-size: 13px;
}

.calendar-sidebar__date strong {
  color: var(--text-black);
  font-size: 18px;
  font-weight: 600;
}

.calendar-sidebar__section-title {
  color: var(--text-neutral-color);
  font-size: 13px;
  font-weight: 600;
}

.calendar-agenda {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.calendar-agenda__item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 9px 10px;
  text-align: left;
  border: 1px solid transparent;
  border-radius: 6px;
  background: #f8f9fd;
  cursor: pointer;
}

.calendar-agenda__item span {
  color: var(--text-neutral-color);
  font-size: 12px;
}

.calendar-agenda__item strong {
  color: var(--text-black);
  font-size: 13px;
  line-height: 18px;
}

.calendar-agenda__item--meeting {
  border-left: 3px solid #5a8df7;
}

.calendar-agenda__item--board_task {
  border-left: 3px solid #8f65d8;
}

.calendar-empty {
  padding: 12px;
  color: var(--text-light-color);
  background: #f8f9fd;
  border-radius: 6px;
  font-size: 13px;
}

.calendar-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: #f8f9fd;
  border-radius: 6px;
}

.calendar-details__type {
  color: var(--primary-color);
  font-size: 12px;
  font-weight: 600;
}

.calendar-details h3,
.calendar-details p {
  margin: 0;
}

.calendar-details h3 {
  color: var(--text-black);
  font-size: 15px;
  line-height: 20px;
}

.calendar-details p,
.calendar-details a {
  color: var(--text-neutral-color);
  font-size: 13px;
  line-height: 18px;
}

.calendar-workspace {
  position: relative;
  min-width: 0;
  overflow: hidden;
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
  transition: border-color 0.15s ease, background-color 0.15s ease;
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
.calendar-toolbar__select--view :deep(.select-list-yui-kit__current.active-yui-kit) {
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
.calendar-toolbar__select--view :deep(.select-list-yui-kit__item.active-yui-kit) {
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

.calendar-create__menu {
  position: absolute;
  z-index: 12;
  right: 0;
  top: calc(100% + 8px);
  display: flex;
  flex-direction: column;
  width: 280px;
  padding: 8px;
  background: var(--white);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: 0 8px 24px #00000014;
}

.calendar-create__menu button {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 10px;
  text-align: left;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.calendar-create__menu button:hover {
  background: var(--background-light-color);
}

.calendar-create__menu strong {
  color: var(--text-black);
  font-size: 14px;
}

.calendar-create__menu span {
  color: var(--text-neutral-color);
  font-size: 12px;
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

.calendar-dialog :deep(.dialog-yui-kit__dialog-content) {
  align-items: stretch;
  justify-content: stretch;
}

.calendar-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
}

.calendar-form__header,
.calendar-form__actions,
.calendar-form__row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.calendar-form__header {
  justify-content: space-between;
}

.calendar-form__header span {
  color: var(--text-neutral-color);
  font-size: 12px;
}

.calendar-form__header h3 {
  margin: 2px 0 0;
  color: var(--text-black);
  font-size: 18px;
}

.calendar-form__row {
  align-items: flex-end;
  flex-wrap: wrap;
}

.calendar-form__date,
.calendar-form__time {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.calendar-form__date > span,
.calendar-form__time > span {
  color: var(--text-neutral-color);
  font-size: 12px;
}

.calendar-form__actions {
  justify-content: flex-end;
}

@media (max-width: 1180px) {
  .calendar-page {
    grid-template-columns: 1fr;
  }

  .calendar-sidebar {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 820px) {
  .calendar-toolbar__actions {
    justify-content: flex-start;
    flex-wrap: wrap;
    margin-left: 0;
  }

  .calendar-sidebar {
    grid-template-columns: 1fr;
  }
}
</style>
