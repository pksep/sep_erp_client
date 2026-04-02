import { IDataTestidProp } from '@/utils/types/types';

export interface IChipProps<T> extends IDataTestidProp {
  name: string;
  type?: 'radio' | 'checkbox';
  variant?: 'default' | 'danger';
  value: T;
  disabled?: boolean;
}
