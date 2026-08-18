import { IPermissionRequirement } from '@/stores/interfaces/permissions/interface';

export interface IPermissionDisabledDirectiveValue
  extends IPermissionRequirement {
  reason?: string;
}

export interface IPermissionDisabledState {
  value?: IPermissionDisabledDirectiveValue;
  denied: boolean;
  businessDisabled: boolean;
  previousDisabledYuiClass: boolean;
  usesYuiDisabledClass: boolean;
  previousTitle: string | null;
  previousAriaDisabled: string | null;
  previousAriaDescription: string | null;
  previousTabIndex: string | null;
  unsubscribe: (() => void) | null;
  blockInteraction: (event: Event) => void;
  showTooltip: () => void;
  hideTooltip: () => void;
}
