/** Поддерживаемые типы пользовательских атрибутов задачи. */
export type TTaskAttributeType =
  | 'boolean'
  | 'participants'
  | 'date'
  | 'text'
  | 'number';

/** Настройка пользовательского атрибута на уровне проекта. */
export interface ITaskAttributeDefinition {
  id: string;
  name: string;
  type: TTaskAttributeType;
}

/** Значение пользовательского атрибута в форме или серверном снимке задачи. */
export type TTaskAttributeValue =
  | boolean
  | number
  | string
  | string[]
  | Date
  | null;

/** Набор значений пользовательских атрибутов одной задачи. */
export type TTaskAttributeValues = Record<string, TTaskAttributeValue>;
