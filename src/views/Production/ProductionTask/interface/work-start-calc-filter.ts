import type { ComputedRef, WritableComputedRef } from 'vue';
import type { WorkStartCalcTypeFilter } from '@pksep/zod-shared';
import type { WorkStartCalcTypeSelection } from '@/UI/Filters/interface';

export interface IWorkStartCalcFilterModel {
  selection: WritableComputedRef<WorkStartCalcTypeSelection>;
  filters: ComputedRef<WorkStartCalcTypeFilter[]>;
}
