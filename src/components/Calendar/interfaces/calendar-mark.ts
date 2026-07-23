import type {
  CalendarMarkType,
  ICalendarComment,
  ICalendarCommentAttachment,
  ICalendarEvent,
  ICalendarHistoryItem,
  ICalendarUser,
  ICreateCalendarCommentPayload,
  ICreateMarkPayload
} from '@/api/calendar';

export interface ICalendarMarkOption {
  key: CalendarMarkType;
  value: string;
}

export interface ICalendarMarkModalProps {
  open: boolean;
  event: ICalendarEvent | null;
  users: ICalendarUser[];
  comments: ICalendarComment[];
  history: ICalendarHistoryItem[];
  currentUserId: number;
  isAdmin: boolean;
}

export interface ICalendarMarkSubmitPayload {
  mark: ICreateMarkPayload;
  initialComment?: ICreateCalendarCommentPayload;
}

export interface ICalendarMarkModalEmits {
  (event: 'close'): void;
  (event: 'save', payload: ICalendarMarkSubmitPayload): void;
  (event: 'delete', eventId: string): void;
  (event: 'comment', payload: ICreateCalendarCommentPayload): void;
}

export interface ICalendarMarkForm {
  title: string;
  markType: CalendarMarkType | null;
  employeeKeys: string[];
  startDate: Date | null;
  endDate: Date | null;
  description: string;
  comment: string;
  attachments: ICalendarCommentAttachment[];
}
