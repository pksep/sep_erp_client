export interface IAccess {
  changeEverything: boolean;
  changeYour: boolean;
  read: boolean;
  title: string;
}

export interface IGroupAccess extends IAccess {
  childrens: Record<string, IAccess>;
}
