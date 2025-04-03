import { ModelInventary } from '@sep-erp-server/zod-shared';

export interface IInvertoryType {
  id: number;
  ban: boolean;
  name: string;
  pt_inventary?: IInventorySubType[];
  invenatry?: ModelInventary[];
}

export interface IInventorySubType {
  id: number;
  ban: boolean;
  name: string;
  inventary_type_id: number;
  parent: IInvertoryType;
  inventary?: ModelInventary[];
}
