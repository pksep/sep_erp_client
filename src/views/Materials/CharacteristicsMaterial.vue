<template>
  <YTableSimple class="table-yui-kit">
    <thead class="table-yui-kit__thead">
      <tr class="table-yui-kit__tr">
        <th class="table-yui-kit__th colored" width="42%">Наименование</th>
        <th class="table-yui-kit__th colored" width="22%">ЕИ</th>
        <th class="table-yui-kit__th colored" width="34%">Значение</th>
      </tr>
    </thead>
    <tbody class="table-yui-kit__tbody">
      <template v-for="key in Object.keys(characteristics)" :key="key">
        <tr
          v-if="shouldShowCharacteristic(key)"
          class="table-yui-kit__tr"
        >
          <td class="table-yui-kit__td">
            {{ characteristicLabels[key]?.name || '-' }}
          </td>
          <td class="table-yui-kit__td center">
            {{ characteristicLabels[key]?.unit || '-' }}
          </td>
          <td class="table-yui-kit__td">
            <YInputNumber
              v-model="characteristics[key].znach"
              class="input initial"
              size="small"
              :min="0"
            />
          </td>
        </tr>
      </template>
    </tbody>
  </YTableSimple>
</template>
<script setup lang="ts">
import { ICharacteristicTableProps } from './interfaces/interfaces';

const props = withDefaults(
  defineProps<{
    alwaysShowDensity?: boolean;
  }>(),
  {
    alwaysShowDensity: false
  }
);

const characteristics = defineModel<ICharacteristicTableProps>();

const shouldShowCharacteristic = (key: string): boolean => {
  if (characteristics.value?.[key]?.used) {
    return true;
  }

  return props.alwaysShowDensity && key === 'density';
};
const characteristicLabels = {
  length: { name: 'Длина (Д)', unit: 'мм (миллиметр)' },
  width: { name: 'Ширина (Ш)', unit: 'мм (миллиметр)' },
  height: { name: 'Высота (В)', unit: 'мм (миллиметр)' },
  wallThickness: { name: 'Толщина стенки (ТС)', unit: 'мм (миллиметр)' },
  outsideDiameter: { name: 'Наружный Диаметр (НД)', unit: 'мм (миллиметр)' },
  thickness: { name: 'Толщина (Т)', unit: 'мм (миллиметр)' },
  areaCrossSectional: { name: 'Площадь сечения (ПС)', unit: 'метр. кв.' },
  acrossFlats: { name: 'Размер под ключ (S)', unit: 'мм (миллиметр)' },
  massPerMeter: { name: 'Масса погонного метра (МПМ)', unit: 'кг/м' },
  density: { name: 'Плотность (П)', unit: 'кг/м.куб.' }
};
</script>
<style scoped>
table.table-yui-kit {
  overflow: hidden;
  & .table-yui-kit__tr {
    height: 40px;

    & .table-yui-kit__th {
      padding-block: 10px;
      font-size: 14px;
      font-weight: 700;
      line-height: 16.94px;
      color: #1d2433;
    }

    & td.table-yui-kit__td {
      padding: 3px 8px;
      text-align: left;

      &.center {
        text-align: center;
      }

      & .input {
        --background: var(--primary-hover-light-color);
        width: 100%;
        max-width: 160px;
      }
    }
  }
}
</style>
