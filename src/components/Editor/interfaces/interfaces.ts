import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionEntityTypes, ModelMaterial } from '@sep-erp-server/zod-shared';

interface ITableStyles {
  name?: string;
  ez?: string;
  znach?: string;
  deleteBtn?: string;
}

export interface ICharacteristicTableProps {
  title: string;
  modelValue?: any;
  noAddedBtn?: boolean;
  noDeletedBtn?: boolean;
  entityType?: ActionEntityTypes;
  style?: {
    thWidth?: ITableStyles;
    tdStyle?: ITableStyles;
  };
}

export interface ICharacteristicBlanksTableProps {
  title: string;
  modelValue?: any[];
  matZag: ModelMaterial | null;
  matZagZam: ModelMaterial | null;
  massDetal: number;
}

export interface IButtonSaveAndCancelProps {
  exitPath: string;
  type?: ActionEntityTypes;
  name?: string;
  action?: ActionsEnum;
  parentId?: number;
}

export interface IModalHistoryActionName {
  key: string;
  value: string;
}

export interface IModalHistoryActionProps {
  type: ActionEntityTypes;
  open: boolean;
  objectId: number;
  name: Array<IModalHistoryActionName> | string;
}
