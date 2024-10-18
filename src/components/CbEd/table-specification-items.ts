export const useSpecificationTableItems = ({ props, functions }) => [
  {
    props: props.listCbed,
    clickFn: (id: number) => functions.cbed(id),
    title: 'Сборочные Единицы (Тип СБ)'
  },
  {
    props: props.listDetal,
    title: 'Детали (Тип Д)',
    clickFn: (id: number) => functions.detal(id)
  },
  {
    props: props.listpokDet,
    title: 'Стандартные или покупные детали (Тип ПД)',
    clickFn: (id: number) => functions.material(id)
  },
  {
    title: 'Расходные материалы (Тип РМ)',
    props: props.materialList,
    clickFn: (id: number) => functions.material(id)
  }
];
