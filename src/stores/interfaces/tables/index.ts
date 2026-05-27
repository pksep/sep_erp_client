import { tablesEnumConfig } from '@pksep/zod-shared';

export interface ITableConfigItem {
  columnName: tablesEnumConfig;
  isShow: boolean | undefined;
  position?: number;
}
