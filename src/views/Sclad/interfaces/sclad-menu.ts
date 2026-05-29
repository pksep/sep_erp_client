import type { RouteLocationRaw } from 'vue-router';

export interface IScladMenuPermission {
  section: string;
  action: string;
  resource?: string;
  strict?: boolean;
}

export interface IScladMenuItem {
  key: string;
  statusKey: string;
  labelKey: string;
  to: RouteLocationRaw;
  dataTestid: string;
  permission?: IScladMenuPermission;
}

export interface IScladMenuGroup {
  key: string;
  statusKey: string;
  labelKey: string;
  iconName: string;
  dataTestid: string;
  accent?: 'primary' | 'danger';
  items: IScladMenuItem[];
}
