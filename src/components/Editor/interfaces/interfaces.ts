import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

export interface ICharacteristicTableProps {
  title: string;
  modelValue?: any[];
  noAddedBtn?: boolean;
  noDeletedBtn?: boolean;
}

export interface IButtonSaveAndCancelProps {
  exitPath: string;
  type?: ActionEntityTypes;
  name?: string;
  action?: ActionsEnum;
}

interface IModalHistoryActionName {
  key: string;
  value: string;
}

export interface IModalHistoryActionProps {
  type: string;
  objectId: number;
  name: string | Array<IModalHistoryActionName>;
}
