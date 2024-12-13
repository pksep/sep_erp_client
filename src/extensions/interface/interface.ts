import { ActionObjectTypes } from '@sep-erp-server/zod-shared';

export enum StatusKitsEnum {
  work = 'В работе',
  processing = 'Выполняется',
  ready = 'Готово'
}
export type ReturnCountIzdTypeType =
  | ActionObjectTypes.product
  | ActionObjectTypes.cbed
  | ActionObjectTypes.detal
  | ActionObjectTypes.material;
