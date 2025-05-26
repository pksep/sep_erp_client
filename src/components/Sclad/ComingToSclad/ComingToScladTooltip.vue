<template>
  <BaseTooltip class="coming-to-sclad-tooltip">
    <template #default="{ handleMouseDown, handleMouseLeave }">
      <slot :handle-mouse-down :handle-mouse-leave />
    </template>

    <template #hint>
      <table class="coming-to-sclad-tooltip__table">
        <thead class="coming-to-sclad-tooltip__head">
          <tr>
            <th class="coming-to-sclad-tooltip__th">
              {{ $t('comingToSclad.table.tooltips.table.headers.designation') }}
            </th>

            <th class="coming-to-sclad-tooltip__th">
              {{ $t('comingToSclad.table.tooltips.table.headers.name') }}
            </th>

            <th class="coming-to-sclad-tooltip__th">
              {{ $t('comingToSclad.table.tooltips.table.headers.um') }}
            </th>

            <th class="coming-to-sclad-tooltip__th">
              {{ $t('comingToSclad.table.tooltips.table.headers.count') }}
            </th>

            <th class="coming-to-sclad-tooltip__th">
              {{ $t('comingToSclad.table.tooltips.table.headers.note') }}
            </th>

            <th class="coming-to-sclad-tooltip__th">
              {{ $t('comingToSclad.table.tooltips.table.headers.sum') }}
            </th>
          </tr>
        </thead>

        <tbody class="coming-to-sclad-tooltip__body">
          <tr class="coming-to-sclad-tooltip__tr">
            <!-- Обозначение -->
            <td class="coming-to-sclad-tooltip__td">
              {{ item.designation }}
            </td>

            <!-- Наименование -->
            <td class="coming-to-sclad-tooltip__td">
              {{ item.name }}
            </td>

            <!-- ЕИ -->
            <td class="coming-to-sclad-tooltip__td">
              {{ item.kol }}
            </td>

            <!-- Кол-во -->
            <td class="coming-to-sclad-tooltip__td">
              {{ item.kol }}
            </td>

            <!-- Примечание -->
            <td class="coming-to-sclad-tooltip__td">
              {{ item.description || '-' }}
            </td>

            <!-- Сумма -->
            <td class="coming-to-sclad-tooltip__td">
              {{ item.kol }}
            </td>
          </tr>

          <tr class="coming-to-sclad-tooltip__tr">
            <!-- Общая сумма -->
            <td
              class="coming-to-sclad-tooltip__td coming-to-sclad-tooltip__td_total"
              colspan="6"
            >
              {{ $t('comingToSclad.table.tooltips.table.headers.totalSum') }}:
              {{ item.totalSum }}
            </td>
          </tr>
        </tbody>
      </table>
    </template>
  </BaseTooltip>
</template>

<script setup lang="ts">
import { IComingToScladTooltipProps } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import useTransate from '@/extensions/use-translate';
import BaseTooltip from '@/UI/Tooltip/BaseTooltip.vue';
import { computed } from 'vue';

defineOptions({
  name: 'ComingToScladTooltip'
});

const { $tt } = useTransate();

const item = computed(() => {
  const product = props.product[0];

  let unitsType = '';
  switch (product.units_type) {
    case 1:
      unitsType = $tt('unitDefignation.pcs');
      break;

    case 2:
      unitsType = $tt('unitDefignation.l');
      break;

    case 3:
      unitsType = $tt('unitDefignation.kg');
      break;

    case 4:
      unitsType = $tt('unitDefignation.m');
      break;

    case 5:
      unitsType = $tt('unitDefignation.m3');
      break;

    default:
      unitsType = $tt('unitDefignation.pcs');
      break;
  }

  const totalSum = product.kol ? product.kol * product.sum : 0;

  return {
    designation: product.art || '',
    name: product.name || '',
    unitsType,
    kol: product.kol || '',
    description: product?.description || '',
    sum: product.sum || 0,
    totalSum
  };
});

const props = defineProps<IComingToScladTooltipProps>();
</script>

<style scoped>
.coming-to-sclad-tooltip__table {
  max-width: 800px;
  border: none;
  border-collapse: separate;
  border-spacing: 0;
  border-radius: 10px;
  overflow: hidden;
  color: var(--white);
  font-size: 14px;
}

.coming-to-sclad-tooltip__head {
  background-color: #373d51;
}

.coming-to-sclad-tooltip__th {
  font-weight: 700;
}

.coming-to-sclad-tooltip__th,
.coming-to-sclad-tooltip__td {
  border: none;
  border-left: 0.5px solid var(--white);

  padding: 8px 11.5px;
  height: 40px;
}

.coming-to-sclad-tooltip__td_total {
  text-align: center;
  border-top: 0.5px solid var(--white);
}

.coming-to-sclad-tooltip__th:first-child,
.coming-to-sclad-tooltip__td:first-child {
  border-left: none;
}

.coming-to-sclad-tooltip__body {
  background-color: var(--black2);
}
</style>
