export const useSpecificationItems = ({ entity }) => [
  {
    entities: entity.cbed,
    title: 'Сборочная единица (Тип Сб)'
  },
  {
    entities: entity.detal,
    title: 'Детали (Тип Д)',
  },
  {
    entities: entity.pokDet,
    title: 'Стандартные или покупные детали (Тип ПД)',
  },
  {
    title: 'Расходные материалы (Тип РМ)',
    entities: entity.material,
  }
];
