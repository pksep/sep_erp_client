export enum typeCategoryEnum {
  mat = 'mat',
  tools = 'tools',
  eq = 'eq',
  inventary = 'inventary'
}

export interface ISelectTypeObjectProps {
  items: any[];
  typeCategory?: typeCategoryEnum;
}
