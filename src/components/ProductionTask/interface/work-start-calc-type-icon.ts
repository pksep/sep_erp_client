import type { IconNameEnum } from '@pksep/yui';

export interface IWorkStartCalcTypeIconProps {
  workStartCalcType?: string | null;
  dataTestid?: string;
}

export interface IWorkStartCalcTypeIndicator {
  icon: IconNameEnum;
  label: string;
}
