<template>
  <table>
    <thead>
      <tr>
        <th width="220">Наименование</th>
        <th width="118">Еи</th>
        <th width="180">Значение</th>
      </tr>
    </thead>
    <tbody>
      <template v-for="(label, key) in characteristicLabels" :key="key">
        <tr v-if="isShowCharacteristics(key)">
          <td>{{ label.name }}</td>
          <td>{{ label.unit }}</td>
          <td>
            <YInputNumber min="0" v-model="obj[key].znach" />
          </td>
        </tr>
      </template>
    </tbody>
  </table>
</template>

<script setup>
import { computed, onMounted, reactive, watch } from 'vue';

const obj = defineModel();

const props = defineProps({
  typeCharacteristics: {
    typeCharacteristics: Object,
    required: true
  }
});

const state = reactive({
  typeCharacteristics: null
});

const isShowCharacteristics = key => {
  const rootChars = state.typeCharacteristics?.[key]?.znach === 'permanent';
  const matChars = obj.value?.[key]?.used;

  if (rootChars || matChars) {
    obj.value[key].used = true;
  }

  return Boolean(rootChars || matChars);
};

onMounted(() => {});

watch(
  () => props.typeCharacteristics,
  () => {
    console.log(props.typeCharacteristics);
    state.typeCharacteristics = props.typeCharacteristics;
    obj.value = defaultCharacteristics;
  }
);

onMounted(() => {
  state.typeCharacteristics = props.typeCharacteristics;

  console.log(obj.value);

  if (!obj.value) {
    obj.value = defaultCharacteristics;
  }
});

const defaultCharacteristics = {
  density: {
    used: false,
    edizmId: 9,
    znach: 0,
    shortName: 'kg/m3'
  },
  length: {
    used: false,
    edizmId: 6,
    znach: 0,
    shortName: 'mm'
  },
  width: {
    used: false,
    edizmId: 6,
    znach: 0,
    shortName: 'mm'
  },
  height: {
    used: false,
    edizmId: 6,
    znach: 0,
    shortName: 'mm'
  },
  wallThickness: {
    used: false,
    edizmId: 6,
    znach: 0,
    shortName: 'mm'
  },
  outsideDiameter: {
    used: false,
    edizmId: 6,
    znach: 0,
    shortName: 'mm'
  },
  thickness: {
    used: false,
    edizmId: 6,
    znach: 0,
    shortName: 'mm'
  },
  areaCrossSectional: {
    used: false,
    edizmId: 8,
    znach: 0,
    shortName: 'm2'
  }
};

const characteristicLabels = computed(() => ({
  length: { name: 'Длина (Д)', unit: 'мм (миллиметр)' },
  width: { name: 'Ширина (Ш)', unit: 'мм (миллиметр)' },
  height: { name: 'Высота (В)', unit: 'мм (миллиметр)' },
  wallThickness: { name: 'Толщина стенки (ТС)', unit: 'мм (миллиметр)' },
  outsideDiameter: { name: 'Наружный Диаметр (НД)', unit: 'мм (миллиметр)' },
  thickness: { name: 'Толщина (Т)', unit: 'мм (миллиметр)' },
  areaCrossSectional: { name: 'Площадь сечения (ПС)', unit: 'метр. кв.' },
  density: { name: 'Плотность (П)', unit: 'кг/м.куб.' }
}));
</script>
