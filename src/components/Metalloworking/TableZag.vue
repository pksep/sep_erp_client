<template>
  <div v-if="props.characteristics">
    <tbody>
      <tr v-if="props.characteristics.length">
        <td>Д</td>
        <td>мм</td>
        <td>{{ props.characteristics.length }}</td>
      </tr>
      <tr v-if="props.characteristics?.width">
        <td>Ш</td>
        <td>мм</td>
        <td>{{ props.characteristics.width }}</td>
      </tr>
      <tr v-if="props.characteristics?.height">
        <td>В</td>
        <td>мм</td>
        <td>{{ props.characteristics.height }}</td>
      </tr>
      <tr v-if="props.characteristics?.wallThickness">
        <td>ТС</td>
        <td>мм</td>
        <td>{{ props.characteristics.wallThickness }}</td>
      </tr>
      <tr v-if="props.characteristics?.outsideDiameter">
        <td>НД</td>
        <td>мм</td>
        <td>{{ props.characteristics.outsideDiameter }}</td>
      </tr>
      <tr v-if="props.characteristics?.thickness">
        <td>Т</td>
        <td>мм</td>
        <td>{{ props.characteristics.thickness }}</td>
      </tr>
      <tr v-if="props.characteristics?.areaCrossSectional">
        <td>ПС</td>
        <td>м.кв</td>
        <td>{{ props.characteristics.areaCrossSectional }}</td>
      </tr>
    </tbody>
  </div>
  <p v-else class="center">-</p>
</template>

<script setup lang="ts">
import { ITableZagProps } from '@/components/Metalloworking/interfaces/interfaces';

const props = withDefaults(defineProps<ITableZagProps>(), {});
</script>

<style scoped>
td {
  padding: 3px;
}
</style>
