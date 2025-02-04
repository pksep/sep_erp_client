import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

export enum StatusKitsEnum {
  work = 'В работе',
  processing = 'Выполняется',
  ready = 'Готово'
}
export type ReturnCountIzdTypeType =
  | ActionEntityTypes.product
  | ActionEntityTypes.cbed
  | ActionEntityTypes.detal
  | ActionEntityTypes.material;
