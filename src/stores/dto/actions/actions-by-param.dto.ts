import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

export default class ActionsByParamDto {
  responsible_id?: number[];
  offset?: number;
  searchString?: string;
  type_object: ActionEntityTypes | null;
  id_object?: number;
  operationId?: number;
  rangeDate?: {
    start?: Date;
    end?: Date;
  };
}
