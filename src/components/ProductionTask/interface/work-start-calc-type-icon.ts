import type { IconNameEnum } from '@pksep/yui';

export interface IWorkStartCalcTypeIconProps {
  equipmentStart?: boolean;
  workStartCalcType?: string | null;
  startTime?: Date | string | null;
  calculatedStartTime?: Date | string | null;
  isManualStartTime?: boolean;
  isManualQueuePosition?: boolean;
  dataTestid?: string;
}

export interface IWorkStartCalcTypeIndicator {
  icon: IconNameEnum;
  label: string;
}
