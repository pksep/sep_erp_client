import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

interface ITableStyles {
  name?: string;
  ez?: string;
  znach?: string;
  deleteBtn?: string;
}

export interface ICharacteristicTableProps {
  title: string;
  modelValue?: any[];
  noAddedBtn?: boolean;
  noDeletedBtn?: boolean;
  entityType?: ActionEntityTypes;
  style?: {
    thWidth?: ITableStyles;
    tdStyle?: ITableStyles;
  };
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
  open: boolean;
  objectId: number;
  name: string | Array<IModalHistoryActionName>;
}
