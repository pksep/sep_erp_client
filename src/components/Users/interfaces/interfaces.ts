import type { IDataTestidProp } from '@/utils/types/types';

export interface IModalListUserProps extends IDataTestidProp {
  usersList?: any[];
  getOne?: boolean;
  userInitial?: string;
  openModal: boolean;
}

export interface IUserTableListProps extends IDataTestidProp {
  ids?: number[];
  isLight?: boolean;
}
