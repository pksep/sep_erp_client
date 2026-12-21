<template>
  <ModalRight
    class="calendar-meeting-modal"
    data-testid="CalendarPage-MeetingModal"
    :class="{
      'calendar-meeting-modal--date-empty': !form.date,
      'calendar-meeting-modal--time-empty': !form.startAt && !form.endAt,
      'calendar-meeting-modal--participants-empty':
        !form.participantKeys.length,
      'calendar-meeting-modal--participants-single':
        form.participantKeys.length === 1
    }"
    :data-tour-id="
      open
        ? event
          ? 'CalendarMeetingModal-Edit'
          : 'CalendarMeetingModal-Main'
        : undefined
    "
    :open="open"
    @unmount-close="emit('close')"
  >
    <form
      id="calendar-meeting-form"
      class="calendar-meeting-form"
      novalidate
      @submit.prevent
    >
      <div class="calendar-meeting-form__header">
        <BaseTitle
          class="calendar-meeting-form__header-title"
          data-testid="CalendarPage-MeetingModal-Header-Title"
          @unmount-support="startThisTour"
        >
          {{ event ? 'Встреча' : 'Создание встречи' }}
        </BaseTitle>

        <div v-if="event" class="calendar-meeting-form__header-actions">
          <YTooltip
            class="calendar-meeting-form__header-tooltip"
            hint="Копировать ссылку"
            position="top-right"
          >
            <button
              aria-label="Копировать ссылку на встречу"
              class="calendar-meeting-form__header-button"
              data-testid="CalendarPage-MeetingModal-EventLink-Copy"
              data-tour-id="CalendarMeetingModal-CopyMeetingLink"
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
            :data-tour-id="
              permissionsStore.canRequirement(CALENDAR_PERMISSIONS.archive)
                ? 'CalendarMeetingModal-Archive'
                : undefined
            "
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
        v-model="form.title"
        class="calendar-meeting-form__title"
        data-testid="CalendarPage-MeetingModal-Title"
        data-tour-id="CalendarMeetingModal-Name"
        placeholder="Наименование встречи"
        :maxlength="MEETING_TITLE_MAX_LENGTH"
        @beforeinput="onMeetingTitleBeforeInput"
        @input="onMeetingTitleInput"
      />

      <div class="calendar-meeting-form__attributes">
        <div
          class="calendar-meeting-form__attribute"
          data-tour-id="CalendarMeetingModal-Date"
        >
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
            :set-date="form.date"
            @change="onFormDatePicked"
          />
        </div>

        <div
          class="calendar-meeting-form__attribute"
          data-tour-id="CalendarMeetingModal-Time"
        >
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
                form.startAt || form.endAt
            }"
          >
            <YTimePicker
              :key="`meeting-start-${timePickerResetKey}`"
              hide-clear-button
              :model-value="form.startAt"
              @update:model-value="onStartTimePicked"
            />
            <span class="calendar-meeting-form__time-dash"></span>
            <YTimePicker
              :key="`meeting-end-${timePickerResetKey}`"
              hide-clear-button
              :model-value="form.endAt"
              @update:model-value="onEndTimePicked"
            />
            <YButton
              v-if="form.startAt || form.endAt"
              aria-label="Очистить время"
              class="calendar-meeting-form__time-clear"
              data-testid="CalendarPage-MeetingModal-Time-Clear"
              data-tour-id="CalendarMeetingModal-ClearTime"
              :size="SizesEnum.little"
              :type="ButtonTypeEnum.ghost"
              @click="clearMeetingTime"
            >
              <YIcon name="cross-large" :height="16" :width="16" />
            </YButton>
          </div>
        </div>

        <div
          class="calendar-meeting-form__attribute"
          data-tour-id="CalendarMeetingModal-Participants"
        >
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
            :is-can-show="form.participantKeys.length > 0"
          >
            <YBaseFilter
              v-model="form.participantKeys"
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

      <div class="calendar-meeting-form__section calendar-meeting-form__call">
        <div class="calendar-meeting-form__call-header">
          <label for="calendar-meeting-call-url">Ссылка на звонок:</label>
          <YTooltip
            v-if="event && form.callUrl.trim()"
            class="calendar-meeting-form__call-copy-tooltip"
            hint="Копировать ссылку на звонок"
            position="top-right"
          >
            <button
              aria-label="Копировать ссылку на звонок"
              class="calendar-meeting-form__call-copy"
              data-testid="CalendarPage-MeetingModal-CallUrl-Copy"
              data-tour-id="CalendarMeetingModal-CopyCallLink"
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
          v-model="form.callUrl"
          class="calendar-meeting-form__call-input minor"
          data-testid="CalendarPage-MeetingModal-CallUrl"
          data-tour-id="CalendarMeetingModal-CallLink"
          placeholder="Вставьте ссылку"
        />
        <button
          v-if="!event"
          aria-label="Сгенерировать ссылку на звонок"
          class="calendar-meeting-form__call-generate"
          data-testid="CalendarPage-MeetingModal-CallUrl-Generate"
          data-tour-id="CalendarMeetingModal-GenerateCallLink"
          type="button"
          :aria-busy="isCallLinkGenerating"
          :disabled="isCallLinkGenerating"
          @click="generateMeetingLink"
        >
          <svg
            aria-hidden="true"
            fill="none"
            height="16"
            viewBox="0 0 16 16"
            width="16"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M345.882 15.3581C346.103 15.6558 346.385 15.9021 346.709 16.0804C347.033 16.2586 347.391 16.3646 347.76 16.3912C348.128 16.4177 348.497 16.3642 348.843 16.2343C349.189 16.1044 349.503 15.901 349.764 15.6381L351.309 14.0826C351.778 13.5936 352.037 12.9387 352.031 12.259C352.026 11.5792 351.755 10.929 351.278 10.4483C350.8 9.96763 350.154 9.69497 349.479 9.68906C348.804 9.68316 348.154 9.94447 347.669 10.4167L346.783 11.3034"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              transform="translate(-339 -7)"
            />
            <path
              d="M348.118 14.6422C347.897 14.3445 347.615 14.0982 347.291 13.92C346.967 13.7417 346.609 13.6357 346.24 13.6092C345.872 13.5826 345.503 13.6361 345.157 13.766C344.811 13.896 344.497 14.0993 344.236 14.3622L342.691 15.9177C342.222 16.4067 341.963 17.0616 341.968 17.7413C341.974 18.4211 342.245 19.0713 342.722 19.552C343.2 20.0327 343.845 20.3054 344.521 20.3113C345.196 20.3172 345.846 20.0559 346.331 19.5836L347.212 18.697"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              transform="translate(-339 -7)"
            />
          </svg>
          <span>Сгенерировать ссылку</span>
        </button>
      </div>

      <div
        class="calendar-meeting-form__section calendar-meeting-form__description"
      >
        <YTextarea
          v-model="form.description"
          class="calendar-meeting-form__description-textarea"
          data-testid="CalendarPage-MeetingModal-Description"
          data-tour-id="CalendarMeetingModal-Description"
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
            data-tour-id="CalendarMeetingModal-Cancel"
            :size="SizesEnum.medium"
            :type="ButtonTypeEnum.outline"
            @click="emit('close')"
          >
            Отменить
          </YButton>
          <YButton
            v-permission-disabled="meetingSavePermission"
            class="calendar-meeting-form__submit-button"
            :data-tour-id="submitTourId"
            :disabled="!isMeetingFormValid"
            :size="SizesEnum.medium"
            :type="ButtonTypeEnum.primary"
            @click="saveMeeting"
          >
            {{ event ? 'Сохранить' : 'Создать' }}
          </YButton>
        </div>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { calendarMeetingModalTour } from './calendar-meeting-modal.tour';
import { computed, reactive, ref, toRef, watch } from 'vue';
import { ButtonTypeEnum, SizesEnum } from '@pksep/yui';
import ModalRight from '@/UI/ModalRight.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import type {
  CalendarMeetingTimeField,
  ICalendarMeetingForm,
  ICalendarMeetingModalEmits,
  ICalendarMeetingModalProps,
  ICalendarMeetingSubmitPayload
} from '@/components/Calendar/interfaces/calendar-meeting';
import { createCalendarEventLink } from '@/components/Calendar/utils/calendar-event-link';
import {
  getSelectedCalendarUsersTooltip,
  withSelectedCalendarUsers
} from '@/components/Calendar/utils/calendar-user-options';
import { useNotificationsStore } from '@/stores/notifications';
import { usePermissionsStore } from '@/stores/permissions';
import { showMessage } from '@/utils';
import { copyToClipboard } from '@/utils/copy-to-clipboard';
import { createChatMeetingLink } from '@/api/chat';
import { useAuthStore } from '@/stores/auth';
import { CALENDAR_PERMISSIONS } from '@/utils/permissions/permission-policies';

const MEETING_TITLE_MAX_LENGTH = 300;
const MEETING_TITLE_LIMIT_WARNING_DELAY_MS = 1500;

const props = defineProps<ICalendarMeetingModalProps>();
const emit = defineEmits<ICalendarMeetingModalEmits>();
const notificationsStore = useNotificationsStore();
const authStore = useAuthStore();
const permissionsStore = usePermissionsStore();
const form = reactive<ICalendarMeetingForm>(createEmptyMeetingForm());
const timePickerResetKey = ref(0);
const isCallLinkGenerating = ref(false);
let lastMeetingTitleLimitWarningAt = 0;
let callLinkRequestId = 0;

const isMeetingFormValid = computed(getIsMeetingFormValid);
const meetingUserOptions = computed(getMeetingUserOptions);
const meetingParticipantsTooltip = computed(getMeetingParticipantsTooltip);

/** Право сохранения встречи зависит от режима создания или редактирования. */
const meetingSavePermission = computed(() =>
  props.event ? CALENDAR_PERMISSIONS.update : CALENDAR_PERMISSIONS.create
);

/** Подбирает шаг сохранения для доступного действия и режима формы. */
const submitTourId = computed((): string | undefined => {
  if (!permissionsStore.canRequirement(meetingSavePermission.value))
    return undefined;

  return props.event
    ? 'CalendarMeetingModal-Save'
    : 'CalendarMeetingModal-Create';
});

watch(toRef(props, 'open'), syncFormWhenOpened, { immediate: true });
watch(toRef(props, 'event'), syncFormWhenEventChanges);

/** Создаёт чистое локальное состояние формы встречи. */
function createEmptyMeetingForm(): ICalendarMeetingForm {
  // Возвращаем новый объект, чтобы предыдущие значения формы не переиспользовались.
  return {
    title: '',
    description: '',
    callUrl: '',
    date: null,
    startAt: '',
    endAt: '',
    participantKeys: []
  };
}

/** Синхронизирует форму при открытии модального окна. */
function syncFormWhenOpened(open: boolean): void {
  // Закрытая модалка не должна изменять сохранённый локальный черновик.
  if (!open) {
    // Ответ завершившегося после закрытия запроса не должен менять черновик.
    invalidateCallLinkRequest();
    return;
  }

  // При каждом открытии восстанавливаем актуальное событие или чистую форму.
  resetMeetingForm();
}

/** Синхронизирует открытую форму при замене редактируемого события. */
function syncFormWhenEventChanges(): void {
  // Изменение события важно только для уже открытой модалки.
  if (!props.open) return;

  // Обновляем форму данными нового события без закрытия модалки.
  resetMeetingForm();
}

/** Заполняет форму выбранной встречей либо начальными значениями. */
function resetMeetingForm(): void {
  // Смена события делает результат предыдущей генерации неактуальным.
  invalidateCallLinkRequest();
  // Начинаем с чистой формы для сценария создания встречи.
  const nextForm = createEmptyMeetingForm();

  // Заполняем поля только встречей, чтобы другие типы событий не попали в форму.
  if (props.event?.type === 'meeting') {
    // Сохраняем прежнее ограничение длины для уже существующих данных.
    nextForm.title = limitMeetingTitle(props.event.title);
    // Необязательные строковые поля нормализуем до пустых строк.
    nextForm.description = props.event.description || '';
    nextForm.callUrl = props.event.callUrl || '';
    // Дата формы соответствует локальной дате начала встречи.
    nextForm.date = new Date(props.event.startAt);
    // Пикеры времени продолжают получать ISO-значения события.
    nextForm.startAt = new Date(props.event.startAt).toISOString();
    nextForm.endAt = new Date(props.event.endAt).toISOString();
    // Идентификаторы участников хранятся строками для YBaseFilter.
    nextForm.participantKeys = props.event.participants.map(participant =>
      String(participant.userId)
    );
  } else if (props.initialContext) {
    // При создании из ячейки сразу подставляем выбранный календарный день.
    nextForm.date = new Date(props.initialContext.date);
    // Временной диапазон есть только у клика по дневному или недельному таймлайну.
    nextForm.startAt = props.initialContext.startAt?.toISOString() || '';
    nextForm.endAt = props.initialContext.endAt?.toISOString() || '';
  }

  // Сохраняем реактивность исходного объекта формы.
  Object.assign(form, nextForm);
  // Пересоздаём пикеры, чтобы их внутреннее состояние совпало с формой.
  timePickerResetKey.value += 1;
}

/** Проверяет обязательные поля и допустимость временного интервала. */
function getIsMeetingFormValid(): boolean {
  // Заголовок должен быть непустым и укладываться в серверное ограничение.
  const isTitleValid =
    Boolean(form.title.trim()) &&
    form.title.trim().length <= MEETING_TITLE_MAX_LENGTH;
  // Дата и обе временные границы обязательны для встречи.
  const isDateTimeFilled =
    Boolean(form.date) && Boolean(form.startAt) && Boolean(form.endAt);
  // Начало встречи не должно быть позже окончания в пределах выбранного дня.
  const isTimeRangeValid =
    Boolean(form.startAt) &&
    Boolean(form.endAt) &&
    isMeetingTimeRangeValid(form.startAt, form.endAt);
  // Встреча требует хотя бы одного участника и ссылку на звонок.
  const areRequiredDetailsFilled =
    form.participantKeys.length > 0 && Boolean(form.callUrl.trim());

  // Форма доступна для отправки только при выполнении всех прежних условий.
  return (
    isTitleValid &&
    isDateTimeFilled &&
    isTimeRangeValid &&
    areRequiredDetailsFilled
  );
}

/** Возвращает пользовательские опции с признаками выбранных участников. */
function getMeetingUserOptions() {
  // Создаём новый список, не изменяя входные props страницы календаря.
  return withSelectedCalendarUsers(props.userOptions, form.participantKeys);
}

/** Формирует tooltip со списком выбранных участников встречи. */
function getMeetingParticipantsTooltip(): string {
  // Используем исходные опции, чтобы сохранить прежние подписи пользователей.
  return getSelectedCalendarUsersTooltip(
    props.userOptions,
    form.participantKeys
  );
}

/** Ограничивает название встречи максимально допустимой длиной. */
function limitMeetingTitle(title: string): string {
  // Обрезаем только лишний хвост, не изменяя остальной ввод пользователя.
  return title.slice(0, MEETING_TITLE_MAX_LENGTH);
}

/** Показывает предупреждение об ограничении заголовка с защитой от спама. */
function notifyMeetingTitleLimitExceeded(): void {
  // Фиксируем текущее время для ограничения частоты уведомлений.
  const now = Date.now();
  // Не показываем повторное предупреждение внутри заданного интервала.
  if (
    now - lastMeetingTitleLimitWarningAt <
    MEETING_TITLE_LIMIT_WARNING_DELAY_MS
  ) {
    return;
  }

  // Запоминаем момент последнего показанного предупреждения.
  lastMeetingTitleLimitWarningAt = now;
  // Сохраняем прежний текст и тип сообщения дизайн-системы.
  showMessage(
    '',
    `Название встречи не может быть длиннее ${MEETING_TITLE_MAX_LENGTH} символов`,
    'w'
  );
}

/** Предупреждает о превышении лимита до изменения значения input. */
function onMeetingTitleBeforeInput(event: InputEvent): void {
  // Составной ввод и операции удаления не должны вызывать предупреждение.
  if (
    event.isComposing ||
    event.inputType.startsWith('delete') ||
    event.inputType.startsWith('history')
  ) {
    return;
  }

  // Получаем текущее поле и вставляемый текст для расчёта будущей длины.
  const input = event.target as HTMLInputElement;
  const insertText = event.data ?? event.dataTransfer?.getData('text') ?? '';
  // Учитываем выделенный фрагмент, который будет заменён новым вводом.
  const selectionStart = input.selectionStart ?? input.value.length;
  const selectionEnd = input.selectionEnd ?? selectionStart;
  const selectedLength = Math.max(0, selectionEnd - selectionStart);

  // Пустой ввод внутри лимита не требует дополнительных действий.
  if (!insertText && input.value.length < MEETING_TITLE_MAX_LENGTH) return;

  // Рассчитываем длину значения после предполагаемой операции ввода.
  const nextLength = input.value.length - selectedLength + insertText.length;
  // Предупреждаем пользователя, если следующая длина выйдет за лимит.
  if (nextLength > MEETING_TITLE_MAX_LENGTH) {
    notifyMeetingTitleLimitExceeded();
  }
}

/** Нормализует фактически введённое название встречи. */
function onMeetingTitleInput(event: Event): void {
  // Получаем DOM input, чтобы синхронно исправить отображаемое значение.
  const input = event.target as HTMLInputElement;
  // Ограничиваем значение той же длиной, что была на странице календаря.
  const limitedTitle = limitMeetingTitle(input.value);

  // Исправляем вставку, если браузер пропустил слишком длинное значение.
  if (input.value !== limitedTitle) {
    // Сообщаем пользователю причину автоматического обрезания.
    notifyMeetingTitleLimitExceeded();
    // Синхронизируем отображаемое DOM-значение с реактивной формой.
    input.value = limitedTitle;
  }

  // Записываем нормализованное значение в локальную форму.
  form.title = limitedTitle;
}

/** Проверяет, что ссылка на звонок использует HTTP(S) и содержит хост. */
function isValidMeetingCallUrl(callUrl: string): boolean {
  try {
    // Используем стандартный URL-парсер для строгой проверки структуры.
    const url = new URL(callUrl);
    // Разрешаем только веб-ссылки с непустым доменным именем.
    return ['http:', 'https:'].includes(url.protocol) && Boolean(url.hostname);
  } catch {
    // Неразбираемое значение не является допустимой ссылкой.
    return false;
  }
}

/** Обновляет дату формы и переносит на неё выбранное время. */
function onFormDatePicked(date: Date | null): void {
  // Очищаем дату без изменения отдельно выбранного времени.
  if (!date) {
    form.date = null;
    return;
  }

  // Сохраняем новую календарную дату встречи.
  form.date = date;
  // При наличии начала переносим его время на новую дату.
  if (form.startAt) {
    form.startAt = mergeDateAndTime(date, form.startAt);
  }
  // При наличии окончания переносим его время на новую дату.
  if (form.endAt) {
    form.endAt = mergeDateAndTime(date, form.endAt);
  }
}

/** Обрабатывает изменение времени начала встречи. */
function onStartTimePicked(value: string | null): void {
  // Делегируем общей логике конкретное поле начала.
  onFormTimePicked('startAt', value);
}

/** Обрабатывает изменение времени окончания встречи. */
function onEndTimePicked(value: string | null): void {
  // Делегируем общей логике конкретное поле окончания.
  onFormTimePicked('endAt', value);
}

/** Обновляет временную границу и проверяет порядок начала и окончания. */
function onFormTimePicked(
  field: CalendarMeetingTimeField,
  value: string | null
): void {
  // Пустое значение очищает только выбранную временную границу.
  if (!value) {
    form[field] = '';
    return;
  }

  // При выбранной дате объединяем её с временем пикера.
  const nextValue = form.date ? mergeDateAndTime(form.date, value) : value;
  // Рассчитываем обе границы с учётом нового значения.
  const startAt = field === 'startAt' ? nextValue : form.startAt;
  const endAt = field === 'endAt' ? nextValue : form.endAt;

  // Некорректный порядок полностью очищает временной диапазон, как раньше.
  if (startAt && endAt && !isMeetingTimeRangeValid(startAt, endAt)) {
    clearMeetingTime();
    notifyInvalidMeetingTime();
    return;
  }

  // Сохраняем проверенное ISO-значение в выбранное поле.
  form[field] = nextValue;
}

/** Очищает обе временные границы и сбрасывает YTimePicker. */
function clearMeetingTime(): void {
  // Удаляем начало и окончание одновременно.
  form.startAt = '';
  form.endAt = '';
  // Изменение key пересоздаёт оба пикера с пустыми значениями.
  timePickerResetKey.value += 1;
}

/** Показывает прежнее уведомление о недопустимом времени встречи. */
function notifyInvalidMeetingTime(): void {
  // Используем общий store уведомлений, как это делала CalendarPage.
  notificationsStore.addUserActionNotified({
    id: Date.now(),
    title: 'Недопустимое время',
    message: 'Начало встречи не может быть позже окончания',
    type: 'e'
  });
}

/** Копирует ссылку, открывающую текущую встречу. */
async function copyMeetingLink(): Promise<void> {
  // Для новой встречи постоянная ссылка ещё не существует.
  if (!props.event) return;

  // Используем общий helper и сохраняем прежний текст уведомления.
  await copyToClipboard(
    createCalendarEventLink(props.event.id),
    'Ссылка на встречу',
    'скопирована'
  );
}

/** Копирует указанную для встречи ссылку на звонок. */
async function copyMeetingCallUrl(): Promise<void> {
  // Убираем случайные пробелы, чтобы в буфер попадал готовый URL.
  const callUrl = form.callUrl.trim();
  // Не запускаем копирование для пустого значения из устаревшей встречи.
  if (!callUrl) return;

  // Используем общий helper, чтобы сохранить стандартное уведомление интерфейса.
  await copyToClipboard(callUrl, 'Ссылка на звонок', 'скопирована');
}

/** Делает активный запрос генерации неактуальным для текущей формы. */
function invalidateCallLinkRequest(): void {
  // Новый идентификатор не даст старому ответу изменить поле ссылки.
  callLinkRequestId += 1;
  // Кнопка возвращается в доступное состояние для следующего открытия.
  isCallLinkGenerating.value = false;
}

/** Генерирует ссылку на звонок и подставляет её в поле встречи. */
async function generateMeetingLink(): Promise<void> {
  // Защищаем API от параллельных запросов повторным кликом.
  if (isCallLinkGenerating.value) return;

  // Chat API принимает текущий ERP-токен в заголовке Authorization.
  const erpToken = authStore.getAuth?.token;
  if (typeof erpToken !== 'string' || !erpToken.trim()) {
    // Без токена запрос заведомо не будет авторизован.
    notificationsStore.addUserActionNotified({
      id: Date.now(),
      title: 'Не удалось создать ссылку',
      message: 'Необходимо войти в систему',
      type: 'e'
    });
    return;
  }

  // Идентификатор связывает ответ именно с текущим открытием формы.
  const requestId = ++callLinkRequestId;
  isCallLinkGenerating.value = true;

  try {
    // Выполняем единственный POST-запрос без тела по контракту chat API.
    const meeting = await createChatMeetingLink(erpToken.trim());
    // Игнорируем ответ, если пользователь уже закрыл или сменил форму.
    if (requestId !== callLinkRequestId || !props.open) return;
    // Успешная ссылка полностью заменяет текущее значение input.
    form.callUrl = meeting.url.trim();
  } catch (error) {
    // Ошибка устаревшего запроса не относится к текущей форме.
    if (requestId !== callLinkRequestId || !props.open) return;
    // Показываем безопасный текст ошибки, не раскрывая ERP-токен.
    notificationsStore.addUserActionNotified({
      id: Date.now(),
      title: 'Не удалось создать ссылку',
      message:
        error instanceof Error
          ? error.message
          : 'Произошла ошибка при создании ссылки',
      type: 'e'
    });
  } finally {
    // Только актуальный запрос может разблокировать свою кнопку.
    if (requestId === callLinkRequestId) {
      isCallLinkGenerating.value = false;
    }
  }
}

/** Формирует payload и передаёт сохранение встречи родительской странице. */
function saveMeeting(): void {
  // Не отправляем запрос, если операция запрещена текущей ролью.
  if (!permissionsStore.canRequirement(meetingSavePermission.value)) return;

  // Заблокированная форма не должна отправлять неполные данные.
  if (!isMeetingFormValid.value) return;

  // Нормализуем строки непосредственно перед формированием payload.
  const title = limitMeetingTitle(form.title.trim());
  const callUrl = form.callUrl.trim();
  // Дополнительно проверяем структуру обязательной ссылки на звонок.
  if (!isValidMeetingCallUrl(callUrl)) {
    showMessage(
      '',
      'Укажите корректную ссылку на звонок. Ссылка должна начинаться с http:// или https://',
      'w'
    );
    return;
  }

  // Сохраняем прежний формат запроса календарного API.
  const payload: ICalendarMeetingSubmitPayload = {
    title,
    description: form.description.trim() || undefined,
    startAt: form.startAt,
    endAt: form.endAt,
    callUrl,
    participantUserIds: form.participantKeys.map(Number).filter(Boolean)
  };

  // API-вызов остаётся ответственностью страницы календаря.
  emit('save', payload);
}

/** Передаёт архивирование редактируемой встречи родительской странице. */
function deleteMeeting(): void {
  // Новая встреча не имеет идентификатора и не может быть архивирована.
  if (!props.event) return;

  // Не передаём архивирование без соответствующего разрешения роли.
  if (!permissionsStore.canRequirement(CALENDAR_PERMISSIONS.archive)) return;

  // Родитель сохраняет прежнюю обработку API архивирования и уведомлений.
  emit('delete', props.event.id);
}

/** Объединяет календарную дату с временем ISO-значения. */
function mergeDateAndTime(date: Date, iso: string): string {
  // Извлекаем часы и минуты из значения пикера либо текущего времени.
  const time = iso ? new Date(iso) : new Date();
  // Клонируем дату, чтобы не мутировать объект YCalendar.
  const nextDate = new Date(date);
  // Переносим только время и обнуляем секунды с миллисекундами.
  nextDate.setHours(time.getHours(), time.getMinutes(), 0, 0);
  // API календаря продолжает получать ISO-строку.
  return nextDate.toISOString();
}

/** Проверяет хронологический порядок начала и окончания встречи. */
function isMeetingTimeRangeValid(startAt: string, endAt: string): boolean {
  // Преобразуем обе ISO-границы в локальные даты.
  const start = new Date(startAt);
  const end = new Date(endAt);

  // Невалидные даты не образуют допустимый временной диапазон.
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return false;
  }

  // Полные даты поддерживают последний час суток с окончанием в полночь.
  return start.getTime() <= end.getTime();
}

const { startThisTour } = useTour(
  'calendar-meeting-modal-tour',
  calendarMeetingModalTour
);
</script>

<style scoped>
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

.calendar-meeting-form {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 683px;
}

.calendar-meeting-form__title {
  width: 100%;
  margin: 0 0 17px;
  padding: 4px 0 0;
  color: var(--text-primary);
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
  z-index: 10;
}

.calendar-meeting-modal :deep(.popover-content:has(.date-picker-yui-kit)) {
  z-index: 20;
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
  background-color: var(--surface-overlay);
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
  color: var(--text-primary);
}

.calendar-meeting-form__participants-tooltip {
  height: 34px;
  margin-left: auto;
}

.calendar-meeting-form__participants {
  --filter-padding: 7px 10px;
  margin-left: 0;
}

.calendar-meeting-form__participants :deep(.select-list-yui-kit) {
  --width: fit-content;
}

.calendar-meeting-form__participants :deep(.filter__header) {
  box-sizing: border-box;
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
  height: 20px;
  padding: 2px 5px;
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

  border-radius: 5px;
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
  color: var(--text-secondary);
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
  font-family: var(--font-family);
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
  border-radius: 5px;
}

.calendar-meeting-form__call-input :deep(.input-yui-kit__input) {
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
}

.calendar-meeting-form__call-generate {
  display: inline-flex;
  box-sizing: border-box;
  flex: 0 0 30px;
  align-items: center;
  align-self: flex-end;
  justify-content: center;
  width: 196px;
  height: 30px;
  min-height: 30px;
  margin-top: 7px;
  padding: 0 9px;
  gap: 5px;
  color: #fff;
  background: #77a6ff;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-family: var(--font-family);
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
  white-space: nowrap;
}

.calendar-meeting-form__call-generate:hover:not(:disabled) {
  background: #6699f7;
}

.calendar-meeting-form__call-generate:disabled {
  opacity: 0.7;
  cursor: default;
}

.calendar-meeting-form__call-generate svg {
  display: block;
  flex: 0 0 16px;
}

.calendar-meeting-form .calendar-meeting-form__description {
  position: relative;
  flex: none;
  box-sizing: border-box;
  padding: 0;
  border-bottom: none;
}

.calendar-meeting-form .calendar-meeting-form__description-textarea {
  background-color: var(--surface-main-modal);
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
  display: block;
}

.calendar-meeting-form__description :deep(.input-yui-kit::before) {
  border-color: transparent !important;
}

.calendar-meeting-form__description :deep(.input-yui-kit__input) {
  width: 100%;
  padding: 20px 15px;
  color: var(--text-primary);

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
  background: var(--border-table);
  border-radius: 1px;
  content: '';
}

.calendar-meeting-form__header + .calendar-meeting-form__title {
  margin-top: 15px;
}

.calendar-meeting-form__header-title :deep(.base-title__title) {
  color: var(--text-secondary);
  font-family: var(--font-family);
  font-size: 16px;
  font-weight: 400;
  line-height: 20px;
}

.calendar-meeting-form__header-title :deep(.base-title__icon) {
  width: 20px;
  height: 20px;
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
  color: var(--text-disabled);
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
  background: transparent;
  border: none;
  border-radius: 0;
  cursor: pointer;
}

.calendar-meeting-form__header-button:hover {
  background: transparent;
}

.calendar-meeting-form__header-button:disabled {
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
  color: var(--text-primary);

  border: 1px solid var(--border-hover);
}

.calendar-meeting-form__actions-main
  :deep(.calendar-meeting-form__submit-button) {
  width: 100px;
  min-width: 100px;
  max-width: 100px;
}

@media (max-width: 820px) {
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
