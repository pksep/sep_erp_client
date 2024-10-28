export const useSpecificationItems = ({ entity, functions }) => [
  {
    props: entity.cbed,
    clickFn: (id: number) => functions.cbed(id),
    title: 'Сборочные Единицы (Тип СБ)'
  },
  {
    props: entity.detal,
    title: 'Детали (Тип Д)',
    clickFn: (id: number) => functions.detal(id)
  },
  {
    props: entity.pokDet,
    title: 'Стандартные или покупные детали (Тип ПД)',
    clickFn: (id: number) => functions.material(id)
  },
  {
    title: 'Расходные материалы (Тип РМ)',
    props: entity.material,
    clickFn: (id: number) => functions.material(id)
  }
];
