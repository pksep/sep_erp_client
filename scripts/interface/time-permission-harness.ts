import type { ComputedRef, EffectScope, Ref } from 'vue';
import type { IRangeForDatePicker } from '@pksep/yui';
import type { LocationQuery, LocationQueryRaw } from 'vue-router';
import type {
  ITimeEntry,
  ITimeRecord,
  ITimeRow,
  ITimeSelection
} from '../../src/views/TimeTracking/interface/time-tracking';
import type { IPermissionRequirement } from '../../src/stores/interfaces/permissions/interface';
import type { ISwitchEmitItem } from '../../src/extensions/interface/interface';

export interface ITimeHarnessAuth {
  getAuth: { id: number } | null;
  _sessionRevision: number;
}

export interface ITimeHarnessStorageOptions {
  storage?: Map<string, string>;
  storageBlocked?: boolean;
  query?: LocationQuery;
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
  sourceMode: Ref<string>;
  viewMode: Ref<string>;
  openCell: (row: ITimeRow) => void;
  changeSource: (item: ISwitchEmitItem<string>) => void;
  changeView: (item: ISwitchEmitItem<string>) => void;
  openRecord: (entry: ITimeEntry) => Promise<void>;
  sourceRecord: Ref<ITimeRecord | null>;
  goToday: () => Promise<void>;
}

export interface ITimeHarnessRoute {
  name: string;
  params: Record<string, string>;
  path: string;
  query: LocationQuery;
}

export interface ITimeHarnessRouter {
  replace: (target: { query: LocationQueryRaw }) => Promise<void>;
}

export interface ITimePermissionFixture {
  auth: ITimeHarnessAuth;
  page: ITimePermissionHarness;
  granted: Set<string>;
  calls: { work: number; task: number };
  scope: EffectScope;
  route: ITimeHarnessRoute;
  requestedPeriods: IRangeForDatePicker[];
}
