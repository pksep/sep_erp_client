import { IParentItems } from '@/UI/interfaces/parent-filter';

/**
 * Возвращает массив сущностей обрезанных из query
 * @param value
 * @returns
 */
const parseInitialParentIds = (value: string): IParentItems[] => {
  const raw = value;
  if (!raw) return [];
  try {
    return JSON.parse(raw) as IParentItems[];
  } catch {
    return [];
  }
};

export default parseInitialParentIds;
