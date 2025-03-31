import { ActionEntityTypes } from '@/stores/enums/actions';

export default class ActionsByParamDto {
  responsible_id: number;
  offset: number;
  searchString: number;
  type_object: ActionEntityTypes | null;
  id_object: number;
  operationId?: number;
}
