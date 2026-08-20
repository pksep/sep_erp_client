<template>
  <BasePage
    class="calendar-base-page"
    data-testid="CalendarPage"
    @unmount-support="startThisTour"
  >
    <template #title>{{ $tt('leftMenu.calendar') }}</template>

    <template #default>
      <div class="calendar-page">
        <section
          class="calendar-workspace"
          data-tour-id="Calendar-Workspace"
          :class="`calendar-workspace--${currentViewMode}`"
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
            :user-options="calendarStore.userOptions"
            :view-mode-options="viewModeOptions"
            @create="state.createModalOpen = true"
            @project-change="reloadWithProjectFilter"
            @shift="shiftPeriod"
            @today="goToday"
            @user-change="reloadWithUserFilter"
            @view-mode-change="onViewModeChange"
          />

          <CalendarTimeGrid
            v-if="currentViewMode === 'day' || currentViewMode === 'week'"
            ref="calendarGridRef"
            data-tour-id="Calendar-Grid"
            :current-time-style="currentTimeStyle"
            :event-layouts-for-day="eventLayoutsForDay"
            :format-event-time="formatEventTime"
            :grid-style="calendarGridStyle"
            :is-today="isToday"
            :participant-label="participantLabel"
            :time-slots="timeSlots"
            :view-mode="currentViewMode"
            :visible-days="visibleDays"
            :weekday-label="weekdayLabel"
            @open-event="openEvent"
          />

          <CalendarMonthGrid
            v-else-if="currentViewMode === 'month'"
            data-tour-id="Calendar-Grid"
            :events-for-day="monthEventsForDay"
            :format-event-time="formatEventTime"
            :is-outside-selected-month="isOutsideSelectedMonth"
            :is-today="isToday"
            :is-weekend="isWeekend"
            :visible-days="visibleMonthDays"
            :weekdays="monthWeekdays"
            @open-event="openEvent"
          />

          <CalendarYearGrid
            v-else
            data-tour-id="Calendar-Grid"
            :active-popover-date-key="state.yearPopoverDateKey"
            :format-event-time="formatEventTime"
            :months="yearCalendarMonths"
            :weekdays="yearWeekdays"
            :year-day-aria-label="yearDayAriaLabel"
            :year-day-popover-title="yearDayPopoverTitle"
            @close-day="closeYearDayPopover"
            @close-popover="closeYearDayPopoverByButton"
            @open-event="openYearPopoverEvent"
            @toggle-day="toggleYearDayPopover"
          />

          <div v-if="calendarStore.loading" class="calendar-loading">
            Загрузка календаря...
          </div>
        </section>
      </div>

      <YDialog
        class="calendar-create-dialog"
        height="260px"
        :open="state.createModalOpen"
        :width="isBoardTaskCreationEnabled ? '760px' : '540px'"
        @close="closeCreateModal"
      >
        <div class="calendar-create-options">
          <YCard
            v-if="isBoardTaskCreationEnabled"
            v-permission-disabled="CALENDAR_BOARD_TASK_CREATE_POLICY"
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
            v-permission-disabled="CALENDAR_PERMISSIONS.create"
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

          <YCard
            v-permission-disabled="CALENDAR_PERMISSIONS.create"
            class="calendar-create-option"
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
      </YDialog>

      <ModalRight
        class="calendar-meeting-modal"
        data-testid="CalendarPage-MeetingModal"
        :class="{
          'calendar-meeting-modal--date-empty': !state.form.date,
          'calendar-meeting-modal--time-empty':
            !state.form.startAt && !state.form.endAt,
          'calendar-meeting-modal--participants-empty':
            !state.form.participantKeys.length,
          'calendar-meeting-modal--participants-single':
            state.form.participantKeys.length === 1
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
          <div class="calendar-meeting-form__header">
            <span
              v-if="!state.editingEventId"
              class="calendar-meeting-form__header-title"
              data-testid="CalendarPage-MeetingModal-Header-Title"
            >
              Создание встречи
            </span>

            <div
              v-if="state.editingEventId"
              class="calendar-meeting-form__header-actions"
            >
              <YTooltip
                class="calendar-meeting-form__header-tooltip"
                hint="Копировать ссылку"
                position="top-right"
              >
                <button
                  aria-label="Копировать ссылку на встречу"
                  class="calendar-meeting-form__header-button"
                  data-testid="CalendarPage-MeetingModal-EventLink-Copy"
                  type="button"
                  @click="copyMeetingLink"
                >
                  <svg
                    aria-hidden="true"
                    fill="none"
                    height="20"
                    viewBox="449 10 20 20"
                    width="20"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M457.105 20.6066C457.48 21.111 457.958 21.5284 458.507 21.8305C459.056 22.1325 459.663 22.3121 460.287 22.3571C460.911 22.4021 461.537 22.3115 462.123 22.0913C462.71 21.8711 463.242 21.5266 463.684 21.0811L466.302 18.4452C467.096 17.6166 467.536 16.5069 467.526 15.355C467.516 14.2031 467.057 13.1013 466.248 12.2867C465.44 11.4722 464.345 11.0102 463.202 11.0002C462.058 10.9902 460.956 11.433 460.133 12.2332L458.632 13.7357"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.69453"
                    />
                    <path
                      d="M460.895 19.3931C460.52 18.8887 460.042 18.4713 459.493 18.1692C458.944 17.8672 458.337 17.6876 457.713 17.6426C457.089 17.5976 456.463 17.6882 455.876 17.9084C455.29 18.1286 454.758 18.4731 454.316 18.9186L451.698 21.5545C450.904 22.3831 450.464 23.4928 450.474 24.6447C450.484 25.7966 450.943 26.8984 451.751 27.713C452.56 28.5275 453.654 28.9895 454.798 28.9995C455.942 29.0095 457.044 28.5667 457.867 27.7665L459.359 26.264"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.69453"
                    />
                  </svg>
                </button>
              </YTooltip>

              <button
                v-permission-disabled="CALENDAR_PERMISSIONS.archive"
                aria-label="Архивировать встречу"
                class="calendar-meeting-form__header-button"
                data-testid="CalendarPage-MeetingModal-Delete"
                type="button"
                @click="deleteMeeting"
              >
                <svg
                  aria-hidden="true"
                  fill="none"
                  height="20"
                  viewBox="496 10 20 20"
                  width="20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M498.5 15H499.778H513.5"
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.5"
                  />
                  <path
                    d="M512 15V26.3C512 26.7509 511.819 27.1833 511.498 27.5021C511.176 27.8209 510.74 28 510.286 28H501.714C501.26 28 500.824 27.8209 500.502 27.5021C500.181 27.1833 500 26.7509 500 26.3V15M502.571 14.4V12.7C502.571 12.2491 502.752 11.8167 503.074 11.4979C503.395 11.1791 503.831 11 504.286 11H507.714C508.169 11 508.605 11.1791 508.926 11.4979C509.248 11.8167 509.429 12.2491 509.429 12.7V14.4"
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.5"
                  />
                  <path
                    d="M504 19V24"
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.5"
                  />
                  <path
                    d="M508 19V24"
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.5"
                  />
                </svg>
              </button>
            </div>
          </div>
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
                  color="var(--text-secondary)"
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
                <YIcon
                  color="var(--text-secondary)"
                  name="time"
                  :height="16"
                  :width="16"
                />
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
                  color="var(--text-secondary)"
                  name="task-assignees"
                  :height="16"
                  :width="16"
                />
                <span>Участники</span>
              </div>
              <YTooltip
                class="calendar-meeting-form__participants-tooltip"
                data-testid="CalendarPage-MeetingModal-ParticipantsTooltip"
                position="bottom-right"
                type="blue"
                :hint="meetingParticipantsTooltip"
                :is-can-show="state.form.participantKeys.length > 0"
              >
                <YBaseFilter
                  v-model="state.form.participantKeys"
                  class="calendar-meeting-form__participants"
                  default-option="Не выбран"
                  is-posible-to-clear
                  is-search
                  is-show-mini-options
                  :options="meetingUserOptions"
                />
              </YTooltip>
            </div>
          </div>

          <div
            class="calendar-meeting-form__section calendar-meeting-form__call"
          >
            <div class="calendar-meeting-form__call-header">
              <label for="calendar-meeting-call-url">Ссылка на звонок:</label>
              <YTooltip
                v-if="state.editingEventId && state.form.callUrl.trim()"
                class="calendar-meeting-form__call-copy-tooltip"
                hint="Копировать ссылку на звонок"
                position="top-right"
              >
                <button
                  aria-label="Копировать ссылку на звонок"
                  class="calendar-meeting-form__call-copy"
                  data-testid="CalendarPage-MeetingModal-CallUrl-Copy"
                  type="button"
                  @click="copyMeetingCallUrl"
                >
                  <svg
                    aria-hidden="true"
                    fill="none"
                    height="24"
                    viewBox="0 0 24 24"
                    width="24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M5.7 14.7H4.8C4.323 14.7 3.865 14.51 3.527 14.173C3.19 13.835 3 13.377 3 12.9V4.8C3 4.323 3.19 3.865 3.527 3.527C3.865 3.19 4.323 3 4.8 3H12.9C13.377 3 13.835 3.19 14.173 3.527C14.51 3.865 14.7 4.323 14.7 4.8V5.7M11.1 9.3H19.2C20.194 9.3 21 10.106 21 11.1V19.2C21 20.194 20.194 21 19.2 21H11.1C10.106 21 9.3 20.194 9.3 19.2V11.1C9.3 10.106 10.106 9.3 11.1 9.3Z"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.5"
                    />
                  </svg>
                </button>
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
                v-permission-disabled="meetingSavePermission"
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

      <CalendarMarkModal
        :event="editingMarkEvent"
        :open="state.markModalOpen"
        :users="calendarStore.users"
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
import { ButtonTypeEnum, SizesEnum } from '@pksep/yui';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { localizeCalendarError } from '@/api/calendar';
import type { ICalendarEvent } from '@/api/calendar';
import CalendarMonthGrid from '@/components/Calendar/CalendarMonthGrid.vue';
import CalendarTimeGrid from '@/components/Calendar/CalendarTimeGrid.vue';
import CalendarToolbar from '@/components/Calendar/CalendarToolbar.vue';
import CalendarYearGrid from '@/components/Calendar/CalendarYearGrid.vue';
import CalendarMarkModal from '@/components/Calendar/CalendarMarkModal.vue';
import type { ICalendarMarkSubmitPayload } from '@/components/Calendar/interfaces/calendar-mark';
import {
  clearCalendarEventId,
  createCalendarEventLink,
  getCalendarEventId
} from '@/components/Calendar/utils/calendar-event-link';
import type {
  CalendarViewMode,
  ICalendarEventLayout,
  ICalendarEventLayoutCandidate,
  ICalendarTimeGridExpose,
  IYearCalendarDay,
  IYearCalendarMonth
} from '@/views/Calendar/interfaces/calendar';
import { useCalendarStore } from '@/stores/calendar';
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
import { showMessage } from '@/utils';
import { copyToClipboard } from '@/utils/copy-to-clipboard';
import { useTour } from '@/extensions/use-tour';
import { calendarTour } from '@/views/Calendar/calendar.tour';
import { layoutCalendarEventColumns } from '@/components/Calendar/utils/calendar-time-grid-layout';
import {
  getSelectedCalendarUsersTooltip,
  withSelectedCalendarUsers
} from '@/components/Calendar/utils/calendar-user-options';
import { floatingCalendarDateFromIso } from '@/utils/date/floating-calendar-date';
import {
  CALENDAR_BOARD_TASK_CREATE_POLICY,
  CALENDAR_PERMISSIONS,
  PROJECTS_PERMISSIONS
} from '@/utils/permissions/permission-policies';

const DAY_START_HOUR = 0;
const DAY_END_HOUR = 24;
const DEFAULT_VISIBLE_HOUR = 8;
const MARK_DISPLAY_START_HOUR = 8;
const MARK_DISPLAY_DURATION_MINUTES = 60;
const GRID_TIME_COLUMN_WIDTH = 73;
const GRID_DAY_MIN_WIDTH = 206;
const SLOT_HEIGHT = 64;
const YEAR_CALENDAR_CELLS = 42;
const MEETING_TITLE_MAX_LENGTH = 300;
const MEETING_TITLE_LIMIT_WARNING_DELAY_MS = 1500;
const CALENDAR_ZOOM_WHEEL_COOLDOWN_MS = 300;
const CALENDAR_ZOOM_MODES: CalendarViewMode[] = [
  'year',
  'month',
  'week',
  'day'
];
const isBoardTaskCreationEnabled =
  import.meta.env.VITE_CALENDAR_BOARD_TASK_CREATION_ENABLED === 'true';

const calendarStore = useCalendarStore();
const authStore = useAuthStore();
const taskBoardStore = useTaskBoardStore();
const taskBoardProjectsStore = useTaskBoardProjectsStore();
const permissionsStore = usePermissionsStore();
const notificationsStore = useNotificationsStore();
const calendarSocket = useCalendarSocket();
const { startThisTour } = useTour('calendar-tour', calendarTour);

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
let lastMeetingTitleLimitWarningAt = 0;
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

const editingMarkEvent = computed(
  () =>
    calendarStore.events.find(event => event.id === state.editingMarkEventId) ||
    (deepLinkedEvent.value?.id === state.editingMarkEventId
      ? deepLinkedEvent.value
      : null) ||
    null
);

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

/** Право сохранения зависит от режима создания или редактирования встречи. */
const meetingSavePermission = computed(() =>
  state.editingEventId
    ? CALENDAR_PERMISSIONS.update
    : CALENDAR_PERMISSIONS.create
);

const meetingUserOptions = computed(() =>
  withSelectedCalendarUsers(
    calendarStore.userOptions,
    state.form.participantKeys
  )
);

const meetingParticipantsTooltip = computed(() =>
  getSelectedCalendarUsersTooltip(
    calendarStore.userOptions,
    state.form.participantKeys
  )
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
    // Проекты нужны только включённому сценарию создания Board-задачи.
    isBoardTaskCreationEnabled &&
    permissionsStore.canRequirement(PROJECTS_PERMISSIONS.view)
      ? taskBoardProjectsStore.fetchProjects()
      : Promise.resolve()
  ]);
  await openDeepLinkedEvent();
  calendarSocket.connect();
  calendarSocket.onEventCreated(calendarStore.applyEventForCurrentUser);
  calendarSocket.onEventUpdated(calendarStore.applyEventForCurrentUser);
  calendarSocket.onEventDeleted(data => calendarStore.removeEvent(data.id));
  calendarSocket.onCommentCreated(data =>
    calendarStore.applyComment(data.eventId, data.comment)
  );
});

/** Открывает событие из ссылки после загрузки начального состояния календаря. */
async function openDeepLinkedEvent(): Promise<void> {
  const eventId = getCalendarEventId();
  if (!eventId) return;

  const result = await calendarStore.loadEvent(eventId);
  if (!result.ok || !result.data) {
    notifyError(result.message, 'Не удалось открыть событие по ссылке');
    return;
  }

  calendarStore.setSelectedDate(eventBoundaryDate(result.data, 'startAt'));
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

async function reloadWithUserFilter() {
  calendarStore.setUserIds(
    selectedUserKeys.value
      .map(Number)
      .filter(userId => Number.isInteger(userId) && userId > 0)
  );
  await reloadEvents();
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

/** Открывает чистую форму создания отметки. */
function startCreateMark(): void {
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
  calendarStore.setSelectedEvent(null);
  clearCalendarEventId();
}

/** Создаёт или обновляет отметку. */
async function saveMark(payload: ICalendarMarkSubmitPayload): Promise<void> {
  const result = state.editingMarkEventId
    ? await calendarStore.updateMark(state.editingMarkEventId, payload)
    : await calendarStore.createMark(payload);

  if (!result.ok) {
    notifyError(result.message, 'Не удалось сохранить отметку');
    return;
  }

  notify('Успешно', result.message);
  closeMarkModal();
}

/** Архивирует открытую отметку. */
async function deleteMark(eventId: string): Promise<void> {
  const result = await calendarStore.deleteMark(eventId);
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
  deepLinkedEvent.value = null;
  calendarStore.setSelectedEvent(null);
  clearCalendarEventId();
}

/** Копирует ссылку, открывающую текущую встречу. */
async function copyMeetingLink(): Promise<void> {
  if (!state.editingEventId) return;
  await copyToClipboard(
    createCalendarEventLink(state.editingEventId),
    'Ссылка на встречу',
    'скопирована'
  );
}

/** Копирует указанную для встречи ссылку на звонок. */
async function copyMeetingCallUrl(): Promise<void> {
  // Убираем случайные пробелы, чтобы в буфер попадал готовый URL.
  const callUrl = state.form.callUrl.trim();
  // Не запускаем копирование для пустого значения из устаревшей встречи.
  if (!callUrl) return;

  // Используем общий helper, чтобы сохранить стандартное уведомление интерфейса.
  await copyToClipboard(callUrl, 'Ссылка на звонок', 'скопирована');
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
    notifyError(result.message, 'Не удалось архивировать встречу');
    return;
  }
  notify('Успешно', result.message);
  closeMeetingModal();
}

function eventsForDay(day: Date): ICalendarEvent[] {
  const dayStart = startOfDay(day);
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate() + 1);
  return calendarStore.events.filter(event => {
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
    const user = calendarStore.users.find(
      item => item.id === event.ownerUserId
    );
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
  box-sizing: border-box;
  width: 100%;
  min-height: calc(100vh - 120px);
  padding-top: 10px;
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
  color: #181818;
  font-weight: 700;
}

.calendar-toolbar__period--month span {
  color: var(--text-secondary);
  font-weight: 400;
}

.calendar-workspace--month .calendar-toolbar {
  padding-right: 18px;
  padding-left: 18px;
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
  border-color: var(--border-hover);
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
  color: #181818;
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
  color: #181818;
  background: var(--white);
  border: 1px solid var(--border-hover);
  border-radius: 5px;
  font-size: 14px;
  font-weight: 500;
  line-height: 17px;
  box-shadow: none;
}

.calendar-toolbar__today:hover {
  color: #181818;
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
  background: #6690ff;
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
  z-index: 1000;
  width: min(326px, calc(100vw - 16px));
  max-width: min(326px, calc(100vw - 16px));
  height: 33px;
  padding: 8px 16px;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid var(--border-table);
  border-radius: 10px;
}

.calendar-month__day {
  min-width: 0;
  overflow: hidden;
  background: #ffffff;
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
  color: #181818;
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
  color: #ffffff;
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

.calendar-loading {
  position: absolute;
  right: 16px;
  bottom: 16px;
  padding: 8px 12px;
  color: var(--text-secondary);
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

.calendar-meeting-modal--participants-single {
  --calendar-meeting-participants-width: 125px;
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

.calendar-create-dialog.dialog-yui-kit[open]::backdrop {
  background-color: #262a38;
  opacity: 0.4;
}

.calendar-create-dialog.dialog-yui-kit {
  background: #f2f7ff;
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
  color: var(--text-disabled);
  opacity: 1;
}

.calendar-meeting-form__attributes {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-table);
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
  color: var(--text-secondary);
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
  border: 1px solid var(--border-table);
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
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 17px;
}

.calendar-meeting-form__time-range :deep(.time-picker-select-content > span) {
  flex: none;
  color: var(--text-secondary);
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
  color: var(--text-secondary);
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

.calendar-meeting-form__participants-tooltip {
  width: var(--calendar-meeting-participants-width);
  height: 34px;
  margin-left: auto;
}

.calendar-meeting-form__participants {
  --filter-padding: 7px 10px;
  width: var(--calendar-meeting-participants-width);
  margin-left: 0;
}

.calendar-meeting-form__participants :deep(.select-list-yui-kit) {
  --width: fit-content;
}

.calendar-meeting-form__participants :deep(.filter__header) {
  box-sizing: border-box;
  width: var(--calendar-meeting-participants-width);
  height: 34px;
  padding: 6px 9px;
  border: 1px solid var(--border-table);
  border-radius: 10px;
}

.calendar-meeting-form__participants
  :deep(.filter__header .base-yui-kit.default-yui-kit span) {
  box-sizing: border-box;
  justify-content: center;
  width: 75px;
  height: 20px;
  padding: 2px 5px;
  background: var(--border-table);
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
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 400;
  line-height: 18px;
}

.calendar-meeting-form__participants :deep(.filter__cross) {
  flex: none;
  width: 20px;
  height: 20px;
  color: var(--text-secondary);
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
  border-bottom: 1px solid var(--border-table);
}

.calendar-meeting-form__call {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 10px 0 14px;
}

.calendar-meeting-form__call-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 24px;
}

.calendar-meeting-form__call-copy-tooltip,
.calendar-meeting-form__call-copy {
  display: flex;
  flex: 0 0 24px;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
}

.calendar-meeting-form__call-copy {
  padding: 0;
  color: #757d8a;
  background: transparent;
  border: none;
  cursor: pointer;
}

.calendar-meeting-form__call-copy:hover {
  color: #407bff;
}

.calendar-meeting-form__call-copy svg {
  display: block;
  flex: none;
}

.calendar-meeting-form__call label {
  color: var(--text-secondary);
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
  background: var(--border-table);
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
  color: var(--text-disabled);
  opacity: 1;
}

.calendar-meeting-form__header {
  position: relative;
  display: flex;
  box-sizing: border-box;
  flex: 0 0 50px;
  align-items: flex-start;
  justify-content: space-between;
  width: 100%;
  height: 50px;
  padding: 10px 11px 19px 0;
}

.calendar-meeting-form__header::after {
  position: absolute;
  right: 0.5px;
  bottom: 0;
  left: 0.5px;
  height: 1px;
  background: #e7e7e7;
  border-radius: 1px;
  content: '';
}

.calendar-meeting-form__header + .calendar-meeting-form__title {
  margin-top: 15px;
}

.calendar-meeting-form__header-title {
  color: #757d8a;
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 20px;
}

.calendar-meeting-form__header-actions {
  display: flex;
  align-items: center;
  margin-left: auto;
  gap: 27px;
}

.calendar-meeting-form__header-tooltip {
  display: flex;
  flex: 0 0 20px;
  width: 20px;
  height: 20px;
}

.calendar-meeting-form__header-button {
  display: flex;
  box-sizing: border-box;
  flex: 0 0 20px;
  align-items: center;
  justify-content: center;
  width: 20px;
  min-width: 20px;
  height: 20px;
  min-height: 20px;
  padding: 0;
  color: #b8b8b8;
  background: transparent;
  border: none;
  border-radius: 0;
  cursor: pointer;
}

.calendar-meeting-form__header-button:hover {
  color: #757d8a;
  background: transparent;
}

.calendar-meeting-form__header-button:disabled {
  color: #b8b8b8;
  cursor: default;
}

.calendar-meeting-form__header-button svg {
  display: block;
  flex: none;
  width: 20px;
  height: 20px;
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

.calendar-meeting-form__actions-main
  :deep(.calendar-meeting-form__cancel-button) {
  width: 94px;
  min-width: 94px;
  max-width: 94px;
  color: #181818;
  background: #ffffff;
  border: 1px solid var(--border-hover);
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
  color: var(--text-secondary);
  background: #f5f5f5;
  border: none;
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
</style>
