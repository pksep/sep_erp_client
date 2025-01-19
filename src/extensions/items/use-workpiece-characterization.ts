export const useWorkpieceCharacterizationItems = entity => [
  {
    name: 'Материал заготовки',
    ez: 'шт',
    key: 'matZag',
    znach: entity.znach[0],
    disabled: true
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
    znach: entity.state.workpiece_characterization['length'],
    show: false
  },
  {
    name: 'Ширина (Ш)',
    key: 'width',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.width,
    show: false
  },
  {
    name: 'Высота (В)',
    key: 'height',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.height,
    show: false
  },
  {
    name: 'Толщина стенки (ТС)',
    key: 'wallThickness',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.wallThickness,
    show: false
  },
  {
    name: 'Диаметр (НД)',
    key: 'outsideDiameter',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.outsideDiameter,
    show: false
  },
  {
    name: 'Толщина (Т)',
    key: 'thickness',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.thickness,
    show: false
  },
  {
    name: 'Площадь сечения (ПС)',
    key: 'areaCrossSectional',
    ez: 'м.кв',
    znach: entity.state.workpiece_characterization.areaCrossSectional,
    show: false
  },
  {
    name: 'Плотность (П)',
    key: 'density',
    ez: 'кг/м.куб',
    znach: entity.state.workpiece_characterization.density,
    show: false
  },
  {
    name: 'Расчетная масса заготовки',
    ez: 'кг',
    key: 'mass',
    znach: entity.state.workpiece_characterization.mass,
    disabled: true
  },
  {
    name: 'Отходы',
    key: 'trash',
    ez: 'кг',
    znach: entity.state.workpiece_characterization.trash,
    disabled: true
  }
];
