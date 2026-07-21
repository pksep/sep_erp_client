import { defineStore } from 'pinia';
import { useAuthStore } from '@/stores/auth';
import useCalendarApi, {
  CalendarEventType,
  ICalendarActionResult,
  ICalendarEvent,
  ICalendarEventsParams,
  ICalendarPreference,
  ICalendarUser,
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
  filters: {
    types: CalendarEventType[];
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
    filters: {
      types: ['meeting', 'board_task'],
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
        hint: user.login || user.initial || `Пользователь ${user.id}`
      }));
    }
  },

  actions: {
    setSelectedDate(date: Date | string) {
      this.selectedDate = new Date(date);
    },

    setTypes(types: CalendarEventType[]) {
      this.filters.types = types.length ? types : ['meeting', 'board_task'];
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
      this.usersLoading = false;

      if (!result.ok) {
        return {
          ok: false,
          message: extractCalendarApiError(
            result.data,
            'Не удалось загрузить пользователей календаря'
          )
        };
      }

      this.users = result.data || [];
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
            'Не удалось удалить встречу'
          )
        };
      }

      this.removeEvent(id);
      return { ok: true, message: 'Встреча удалена' };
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
      const currentUserId = Number(useAuthStore().getAuth?.id);
      const isParticipant = event.participants.some(
        participant => participant.userId === currentUserId
      );

      if (!isParticipant) {
        this.removeEvent(event.id);
        return;
      }

      this.applyEvent(event);
    },

    removeEvent(id: string) {
      this.events = this.events.filter(event => event.id !== id);
      if (this.selectedEventId === id) {
        this.selectedEventId = null;
      }
    }
  }
});
