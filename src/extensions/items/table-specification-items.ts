type specificationItemsType = {
  entities: any[];
  title: string;
};

const multiplyEntity = (entities: any[], kol: number): any[] => {
  return (
    entities?.map(entity => ({
      ...entity,
      quantity: entity.quantity * kol
    })) || []
  );
};

export const useSpecificationItems = ({
  entity,
  kol = 1
}): specificationItemsType[] => {
  return [
    {
      entities: multiplyEntity(entity.cbed, kol),
      title: 'Сборочная единица (Тип Сб)'
    },
    {
      entities: multiplyEntity(entity.detal, kol),
      title: 'Детали (Тип Д)'
    },
    {
      entities: multiplyEntity(entity.pokDet, kol),
      title: 'Стандартные или покупные детали (Тип ПД)'
    },
    {
      entities: multiplyEntity(entity.material, kol),
      title: 'Расходные материалы (Тип РМ)'
    }
  ];
};
