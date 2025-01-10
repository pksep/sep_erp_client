type specificationItemsType = {
  entities: any[];
  title: string;
};

export const useSpecificationItems = ({ entity }): specificationItemsType[] => [
  {
    entities: entity.cbed,
    title: 'Сборочная единица (Тип Сб)'
  },
  {
    entities: entity.detal,
    title: 'Детали (Тип Д)'
  },
  {
    entities: entity.pokDet,
    title: 'Стандартные или покупные детали (Тип ПД)'
  },
  {
    entities: entity.material,
    title: 'Расходные материалы (Тип РМ)'
  }
];
