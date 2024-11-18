const parentElement = (e: Event): HTMLElement => (e.target as HTMLElement).parentElement;

export const useAccessories = ({ entries, functions }) => [
  {
    name: 'Изделие',
    entries: entries.file.products,
    tableColumns: [
      { title: 'Обозначение', data: 'designation' },
      { title: 'Наименование', data: 'name' }
    ]
  },
  {
    name: 'Сборочная единица',
    entries: entries.file.cbeds,
    tableColumns: [
      { title: 'Обозначение', data: 'designation' },
      { title: 'Наименование', data: 'name' }
    ]
  },
  {
    name: 'Деталь',
    entries: entries.file.detals,
    tableColumns: [
      { title: 'Обозначение', data: 'designation' },
      { title: 'Наименование', data: 'name' }
    ],
    clickFn: (e: Event, detal: any): HTMLElement => functions.detals(parentElement(e), detal)
  },
  {
    name: 'Материал',
    entries: entries.file.materials,
    tableColumns: [{ title: 'Наименование', data: 'name' }],
    clickFn: (e: Event): HTMLElement => functions.tr(parentElement(e))
  },
  {
    name: 'Оборудование',
    entries: entries.file.equipments,
    tableColumns: [{ title: 'Наименование', data: 'name' }],
    clickFn: (e: Event, equipments: any): HTMLElement =>
      functions.equipments(parentElement(e), equipments)
  },
  {
    name: 'Поставщикик',
    entries: entries.file.providers,
    tableColumns: [{ title: 'Наименование', data: 'name' }],
    clickFn: (e: Event): HTMLElement => functions.providers(parentElement(e))
  },
  {
    name: 'Пользователи',
    entries: entries.file.users,
    tableColumns: [{ title: 'Инициалы', data: 'initial' }],
    clickFn: (e: Event): HTMLElement => functions.tr(parentElement(e))
  },
  {
    name: 'Инструменты и оснастка',
    entries: entries.file.instrument,
    tableColumns: [{ title: 'Инициалы', data: 'name' }],
    clickFn: (e: Event): HTMLElement => functions.tr(parentElement(e))
  },
  {
    name: 'Техника и Инвентарь',
    entries: entries.file.inventary,
    tableColumns: [{ title: 'Инициалы', data: 'name' }],
    clickFn: (e: Event) => functions.tr(parentElement(e))
  },
  {
    name: 'Задачи на отгрузку',
    entries: entries.file.shipments,
    tableColumns: [
      { title: 'Номер отгрузки', data: 'number_order' },
      { title: 'Дата отгрузки', data: 'date_shipments' }
    ],
    clickFn: (e: Event): HTMLElement => functions.tr(parentElement(e))
  },
  {
    name: 'Поставки',
    entries: entries.file.deliveries,
    tableColumns: [
      { title: 'Номер чека', data: 'number_check' },
      { title: 'Дата отгрузки', data: 'date_shipments' }
    ],
    clickFn: (e: Event): HTMLElement => functions.tr(parentElement(e))
  },
  {
    name: 'Задачи',
    entries: entries.file.issues,
    tableColumns: [{ title: 'Названия', data: 'name' }],
    clickFn: (e: Event): HTMLElement => functions.tr(parentElement(e))
  },
  {
    name: 'Накладная',
    entries: entries.file.waybills,
    tableColumns: [{ title: 'Названия', data: 'name' }],
    clickFn: (e: Event): HTMLElement => functions.tr(parentElement(e))
  },
  {
    name: 'Покупатели',
    entries: entries.file.buyers,
    tableColumns: [{ title: 'Названия', data: 'name' }],
    clickFn: (e: Event): HTMLElement => functions.tr(parentElement(e))
  }
];
