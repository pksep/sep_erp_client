import type { ComputedRef, Ref } from 'vue';
import type {
  IUpdateUserFeatureAccessPayload,
  IUserFeatureAccessChange,
  IUserFeatureAccessSnapshot,
  IUserFeatureAccessUser
} from '../../src/stores/interfaces/permissions/interface';

export interface IUserFeatureAccessPageHarness {
  snapshot: Ref<IUserFeatureAccessSnapshot>;
  loading: Ref<boolean>;
  saving: Ref<boolean>;
  searchInput: Ref<string>;
  filteredUsers: ComputedRef<IUserFeatureAccessUser[]>;
  pendingChanges: ComputedRef<IUserFeatureAccessChange[]>;
  selectionDisabled: ComputedRef<boolean>;
  saveDisabled: ComputedRef<boolean>;
  applySnapshot: (next: IUserFeatureAccessSnapshot) => void;
  handleSearch: (value: string) => void;
  setUserFeatures: (userId: number, values: string | string[]) => void;
  loadAccess: () => Promise<void>;
  saveChanges: () => Promise<void>;
}

export interface IUserFeatureAccessTestApi {
  getUserFeatureAccess: () => Promise<IUserFeatureAccessSnapshot>;
  updateUserFeatureAccess: (
    payload: IUpdateUserFeatureAccessPayload
  ) => Promise<IUserFeatureAccessSnapshot>;
}

export interface IUserFeatureAccessTestContext {
  page: IUserFeatureAccessPageHarness;
  access: Ref<boolean>;
  reply: Ref<IUserFeatureAccessSnapshot>;
  api: IUserFeatureAccessTestApi;
  savedPayloads: IUpdateUserFeatureAccessPayload[];
  messages: string[];
  readCount: Ref<number>;
}

export interface IUserFeatureAccessTestPermissionStore {
  can: (resource: string, action: string) => boolean;
}

export interface IUserFeatureAccessTestTour {
  startThisTour: () => void;
}
