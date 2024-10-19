import { IzdType } from '@sep-erp-server/zod-shared';

export enum StatusKitsEnum {
  work = 'В работе',
  processing = 'Выполняется',
  ready = 'Готово'
}
export type returnCountIzdType =
  | IzdType.product
  | 'material'
  | IzdType.cbed
  | 'det';
