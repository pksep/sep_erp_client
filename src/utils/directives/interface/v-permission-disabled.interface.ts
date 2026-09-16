import type { TPermissionPolicy } from '@/stores/interfaces/permissions/interface';

export type IPermissionDisabledDirectiveValue = TPermissionPolicy &
  Readonly<{ reason?: string }>;

export interface IPermissionDisabledState {
  value?: IPermissionDisabledDirectiveValue;
  denied: boolean;
  businessDisabled: boolean;
  usesYuiDisabledClass: boolean;
  previousTitle: string | null;
  previousAriaDisabled: string | null;
  previousAriaDescription: string | null;
  previousTabIndex: string | null;
  nativeDisabledObserver: MutationObserver;
  unsubscribe: (() => void) | null;
  blockInteraction: (event: Event) => void;
  showTooltip: () => void;
  hideTooltip: () => void;
}
