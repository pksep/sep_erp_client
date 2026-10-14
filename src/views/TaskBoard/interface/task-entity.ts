export type TTaskEntityType = 'product' | 'cbed' | 'detal';

/** Ссылка на продукцию и подпись на момент выбора, без копии её полного состава. */
export interface ITaskEntity {
  type: TTaskEntityType;
  id: number;
  name: string;
  designation: string;
}
