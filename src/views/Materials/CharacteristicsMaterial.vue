<template>
  <table class="table-yui-kit">
    <thead class="table-yui-kit__thead">
      <tr class="table-yui-kit__tr">
        <th class="table-yui-kit__th colored" width="42%">Наименование</th>
        <th class="table-yui-kit__th colored" width="22%">ЕИ</th>
        <th class="table-yui-kit__th colored" width="34%">Значение</th>
      </tr>
    </thead>
    <tbody class="table-yui-kit__tbody">
      <template v-for="(_, key) in state.typeCharacteristics" :key="key">
        <tr class="table-yui-kit__tr" v-if="isShowCharacteristics(key)">
          <td class="table-yui-kit__td">
            {{ characteristicLabels[key].name }}
          </td>
          <td class="table-yui-kit__td center">
            {{ characteristicLabels[key].unit }}
          </td>
          <td class="table-yui-kit__td">
            <YInputNumber
              size="small"
              class="input initial"
              min="0"
              v-model="state.obj[key].znach"
            />
          </td>
        </tr>
      </template>
    </tbody>
  </table>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue';
import { ICharacteristicTableProps } from './interfaces/interfaces';

const props = withDefaults(defineProps<ICharacteristicTableProps>(), {});

const obj = defineModel();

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

const state = reactive({
  typeCharacteristics: null,
  obj: defaultCharacteristics
});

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

const isShowCharacteristics = key => {
  const rootChars = state.typeCharacteristics?.[key]?.znach === 'permanent';
  const matChars = state.obj?.[key]?.used;

  if (rootChars || matChars || key === 'density') {
    state.obj[key].used = true;
  }

  return Boolean(rootChars || matChars);
};

watch([() => obj.value, () => props.typeCharacteristics], () => {
  if (props.typeCharacteristics) {
    state.typeCharacteristics = props.typeCharacteristics;
    if (!obj.value) {
      obj.value = Object.assign(state.obj, {});
    }
  }
});

onMounted(() => {
  if (!obj.value) {
    obj.value = state.obj;
  }
  if (props.typeCharacteristics) {
    state.typeCharacteristics = props.typeCharacteristics;
  } else {
    state.typeCharacteristics = obj.value;
    state.obj = Object.assign(state.obj, obj.value);
  }
});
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
        --background: var(--blue9);
        width: 100%;
        max-width: 160px;
      }
    }
  }
}
</style>
