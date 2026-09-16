import type { TPermissionPolicy } from '@/stores/interfaces/permissions/interface';

export interface IMenuItem {
  name: string;
  icon: string;
  label: string;
  permission?: TPermissionPolicy;
}
