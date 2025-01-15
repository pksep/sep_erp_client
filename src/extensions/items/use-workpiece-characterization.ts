export const useWorkpieceCharacterizationItems = entity => [
  {
    name: 'Материал заготовки',
    ez: 'шт',
    znach: entity.znach[0]
  },
  {
    name: 'Материал заготовки(Заменитель)',
    ez: 'шт',
    znach: entity.znach[1]
  },
  {
    name: 'Длина (Д)',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.length
  },
  {
    name: 'Ширина (Ш)',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.width
  },
  {
    name: 'Высота (В)',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.height
  },
  {
    name: 'Толщина стенки (ТС)',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.wallThickness
  },
  {
    name: 'Диаметр (НД)',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.outsideDiameter
  },
  {
    name: 'Толщина (Т)',
    ez: 'мм',
    znach: entity.state.workpiece_characterization.thickness
  },
  {
    name: 'Площадь сечения (ПС)',
    ez: 'м.кв',
    znach: entity.state.workpiece_characterization.areaCrossSectional
  },
  {
    name: 'Плотность (П)',
    ez: 'кг/м.куб',
    znach: entity.state.workpiece_characterization.density
  },
  {
    name: 'Расчетная масса заготовки',
    ez: 'кг',
    znach: entity.state.workpiece_characterization.mass
  },
  {
    name: 'Отходы',
    ez: 'кг',
    znach: entity.state.workpiece_characterization.trash
  }
];
