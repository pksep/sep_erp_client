import { IFile } from '@/stores/interfaces/files';
import { IRole } from '@/stores/interfaces/roles/interface';
import { IFullUser, IUserData } from '@/stores/interfaces/users';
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
export interface IUserForm
  extends Omit<
    IFullUser,
    'id' | 'createdAt' | 'updatedAt' | 'session_id' | 'ban' | 'banReason'
  > {
  role: IRole | null;
  rolesId: number | null;
}

export type TUsersBlockType = 'show' | 'edit' | 'create';

export interface IUsersBlockProps {
  user?: IUserData;
  type?: TUsersBlockType;
}

export interface IUsersBlockEmit {
  (e: 'unmount-cancel'): void;
  (e: 'unmount-save', form: IUserForm, filesBase?: number[]);
}

export interface IAvatarBlockProps {
  url?: string;
  alt?: string;
  isEdit?: boolean;
}

export interface IAvatarBlockEmit {
  (e: 'unmmount-edit'): void;
}

export interface IUsersFile {
  id: number;
  name: string;
}

export interface IUsersFileWithChoose extends IUsersFile {
  choose: boolean;
}

export interface IUsersFileTableProps {
  files: IUsersFile[];
}

export interface IUsersFileTableEmit {
  (e: 'unmount-change', ids: number[]): void;
}

export interface IModalBaseFilesEmit {
  (e: 'unmount', files: IFile[]): void;
  (e: 'unmount-close'): void;
}
