import type {
  CalendarMarkType,
  ICalendarEvent,
  ICalendarUser,
  ICreateMarkPayload
} from '@/api/calendar';
import type { BadgesTypeEnum } from '@pksep/yui';
import type { ICalendarCreateContext } from '@/views/Calendar/interfaces/calendar';

export interface ICalendarMarkOption {
  key: CalendarMarkType;
  value: string;
}

export interface ICalendarMarkFilterOption {
  value: CalendarMarkType;
  label: string;
  type: BadgesTypeEnum;
}

export interface ICalendarMarkModalProps {
  open: boolean;
  event: ICalendarEvent | null;
  users: ICalendarUser[];
  initialContext: ICalendarCreateContext | null;
}

export type ICalendarMarkSubmitPayload = ICreateMarkPayload;

export interface ICalendarMarkModalEmits {
  (event: 'close'): void;
  (event: 'save', payload: ICalendarMarkSubmitPayload): void;
  (event: 'delete', eventId: string): void;
}

export interface ICalendarMarkForm {
  title: string;
  markType: CalendarMarkType | null;
  participantKeys: string[];
  startDate: Date | null;
  endDate: Date | null;
  description: string;
}
