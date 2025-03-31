import { IOption } from '@/components/interface';
import type { IDataTestidProp } from '@/utils/types/types';
export interface ITableActionProps extends IDataTestidProp {
  typeObjects: any;
  type: string | null;
  responsibleUserId: number | null;
}

export interface ITooltipProps extends IDataTestidProp {
  entityId: number;
  dataTestid?: string;
}

export interface ICategoriesFiltersProps<T> {
  options: IOption<T>[];
}

export interface ICategoriesFiltersEmit<T> {
  (e: 'unmount-choose', value: T): void;
}
