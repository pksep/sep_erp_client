export const useSpecificationItems = ({ entity, functions }) => [
  {
    entities: entity.cbed,
    clickFn: (id: number) => functions.cbed(id),
    title: 'Сборочная единица (Тип Сб)'
  },
  {
    entities: entity.detal,
    title: 'Детали (Тип Д)',
    clickFn: (id: number) => functions.detal(id)
  },
  {
    entities: entity.pokDet,
    title: 'Стандартные или покупные детали (Тип ПД)',
    clickFn: (id: number) => functions.material(id)
  },
  {
    title: 'Расходные материалы (Тип РМ)',
    entities: entity.material,
    clickFn: (id: number) => functions.material(id)
  }
];
