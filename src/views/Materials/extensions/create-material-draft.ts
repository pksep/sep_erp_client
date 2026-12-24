import type { IMaterialCreateDraft } from '../interfaces/interfaces';

/** Формирует начальные значения штатной карточки нового материала. */
export function createMaterialDraft(name = ''): IMaterialCreateDraft {
  return {
    name,
    deliveryTime: 0,
    costPrice: 0,
    mountUsed: '',
    min_remaining: '',
    description: '',
    id: null,
    documents: [],
    attention: false,
    responsible: null,
    rootParentId: 0,
    parentId: 0,
    providers: [],
    typeMaterial: null,
    unitsMeasurement: [{ unitTypeId: 1, convertRate: 1, isBase: true }],
    characteristics: null
  };
}
