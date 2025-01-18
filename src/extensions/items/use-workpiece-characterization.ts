export const useWorkpieceCharacterizationItems = entity => [
  {
    name: 'Материал заготовки',
    ez: 'шт',
    znach: entity.znach[0],
    disabled: true
  },
  {
    name: 'Материал заготовки(Заменитель)',
    ez: 'шт',
    znach: entity.znach[1],
    disabled: true
  },
  {
    name: 'Длина (Д)',
    key: 'length',
    ez: 'мм',
    znach: entity.state.workpiece_characterization['length']
  },
  {
    name: 'Ширина (Ш)',
    key: 'width',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.width
  },
  {
    name: 'Высота (В)',
    key: 'height',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.height
  },
  {
    name: 'Толщина стенки (ТС)',
    key: 'wallThickness',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.wallThickness
  },
  {
    name: 'Диаметр (НД)',
    key: 'outsideDiameter',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.outsideDiameter
  },
  {
    name: 'Толщина (Т)',
    key: 'thickness',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.thickness
  },
  {
    name: 'Площадь сечения (ПС)',
    key: 'areaCrossSectional',
    ez: 'м.кв',
    znach: entity.state.workpiece_characterization.areaCrossSectional
  },
  {
    name: 'Плотность (П)',
    key: 'density',
    ez: 'кг/м.куб',
    znach: entity.state.workpiece_characterization.density
  },
  {
    name: 'Расчетная масса заготовки',
    ez: 'кг',
    znach: entity.state.workpiece_characterization.mass,
    disabled: true
  },
  {
    name: 'Отходы',
    ez: 'кг',
    znach: entity.state.workpiece_characterization.trash,
    disabled: true
  }
];
