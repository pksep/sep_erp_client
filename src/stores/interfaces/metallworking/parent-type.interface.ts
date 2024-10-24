import { IzdType } from '@sep-erp-server/zod-shared';

export interface IParentTypeInterface {
  cbed: IzdType.cbed;
  detal: IzdType.detal;
  product: IzdType.cbed;
  empty: null;
}
export type ParentType = IParentTypeInterface[keyof IParentTypeInterface];
