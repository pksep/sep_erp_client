import { defineStore } from 'pinia';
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

interface ICalendarState {
  selectedDate: Date;
  events: ICalendarEvent[];
  users: ICalendarUser[];
  preference: ICalendarPreference | null;
  loading: boolean;
  usersLoading: boolean;
  selectedEventId: string | null;
  commentsByEvent: Record<string, ICalendarComment[]>;
  historyByEvent: Record<string, ICalendarHistoryItem[]>;
  filters: {
    types: CalendarEventType[];
    markTypes: CalendarMarkType[];
    userIds: number[];
    projectIds: number[];
  };
}

function startOfWeek(date: Date): Date {
  const current = new Date(date);
  const day = current.getDay() || 7;
  current.setDate(current.getDate() - day + 1);
  current.setHours(0, 0, 0, 0);
  return current;
}

function endOfWeek(date: Date): Date {
  const end = startOfWeek(date);
  end.setDate(end.getDate() + 7);
  return end;
}

export const useCalendarStore = defineStore('calendar', {
  state: (): ICalendarState => ({
    selectedDate: new Date(),
    events: [],
    users: [],
    preference: null,
    loading: false,
    usersLoading: false,
    selectedEventId: null,
    commentsByEvent: {},
    historyByEvent: {},
    filters: {
      types: ['meeting', 'board_task', 'mark'],
      markTypes: [],
      userIds: [],
      projectIds: []
    }
  }),

  getters: {
    selectedEvent(state): ICalendarEvent | null {
      if (!state.selectedEventId) return null;
      return (
        state.events.find(event => event.id === state.selectedEventId) || null
      );
    },

    weekStart(state): Date {
      return startOfWeek(state.selectedDate);
    },

    weekEnd(state): Date {
      return endOfWeek(state.selectedDate);
    },

    weekDays(): Date[] {
      return Array.from({ length: 7 }, (_, index) => {
        const day = new Date(this.weekStart);
        day.setDate(day.getDate() + index);
        return day;
      });
    },

    userOptions(state): { key: string; value: string; hint?: string }[] {
      return state.users.map(user => ({
        key: String(user.id),
        value: user.login || user.initial || `Пользователь ${user.id}`,
        hint: user.initial || user.login || `Пользователь ${user.id}`
      }));
    }
  },

  actions: {
    setSelectedDate(date: Date | string) {
      this.selectedDate = new Date(date);
    },

    setTypes(types: CalendarEventType[]) {
      this.filters.types = types.length
        ? types
        : ['meeting', 'board_task', 'mark'];
    },

    setMarkTypes(markTypes: CalendarMarkType[]) {
      this.filters.markTypes = markTypes;
    },

    setUserIds(userIds: number[]) {
      this.filters.userIds = userIds;
    },

    setProjectIds(projectIds: number[]) {
      this.filters.projectIds = projectIds;
    },

    setSelectedEvent(id: string | null) {
      this.selectedEventId = id;
    },

    async loadInitialData(): Promise<void> {
      await Promise.all([
        this.loadUsers(),
        this.loadPreferences(),
        this.loadEvents()
      ]);
    },

    async loadUsers(): Promise<ICalendarActionResult<ICalendarUser[]>> {
      this.usersLoading = true;
      const result = await calendarApi.fetchUsers();

      // Calendar API остаётся основным источником и обновляет свой локальный кэш.
      let users =
        result.ok && Array.isArray(result.data) && result.data.length
          ? result.data
          : null;

      // При недоступности или пустом ответе используем минимальный ERP-список.
      if (!users) {
        try {
          users = await useUsersStore().getAllUsersList();
        } catch {
          // Ошибка fallback обрабатывается единым результатом загрузки ниже.
          users = null;
        }
      }

      this.usersLoading = false;

      if (!users) {
        return {
          ok: false,
          message: extractCalendarApiError(
            result.data,
            'Не удалось загрузить пользователей календаря'
          )
        };
      }

      // Обоим endpoint соответствует общий минимальный контракт пользователя.
      this.users = users;
      return {
        ok: true,
        message: 'Пользователи загружены',
        data: this.users
      };
    },

    async loadPreferences(): Promise<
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

      this.preference = result.data;
      return {
        ok: true,
        message: 'Настройки календаря загружены',
        data: this.preference
      };
    },

    async loadEvents(
      range?: Partial<Pick<ICalendarEventsParams, 'from' | 'to'>>
    ): Promise<ICalendarActionResult<ICalendarEvent[]>> {
      this.loading = true;
      const result = await calendarApi.fetchEvents({
        from: range?.from || this.weekStart.toISOString(),
        to: range?.to || this.weekEnd.toISOString(),
        types: this.filters.types,
        markTypes: this.filters.markTypes,
        userIds: this.filters.userIds,
        projectIds: this.filters.projectIds
      });
      this.loading = false;

      if (!result.ok) {
        return {
          ok: false,
          message: extractCalendarApiError(
            result.data,
            'Не удалось загрузить события календаря'
          )
        };
      }

      this.events = (result.data || []).sort(
        (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
      );

      return {
        ok: true,
        message: 'События загружены',
        data: this.events
      };
    },

    async loadEvent(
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

      this.applyEventForCurrentUser(result.data);
      return {
        ok: true,
        message: 'Событие загружено',
        data: result.data
      };
    },

    async createMeeting(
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

      this.applyEventForCurrentUser(result.data);
      return { ok: true, message: 'Встреча создана', data: result.data };
    },

    async upsertTaskRef(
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

      this.applyEventForCurrentUser(result.data);
      return {
        ok: true,
        message: 'Задача добавлена в календарь',
        data: result.data
      };
    },

    async updateMeeting(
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

      this.applyEventForCurrentUser(result.data);
      return { ok: true, message: 'Встреча обновлена', data: result.data };
    },

    async deleteMeeting(id: string): Promise<ICalendarActionResult> {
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

      this.removeEvent(id);
      return { ok: true, message: 'Встреча перенесена в архив' };
    },

    async createMark(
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

      this.applyEventForCurrentUser(result.data);
      return { ok: true, message: 'Отметка создана', data: result.data };
    },

    async updateMark(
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

      this.applyEventForCurrentUser(result.data);
      return { ok: true, message: 'Отметка обновлена', data: result.data };
    },

    async deleteMark(id: string): Promise<ICalendarActionResult> {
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

      this.removeEvent(id);
      return { ok: true, message: 'Отметка перенесена в архив' };
    },

    async loadComments(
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

      this.commentsByEvent[eventId] = result.data || [];
      return {
        ok: true,
        message: 'Комментарии загружены',
        data: this.commentsByEvent[eventId]
      };
    },

    async createComment(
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

      this.applyComment(eventId, result.data);
      return { ok: true, message: 'Комментарий добавлен', data: result.data };
    },

    async loadHistory(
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

      this.historyByEvent[eventId] = result.data || [];
      return {
        ok: true,
        message: 'История загружена',
        data: this.historyByEvent[eventId]
      };
    },

    applyEvent(event: ICalendarEvent) {
      const eventIndex = this.events.findIndex(item => item.id === event.id);
      if (eventIndex === -1) {
        this.events = [...this.events, event].sort(
          (a, b) =>
            new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
        );
        return;
      }

      this.events[eventIndex] = event;
    },

    applyEventForCurrentUser(event: ICalendarEvent) {
      const auth = useAuthStore().getAuth;
      const currentUserId = Number(auth?.id);
      const isAdmin = Number(auth?.role?.id || auth?.rolesId) === 1;
      const relatedUserIds = new Set([
        event.ownerUserId,
        event.createdByUserId,
        ...event.participants.map(participant => participant.userId)
      ]);
      const selectedUserIds = this.filters.userIds;
      const matchesEmployeeFilter = selectedUserIds.length
        ? selectedUserIds.some(userId => relatedUserIds.has(userId))
        : relatedUserIds.has(currentUserId);
      const matchesType = this.filters.types.includes(event.type);
      const matchesMarkType =
        event.type !== 'mark' ||
        !this.filters.markTypes.length ||
        (event.markType !== null &&
          this.filters.markTypes.includes(event.markType));
      const matchesProject =
        event.type === 'mark' ||
        !this.filters.projectIds.length ||
        event.externalRefs.some(ref =>
          this.filters.projectIds.includes(Number(ref.payload?.projectId))
        );

      if (
        !matchesEmployeeFilter ||
        (!isAdmin && !relatedUserIds.has(currentUserId)) ||
        !matchesType ||
        !matchesMarkType ||
        !matchesProject
      ) {
        this.removeEvent(event.id);
        return;
      }

      this.applyEvent(event);
    },

    applyComment(eventId: string, comment: ICalendarComment) {
      const comments = this.commentsByEvent[eventId] || [];
      const commentIndex = comments.findIndex(item => item.id === comment.id);
      if (commentIndex === -1) {
        this.commentsByEvent[eventId] = [...comments, comment];
        return;
      }

      comments[commentIndex] = comment;
    },

    removeEvent(id: string) {
      this.events = this.events.filter(event => event.id !== id);
      if (this.selectedEventId === id) {
        this.selectedEventId = null;
      }
      delete this.commentsByEvent[id];
      delete this.historyByEvent[id];
    }
  }
});
