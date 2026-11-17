import type { ITableSortItem } from '@/UI/interfaces/interfaces';
import type {
  ProductionPlanSortField,
  tablesEnumConfig
} from '@pksep/zod-shared';

export type TaskDelaySortField =
  | ProductionPlanSortField.productionDelay
  | ProductionPlanSortField.calculatedStartTimeDelay;

export type ExecutiveHeaderItem =
  | {
      column: ITableSortItem<tablesEnumConfig>;
      key: tablesEnumConfig;
      type: 'column';
      dataTestid?: string;
    }
  | {
      key: 'marks';
      type: 'marks';
    };

export type ExecutiveResultRowCell = {
  classes: string[];
  colspan: number;
  key: string;
  value: number | string;
};
