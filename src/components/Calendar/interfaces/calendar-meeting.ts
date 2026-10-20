import type { ICalendarEvent, ICreateMeetingPayload } from '@/api/calendar';
import type {
  ICalendarCreateContext,
  ICalendarOption
} from '@/views/Calendar/interfaces/calendar';

export interface ICalendarMeetingModalProps {
  open: boolean;
  event: ICalendarEvent | null;
  userOptions: ICalendarOption[];
  initialContext: ICalendarCreateContext | null;
}

export type ICalendarMeetingSubmitPayload = ICreateMeetingPayload;

export interface ICalendarMeetingModalEmits {
  (event: 'close'): void;
  (event: 'save', payload: ICalendarMeetingSubmitPayload): void;
  (event: 'delete', eventId: string): void;
}

export interface ICalendarMeetingForm {
  title: string;
  description: string;
  callUrl: string;
  date: Date | null;
  startAt: string;
  endAt: string;
  participantKeys: string[];
}

export type CalendarMeetingTimeField = 'startAt' | 'endAt';
