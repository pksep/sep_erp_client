const parentElement = e => (e.target as HTMLElement).parentElement;

export const accessories = ({ props, functions }) => [
  {
    name: 'Изделие',
    props: props.file.products,
    tableColumns: [
      { title: 'Обозначение', data: 'designation' },
      { title: 'Наименование', data: 'name' }
    ]
  },
  {
    name: 'Сборочная единица',
    props: props.file.cbeds,
    tableColumns: [
      { title: 'Обозначение', data: 'designation' },
      { title: 'Наименование', data: 'name' }
    ]
  },
  {
    name: 'Деталь',
    props: props.file.detals,
    tableColumns: [
      { title: 'Артикул', data: 'designation' },
      { title: 'Наименование', data: 'name' }
    ],
    clickFn: (e, detal) => functions.detals(parentElement(e), detal)
  },
  {
    name: 'Материал',
    props: props.file.materials,
    tableColumns: [{ title: 'Наименование', data: 'name' }],
    clickFn: e => functions.tr(parentElement(e))
  },
  {
    name: 'Оборудование',
    props: props.file.equipments,
    tableColumns: [{ title: 'Наименование', data: 'name' }],
    clickFn: (e, equipments) =>
      functions.equipments(parentElement(e), equipments)
  },
  {
    name: 'Поставщикик',
    props: props.file.providers,
    tableColumns: [{ title: 'Наименование', data: 'name' }],
    clickFn: functions.providers
  },
  {
    name: 'Пользователи',
    props: props.file.users,
    tableColumns: [{ title: 'Инициалы', data: 'initial' }],
    clickFn: e => functions.tr(parentElement(e))
  },
  {
    name: 'Инструменты и оснастка',
    props: props.file.instrument,
    tableColumns: [{ title: 'Инициалы', data: 'name' }],
    clickFn: e => functions.tr(parentElement(e))
  },
  {
    name: 'Техника и Инвентарь',
    props: props.file.inventary,
    tableColumns: [{ title: 'Инициалы', data: 'name' }],
    clickFn: e => functions.tr(parentElement(e))
  },
  {
    name: 'Задачи на отгрузку',
    props: props.file.shipments,
    tableColumns: [
      { title: 'Номер отгрузки', data: 'number_order' },
      { title: 'Дата отгрузки', data: 'date_shipments' }
    ],
    clickFn: e => functions.tr(parentElement(e))
  },
  {
    name: 'Поставки',
    props: props.file.deliveries,
    tableColumns: [
      { title: 'Номер чека', data: 'number_check' },
      { title: 'Дата отгрузки', data: 'date_shipments' }
    ],
    clickFn: e => functions.tr(parentElement(e))
  },
  {
    name: 'Задачи',
    props: props.file.issues,
    tableColumns: [{ title: 'Названия', data: 'name' }],
    clickFn: e => functions.tr(parentElement(e))
  },
  {
    name: 'Накладная',
    props: props.file.waybills,
    tableColumns: [{ title: 'Названия', data: 'name' }],
    clickFn: e => functions.tr(parentElement(e))
  },
  {
    name: 'Покупатели',
    props: props.file.buyers,
    tableColumns: [{ title: 'Названия', data: 'name' }],
    clickFn: e => functions.tr(parentElement(e))
  }
];
