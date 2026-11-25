import type { IExtenstionOptions } from '@/utils/extensions/interface';

/** Настройки загрузки большой таблицы производственных ресурсов. */
export interface IUseWorkloadTableOptions extends IExtenstionOptions {
  onlyProductionProjects?: boolean;
}
