export interface IAccess {
  changeEverything: boolean;
  changeYour: boolean;
  read: boolean;
  title: string;
}
export interface IGroupAccess extends IAccess {
  childrens: Record<string, IAccess>;
}
export type TGroupAccess = Record<string, IGroupAccess>;
export type TAccess = Record<string, IAccess>;
