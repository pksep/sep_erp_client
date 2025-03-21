import { IFullUser } from '@/stores/interfaces/users';
import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalListUserProps extends IDataTestidProp {
  usersList?: any[];
  getOne?: boolean;
  openModal: boolean;
}

export interface IUserTableListProps extends IDataTestidProp {
  ids?: number[];
  isLight?: boolean;
}

export interface IUserTableListNewProps extends IDataTestidProp {
  isLight?: boolean;
  users: IFullUser[];
  searchStr: string;
}

export interface IUserTableListEmit {
  (e: 'unmount-choose', id: number | null): void;
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-search', value: string): void;
  (e: 'unmount-intersaction'): void;
}
