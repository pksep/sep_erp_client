export interface IParentTypeInterface {
  cbed: 'cbed';
  detal: 'detal';
  product: 'product';
  empty: null;
}
export type ParentType = IParentTypeInterface[keyof IParentTypeInterface];
