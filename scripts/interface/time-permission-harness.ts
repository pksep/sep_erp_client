import type { ComputedRef, EffectScope, Ref } from 'vue';
import type { IRangeForDatePicker } from '@pksep/yui';
import type {
  ITimeEntry,
  ITimeRecord,
  ITimeRow,
  ITimeSelection
} from '../../src/views/TimeTracking/interface/time-tracking';
import type { IPermissionRequirement } from '../../src/stores/interfaces/permissions/interface';
import type { ISwitchEmitItem } from '../../src/extensions/interface/interface';

export interface ITimeHarnessAuth {
  _sessionRevision: number;
}

export interface ITimeHarnessPermissions {
  canRequirement: (permission: IPermissionRequirement) => boolean;
}

export interface ITimeHarnessCalendar {
  range: Ref<IRangeForDatePicker>;
  handleChange: (range: IRangeForDatePicker) => void;
}

export interface ITimeHarnessCalendarOptions {
  defaultRange: IRangeForDatePicker;
}

export interface ITimePermissionHarness {
  entries: Ref<ITimeEntry[]>;
  loading: Ref<boolean>;
  error: Ref<string>;
  load: (keepSelection?: boolean) => Promise<void>;
  rows: ComputedRef<ITimeRow[]>;
  selectedEmployeeKeys: Ref<string[]>;
  selection: Ref<ITimeSelection | null>;
  selectedEntries: ComputedRef<ITimeEntry[]>;
  selectedTotal: ComputedRef<number>;
  range: Ref<IRangeForDatePicker>;
  openCell: (row: ITimeRow) => void;
  changeSource: (item: ISwitchEmitItem<string>) => void;
  openRecord: (entry: ITimeEntry) => Promise<void>;
  sourceRecord: Ref<ITimeRecord | null>;
  goToday: () => Promise<void>;
}

export interface ITimeHarnessRoute {
  path: string;
  query: Record<string, string>;
}

export interface ITimeHarnessRouter {
  replace: (target: { query: Record<string, string> }) => Promise<void>;
}

export interface ITimePermissionFixture {
  page: ITimePermissionHarness;
  granted: Set<string>;
  calls: { work: number; task: number };
  scope: EffectScope;
  route: ITimeHarnessRoute;
}
