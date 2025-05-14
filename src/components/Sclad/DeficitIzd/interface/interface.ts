import { ModelProductDeficit } from '@sep-erp-server/zod-shared';

export interface IDeficitIzdTableProps {
  products: ModelProductDeficit[];
}

export interface IDeficitIzdTableEmit {
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-click', id: number): void;
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-select', ids: number[]): void;
}

export interface IProductDeficitWithSelect extends ModelProductDeficit {
  isSelect: boolean;
}

export type TProductDeficitStatus = 'pink' | 'green' | 'red';

export interface IProductDeficitWithProps extends IProductDeficitWithSelect {
  isDeficit: boolean;
  isActualDeficit: boolean;
  status: TProductDeficitStatus;
}
