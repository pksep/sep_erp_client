import { IModalHistoryActionName } from '@/components/Editor/interfaces/interfaces';
import { TUserFormErrorClass } from '@/extensions/interface/interface';
import { IMarkResult } from '@/stores/interfaces/mark/interfaces';
import { IFullUser, IUserData } from '@/stores/interfaces/users';
import {
  ITableLoadProps,
  ITableProps,
  ITableRefreshEmit,
  IYModal
} from '@/UI/interfaces/interfaces';
import type { IDataTestidProp } from '@/utils/types/types';
import type { IPermissionDisabledDirectiveValue } from '@/utils/directives/interface/v-permission-disabled.interface';
import {
  ActionEntityTypes,
  EnumRequisitesUserType,
  ModelDocuments,
  ModelUser,
  RequisiteUserZodType
} from '@pksep/zod-shared';
import { IRangeForDatePicker, OptionsObject } from '@pksep/yui';

export interface IModalListUserProps extends IDataTestidProp {
  usersList?: number[];
  getOne?: boolean;
  openModal: boolean;
}

export interface IModalListUserState {
  isFetchError: boolean;
  loader: boolean;
  openModal: boolean;
  userListArr: ModelUser[];
  users: ModelUser[];
}

export interface IUserTableListProps extends IDataTestidProp {
  ids?: number[];
  isLight?: boolean;
  getOne?: boolean;
}

export interface IUserTableListState {
  checkUserList: Set<number>;
  currentPage: number;
  getUsers: ModelUser[];
  ids: number[];
  isArchiveUsers: boolean;
  isCanFetch: boolean;
  isFetchError: boolean;
  isPaginating: boolean;
  isReplaceFetch: boolean;
  isScrolling: boolean;
  loader: boolean;
  searchStr: string;
  selectUsers: ModelUser[];
  usersCount: number;
  usersPaginate: ModelUser[];
}

export interface IUserTableListNewProps
  extends IDataTestidProp,
    ITableLoadProps,
    ITableProps {
  isLight?: boolean;
  // Таблица использует только отображаемые поля, без зависимости от формата last_online.
  users: Pick<IFullUser, 'id' | 'tabel' | 'initial' | 'role'>[];
  searchStr: string;
  selectId?: number | null;
}

export interface IUserTableListEmit extends ITableRefreshEmit {
  (e: 'unmount-choose', id: number | null): void;
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-search', value: string): void;
}
export interface IUserForm
  extends Omit<
    IFullUser,
    | 'id'
    | 'createdAt'
    | 'updatedAt'
    | 'session_id'
    | 'ban'
    | 'banReason'
    | 'image'
    | 'role'
  > {
  rolesId: number | null;
  image?: File | null;
  newPassword?: string | null;
}

export type TUsersBlockType = 'show' | 'edit' | 'create';

export interface IUsersBlockProps {
  user?: IUserData;
  type?: TUsersBlockType;
  savePermission?: IPermissionDisabledDirectiveValue;
  isLoading?: boolean;
  isFetchError?: boolean;
  dataTourId?: string;
}

export interface IUsersBlockFiles {
  filebase?: number[];
  deleteFiles?: ModelDocuments[] | null;
  avatar?: File | null;
}

export interface IUsersBlockEmit {
  (e: 'unmount-cancel'): void;
  (e: 'unmount-save', form: IUserForm, files?: IUsersBlockFiles);
  (e: 'unmount-refresh'): void;
}

export interface IAvatarBlockProps {
  url?: string;
  alt?: string;
  isEdit?: boolean;
  editPermission?: IPermissionDisabledDirectiveValue;
  width?: number;
  dataTourId?: string;
}

export interface IAvatarBlockEmit {
  (e: 'unmount-edit', file: File): void;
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
  choosedIds?: number[];
}

export interface IUsersFileTableEmit {
  (e: 'unmount-change', ids: number[]): void;
  (e: 'unmount-click-name', id: number): void;
}

export interface IModalBaseFilesEmit {
  (e: 'unmount', files: ModelDocuments[]): void;
  (e: 'unmount-close'): void;
}

export interface IUsersWorkTableProps extends IDataTestidProp, ITableLoadProps {
  results: IMarkResult[];
  isFetchError?: boolean;
  dataTourId?: string;
}

export interface IUsersWorkTableEmit {
  (e: 'unmount-scroll', event: Event): void;
  (e: 'unmount-refresh'): void;
}

export interface IUserRowInfoProps {
  canDelete?: boolean;
  canEdit?: boolean;
  isShowDelete?: boolean;
  type?: 'default' | 'additional';
  dataTourId?: string;
}

export interface IUserRowInfoEmit {
  (e: 'unmount-delete'): void;
}

export interface IUserContactInfoProps {
  canCreate?: boolean;
  dataTourId?: string;
}

export interface IUserContactInfoEmit {
  (e: 'unmount-create'): void;
}

export interface IModalCropperdAvatar extends IYModal {
  image: File | null;
}

export interface IModalHistoryActionProps {
  type: ActionEntityTypes;
  open: boolean;
  objectId?: number;
  name: Array<IModalHistoryActionName>;
}

export interface IUserContactInfoEntity {
  isShow?: boolean;
  isEdit?: boolean;
  isCreated?: boolean;
  hasAccess?: boolean;
  user: IUserForm;
  dataTourId?: string;
}

export interface IStableContactInfoProps extends IUserContactInfoEntity {
  errorClass: TUserFormErrorClass;
  passwordName: string;
  birthday?: Date | null;
  dateWorkUp?: Date | null;
  optionsRole: OptionsObject[];
  currentRole: OptionsObject | null;
  rolePermission?: IPermissionDisabledDirectiveValue;
  optionsSubdivision: OptionsObject[];
  currentSubdivision: OptionsObject | null;
}

export interface IStableContactInfoEmit {
  (
    e: 'unmount-change-birthday',
    value: IRangeForDatePicker | Date | null
  ): void;

  (
    e: 'unmount-change-date-work-up',
    value: IRangeForDatePicker | Date | null
  ): void;
  (e: 'unmount-change-role', id: string): void;
  (e: 'unmount-change-subdivision', subdivision: string);
}

export interface IRequisitsContactInfoProps extends IUserContactInfoEntity {}

export interface IRequisitsContactInfoEmit {
  (
    e: 'unmount-change-requisit-type',
    requisiteObj: RequisiteUserZodType,
    type: EnumRequisitesUserType
  ): void;
  (e: 'unmount-delete-additional-info', info: RequisiteUserZodType): void;
  (e: 'unmount-create-additional-info'): void;
}

export interface IModalUserInfo extends IYModal, IDataTestidProp {
  id?: number;
}
