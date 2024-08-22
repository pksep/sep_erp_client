export type listItem = {
  id: number;
  name: string;
  designation: string;
  quantity: number;
  units: number;
};

export type IHandleScroll = {
  event: EventTarget;
  fetchFunction: () => void;
  filesCount: number;
  allFilesLength: number;
  changeIsScrol: (isScrolling: boolean) => void;
  isScrolling: boolean;
  scrollElement: string;
  el: any;
};
export interface IgetFirstUnits {
  units_measurement: any[];
}

export interface IDateIncrementHors {
  day: number;
  mount: number;
  year: number;
  iterationHors: number;
}

export interface IPosToDeliveries {
  id: number;
  designation: string;
  name: string;
  type: string;
  units_type: number;
  kol: number;
  sum: number;
  description: string;
  units_measurement: any[]; // Не сохраняется в БД
}

export enum typeCategoryEnum {
  mat = 'mat',
  tools = 'tools',
  eq = 'eq',
  inventary = 'inventary'
}

export enum statusWorkingsEnum {
  process = 'В процессе',
  ready = 'Готово',
  ban = 'В архиве',
  late = 'Просрочено',
  done = 'Проведено'
}
export interface IpaginationReturnData {
  rows: any[];
  count: number;
}

export type DateRangeType = { start: string | Date; end: string | Date };
