<template>
  <ModalRight
    class="calendar-mark-modal"
    data-testid="CalendarPage-MarkModal"
    :open="open"
    @unmount-close="emit('close')"
    data-tour-id="CalendarMarkModal-Main"
    @unmount-support="startThisTour"
  >
    <form class="calendar-mark-form" novalidate @submit.prevent>
      <div class="calendar-mark-form__header">
        <span>Отметка</span>
        <div v-if="event" class="calendar-mark-form__toolbar">
          <button
            aria-label="Копировать ссылку на отметку"
            class="calendar-mark-form__toolbar-button"
            type="button"
            @click="copyMarkLink"
            data-tour-id="CalendarMarkModal-Button-KopirovatSsylkuNaOtmetku-1"
          >
            <svg fill="none" height="20" viewBox="0 0 20 20" width="20">
              <path
                d="M8.105 10.607a4.46 4.46 0 0 0 6.579.474l2.618-2.636a4.38 4.38 0 0 0-.054-6.158 4.31 4.31 0 0 0-6.115-.054l-1.501 1.503"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
              />
              <path
                d="M11.895 9.393a4.46 4.46 0 0 0-6.579-.474L2.698 11.555a4.38 4.38 0 0 0 .054 6.158 4.31 4.31 0 0 0 6.115.054l1.492-1.503"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
              />
            </svg>
          </button>
          <button
            aria-label="Удалить отметку"
            class="calendar-mark-form__toolbar-button"
            type="button"
            @click="emit('delete', event.id)"
            data-tour-id="CalendarMarkModal-Button-UdalitOtmetku-2"
          >
            <svg fill="none" height="20" viewBox="0 0 20 20" width="20">
              <path
                d="M2.5 5h15M16 5v11.3a1.7 1.7 0 0 1-1.714 1.7H5.714A1.7 1.7 0 0 1 4 16.3V5m2.571-.6V2.7A1.7 1.7 0 0 1 8.286 1h3.428A1.7 1.7 0 0 1 13.429 2.7v1.7M8 9v5m4-5v5"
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
        class="calendar-mark-form__title"
        maxlength="300"
        placeholder="Наименование"
        data-tour-id="CalendarMarkModal-Field-Naimenovanie-1"
      />
      <div class="calendar-mark-form__fields">
        <div class="calendar-mark-field">
          <div class="calendar-mark-field__label">
            <span
              class="calendar-mark-field__label-icon calendar-mark-field__label-icon--type"
            />
            <span>Тип</span>
          </div>
          <YFilterTag
            class="calendar-mark-form__type"
            data-testid="CalendarMarkModal-Type"
            default-value="Не выбран"
            show-clear-button
            :class="{ 'calendar-mark-form__type--empty': !form.markType }"
            :max-show-count="1"
            :multiply="false"
            :options="markFilterOptions"
            :selected-values="selectedMarkTypes"
            @change="selectMarkType"
            data-tour-id="CalendarMarkModal-Filter-Filtr1-1"
          />
        </div>
        <div class="calendar-mark-field">
          <div class="calendar-mark-field__label">
            <YIcon name="task-assignees" :height="16" :width="16" />
            <span>Участники</span>
          </div>
          <YTooltip
            class="calendar-mark-form__employee-tooltip"
            data-testid="CalendarPage-MarkModal-ParticipantsTooltip"
            position="bottom-right"
            type="blue"
            :class="{
              'calendar-mark-form__employee-tooltip--empty':
                !form.participantKeys.length,
              'calendar-mark-form__employee-tooltip--single':
                form.participantKeys.length === 1
            }"
            :hint="markParticipantsTooltip"
            :is-can-show="form.participantKeys.length > 0"
          >
            <YBaseFilter
              v-model="form.participantKeys"
              class="calendar-mark-form__employee"
              default-option="Не выбран"
              is-posible-to-clear
              is-search
              is-show-mini-options
              :options="userOptions"
              data-tour-id="CalendarMarkModal-Filter-Filtr2-2"
            />
          </YTooltip>
        </div>
        <div
          class="calendar-mark-field calendar-mark-field--dates"
          :class="{
            'calendar-mark-field--dates-filled': form.startDate || form.endDate
          }"
        >
          <div class="calendar-mark-field__label">
            <YIcon color="#757D8A" name="calendar" :height="16" :width="16" />
            <span>Дата</span>
          </div>
          <YCalendar
            :key="`mark-range-${datePickerResetKey}`"
            class="calendar-mark-form__date-range"
            data-testid="CalendarMarkModal-DateRange"
            is-range
            :class="{
              'calendar-mark-form__date-range--filled':
                form.startDate || form.endDate
            }"
            :range="markDateRange"
            @change="setDateRange"
          />
        </div>
      </div>
      <YTextarea
        v-model="form.description"
        class="calendar-mark-form__description"
        maxlength="5000"
        placeholder="Примечание"
        data-tour-id="CalendarMarkModal-Field-Primechanie-2"
      />
    </form>
    <template #bottom>
      <div class="calendar-mark-form__footer">
        <YButton
          class="calendar-mark-form__cancel"
          :size="SizesEnum.medium"
          :type="ButtonTypeEnum.outline"
          @click="emit('close')"
          data-tour-id="CalendarMarkModal-Button-Otmenit-3"
        >
          Отменить
        </YButton>
        <YButton
          class="calendar-mark-form__submit"
          :disabled="!isFormValid"
          :size="SizesEnum.medium"
          :type="ButtonTypeEnum.primary"
          @click="submitForm"
          data-tour-id="CalendarMarkModal-Button-Sohranit-4"
        >
          {{ event ? 'Сохранить' : 'Создать' }}
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';import { calendarMarkModalTour } from './calendar-mark-modal.tour';import { computed, reactive, ref, watch } from 'vue';import {  ButtonTypeEnum,  type IRangeForDatePicker,  SizesEnum} from '@pksep/yui';import ModalRight from '@/UI/ModalRight.vue';import { CALENDAR_MARK_FILTER_OPTIONS } from '@/components/Calendar/constants/calendar-marks';import { createCalendarEventLink } from '@/components/Calendar/utils/calendar-event-link';import {  getSelectedCalendarUsersTooltip,  withSelectedCalendarUsers} from '@/components/Calendar/utils/calendar-user-options';import { useNotificationsStore } from '@/stores/notifications';import type {  ICalendarMarkForm,  ICalendarMarkModalEmits,  ICalendarMarkModalProps} from '@/components/Calendar/interfaces/calendar-mark';import { copyToClipboard } from '@/utils/copy-to-clipboard';import {  floatingCalendarDateFromIso,  floatingCalendarDateToIso} from '@/utils/date/floating-calendar-date';const props = defineProps<ICalendarMarkModalProps>();const emit = defineEmits<ICalendarMarkModalEmits>();const notificationsStore = useNotificationsStore();const markFilterOptions = CALENDAR_MARK_FILTER_OPTIONS;const form = reactive<ICalendarMarkForm>(createEmptyForm());const datePickerResetKey = ref(0);const selectedMarkTypes = computed(() =>  form.markType ? [form.markType] : []);const markDateRange = computed<IRangeForDatePicker>(() => ({  start: form.startDate,  end: form.endDate}));const userOptions = computed(() =>  withSelectedCalendarUsers(    props.users.map(user => ({      key: String(user.id),      value: user.login || user.initial || `Пользователь ${user.id}`,      hint: user.login || user.initial || `Пользователь ${user.id}`    })),    form.participantKeys  ));const markParticipantsTooltip = computed(() =>  getSelectedCalendarUsersTooltip(userOptions.value, form.participantKeys));const isFormValid = computed(() => {  if (!form.title.trim()) return false;  if (!form.markType || !form.participantKeys.length) return false;  if (!form.startDate || !form.endDate) return false;  return startOfLocalDay(form.startDate) <= startOfLocalDay(form.endDate);});/** Создаёт чистое состояние формы отметки. */function createEmptyForm(): ICalendarMarkForm {  return {    title: '',    markType: null,    participantKeys: [],    startDate: null,    endDate: null,    description: ''  };}/** Заполняет форму выбранным событием либо начальными значениями. */function resetForm(): void {  const next = createEmptyForm();  if (props.event?.type === 'mark' && props.event.markType) {    const inclusiveEnd = floatingCalendarDateFromIso(props.event.endAt);    inclusiveEnd.setDate(inclusiveEnd.getDate() - 1);    const participantKeys = Array.from(      new Set([        String(props.event.ownerUserId),        ...props.event.participants.map(participant =>          String(participant.userId)        )      ])    );    Object.assign(next, {      title: props.event.metadata?.hasCustomTitle ? props.event.title : '',      markType: props.event.markType,      participantKeys,      startDate: floatingCalendarDateFromIso(props.event.startAt),      endDate: inclusiveEnd,      description: props.event.description || ''    });  }  Object.assign(form, next);  datePickerResetKey.value += 1;}/** Синхронизирует одиночный выбор YFilterTag с типом отметки в форме. */function selectMarkType(values: string[]): void {  const selectedType = values.at(-1);  form.markType =    markFilterOptions.find(option => option.value === selectedType)?.value ||    null;}/** Синхронизирует штатный диапазон sep-yui с формой отметки. */function setDateRange(range: IRangeForDatePicker): void {  // Оставляем программную защиту на случай некорректного внешнего значения.  if (    range.start &&    range.end &&    startOfLocalDay(range.start) > startOfLocalDay(range.end)  ) {    rejectInvalidDateRange();    return;  }  // Обновляем обе границы одновременно, сохраняя возможность очистить любую из них.  form.startDate = range.start;  form.endDate = range.end;}/** Очищает обе даты и уведомляет пользователя о недопустимом диапазоне. */function rejectInvalidDateRange(): void {  form.startDate = null;  form.endDate = null;  datePickerResetKey.value += 1;  notificationsStore.addUserActionNotified({    id: Date.now(),    title: 'Недопустимая дата',    message: 'Дата окончания отметки не может быть раньше даты начала',    type: 'e'  });}/** Возвращает начало локального дня. */function startOfLocalDay(date: Date): Date {  const value = new Date(date);  value.setHours(0, 0, 0, 0);  return value;}/** Преобразует выбранную конечную дату в исключительную границу API. */function exclusiveEndIso(date: Date): string {  const value = startOfLocalDay(date);  value.setDate(value.getDate() + 1);  return floatingCalendarDateToIso(value);}/** Отправляет валидную форму родительскому календарю. */function submitForm(): void {  if (    !isFormValid.value ||    !form.markType ||    !form.startDate ||    !form.endDate  ) {    return;  }  emit('save', {    title: form.title.trim() || undefined,    markType: form.markType,    participantUserIds: form.participantKeys.map(Number).filter(Boolean),    startAt: floatingCalendarDateToIso(form.startDate),    endAt: exclusiveEndIso(form.endDate),    timezone: 'UTC',    description: form.description.trim() || undefined  });}/** Копирует глубокую ссылку на выбранную отметку. */async function copyMarkLink(): Promise<void> {  if (!props.event) return;  await copyToClipboard(    createCalendarEventLink(props.event.id),    'Ссылка на отметку',    'скопирована'  );}watch(() => [props.open, props.event?.id], resetForm, { immediate: true });const { startThisTour } = useTour(  'calendar-mark-modal-tour',  calendarMarkModalTour);
</script>
<style scoped>
.calendar-mark-modal {
  --modal-right-vertical-padding: 30px;
  --modal-right-horizontal-padding: 30px;
  --calendar-mark-filled-date-width: 348px;
  --calendar-mark-filled-date-part-width: 161px;
  --calendar-mark-active-date-part-width: 93px;
  font-family: 'Inter', sans-serif;
}
.calendar-mark-modal:has(.calendar-mark-form__date-range--filled) {
  --calendar-mark-active-date-part-width: var(
    --calendar-mark-filled-date-part-width
  );
}
.calendar-mark-modal :deep(.modal-yui-kit__modal-content) {
  width: 587px;
  min-width: 587px;
}
.calendar-mark-modal :deep(.modal-right__content) {
  box-sizing: border-box;
}
.calendar-mark-modal :deep(.modal-right__main) {
  gap: 0;
}
.calendar-mark-modal :deep(.modal-right__bottom) {
  padding: 15px;
  border-radius: 10px;
}
.calendar-mark-form {
  display: flex;
  flex-direction: column;
  gap: 0;
}
.calendar-mark-form__header {
  display: flex;
  box-sizing: border-box;
  align-items: center;
  justify-content: space-between;
  height: 50px;
  flex: 0 0 50px;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-table);
  font:
    400 16px/20px 'Inter',
    sans-serif;
}
.calendar-mark-form__toolbar {
  display: flex;
  align-items: center;
  margin-left: auto;
  margin-right: 11px;
  gap: 27px;
}
.calendar-mark-form__toolbar-button {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  color: var(--text-disabled);
  background: transparent;
  border: 0;
}
.calendar-mark-form__title {
  box-sizing: border-box;
  width: 100%;
  height: 55px;
  flex: 0 0 55px;
  padding: 0;
  color: var(--text-primary);
  background: transparent;
  border: 0;
  outline: 0;
  font:
    400 20px/24px 'Inter',
    sans-serif;
}
.calendar-mark-form__title::placeholder {
  color: var(--text-disabled);
}
.calendar-mark-form__fields {
  display: flex;
  flex-direction: column;
  padding-top: 5px;
  gap: 5px;
}
.calendar-mark-field {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  min-height: 34px;
  gap: 10px;
}
.calendar-mark-field--dates {
  grid-template-columns: minmax(0, 1fr) 238px;
}
.calendar-mark-field--dates-filled {
  grid-template-columns: minmax(0, 1fr) var(--calendar-mark-filled-date-width);
}
.calendar-mark-field__label {
  display: flex;
  align-items: center;
  height: 34px;
  gap: 8px;
  color: #757d8a;
  font:
    700 14px/17px 'Inter',
    sans-serif;
}
.calendar-mark-field__label-icon--type {
  position: relative;
  box-sizing: border-box;
  width: 16px;
  height: 16px;
  border: 1.5px solid #757d8a;
  border-radius: 50%;
}
.calendar-mark-field__label-icon--type::before,
.calendar-mark-field__label-icon--type::after {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 6px;
  height: 1.5px;
  background: #757d8a;
  border-radius: 1px;
  content: '';
  transform: translate(-50%, -50%);
}
.calendar-mark-field__label-icon--type::after {
  transform: translate(-50%, -50%) rotate(90deg);
}
.calendar-mark-form__type :deep(.filter-yui-kit__wrapper) {
  height: 34px;
  padding: 6px 9px;
  gap: 5px;
}
.calendar-mark-form__type :deep(.filter-yui-kit__wrapper > .icon-yui-kit) {
  display: none;
}
.calendar-mark-form__type :deep(.base-yui-kit span) {
  box-sizing: border-box;
  height: 20px;
  padding: 2px 6px 3px;
  font-size: 12px;
  font-weight: 700;
  line-height: 15px;
}
.calendar-mark-form__type :deep(.filter-yui-kit__select-wrapper) {
  right: 0;
  left: auto;
  box-sizing: border-box;
  width: max-content;
  padding: 10px;
  border-radius: 10px;
}
.calendar-mark-form__type :deep(.filter-yui-kit__select-list) {
  justify-items: end;
}
.calendar-mark-form__type :deep(.filter-yui-kit__select-item) {
  display: flex;
  justify-content: flex-end;
  width: 100%;
}
.calendar-mark-form__type
  :deep(.filter-yui-kit__select-item:has(.default-yui-kit)) {
  display: none;
}
.calendar-mark-form__type--empty
  :deep(.filter-yui-kit__select-list.selected-yui-kit),
.calendar-mark-form__type--empty :deep(.filter-yui-kit__select__divider) {
  display: none;
}
.calendar-mark-form__employee-tooltip {
  height: 34px;
  margin-left: auto;
}
.calendar-mark-form__employee {
  --filter-padding: 6px 9px;
  margin-left: 0;
}
.calendar-mark-form__employee :deep(.select-list-yui-kit) {
  --width: fit-content;
}
.calendar-mark-form__employee
  :deep(.filter__header .base-yui-kit.default-yui-kit span) {
  box-sizing: border-box;
  justify-content: center;
  width: 75px;
  height: 20px;
  padding: 2px 5px;
}
.calendar-mark-form__employee
  :deep(.filter__header .base-yui-kit.blue-yui-kit span) {
  box-sizing: border-box;
  justify-content: center;
  height: 20px;
  padding: 2px 5px;
  font-size: 12px;
  font-weight: 700;
  line-height: 15px;
}
.calendar-mark-form__employee :deep(.filter__count) {
  font-size: 14px;
  font-weight: 400;
  line-height: 18px;
}
.calendar-mark-form__employee :deep(.filter__cross) {
  flex: none;
  width: 20px;
  height: 20px;
  border-radius: 5px;
}
.calendar-mark-form__employee :deep(.filter__header-title:empty) {
  display: none;
}
.calendar-mark-form__employee :deep(.filter__values),
.calendar-mark-form__employee :deep(.filter__options) {
  right: 0;
  left: auto;
}
.calendar-mark-form__employee :deep(.filter__options) {
  right: 30px !important;
  left: auto !important;
  width: min(334px, calc(100vw - 60px));
  max-width: calc(100vw - 60px);
  max-height: min(390px, calc(100vh - 210px));
  transform: none !important;
}
.calendar-mark-form__date-range {
  display: grid;
  box-sizing: border-box;
  grid-template-columns: 113px 16px 93px;
  align-items: center;
  width: 238px;
  height: 34px;
  padding: 0 7px;
  gap: 0;
  border: 1px solid var(--border-table);
  border-radius: 10px;
  white-space: nowrap;
}
.calendar-mark-form__date-range--filled {
  grid-template-columns: var(--calendar-mark-filled-date-part-width) 16px var(
      --calendar-mark-filled-date-part-width
    );
  width: var(--calendar-mark-filled-date-width);
  padding: 0 5px;
}
.calendar-mark-form__date-range :deep(.date-picker-yui-kit__wrapper) {
  width: 100%;
  min-width: 0;
}
.calendar-mark-form__date-range :deep(.date-picker-yui-kit__header__dash) {
  justify-self: center;
}
.calendar-mark-form__date-range :deep(.date-picker-yui-kit__header-btn) {
  display: flex;
  box-sizing: border-box;
  flex-wrap: nowrap;
  align-items: center;
  width: 100%;
  min-width: 0;
  height: 32px;
  min-height: 32px;
  padding: 0 5px;
  gap: 5px;
  background: transparent;
  border: 0;
  border-radius: 0;
  box-shadow: none;
}
.calendar-mark-form__date-range
  :deep(.date-picker-yui-kit__header-btn > .icon-yui-kit) {
  flex: 0 0 24px;
  width: 24px;
  height: 24px;
  font-size: 24px;
}
.calendar-mark-form__date-range :deep(.date-picker-yui-kit__header-btn > span) {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  line-height: 17px;
  text-overflow: clip;
  white-space: nowrap;
}
.calendar-mark-form__date-range :deep(.date-picker-close-yui-kit) {
  box-sizing: border-box;
  flex: 0 0 18px;
  justify-content: center;
  width: 18px;
  min-width: 18px;
  max-width: 18px;
  height: 24px;
  min-height: 24px;
  max-height: 24px;
  padding: 0;
  border: 0;
}
.calendar-mark-form__date-range
  :deep(.date-picker-close-yui-kit .icon-yui-kit) {
  flex: 0 0 24px;
  width: 24px;
  height: 24px;
  font-size: 24px;
}
.calendar-mark-form__date-range
  :deep(.date-picker-yui-kit__wrapper:last-child .date-picker-close-yui-kit) {
  margin-right: 4px;
}
.calendar-mark-modal :deep(.popover-content:has(.date-picker-yui-kit)) {
  z-index: 9999;
  max-width: calc(100vw - 60px);
  max-height: calc(100vh - 20px);
  overflow: auto;
}
.calendar-mark-modal:has(
    .calendar-mark-form__date-range
      :deep(.date-picker-yui-kit__wrapper:last-child .date-active-yui-kit)
  )
  :deep(.popover-content:has(.date-picker-yui-kit)) {
  translate: calc(var(--calendar-mark-active-date-part-width) - 100%) 0;
}
.calendar-mark-form__description {
  width: 100%;
  margin-top: 8px;
}
.calendar-mark-form__description :deep(textarea.input-yui-kit__input) {
  height: 362px;
  min-height: 362px;
}
.calendar-mark-form__footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.calendar-mark-form__cancel,
.calendar-mark-form__submit {
  min-width: 0;
}
@media (max-width: 587px) {
  .calendar-mark-modal :deep(.modal-yui-kit__modal-content) {
    width: 100vw;
    min-width: 0;
  }
  .calendar-mark-modal :deep(.popover-content:has(.date-picker-yui-kit)) {
    max-width: calc(100vw - 40px);
  }
  .calendar-mark-form__employee :deep(.filter__options) {
    right: 20px !important;
    width: min(334px, calc(100vw - 40px));
    max-width: calc(100vw - 40px);
  }
}
</style>
<template>
  <ModalRight
    class="calendar-mark-modal"
    data-testid="CalendarPage-MarkModal"
    :open="open"
    @unmount-close="emit('close')"
  >
    <form class="calendar-mark-form" novalidate @submit.prevent>
      <div class="calendar-mark-form__header">
        <span>Отметка</span>
        <div v-if="event" class="calendar-mark-form__toolbar">
          <button
            aria-label="Копировать ссылку на отметку"
            class="calendar-mark-form__toolbar-button"
            type="button"
            @click="copyMarkLink"
          >
            <svg fill="none" height="20" viewBox="0 0 20 20" width="20">
              <path
                d="M8.105 10.607a4.46 4.46 0 0 0 6.579.474l2.618-2.636a4.38 4.38 0 0 0-.054-6.158 4.31 4.31 0 0 0-6.115-.054l-1.501 1.503"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
              />
              <path
                d="M11.895 9.393a4.46 4.46 0 0 0-6.579-.474L2.698 11.555a4.38 4.38 0 0 0 .054 6.158 4.31 4.31 0 0 0 6.115.054l1.492-1.503"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
              />
            </svg>
          </button>
          <button
            v-permission-disabled="CALENDAR_PERMISSIONS.archive"
            aria-label="Архивировать отметку"
            class="calendar-mark-form__toolbar-button"
            type="button"
            @click="archiveMark"
          >
            <svg fill="none" height="20" viewBox="0 0 20 20" width="20">
              <path
                d="M2.5 5h15M16 5v11.3a1.7 1.7 0 0 1-1.714 1.7H5.714A1.7 1.7 0 0 1 4 16.3V5m2.571-.6V2.7A1.7 1.7 0 0 1 8.286 1h3.428A1.7 1.7 0 0 1 13.429 2.7v1.7M8 9v5m4-5v5"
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
        class="calendar-mark-form__title"
        maxlength="300"
        placeholder="Наименование"
      />
      <div class="calendar-mark-form__fields">
        <div class="calendar-mark-field">
          <div class="calendar-mark-field__label">
            <span
              class="calendar-mark-field__label-icon calendar-mark-field__label-icon--type"
            />
            <span>Тип</span>
          </div>
          <YFilterTag
            class="calendar-mark-form__type"
            data-testid="CalendarMarkModal-Type"
            default-value="Не выбран"
            show-clear-button
            :class="{ 'calendar-mark-form__type--empty': !form.markType }"
            :max-show-count="1"
            :multiply="false"
            :options="markFilterOptions"
            :selected-values="selectedMarkTypes"
            @change="selectMarkType"
          />
        </div>
        <div class="calendar-mark-field">
          <div class="calendar-mark-field__label">
            <YIcon name="task-assignees" :height="16" :width="16" />
            <span>Участники</span>
          </div>
          <YTooltip
            class="calendar-mark-form__employee-tooltip"
            data-testid="CalendarPage-MarkModal-ParticipantsTooltip"
            position="bottom-right"
            type="blue"
            :class="{
              'calendar-mark-form__employee-tooltip--empty':
                !form.participantKeys.length,
              'calendar-mark-form__employee-tooltip--single':
                form.participantKeys.length === 1
            }"
            :hint="markParticipantsTooltip"
            :is-can-show="form.participantKeys.length > 0"
          >
            <YBaseFilter
              v-model="form.participantKeys"
              class="calendar-mark-form__employee"
              default-option="Не выбран"
              is-posible-to-clear
              is-search
              is-show-mini-options
              :options="userOptions"
            />
          </YTooltip>
        </div>
        <div
          class="calendar-mark-field calendar-mark-field--dates"
          :class="{
            'calendar-mark-field--dates-filled': form.startDate || form.endDate
          }"
        >
          <div class="calendar-mark-field__label">
            <YIcon color="#757D8A" name="calendar" :height="16" :width="16" />
            <span>Дата</span>
          </div>
          <YCalendar
            :key="`mark-range-${datePickerResetKey}`"
            class="calendar-mark-form__date-range"
            data-testid="CalendarMarkModal-DateRange"
            is-range
            :class="{
              'calendar-mark-form__date-range--filled':
                form.startDate || form.endDate
            }"
            :range="markDateRange"
            @change="setDateRange"
          />
        </div>
      </div>
      <YTextarea
        v-model="form.description"
        class="calendar-mark-form__description"
        maxlength="5000"
        placeholder="Примечание"
      />
    </form>
    <template #bottom>
      <div class="calendar-mark-form__footer">
        <YButton
          class="calendar-mark-form__cancel"
          :size="SizesEnum.medium"
          :type="ButtonTypeEnum.outline"
          @click="emit('close')"
        >
          Отменить
        </YButton>
        <YButton
          v-permission-disabled="CALENDAR_MARK_ADMIN_POLICY"
          class="calendar-mark-form__submit"
          :disabled="!isFormValid"
          :size="SizesEnum.medium"
          :type="ButtonTypeEnum.primary"
          @click="submitForm"
        >
          {{ event ? 'Сохранить' : 'Создать' }}
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';import {  ButtonTypeEnum,  type IRangeForDatePicker,  SizesEnum} from '@pksep/yui';import ModalRight from '@/UI/ModalRight.vue';import { CALENDAR_MARK_FILTER_OPTIONS } from '@/components/Calendar/constants/calendar-marks';import { createCalendarEventLink } from '@/components/Calendar/utils/calendar-event-link';import {  getSelectedCalendarUsersTooltip,  withSelectedCalendarUsers} from '@/components/Calendar/utils/calendar-user-options';import { useNotificationsStore } from '@/stores/notifications';import { usePermissionsStore } from '@/stores/permissions';import type {  ICalendarMarkForm,  ICalendarMarkModalEmits,  ICalendarMarkModalProps} from '@/components/Calendar/interfaces/calendar-mark';import { copyToClipboard } from '@/utils/copy-to-clipboard';import {  floatingCalendarDateFromIso,  floatingCalendarDateToIso} from '@/utils/date/floating-calendar-date';import {  CALENDAR_MARK_ADMIN_POLICY,  CALENDAR_PERMISSIONS} from '@/utils/permissions/permission-policies';const props = defineProps<ICalendarMarkModalProps>();const emit = defineEmits<ICalendarMarkModalEmits>();const notificationsStore = useNotificationsStore();const permissionsStore = usePermissionsStore();const markFilterOptions = CALENDAR_MARK_FILTER_OPTIONS;const form = reactive<ICalendarMarkForm>(createEmptyForm());const datePickerResetKey = ref(0);const selectedMarkTypes = computed(() =>  form.markType ? [form.markType] : []);const markDateRange = computed<IRangeForDatePicker>(() => ({  start: form.startDate,  end: form.endDate}));const userOptions = computed(() =>  withSelectedCalendarUsers(    props.users.map(user => ({      key: String(user.id),      value: user.login || user.initial || `Пользователь ${user.id}`,      hint: user.login || user.initial || `Пользователь ${user.id}`    })),    form.participantKeys  ));const markParticipantsTooltip = computed(() =>  getSelectedCalendarUsersTooltip(userOptions.value, form.participantKeys));const isFormValid = computed(() => {  if (!form.title.trim()) return false;  if (!form.markType || !form.participantKeys.length) return false;  if (!form.startDate || !form.endDate) return false;  return startOfLocalDay(form.startDate) <= startOfLocalDay(form.endDate);});/** Создаёт чистое состояние формы отметки. */function createEmptyForm(): ICalendarMarkForm {  return {    title: '',    markType: null,    participantKeys: [],    startDate: null,    endDate: null,    description: ''  };}/** Заполняет форму выбранным событием либо начальными значениями. */function resetForm(): void {  const next = createEmptyForm();  if (props.event?.type === 'mark' && props.event.markType) {    const inclusiveEnd = floatingCalendarDateFromIso(props.event.endAt);    inclusiveEnd.setDate(inclusiveEnd.getDate() - 1);    const participantKeys = Array.from(      new Set([        String(props.event.ownerUserId),        ...props.event.participants.map(participant =>          String(participant.userId)        )      ])    );    Object.assign(next, {      title: props.event.metadata?.hasCustomTitle ? props.event.title : '',      markType: props.event.markType,      participantKeys,      startDate: floatingCalendarDateFromIso(props.event.startAt),      endDate: inclusiveEnd,      description: props.event.description || ''    });  }  Object.assign(form, next);  datePickerResetKey.value += 1;}/** Синхронизирует одиночный выбор YFilterTag с типом отметки в форме. */function selectMarkType(values: string[]): void {  const selectedType = values.at(-1);  form.markType =    markFilterOptions.find(option => option.value === selectedType)?.value ||    null;}/** Синхронизирует штатный диапазон sep-yui с формой отметки. */function setDateRange(range: IRangeForDatePicker): void {  // Оставляем программную защиту на случай некорректного внешнего значения.  if (    range.start &&    range.end &&    startOfLocalDay(range.start) > startOfLocalDay(range.end)  ) {    rejectInvalidDateRange();    return;  }  // Обновляем обе границы одновременно, сохраняя возможность очистить любую из них.  form.startDate = range.start;  form.endDate = range.end;}/** Очищает обе даты и уведомляет пользователя о недопустимом диапазоне. */function rejectInvalidDateRange(): void {  form.startDate = null;  form.endDate = null;  datePickerResetKey.value += 1;  notificationsStore.addUserActionNotified({    id: Date.now(),    title: 'Недопустимая дата',    message: 'Дата окончания отметки не может быть раньше даты начала',    type: 'e'  });}/** Возвращает начало локального дня. */function startOfLocalDay(date: Date): Date {  const value = new Date(date);  value.setHours(0, 0, 0, 0);  return value;}/** Преобразует выбранную конечную дату в исключительную границу API. */function exclusiveEndIso(date: Date): string {  const value = startOfLocalDay(date);  value.setDate(value.getDate() + 1);  return floatingCalendarDateToIso(value);}/** Отправляет валидную форму родительскому календарю. */function submitForm(): void {  // Создание и изменение отметок недоступно вне системной роли администратора.  if (!permissionsStore.canRequirement(CALENDAR_MARK_ADMIN_POLICY)) return;  if (    !isFormValid.value ||    !form.markType ||    !form.startDate ||    !form.endDate  ) {    return;  }  emit('save', {    title: form.title.trim() || undefined,    markType: form.markType,    participantUserIds: form.participantKeys.map(Number).filter(Boolean),    startAt: floatingCalendarDateToIso(form.startDate),    endAt: exclusiveEndIso(form.endDate),    timezone: 'UTC',    description: form.description.trim() || undefined  });}/** Передаёт архивирование отметки только при наличии разрешения роли. */function archiveMark(): void {  // Архивировать можно только уже существующую отметку.  if (!props.event) return;  // Дублируем UI-запрет перед отправкой события родительской странице.  if (!permissionsStore.canRequirement(CALENDAR_PERMISSIONS.archive)) return;  emit('delete', props.event.id);}/** Копирует глубокую ссылку на выбранную отметку. */async function copyMarkLink(): Promise<void> {  if (!props.event) return;  await copyToClipboard(    createCalendarEventLink(props.event.id),    'Ссылка на отметку',    'скопирована'  );}watch(() => [props.open, props.event?.id], resetForm, { immediate: true });
</script>
<style scoped>
.calendar-mark-modal {
  --modal-right-vertical-padding: 30px;
  --modal-right-horizontal-padding: 30px;
  --calendar-mark-filled-date-width: 348px;
  --calendar-mark-filled-date-part-width: 161px;
  --calendar-mark-active-date-part-width: 93px;
  font-family: 'Inter', sans-serif;
}
.calendar-mark-modal:has(.calendar-mark-form__date-range--filled) {
  --calendar-mark-active-date-part-width: var(
    --calendar-mark-filled-date-part-width
  );
}
.calendar-mark-modal :deep(.modal-yui-kit__modal-content) {
  width: 587px;
  min-width: 587px;
}
.calendar-mark-modal :deep(.modal-right__content) {
  box-sizing: border-box;
}
.calendar-mark-modal :deep(.modal-right__main) {
  gap: 0;
}
.calendar-mark-modal :deep(.modal-right__bottom) {
  padding: 15px;
  border-radius: 10px;
}
.calendar-mark-form {
  display: flex;
  flex-direction: column;
  gap: 0;
}
.calendar-mark-form__header {
  display: flex;
  box-sizing: border-box;
  align-items: center;
  justify-content: space-between;
  height: 50px;
  flex: 0 0 50px;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-table);
  font:
    400 16px/20px 'Inter',
    sans-serif;
}
.calendar-mark-form__toolbar {
  display: flex;
  align-items: center;
  margin-left: auto;
  margin-right: 11px;
  gap: 27px;
}
.calendar-mark-form__toolbar-button {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  color: var(--text-disabled);
  background: transparent;
  border: 0;
}
.calendar-mark-form__title {
  box-sizing: border-box;
  width: 100%;
  height: 55px;
  flex: 0 0 55px;
  padding: 0;
  color: var(--text-primary);
  background: transparent;
  border: 0;
  outline: 0;
  font:
    400 20px/24px 'Inter',
    sans-serif;
}
.calendar-mark-form__title::placeholder {
  color: var(--text-disabled);
}
.calendar-mark-form__fields {
  display: flex;
  flex-direction: column;
  padding-top: 5px;
  gap: 5px;
}
.calendar-mark-field {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  min-height: 34px;
  gap: 10px;
}
.calendar-mark-field--dates {
  grid-template-columns: minmax(0, 1fr) 238px;
}
.calendar-mark-field--dates-filled {
  grid-template-columns: minmax(0, 1fr) var(--calendar-mark-filled-date-width);
}
.calendar-mark-field__label {
  display: flex;
  align-items: center;
  height: 34px;
  gap: 8px;
  color: #757d8a;
  font:
    700 14px/17px 'Inter',
    sans-serif;
}
.calendar-mark-field__label-icon--type {
  position: relative;
  box-sizing: border-box;
  width: 16px;
  height: 16px;
  border: 1.5px solid #757d8a;
  border-radius: 50%;
}
.calendar-mark-field__label-icon--type::before,
.calendar-mark-field__label-icon--type::after {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 6px;
  height: 1.5px;
  background: #757d8a;
  border-radius: 1px;
  content: '';
  transform: translate(-50%, -50%);
}
.calendar-mark-field__label-icon--type::after {
  transform: translate(-50%, -50%) rotate(90deg);
}
.calendar-mark-form__type :deep(.filter-yui-kit__wrapper) {
  height: 34px;
  padding: 6px 9px;
  gap: 5px;
}
.calendar-mark-form__type :deep(.filter-yui-kit__wrapper > .icon-yui-kit) {
  display: none;
}
.calendar-mark-form__type :deep(.base-yui-kit span) {
  box-sizing: border-box;
  height: 20px;
  padding: 2px 6px 3px;
  font-size: 12px;
  font-weight: 700;
  line-height: 15px;
}
.calendar-mark-form__type :deep(.filter-yui-kit__select-wrapper) {
  right: 0;
  left: auto;
  box-sizing: border-box;
  width: max-content;
  padding: 10px;
  border-radius: 10px;
}
.calendar-mark-form__type :deep(.filter-yui-kit__select-list) {
  justify-items: end;
}
.calendar-mark-form__type :deep(.filter-yui-kit__select-item) {
  display: flex;
  justify-content: flex-end;
  width: 100%;
}
.calendar-mark-form__type
  :deep(.filter-yui-kit__select-item:has(.default-yui-kit)) {
  display: none;
}
.calendar-mark-form__type--empty
  :deep(.filter-yui-kit__select-list.selected-yui-kit),
.calendar-mark-form__type--empty :deep(.filter-yui-kit__select__divider) {
  display: none;
}
.calendar-mark-form__employee-tooltip {
  height: 34px;
  margin-left: auto;
}
.calendar-mark-form__employee {
  --filter-padding: 6px 9px;
  margin-left: 0;
}
.calendar-mark-form__employee :deep(.select-list-yui-kit) {
  --width: fit-content;
}
.calendar-mark-form__employee
  :deep(.filter__header .base-yui-kit.default-yui-kit span) {
  box-sizing: border-box;
  justify-content: center;
  width: 75px;
  height: 20px;
  padding: 2px 5px;
}
.calendar-mark-form__employee
  :deep(.filter__header .base-yui-kit.blue-yui-kit span) {
  box-sizing: border-box;
  justify-content: center;
  height: 20px;
  padding: 2px 5px;
  font-size: 12px;
  font-weight: 700;
  line-height: 15px;
}
.calendar-mark-form__employee :deep(.filter__count) {
  font-size: 14px;
  font-weight: 400;
  line-height: 18px;
}
.calendar-mark-form__employee :deep(.filter__cross) {
  flex: none;
  width: 20px;
  height: 20px;
  border-radius: 5px;
}
.calendar-mark-form__employee :deep(.filter__header-title:empty) {
  display: none;
}
.calendar-mark-form__employee :deep(.filter__values),
.calendar-mark-form__employee :deep(.filter__options) {
  right: 0;
  left: auto;
}
.calendar-mark-form__employee :deep(.filter__options) {
  right: 30px !important;
  left: auto !important;
  width: min(334px, calc(100vw - 60px));
  max-width: calc(100vw - 60px);
  max-height: min(390px, calc(100vh - 210px));
  transform: none !important;
}
.calendar-mark-form__date-range {
  display: grid;
  box-sizing: border-box;
  grid-template-columns: 113px 16px 93px;
  align-items: center;
  width: 238px;
  height: 34px;
  padding: 0 7px;
  gap: 0;
  border: 1px solid var(--border-table);
  border-radius: 10px;
  white-space: nowrap;
}
.calendar-mark-form__date-range--filled {
  grid-template-columns: var(--calendar-mark-filled-date-part-width) 16px var(
      --calendar-mark-filled-date-part-width
    );
  width: var(--calendar-mark-filled-date-width);
  padding: 0 5px;
}
.calendar-mark-form__date-range :deep(.date-picker-yui-kit__wrapper) {
  width: 100%;
  min-width: 0;
}
.calendar-mark-form__date-range :deep(.date-picker-yui-kit__header__dash) {
  justify-self: center;
}
.calendar-mark-form__date-range :deep(.date-picker-yui-kit__header-btn) {
  display: flex;
  box-sizing: border-box;
  flex-wrap: nowrap;
  align-items: center;
  width: 100%;
  min-width: 0;
  height: 32px;
  min-height: 32px;
  padding: 0 5px;
  gap: 5px;
  background: transparent;
  border: 0;
  border-radius: 0;
  box-shadow: none;
}
.calendar-mark-form__date-range
  :deep(.date-picker-yui-kit__header-btn > .icon-yui-kit) {
  flex: 0 0 24px;
  width: 24px;
  height: 24px;
  font-size: 24px;
}
.calendar-mark-form__date-range :deep(.date-picker-yui-kit__header-btn > span) {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  line-height: 17px;
  text-overflow: clip;
  white-space: nowrap;
}
.calendar-mark-form__date-range :deep(.date-picker-close-yui-kit) {
  box-sizing: border-box;
  flex: 0 0 18px;
  justify-content: center;
  width: 18px;
  min-width: 18px;
  max-width: 18px;
  height: 24px;
  min-height: 24px;
  max-height: 24px;
  padding: 0;
  border: 0;
}
.calendar-mark-form__date-range
  :deep(.date-picker-close-yui-kit .icon-yui-kit) {
  flex: 0 0 24px;
  width: 24px;
  height: 24px;
  font-size: 24px;
}
.calendar-mark-form__date-range
  :deep(.date-picker-yui-kit__wrapper:last-child .date-picker-close-yui-kit) {
  margin-right: 4px;
}
.calendar-mark-modal :deep(.popover-content:has(.date-picker-yui-kit)) {
  z-index: 9999;
  max-width: calc(100vw - 60px);
  max-height: calc(100vh - 20px);
  overflow: auto;
}
.calendar-mark-modal:has(
    .calendar-mark-form__date-range
      :deep(.date-picker-yui-kit__wrapper:last-child .date-active-yui-kit)
  )
  :deep(.popover-content:has(.date-picker-yui-kit)) {
  translate: calc(var(--calendar-mark-active-date-part-width) - 100%) 0;
}
.calendar-mark-form__description {
  width: 100%;
  margin-top: 8px;
}
.calendar-mark-form__description :deep(textarea.input-yui-kit__input) {
  height: 362px;
  min-height: 362px;
}
.calendar-mark-form__footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.calendar-mark-form__cancel,
.calendar-mark-form__submit {
  min-width: 0;
}
@media (max-width: 587px) {
  .calendar-mark-modal :deep(.modal-yui-kit__modal-content) {
    width: 100vw;
    min-width: 0;
  }
  .calendar-mark-modal :deep(.popover-content:has(.date-picker-yui-kit)) {
    max-width: calc(100vw - 40px);
  }
  .calendar-mark-form__employee :deep(.filter__options) {
    right: 20px !important;
    width: min(334px, calc(100vw - 40px));
    max-width: calc(100vw - 40px);
  }
}
</style>
