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
  ids?: number[];
  isLight?: boolean;
}

export interface IUserTableListEmit {
  (e: 'unmount-choose'): void;
}
