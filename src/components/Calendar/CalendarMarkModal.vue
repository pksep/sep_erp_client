<template>
  <ModalRight
    class="calendar-mark-modal"
    data-testid="CalendarPage-MarkModal"
    :open="open"
    @unmount-close="emit('close')"
  >
    <form
      class="calendar-mark-form"
      novalidate
      :class="{ 'calendar-mark-form--edit': event }"
      @submit.prevent="submitForm"
    >
      <div class="calendar-mark-form__header">
        <span>{{ event ? 'Редактирование отметки' : 'Создание отметки' }}</span>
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
            aria-label="Удалить отметку"
            class="calendar-mark-form__toolbar-button"
            type="button"
            @click="emit('delete', event.id)"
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
        <div ref="typeFieldRef" class="calendar-mark-field">
          <div class="calendar-mark-field__label">
            <span
              class="calendar-mark-field__label-icon calendar-mark-field__label-icon--type"
            />
            <span>Тип</span>
          </div>
          <button
            class="calendar-mark-select"
            type="button"
            :class="[
              form.markType && `calendar-mark-select--${form.markType}`,
              { 'calendar-mark-select--open': typeMenuOpen }
            ]"
            @click="typeMenuOpen = !typeMenuOpen"
          >
            <span v-if="form.markType" class="calendar-mark-select__value">
              <i />{{ markLabels[form.markType] }}
            </span>
            <span v-else class="calendar-mark-select__placeholder">
              Не выбран
            </span>
          </button>
          <div v-if="typeMenuOpen" class="calendar-mark-select__menu">
            <button
              v-for="option in markOptions"
              :key="option.key"
              class="calendar-mark-select__option"
              type="button"
              :class="`calendar-mark-select__option--${option.key}`"
              @click="selectMarkType(option.key)"
            >
              <i />
              <span>{{ option.value }}</span>
              <svg
                v-if="form.markType === option.key"
                fill="none"
                height="16"
                viewBox="0 0 16 16"
                width="16"
              >
                <path
                  d="m3 8 3.2 3.2L13 4.5"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.5"
                />
              </svg>
            </button>
          </div>
        </div>

        <div class="calendar-mark-field">
          <div class="calendar-mark-field__label">
            <YIcon
              color="#757D8A"
              name="task-assignees"
              :height="16"
              :width="16"
            />
            <span>Участники</span>
          </div>
          <YBaseFilter
            v-model="form.employeeKeys"
            class="calendar-mark-form__employee"
            default-option="Не выбран"
            is-posible-to-clear
            is-search
            is-show-mini-options
            :options="userOptions"
            @change="normalizeEmployeeSelection"
          />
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
          <div
            class="calendar-mark-form__date-range"
            :class="{
              'calendar-mark-form__date-range--filled':
                form.startDate || form.endDate
            }"
          >
            <YCalendar
              class="calendar-mark-form__date"
              is-small
              :set-date="form.startDate"
              @change="setStartDate"
            />
            <span>—</span>
            <YCalendar
              class="calendar-mark-form__date calendar-mark-form__date--end"
              is-small
              :set-date="form.endDate"
              @change="setEndDate"
            />
          </div>
        </div>
      </div>

      <textarea
        v-model="form.description"
        class="calendar-mark-form__description"
        maxlength="5000"
        placeholder="Примечание"
      />

      <div v-if="event" class="calendar-mark-activity">
        <div class="calendar-mark-activity__tabs" role="tablist">
          <button
            class="calendar-mark-activity__tab"
            type="button"
            :class="{ active: activeTab === 'comments' }"
            @click="activeTab = 'comments'"
          >
            Комментарии
            <span v-if="comments.length">{{ comments.length }}</span>
          </button>
          <button
            class="calendar-mark-activity__tab"
            type="button"
            :class="{ active: activeTab === 'history' }"
            @click="activeTab = 'history'"
          >
            История
          </button>
        </div>

        <div v-if="activeTab === 'comments'" class="calendar-mark-comments">
          <div v-if="comments.length" class="calendar-mark-comments__list">
            <article v-for="comment in comments" :key="comment.id">
              <div>
                <strong>{{ userLabel(comment.authorUserId) }}</strong>
                <time>{{ formatActivityDate(comment.createdAt) }}</time>
              </div>
              <p>{{ comment.text }}</p>
              <div
                v-if="comment.attachments.length"
                class="calendar-mark-comments__attachments"
              >
                <span
                  v-for="attachment in comment.attachments"
                  :key="attachment.name"
                >
                  {{ attachment.original_name || attachment.name }}
                </span>
              </div>
            </article>
          </div>
          <p v-else-if="event" class="calendar-mark-activity__empty">
            Комментариев пока нет
          </p>

          <div class="calendar-mark-comment-composer">
            <input
              ref="attachmentInputRef"
              class="calendar-mark-comment-composer__file-input"
              type="file"
              multiple
              @change="uploadAttachments"
            />
            <textarea
              v-model="form.comment"
              placeholder="Написать комментарий"
              @keydown.ctrl.enter.prevent="submitComment"
            />
            <div
              v-if="form.attachments.length"
              class="calendar-mark-comment-composer__files"
            >
              <span
                v-for="attachment in form.attachments"
                :key="attachment.name"
              >
                {{ attachment.original_name || attachment.name }}
              </span>
            </div>
            <div class="calendar-mark-comment-composer__actions">
              <div>
                <button
                  aria-label="Прикрепить файл"
                  type="button"
                  :disabled="attachmentUploading"
                  @click="attachmentInputRef?.click()"
                >
                  <svg fill="none" height="18" viewBox="0 0 18 18" width="18">
                    <path
                      d="m6.2 9.7 4.95-4.95a2.12 2.12 0 1 1 3 3l-6.37 6.36a3.54 3.54 0 0 1-5-5l6.36-6.36"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-width="1.4"
                    />
                  </svg>
                </button>
                <button
                  aria-label="Добавить эмодзи"
                  type="button"
                  @click="addEmoji"
                >
                  <svg fill="none" height="18" viewBox="0 0 18 18" width="18">
                    <circle
                      cx="9"
                      cy="9"
                      r="7"
                      stroke="currentColor"
                      stroke-width="1.4"
                    />
                    <path
                      d="M6.5 10.5s.8 2 2.5 2 2.5-2 2.5-2M6.5 7h.01M11.5 7h.01"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-width="1.4"
                    />
                  </svg>
                </button>
              </div>
              <button
                aria-label="Отправить комментарий"
                class="calendar-mark-comment-composer__send"
                type="button"
                :disabled="!form.comment.trim() && !form.attachments.length"
                @click="submitComment"
              >
                <svg fill="none" height="18" viewBox="0 0 18 18" width="18">
                  <path
                    d="m2.5 3 13 6-13 6 2-6-2-6Z"
                    stroke="currentColor"
                    stroke-linejoin="round"
                    stroke-width="1.4"
                  />
                  <path
                    d="M4.5 9h7"
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-width="1.4"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div v-else class="calendar-mark-history">
          <article v-for="item in history" :key="item.id">
            <span class="calendar-mark-history__dot" />
            <div>
              <strong>{{ userLabel(item.actorUserId) }}</strong>
              <p>{{ historyActionLabel(item.action) }}</p>
              <time>{{ formatActivityDate(item.createdAt) }}</time>
            </div>
          </article>
          <p v-if="!history.length" class="calendar-mark-activity__empty">
            История пока пуста
          </p>
        </div>
      </div>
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
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { ButtonTypeEnum, SizesEnum } from '@pksep/yui';
import ModalRight from '@/UI/ModalRight.vue';
import type { CalendarHistoryAction, CalendarMarkType } from '@/api/calendar';
import {
  CALENDAR_MARK_LABELS,
  CALENDAR_MARK_OPTIONS
} from '@/components/Calendar/constants/calendar-marks';
import type {
  ICalendarMarkForm,
  ICalendarMarkModalEmits,
  ICalendarMarkModalProps
} from '@/components/Calendar/interfaces/calendar-mark';
import { useCommentEntityStore } from '@/stores/comment-entity';

const props = defineProps<ICalendarMarkModalProps>();
const emit = defineEmits<ICalendarMarkModalEmits>();
const commentEntityStore = useCommentEntityStore();
const markOptions = CALENDAR_MARK_OPTIONS;
const markLabels = CALENDAR_MARK_LABELS;
const typeFieldRef = ref<HTMLElement | null>(null);
const attachmentInputRef = ref<HTMLInputElement | null>(null);
const attachmentUploading = ref(false);
const typeMenuOpen = ref(false);
const activeTab = ref<'comments' | 'history'>('comments');
const form = reactive<ICalendarMarkForm>(createEmptyForm());

const userOptions = computed(() =>
  props.users.map(user => ({
    key: String(user.id),
    value: user.initial || user.login || `Пользователь ${user.id}`,
    hint: user.login || user.initial || `Пользователь ${user.id}`
  }))
);

const isFormValid = computed(() => {
  if (!form.markType || form.employeeKeys.length !== 1) return false;
  if (!form.startDate || !form.endDate) return false;
  return startOfLocalDay(form.startDate) <= startOfLocalDay(form.endDate);
});

/** Создаёт чистое состояние формы отметки. */
function createEmptyForm(): ICalendarMarkForm {
  return {
    title: '',
    markType: null,
    employeeKeys: [],
    startDate: null,
    endDate: null,
    description: '',
    comment: '',
    attachments: []
  };
}

/** Заполняет форму выбранным событием либо начальными значениями. */
function resetForm(): void {
  const next = createEmptyForm();
  if (props.event?.type === 'mark' && props.event.markType) {
    const inclusiveEnd = new Date(props.event.endAt);
    inclusiveEnd.setMilliseconds(inclusiveEnd.getMilliseconds() - 1);
    Object.assign(next, {
      title: props.event.metadata?.hasCustomTitle ? props.event.title : '',
      markType: props.event.markType,
      employeeKeys: [String(props.event.ownerUserId)],
      startDate: new Date(props.event.startAt),
      endDate: inclusiveEnd,
      description: props.event.description || ''
    });
  }
  Object.assign(form, next);
  activeTab.value = 'comments';
  typeMenuOpen.value = false;
}

/** Ограничивает компонент выбора сотрудника одним значением. */
function normalizeEmployeeSelection(): void {
  if (form.employeeKeys.length > 1) {
    form.employeeKeys = [form.employeeKeys.at(-1) as string];
  }
}

/** Выбирает тип отметки и закрывает выпадающее меню. */
function selectMarkType(markType: CalendarMarkType): void {
  form.markType = markType;
  typeMenuOpen.value = false;
}

/** Обновляет начало диапазона и выравнивает некорректный конец. */
function setStartDate(date: Date | null): void {
  form.startDate = date;
  if (date && form.endDate && date > form.endDate) form.endDate = date;
}

/** Обновляет конец диапазона дат. */
function setEndDate(date: Date | null): void {
  form.endDate = date;
}

/** Возвращает начало локального дня. */
function startOfLocalDay(date: Date): Date {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

/** Преобразует выбранную конечную дату в исключительную границу API. */
function exclusiveEndIso(date: Date): string {
  const value = startOfLocalDay(date);
  value.setDate(value.getDate() + 1);
  return value.toISOString();
}

/** Отправляет валидную форму родительскому календарю. */
function submitForm(): void {
  if (
    !isFormValid.value ||
    !form.markType ||
    !form.startDate ||
    !form.endDate
  ) {
    return;
  }
  emit('save', {
    mark: {
      title: form.title.trim() || undefined,
      markType: form.markType,
      employeeUserId: Number(form.employeeKeys[0]),
      startAt: startOfLocalDay(form.startDate).toISOString(),
      endAt: exclusiveEndIso(form.endDate),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      description: form.description.trim() || undefined
    },
    initialComment:
      !props.event && (form.comment.trim() || form.attachments.length)
        ? {
            text: form.comment.trim() || undefined,
            attachments: form.attachments
          }
        : undefined
  });
}

/** Добавляет комментарий существующей отметки либо оставляет его в черновике. */
function submitComment(): void {
  const text = form.comment.trim();
  if ((!text && !form.attachments.length) || !props.event) return;
  emit('comment', {
    text: text || undefined,
    attachments: form.attachments
  });
  form.comment = '';
  form.attachments = [];
}

/** Загружает выбранные вложения в существующее файловое хранилище ERP. */
async function uploadAttachments(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files || []);
  if (!files.length) return;

  attachmentUploading.value = true;
  try {
    const documents = await commentEntityStore.uploadCommentDocuments(files);
    form.attachments.push(
      ...documents.map(document => ({
        name: document.name,
        original_name: document.original_name || document.name,
        type: document.type,
        width: document.width,
        height: document.height,
        size: document.size
      }))
    );
  } finally {
    attachmentUploading.value = false;
    input.value = '';
  }
}

/** Вставляет нейтральный эмодзи в комментарий. */
function addEmoji(): void {
  form.comment = `${form.comment}🙂`;
}

/** Копирует глубокую ссылку на выбранную отметку. */
async function copyMarkLink(): Promise<void> {
  if (!props.event) return;
  const url = new URL(window.location.href);
  url.searchParams.set('calendarEvent', props.event.id);
  await navigator.clipboard?.writeText(url.toString());
}

/** Возвращает отображаемое имя сотрудника. */
function userLabel(userId: number): string {
  const user = props.users.find(item => item.id === userId);
  return user?.initial || user?.login || `Пользователь ${userId}`;
}

/** Форматирует дату активности по макету. */
function formatActivityDate(value: string): string {
  return new Date(value).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/** Локализует системное действие истории. */
function historyActionLabel(action: CalendarHistoryAction): string {
  const labels: Record<CalendarHistoryAction, string> = {
    created: 'создал(а) отметку',
    updated: 'изменил(а) отметку',
    comment_added: 'добавил(а) комментарий'
  };
  return labels[action];
}

/** Закрывает список типов при клике вне поля. */
function onDocumentClick(event: MouseEvent): void {
  if (!typeFieldRef.value?.contains(event.target as Node)) {
    typeMenuOpen.value = false;
  }
}

watch(() => [props.open, props.event?.id], resetForm, { immediate: true });
onMounted(() => document.addEventListener('click', onDocumentClick));
onUnmounted(() => document.removeEventListener('click', onDocumentClick));
</script>

<style scoped>
.calendar-mark-modal {
  --modal-right-vertical-padding: 30px;
  --modal-right-horizontal-padding: 30px;
  --calendar-mark-filled-date-width: 348px;
  --calendar-mark-filled-date-part-width: 161px;
  font-family: 'Inter', sans-serif;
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
  color: #757d8a;
  border-bottom: 1px solid #e7e7e7;
  font:
    400 12px/15px 'Inter',
    sans-serif;
}

.calendar-mark-form__toolbar {
  display: flex;
  align-items: center;
  margin-right: 11px;
  gap: 27px;
}

.calendar-mark-form__toolbar-button {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  color: #b8b8b8;
  background: transparent;
  border: 0;
}

.calendar-mark-form__title {
  box-sizing: border-box;
  width: 100%;
  height: 55px;
  flex: 0 0 55px;
  padding: 0;
  color: #181818;
  background: transparent;
  border: 0;
  outline: 0;
  font:
    400 16px/20px 'Inter',
    sans-serif;
}

.calendar-mark-form__title::placeholder,
.calendar-mark-form__description::placeholder {
  color: #b8b8b8;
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
    500 14px/17px 'Inter',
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

.calendar-mark-select {
  display: flex;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  width: max-content;
  min-width: 95px;
  height: 34px;
  padding: 0 8px;
  color: #181818;
  background: #fff;
  border: 1px solid #e7e7e7;
  border-radius: 10px;
  font:
    500 11px/14px 'Inter',
    sans-serif;
}

.calendar-mark-select--open {
  border-color: #9cbeff;
}

.calendar-mark-select__value,
.calendar-mark-select__option {
  display: flex;
  align-items: center;
  gap: 8px;
}

.calendar-mark-select__value {
  min-height: 20px;
  padding: 3px 7px;
  background: #edf3ff;
  border-radius: 4px;
}

.calendar-mark-select__value i,
.calendar-mark-select__option i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #77a6ff;
}

.calendar-mark-select--vacation i,
.calendar-mark-select__option--vacation i {
  background: #65c466;
}
.calendar-mark-select--holiday i,
.calendar-mark-select__option--holiday i {
  background: #ff6868;
}
.calendar-mark-select--day_off i,
.calendar-mark-select__option--day_off i {
  background: #77a6ff;
}
.calendar-mark-select--sick_leave i,
.calendar-mark-select__option--sick_leave i {
  background: #ffb94a;
}
.calendar-mark-select--shortened_day i,
.calendar-mark-select__option--shortened_day i {
  background: #e968a0;
}

.calendar-mark-select__placeholder {
  display: flex;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  width: 75px;
  height: 20px;
  min-height: 20px;
  padding: 0;
  color: #757d8a;
  background: #e7e7e7;
  border-radius: 5px;
  font-size: 12px;
  font-weight: 700;
  line-height: 15px;
}

.calendar-mark-select__menu {
  position: absolute;
  top: 39px;
  right: 0;
  z-index: 40;
  display: flex;
  box-sizing: border-box;
  flex-direction: column;
  width: 220px;
  padding: 5px;
  gap: 2px;
  background: #fff;
  border: 1px solid #9cbeff;
  border-radius: 5px;
  box-shadow: 0 4px 9.8px #0000000d;
}

.calendar-mark-select__option {
  justify-content: flex-start;
  width: 100%;
  height: 34px;
  padding: 0 10px;
  color: #181818;
  background: transparent;
  border: 0;
  border-radius: 5px;
  font:
    400 14px/17px 'Inter',
    sans-serif;
}

.calendar-mark-select__option:hover {
  background: #edf3ff;
}
.calendar-mark-select__option span {
  flex: 1;
  text-align: left;
}

.calendar-mark-form__employee {
  width: 95px;
  min-height: 34px;
}

.calendar-mark-form__employee :deep(.filter__header) {
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  width: 95px;
  min-height: 34px;
  height: 34px;
  padding: 0 9px;
  gap: 0;
  background: #fff;
  border: 1px solid #e7e7e7;
  border-radius: 10px;
  opacity: 1;
}

.calendar-mark-form__employee :deep(.base-yui-kit) {
  box-sizing: border-box;
  width: 75px;
  min-width: 75px;
  max-width: 75px;
  height: 20px;
  min-height: 20px;
  border-radius: 5px;
}

.calendar-mark-form__employee :deep(.base-yui-kit span) {
  display: flex;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  width: 75px;
  min-width: 75px;
  max-width: 75px;
  height: 20px;
  min-height: 20px;
  padding: 0 5px;
  color: #757d8a !important;
  background: #e7e7e7 !important;
  border-radius: 5px;
}

.calendar-mark-form__employee :deep(.badges-text) {
  width: auto;
  max-width: 65px;
  overflow: visible;
  color: #757d8a !important;
  font-size: 12px;
  font-weight: 700;
  line-height: 15px;
  text-overflow: clip;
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
  border: 1px solid #e7e7e7;
  border-radius: 10px;
  white-space: nowrap;
}

.calendar-mark-form__date-range--filled {
  grid-template-columns:
    var(--calendar-mark-filled-date-part-width) 16px
    var(--calendar-mark-filled-date-part-width);
  width: var(--calendar-mark-filled-date-width);
  padding: 0 5px;
}

.calendar-mark-form__date-range > span {
  color: #757d8a;
  text-align: center;
}

.calendar-mark-form__date {
  width: 100%;
  min-width: 0;
}
.calendar-mark-form__date :deep(.calendar-yui-kit__header) {
  display: flex;
  box-sizing: border-box;
  flex-wrap: nowrap;
  align-items: center;
  min-width: 0;
  height: 32px;
  min-height: 32px;
  padding: 0;
  border: 0;
}

.calendar-mark-form__date :deep(.date-picker-yui-kit__header-btn) {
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

.calendar-mark-form__date
  :deep(.date-picker-yui-kit__header-btn > .icon-yui-kit) {
  flex: 0 0 24px;
  width: 24px;
  height: 24px;
  font-size: 24px;
}

.calendar-mark-form__date :deep(.date-picker-yui-kit__header-btn > span) {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  line-height: 17px;
  text-overflow: clip;
  white-space: nowrap;
}

.calendar-mark-form__date :deep(.date-picker-close-yui-kit) {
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

.calendar-mark-form__date :deep(.date-picker-close-yui-kit .icon-yui-kit) {
  flex: 0 0 24px;
  width: 24px;
  height: 24px;
  font-size: 24px;
}

.calendar-mark-form__date--end :deep(.date-picker-close-yui-kit) {
  margin-right: 4px;
}

.calendar-mark-modal :deep(.popover-content:has(.date-picker-yui-kit)) {
  z-index: 9999;
  max-width: calc(100vw - 60px);
  max-height: calc(100vh - 20px);
  overflow: auto;
}

.calendar-mark-modal:has(
    .calendar-mark-form__date--end :deep(.date-active-yui-kit)
  )
  :deep(.popover-content:has(.date-picker-yui-kit)) {
  translate: calc(var(--calendar-mark-filled-date-part-width) - 100%) 0;
}

.calendar-mark-form__description {
  box-sizing: border-box;
  width: 100%;
  height: 362px;
  min-height: 362px;
  margin-top: 8px;
  padding: 20px 0;
  resize: none;
  color: #181818;
  background: #fff;
  border: 0;
  border-top: 1px solid #e7e7e7;
  border-bottom: 1px solid #e7e7e7;
  border-radius: 0;
  outline: 0;
  font:
    400 14px/20px 'Inter',
    sans-serif;
}

.calendar-mark-form--edit .calendar-mark-form__description {
  height: 210px;
  min-height: 210px;
}

.calendar-mark-activity {
  display: flex;
  flex-direction: column;
  min-height: 190px;
  margin-top: 20px;
}

.calendar-mark-activity__tabs {
  display: flex;
  height: 38px;
  gap: 20px;
  border-bottom: 1px solid #e7e7e7;
}

.calendar-mark-activity__tab {
  position: relative;
  display: flex;
  align-items: flex-start;
  height: 38px;
  padding: 0 0 12px;
  gap: 6px;
  color: #757d8a;
  background: transparent;
  border: 0;
  font:
    500 14px/17px 'Inter',
    sans-serif;
}

.calendar-mark-activity__tab.active {
  color: #181818;
}
.calendar-mark-activity__tab.active::after {
  position: absolute;
  right: 0;
  bottom: -1px;
  left: 0;
  height: 2px;
  background: #77a6ff;
  content: '';
}

.calendar-mark-activity__tab span {
  padding: 1px 5px;
  color: #757d8a;
  background: #f2f4f7;
  border-radius: 8px;
  font-size: 11px;
  line-height: 14px;
}

.calendar-mark-comments,
.calendar-mark-history {
  padding-top: 15px;
}

.calendar-mark-comments__list {
  display: flex;
  max-height: 180px;
  flex-direction: column;
  margin-bottom: 12px;
  gap: 12px;
  overflow-y: auto;
}

.calendar-mark-comments__list article > div {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.calendar-mark-comments__list strong,
.calendar-mark-history strong {
  color: #181818;
  font-size: 13px;
  line-height: 16px;
}
.calendar-mark-comments__list time,
.calendar-mark-history time {
  color: #b8b8b8;
  font-size: 11px;
  line-height: 14px;
}
.calendar-mark-comments__list p,
.calendar-mark-history p {
  margin: 4px 0 0;
  color: #181818;
  font-size: 13px;
  line-height: 18px;
}

.calendar-mark-comments__attachments,
.calendar-mark-comment-composer__files {
  display: flex;
  flex-wrap: wrap;
  margin-top: 6px;
  gap: 5px;
}

.calendar-mark-comments__attachments span,
.calendar-mark-comment-composer__files span {
  max-width: 180px;
  padding: 3px 7px;
  overflow: hidden;
  color: #407bff;
  text-overflow: ellipsis;
  white-space: nowrap;
  background: #edf3ff;
  border-radius: 5px;
  font-size: 11px;
  line-height: 15px;
}

.calendar-mark-activity__empty {
  margin: 15px 0;
  color: #b8b8b8;
  font-size: 13px;
  line-height: 18px;
  text-align: center;
}

.calendar-mark-comment-composer {
  padding: 10px 12px;
  background: #fff;
  border: 1px solid #e7e7e7;
  border-radius: 10px;
}

.calendar-mark-comment-composer__file-input {
  display: none;
}

.calendar-mark-comment-composer textarea {
  width: 100%;
  min-height: 42px;
  padding: 0;
  resize: none;
  border: 0;
  outline: 0;
  font:
    400 14px/20px 'Inter',
    sans-serif;
}

.calendar-mark-comment-composer__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.calendar-mark-comment-composer__actions > div {
  display: flex;
  gap: 12px;
}
.calendar-mark-comment-composer__actions button {
  width: 20px;
  height: 20px;
  padding: 1px;
  color: #757d8a;
  background: transparent;
  border: 0;
}

.calendar-mark-comment-composer__send:not(:disabled) {
  color: #6690ff;
}
.calendar-mark-comment-composer__send:disabled {
  color: #b8b8b8;
}

.calendar-mark-history {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.calendar-mark-history article {
  display: flex;
  gap: 10px;
}
.calendar-mark-history__dot {
  width: 8px;
  height: 8px;
  margin-top: 4px;
  background: #77a6ff;
  border-radius: 50%;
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
}
</style>
