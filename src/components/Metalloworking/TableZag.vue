<template>
  <div
    v-if="props.characteristics"
    data-testid="TableZag-CharacteristicsContainer"
  >
    <tr v-if="props.characteristics.length" data-testid="TableZag-LengthRow">
      <td data-testid="TableZag-LengthLabel">Д</td>
      <td data-testid="TableZag-LengthUnit">мм</td>
      <td data-testid="TableZag-LengthValue">
        {{ props.characteristics.length }}
      </td>
    </tr>
    <tr v-if="props.characteristics?.width" data-testid="TableZag-WidthRow">
      <td data-testid="TableZag-WidthLabel">Ш</td>
      <td data-testid="TableZag-WidthUnit">мм</td>
      <td data-testid="TableZag-WidthValue">
        {{ props.characteristics.width }}
      </td>
    </tr>
    <tr v-if="props.characteristics?.height" data-testid="TableZag-HeightRow">
      <td data-testid="TableZag-HeightLabel">В</td>
      <td data-testid="TableZag-HeightUnit">мм</td>
      <td data-testid="TableZag-HeightValue">
        {{ props.characteristics.height }}
      </td>
    </tr>
    <tr
      v-if="props.characteristics?.wallThickness"
      data-testid="TableZag-WallThicknessRow"
    >
      <td data-testid="TableZag-WallThicknessLabel">ТС</td>
      <td data-testid="TableZag-WallThicknessUnit">мм</td>
      <td data-testid="TableZag-WallThicknessValue">
        {{ props.characteristics.wallThickness }}
      </td>
    </tr>
    <tr
      v-if="props.characteristics?.outsideDiameter"
      data-testid="TableZag-OutsideDiameterRow"
    >
      <td data-testid="TableZag-OutsideDiameterLabel">НД</td>
      <td data-testid="TableZag-OutsideDiameterUnit">мм</td>
      <td data-testid="TableZag-OutsideDiameterValue">
        {{ props.characteristics.outsideDiameter }}
      </td>
    </tr>
    <tr
      v-if="props.characteristics?.thickness"
      data-testid="TableZag-ThicknessRow"
    >
      <td data-testid="TableZag-ThicknessLabel">Т</td>
      <td data-testid="TableZag-ThicknessUnit">мм</td>
      <td data-testid="TableZag-ThicknessValue">
        {{ props.characteristics.thickness }}
      </td>
    </tr>
    <tr
      v-if="props.characteristics?.areaCrossSectional"
      data-testid="TableZag-AreaCrossSectionalRow"
    >
      <td data-testid="TableZag-AreaCrossSectionalLabel">ПС</td>
      <td data-testid="TableZag-AreaCrossSectionalUnit">м.кв</td>
      <td data-testid="TableZag-AreaCrossSectionalValue">
        {{ props.characteristics.areaCrossSectional }}
      </td>
    </tr>
  </div>
  <p v-else class="center" data-testid="TableZag-NoCharacteristics">-</p>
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
