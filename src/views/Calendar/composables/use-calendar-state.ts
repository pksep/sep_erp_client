import { computed, reactive, ref } from 'vue';
import type { ICalendarState } from '../interfaces/calendar-state';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import useCalendarApi, {
  CalendarEventType,
  CalendarMarkType,
  ICalendarActionResult,
  ICalendarComment,
  ICalendarEvent,
  ICalendarEventsParams,
  ICalendarHistoryItem,
  ICalendarPreference,
  ICalendarUser,
  ICreateCalendarCommentPayload,
  ICreateMarkPayload,
  ICreateMeetingPayload,
  IUpsertTaskRefPayload,
  extractCalendarApiError
} from '@/api/calendar';

const calendarApi = useCalendarApi();
const defaultEventTypes: CalendarEventType[] = [
  'meeting',
  'board_task',
  'mark'
];

/** Возвращает начало недели для указанной даты. */
function startOfWeek(date: Date): Date {
  // Копия защищает дату в состоянии от мутации.
  const current = new Date(date);
  const day = current.getDay() || 7;
  current.setDate(current.getDate() - day + 1);
  current.setHours(0, 0, 0, 0);
  return current;
}

/** Возвращает исключающую верхнюю границу недели. */
function endOfWeek(date: Date): Date {
  // Диапазон API заканчивается в начале следующей недели.
  const end = startOfWeek(date);
  end.setDate(end.getDate() + 7);
  return end;
}

/** Хранит события, фильтры и результаты запросов одного календаря. */
export function useCalendarState(): ICalendarState {
  const selectedDate = ref(new Date());
  const events = ref<ICalendarEvent[]>([]);
  const users = ref<ICalendarUser[]>([]);
  const preference = ref<ICalendarPreference | null>(null);
  const loading = ref(false);
  const usersLoading = ref(false);
  const selectedEventId = ref<string | null>(null);
  const commentsByEvent = ref<Record<string, ICalendarComment[]>>({});
  const historyByEvent = ref<Record<string, ICalendarHistoryItem[]>>({});
  const filters = reactive({
    types: [...defaultEventTypes],
    markTypes: [] as CalendarMarkType[],
    userIds: [] as number[],
    projectIds: [] as number[]
  });

  const selectedEvent = computed<ICalendarEvent | null>(() => {
    // Пустой идентификатор означает, что событие не выбрано.
    if (!selectedEventId.value) return null;
    return (
      events.value.find(event => event.id === selectedEventId.value) || null
    );
  });
  const weekStart = computed(() => startOfWeek(selectedDate.value));
  const weekEnd = computed(() => endOfWeek(selectedDate.value));
  const weekDays = computed(() =>
    Array.from({ length: 7 }, (_, index) => {
      // Для каждого дня создаётся независимый объект Date.
      const day = new Date(weekStart.value);
      day.setDate(day.getDate() + index);
      return day;
    })
  );
  const userOptions = computed(() =>
    users.value.map(user => ({
      key: String(user.id),
      value: user.login || user.initial || `Пользователь ${user.id}`,
      hint: user.initial || user.login || `Пользователь ${user.id}`
    }))
  );

  /** Изменяет выбранную дату календаря. */
  function setSelectedDate(date: Date | string): void {
    // Локальное состояние всегда хранит дату в одном типе.
    selectedDate.value = new Date(date);
  }

  /** Устанавливает фильтр типов событий. */
  function setTypes(types: CalendarEventType[]): void {
    // Пустой выбор восстанавливает все поддерживаемые типы.
    filters.types = types.length ? types : [...defaultEventTypes];
  }

  /** Устанавливает фильтр типов отметок. */
  function setMarkTypes(markTypes: CalendarMarkType[]): void {
    filters.markTypes = markTypes;
  }

  /** Устанавливает фильтр пользователей. */
  function setUserIds(userIds: number[]): void {
    filters.userIds = userIds;
  }

  /** Устанавливает фильтр проектов. */
  function setProjectIds(projectIds: number[]): void {
    filters.projectIds = projectIds;
  }

  /** Выбирает событие или снимает текущий выбор. */
  function setSelectedEvent(id: string | null): void {
    selectedEventId.value = id;
  }

  /** Параллельно загружает исходные данные календаря. */
  async function loadInitialData(): Promise<void> {
    // Независимые запросы выполняются одновременно.
    await Promise.all([loadUsers(), loadPreferences(), loadEvents()]);
  }

  /** Загружает доступных пользователей календаря. */
  async function loadUsers(): Promise<ICalendarActionResult<ICalendarUser[]>> {
    usersLoading.value = true;
    const result = await calendarApi.fetchUsers();

    // Calendar API остаётся основным источником и обновляет свой локальный кэш.
    let loadedUsers =
      result.ok && Array.isArray(result.data) && result.data.length
        ? result.data
        : null;

    // При недоступности или пустом ответе используем минимальный ERP-список.
    if (!loadedUsers) {
      try {
        loadedUsers = await useUsersStore().getAllUsersList();
      } catch {
        // Ошибка fallback обрабатывается единым результатом загрузки ниже.
        loadedUsers = null;
      }
    }

    usersLoading.value = false;

    if (!loadedUsers) {
      return {
        ok: false,
        message: extractCalendarApiError(
          result.data,
          'Не удалось загрузить пользователей календаря'
        )
      };
    }

    // Обоим endpoint соответствует общий минимальный контракт пользователя.
    users.value = loadedUsers;
    return {
      ok: true,
      message: 'Пользователи загружены',
      data: users.value
    };
  }

  /** Загружает пользовательские настройки календаря. */
  async function loadPreferences(): Promise<
    ICalendarActionResult<ICalendarPreference>
  > {
    const result = await calendarApi.fetchMyPreferences();

    if (!result.ok) {
      return {
        ok: false,
        message: extractCalendarApiError(
          result.data,
          'Не удалось загрузить настройки календаря'
        )
      };
    }

    preference.value = result.data;
    return {
      ok: true,
      message: 'Настройки календаря загружены',
      data: preference.value
    };
  }

  /** Загружает события текущей недели или переданного диапазона. */
  async function loadEvents(
    range?: Partial<Pick<ICalendarEventsParams, 'from' | 'to'>>
  ): Promise<ICalendarActionResult<ICalendarEvent[]>> {
    loading.value = true;
    const result = await calendarApi.fetchEvents({
      from: range?.from || weekStart.value.toISOString(),
      to: range?.to || weekEnd.value.toISOString(),
      types: filters.types,
      markTypes: filters.markTypes,
      userIds: filters.userIds,
      projectIds: filters.projectIds
    });
    loading.value = false;

    if (!result.ok) {
      return {
        ok: false,
        message: extractCalendarApiError(
          result.data,
          'Не удалось загрузить события календаря'
        )
      };
    }

    // События сохраняются в хронологическом порядке.
    events.value = (result.data || []).sort(
      (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
    );
    return {
      ok: true,
      message: 'События загружены',
      data: events.value
    };
  }

  /** Загружает событие и синхронизирует его с текущими фильтрами. */
  async function loadEvent(
    eventId: string
  ): Promise<ICalendarActionResult<ICalendarEvent>> {
    const result = await calendarApi.fetchEvent(eventId);
    if (!result.ok) {
      return {
        ok: false,
        message: extractCalendarApiError(
          result.data,
          'Не удалось загрузить событие календаря'
        )
      };
    }

    applyEventForCurrentUser(result.data);
    return {
      ok: true,
      message: 'Событие загружено',
      data: result.data
    };
  }

  /** Создаёт встречу и применяет её к текущему календарю. */
  async function createMeeting(
    body: ICreateMeetingPayload
  ): Promise<ICalendarActionResult<ICalendarEvent>> {
    const result = await calendarApi.createMeeting(body);
    if (!result.ok) {
      return {
        ok: false,
        message: extractCalendarApiError(
          result.data,
          'Не удалось создать встречу'
        )
      };
    }

    applyEventForCurrentUser(result.data);
    return { ok: true, message: 'Встреча создана', data: result.data };
  }

  /** Создаёт или обновляет связь задачи с календарём. */
  async function upsertTaskRef(
    body: IUpsertTaskRefPayload
  ): Promise<ICalendarActionResult<ICalendarEvent>> {
    const result = await calendarApi.upsertTaskRef(body);
    if (!result.ok) {
      return {
        ok: false,
        message: extractCalendarApiError(
          result.data,
          'Не удалось добавить задачу в календарь'
        )
      };
    }

    applyEventForCurrentUser(result.data);
    return {
      ok: true,
      message: 'Задача добавлена в календарь',
      data: result.data
    };
  }

  /** Обновляет встречу и синхронизирует её с календарём. */
  async function updateMeeting(
    id: string,
    body: Partial<ICreateMeetingPayload>
  ): Promise<ICalendarActionResult<ICalendarEvent>> {
    const result = await calendarApi.updateMeeting(id, body);
    if (!result.ok) {
      return {
        ok: false,
        message: extractCalendarApiError(
          result.data,
          'Не удалось обновить встречу'
        )
      };
    }

    applyEventForCurrentUser(result.data);
    return { ok: true, message: 'Встреча обновлена', data: result.data };
  }

  /** Удаляет встречу на сервере и из локального состояния. */
  async function deleteMeeting(id: string): Promise<ICalendarActionResult> {
    const result = await calendarApi.deleteMeeting(id);
    if (!result.ok) {
      return {
        ok: false,
        message: extractCalendarApiError(
          result.data,
          'Не удалось архивировать встречу'
        )
      };
    }

    removeEvent(id);
    return { ok: true, message: 'Встреча перенесена в архив' };
  }

  /** Создаёт отметку и применяет её к текущему календарю. */
  async function createMark(
    body: ICreateMarkPayload
  ): Promise<ICalendarActionResult<ICalendarEvent>> {
    const result = await calendarApi.createMark(body);
    if (!result.ok) {
      return {
        ok: false,
        message: extractCalendarApiError(
          result.data,
          'Не удалось создать отметку'
        )
      };
    }

    applyEventForCurrentUser(result.data);
    return { ok: true, message: 'Отметка создана', data: result.data };
  }

  /** Обновляет отметку и синхронизирует её с календарём. */
  async function updateMark(
    id: string,
    body: Partial<ICreateMarkPayload>
  ): Promise<ICalendarActionResult<ICalendarEvent>> {
    const result = await calendarApi.updateMark(id, body);
    if (!result.ok) {
      return {
        ok: false,
        message: extractCalendarApiError(
          result.data,
          'Не удалось обновить отметку'
        )
      };
    }

    applyEventForCurrentUser(result.data);
    return { ok: true, message: 'Отметка обновлена', data: result.data };
  }

  /** Удаляет отметку на сервере и из локального состояния. */
  async function deleteMark(id: string): Promise<ICalendarActionResult> {
    const result = await calendarApi.deleteMark(id);
    if (!result.ok) {
      return {
        ok: false,
        message: extractCalendarApiError(
          result.data,
          'Не удалось архивировать отметку'
        )
      };
    }

    removeEvent(id);
    return { ok: true, message: 'Отметка перенесена в архив' };
  }

  /** Загружает комментарии выбранного события. */
  async function loadComments(
    eventId: string
  ): Promise<ICalendarActionResult<ICalendarComment[]>> {
    const result = await calendarApi.fetchComments(eventId);
    if (!result.ok) {
      return {
        ok: false,
        message: extractCalendarApiError(
          result.data,
          'Не удалось загрузить комментарии'
        )
      };
    }

    commentsByEvent.value[eventId] = result.data || [];
    return {
      ok: true,
      message: 'Комментарии загружены',
      data: commentsByEvent.value[eventId]
    };
  }

  /** Создаёт комментарий и применяет его к локальному состоянию. */
  async function createComment(
    eventId: string,
    body: ICreateCalendarCommentPayload
  ): Promise<ICalendarActionResult<ICalendarComment>> {
    const result = await calendarApi.createComment(eventId, body);
    if (!result.ok) {
      return {
        ok: false,
        message: extractCalendarApiError(
          result.data,
          'Не удалось добавить комментарий'
        )
      };
    }

    applyComment(eventId, result.data);
    return { ok: true, message: 'Комментарий добавлен', data: result.data };
  }

  /** Загружает историю выбранного события. */
  async function loadHistory(
    eventId: string
  ): Promise<ICalendarActionResult<ICalendarHistoryItem[]>> {
    const result = await calendarApi.fetchHistory(eventId);
    if (!result.ok) {
      return {
        ok: false,
        message: extractCalendarApiError(
          result.data,
          'Не удалось загрузить историю'
        )
      };
    }

    historyByEvent.value[eventId] = result.data || [];
    return {
      ok: true,
      message: 'История загружена',
      data: historyByEvent.value[eventId]
    };
  }

  /** Добавляет или обновляет событие в локальном списке. */
  function applyEvent(event: ICalendarEvent): void {
    const eventIndex = events.value.findIndex(item => item.id === event.id);
    if (eventIndex === -1) {
      // Новые события вставляются с восстановлением порядка.
      events.value = [...events.value, event].sort(
        (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
      );
      return;
    }

    events.value[eventIndex] = event;
  }

  /** Применяет событие при соответствии правам и фильтрам. */
  function applyEventForCurrentUser(event: ICalendarEvent): void {
    const auth = useAuthStore().getAuth;
    const currentUserId = Number(auth?.id);
    const isAdmin = Number(auth?.role?.id || auth?.rolesId) === 1;
    const relatedUserIds = new Set([
      event.ownerUserId,
      event.createdByUserId,
      ...event.participants.map(participant => participant.userId)
    ]);
    const selectedUserIds = filters.userIds;
    const matchesEmployeeFilter = selectedUserIds.length
      ? selectedUserIds.some(userId => relatedUserIds.has(userId))
      : relatedUserIds.has(currentUserId);
    const matchesType = filters.types.includes(event.type);
    const matchesMarkType =
      event.type !== 'mark' ||
      !filters.markTypes.length ||
      (event.markType !== null && filters.markTypes.includes(event.markType));
    const matchesProject =
      event.type === 'mark' ||
      !filters.projectIds.length ||
      event.externalRefs.some(ref =>
        filters.projectIds.includes(Number(ref.payload?.projectId))
      );

    if (
      !matchesEmployeeFilter ||
      (!isAdmin && !relatedUserIds.has(currentUserId)) ||
      !matchesType ||
      !matchesMarkType ||
      !matchesProject
    ) {
      // Событие вне выборки не должно оставаться в календаре.
      removeEvent(event.id);
      return;
    }

    applyEvent(event);
  }

  /** Добавляет или обновляет комментарий события. */
  function applyComment(eventId: string, comment: ICalendarComment): void {
    const comments = commentsByEvent.value[eventId] || [];
    const commentIndex = comments.findIndex(item => item.id === comment.id);
    if (commentIndex === -1) {
      commentsByEvent.value[eventId] = [...comments, comment];
      return;
    }

    comments[commentIndex] = comment;
  }

  /** Удаляет событие и связанные локальные данные. */
  function removeEvent(id: string): void {
    events.value = events.value.filter(event => event.id !== id);
    if (selectedEventId.value === id) {
      selectedEventId.value = null;
    }
    delete commentsByEvent.value[id];
    delete historyByEvent.value[id];
  }

  /** Возвращает локальное состояние календаря к исходным значениям. */
  function $reset(): void {
    selectedDate.value = new Date();
    events.value = [];
    users.value = [];
    preference.value = null;
    loading.value = false;
    usersLoading.value = false;
    selectedEventId.value = null;
    commentsByEvent.value = {};
    historyByEvent.value = {};
    filters.types = [...defaultEventTypes];
    filters.markTypes = [];
    filters.userIds = [];
    filters.projectIds = [];
  }

  return reactive({
    selectedDate,
    events,
    users,
    preference,
    loading,
    usersLoading,
    selectedEventId,
    commentsByEvent,
    historyByEvent,
    filters,
    selectedEvent,
    weekStart,
    weekEnd,
    weekDays,
    userOptions,
    setSelectedDate,
    setTypes,
    setMarkTypes,
    setUserIds,
    setProjectIds,
    setSelectedEvent,
    loadInitialData,
    loadUsers,
    loadPreferences,
    loadEvents,
    loadEvent,
    createMeeting,
    upsertTaskRef,
    updateMeeting,
    deleteMeeting,
    createMark,
    updateMark,
    deleteMark,
    loadComments,
    createComment,
    loadHistory,
    applyEvent,
    applyEventForCurrentUser,
    applyComment,
    removeEvent,
    $reset
  });
}
