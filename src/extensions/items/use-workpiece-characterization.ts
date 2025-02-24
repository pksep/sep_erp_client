export const useWorkpieceCharacterizationItems = entity => [
  {
    name: 'Материал заготовки',
    ez: 'шт',
    key: 'matZag',
    znach: entity.znach[0],
    disabled: true,
    isCharacteristic: true
  },
  {
    name: 'Материал заготовки(Заменитель)',
    ez: 'шт',
    key: 'matZagZam',
    znach: entity.znach[1],
    disabled: true
  },
  {
    name: 'Длина (Д)',
    key: 'length',
    ez: 'мм',
    znach: entity.state['length'],
    show: false,
    permanentDisable: true
  },
  {
    name: 'Ширина (Ш)',
    key: 'width',
    ez: 'мм',
    znach: entity.state.width,
    show: false,
    permanentDisable: true
  },
  {
    name: 'Высота (В)',
    key: 'height',
    ez: 'мм',
    znach: entity.state.height,
    show: false,
    permanentDisable: true
  },
  {
    name: 'Толщина стенки (ТС)',
    key: 'wallThickness',
    ez: 'мм',
    znach: entity.state.wallThickness,
    show: false,
    permanentDisable: true
  },
  {
    name: 'Диаметр (НД)',
    key: 'outsideDiameter',
    ez: 'мм',
    permanentDisable: true,
    znach: entity.state.outsideDiameter,
    show: false
  },
  {
    name: 'Толщина (Т)',
    key: 'thickness',
    ez: 'мм',
    znach: entity.state.thickness,
    permanentDisable: true,
    show: false
  },
  {
    name: 'Площадь сечения (ПС)',
    key: 'areaCrossSectional',
    ez: 'м.кв',
    znach: entity.state.areaCrossSectional,
    permanentDisable: true,
    show: false
  },
  {
    name: 'Плотность (П)',
    key: 'density',
    ez: 'кг/м.куб',
    znach: entity.state.density,
    permanentDisable: true,
    show: false
  },
  {
    name: 'Расчетная масса заготовки',
    ez: 'кг',
    key: 'mass',
    znach: entity.state.mass,
    notEditable: true,
    disabled: true
  },
  {
    name: 'Отходы',
    key: 'trash',
    ez: 'кг',
    znach: entity.state.trash,
    notEditable: true,
    disabled: true
  }
];
