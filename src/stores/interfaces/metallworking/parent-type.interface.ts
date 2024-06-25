export interface IParentTypeInterface {
  cbed: 'cbed';
  detal: 'detal';
  product: 'prod';
  empty: null;
}
export type ParentType = IParentTypeInterface[keyof IParentTypeInterface];
