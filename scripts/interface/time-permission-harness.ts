import type { EffectScope, Ref } from 'vue';
import type { ITimeEntry } from '../../src/views/TimeTracking/interface/time-tracking';
import type { IPermissionRequirement } from '../../src/stores/interfaces/permissions/interface';

export interface ITimeHarnessAuth {
  _sessionRevision: number;
}

export interface ITimeHarnessPermissions {
  canRequirement: (permission: IPermissionRequirement) => boolean;
}

export interface ITimeHarnessCalendar {
  range: Ref<Date[]>;
  handleChange: () => void;
}

export interface ITimeHarnessCalendarOptions {
  defaultRange: Date[];
}

export interface ITimePermissionHarness {
  entries: Ref<ITimeEntry[]>;
  loading: Ref<boolean>;
  error: Ref<string>;
  load: () => Promise<void>;
}

export interface ITimePermissionFixture {
  page: ITimePermissionHarness;
  granted: Set<string>;
  calls: { work: number; task: number };
  scope: EffectScope;
}
