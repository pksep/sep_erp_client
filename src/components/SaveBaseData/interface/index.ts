import { IAttrFiles } from '@/stores/interfaces/settings';

export interface IBaseTableProps {
  attrs: IAttrFiles[];
}

export interface IBaseTableEmit {
  (e: 'unmount-choose', attr: IAttrFiles | null): void;
}
