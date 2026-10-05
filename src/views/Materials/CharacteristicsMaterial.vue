<template>
  <YTable class="table-yui-kit">
    <template #head>
      <YHeadTableRow class="table-yui-kit__tr">
        <YTableTh
          class="table-yui-kit__th colored"
          data-tour-id="CharacteristicsMaterial-Column-Naimenovanie-1"
          width="42%"
        >
          Наименование
        </YTableTh>
        <YTableTh
          class="table-yui-kit__th colored"
          data-tour-id="CharacteristicsMaterial-Column-Ei-2"
          width="22%"
        >
          ЕИ
        </YTableTh>
        <YTableTh
          class="table-yui-kit__th colored"
          data-tour-id="CharacteristicsMaterial-Column-Znachenie-3"
          width="34%"
        >
          Значение
        </YTableTh>
      </YHeadTableRow>
    </template>
    <template #body>
      <template v-for="key in Object.keys(characteristics)" :key="key">
        <YTableRow
          v-if="shouldShowCharacteristic(key)"
          class="table-yui-kit__tr"
        >
          <YTableTd class="table-yui-kit__td">
            {{ characteristicLabels[key]?.name || '-' }}
          </YTableTd>
          <YTableTd class="table-yui-kit__td center">
            {{ characteristicLabels[key]?.unit || '-' }}
          </YTableTd>
          <YTableTd class="table-yui-kit__td">
            <YInputNumber
              v-model="characteristics[key].znach"
              class="input minor"
              size="small"
              :min="0"
            />
          </YTableTd>
        </YTableRow>
      </template>
    </template>
  </YTable>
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
.table-yui-kit__th {
  height: 40px;
}

td.table-yui-kit__td {
  height: 40px;
}
</style>
