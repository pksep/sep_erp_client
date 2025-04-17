import { specificationItemsType } from '@/extensions/interface/interface';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

const multiplyEntity = (entities: any[], kol: number): any[] => {
  return (
    entities?.map(entity => ({
      ...entity,
      quantity: entity.quantity * kol
    })) || []
  );
};

const sortEntity = (entities: any[]) =>
  entities.sort((a, b) => Number(a?.order) - Number(b?.order));

export const useSpecificationItems = ({
  entity,
  kol = 1,
  is = ActionEntityTypes.cbed
}): specificationItemsType[] => {
  if (is === ActionEntityTypes.detal) {
    return [
      {
        entities: sortEntity(multiplyEntity(entity.material, kol)),
        title: 'Расходные материалы (Тип РМ)'
      }
    ];
  }

  return [
    {
      entities: sortEntity(multiplyEntity(entity.cbed, kol)),
      title: 'Сборочная единица (Тип Сб)'
    },
    {
      entities: sortEntity(multiplyEntity(entity.detal, kol)),
      title: 'Детали (Тип Д)'
    },
    {
      entities: sortEntity(multiplyEntity(entity.pokDet, kol)),
      title: 'Стандартные или покупные детали (Тип ПД)'
    },
    {
      entities: sortEntity(multiplyEntity(entity.material, kol)),
      title: 'Расходные материалы (Тип РМ)'
    }
  ];
};
