<template>
  <BaseTooltip class="coming-to-sclad-tooltip">
    <template
      #default="{ handleMouseDown, handleMouseLeave, handleMouseEnter }"
    >
      <slot :handle-mouse-down :handle-mouse-leave :handle-mouse-enter />
    </template>

    <template #hint>
      <table class="coming-to-sclad-tooltip__table">
        <thead class="coming-to-sclad-tooltip__head">
          <tr class="coming-to-sclad-tooltip__tr">
            <th class="coming-to-sclad-tooltip__th">
              {{ $t('comingToSclad.table.tooltips.table.headers.designation') }}
            </th>

            <th class="coming-to-sclad-tooltip__th">
              {{ $t('comingToSclad.table.tooltips.table.headers.name') }}
            </th>

            <th
              v-if="isProvider || isAssemble"
              class="coming-to-sclad-tooltip__th"
            >
              {{ $t('comingToSclad.table.tooltips.table.headers.type') }}
            </th>

            <th v-if="isProvider" class="coming-to-sclad-tooltip__th">
              {{ $t('comingToSclad.table.tooltips.table.headers.um') }}
            </th>

            <th class="coming-to-sclad-tooltip__th">
              {{ $t('comingToSclad.table.tooltips.table.headers.count') }}
            </th>

            <th v-if="isProvider" class="coming-to-sclad-tooltip__th">
              {{ $t('comingToSclad.table.tooltips.table.headers.note') }}
            </th>

            <th v-if="isProvider" class="coming-to-sclad-tooltip__th">
              {{ $t('comingToSclad.table.tooltips.table.headers.sum') }}
            </th>
          </tr>
        </thead>

        <tbody class="coming-to-sclad-tooltip__body">
          <tr
            v-for="(item, idx) in items.products"
            :key="idx"
            class="coming-to-sclad-tooltip__tr"
          >
            <!-- Обозначение -->
            <td class="coming-to-sclad-tooltip__td">
              {{ item.designation || '-' }}
            </td>

            <!-- Наименование -->
            <td class="coming-to-sclad-tooltip__td">
              {{ item.name }}
            </td>

            <!-- Тип -->
            <td
              v-if="isProvider || isAssemble"
              class="coming-to-sclad-tooltip__td"
            >
              <YBadges
                class="coming-to-sclad-tooltip__badges"
                type="contrast-blue"
                disabled
                :text="
                  $t(
                    isAssemble
                      ? `entityType.${item.entity_type}`
                      : `recources.${item.entity_type}`
                  )
                "
              />
            </td>

            <!-- ЕИ -->
            <td v-if="isProvider" class="coming-to-sclad-tooltip__td">
              {{
                item?.ez.short_name
                  ? $t(`unitDefignation.${item.ez.short_name}`)
                  : 'шт'
              }}
            </td>

            <!-- Кол-во -->
            <td
              class="coming-to-sclad-tooltip__td coming-to-sclad-tooltip__td_center coming-to-sclad-tooltip__td_kol"
            >
              {{ item.kol }}
            </td>

            <!-- Примечание -->
            <td v-if="isProvider" class="coming-to-sclad-tooltip__td">
              {{ item.description || '-' }}
            </td>

            <!-- Сумма -->
            <td
              v-if="isProvider"
              class="coming-to-sclad-tooltip__td coming-to-sclad-tooltip__td_sum coming-to-sclad-tooltip__td_center"
            >
              {{ item.sum }}
            </td>
          </tr>

          <tr
            v-if="isProvider"
            class="coming-to-sclad-tooltip__tr coming-to-sclad-tooltip__tr_total"
          >
            <!-- Общая сумма -->
            <td
              class="coming-to-sclad-tooltip__td coming-to-sclad-tooltip__td_total"
              colspan="7"
            >
              {{ $t('comingToSclad.table.tooltips.table.headers.totalSum') }}:
              {{ items.totalSum }}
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
import { WaybilTypeComingEnums } from '@sep-erp-server/zod-shared';
import { computed } from 'vue';

defineOptions({
  name: 'ComingToScladTooltip'
});

const { $tt } = useTransate();

const items = computed(() => {
  const result = {
    totalSum: 0,
    products: props.product.map(product => {
      let unitsType = '';
      switch (product.ez_id) {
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

      const totalSum = product.quantity ? product.quantity * product.sum : 0;

      const designation =
        product?.cbed?.designation ||
        product?.product?.designation ||
        product?.detal?.designation ||
        '-';
      const name =
        product?.cbed?.name ||
        product?.product?.name ||
        product?.material?.name ||
        product?.detal?.name ||
        product?.equipment?.name ||
        product?.instrument?.name ||
        product?.inventary?.name ||
        product?.tools?.name ||
        '-';

      return {
        ...product,
        designation,
        name,
        unitsType,
        kol: product.quantity || '',
        description: product?.description || '',
        sum: product.sum || 0,
        totalSum
      };
    })
  };

  result.totalSum = result.products.reduce(
    (acc, item) => acc + item.totalSum,
    0
  );

  return result;
});

const isProvider = computed<boolean>(
  () => props.type === WaybilTypeComingEnums.provider
);
const isAssemble = computed<boolean>(
  () => props.type === WaybilTypeComingEnums.cbed
);

const props = defineProps<IComingToScladTooltipProps>();
</script>

<style scoped>
.coming-to-sclad-tooltip__table {
  position: relative;
  max-width: 800px;
  border: none;
  border-collapse: separate;
  border-spacing: 0;
  color: var(--white);
  font-size: 14px;
}

.coming-to-sclad-tooltip__head {
  position: sticky;
  top: 0;
  z-index: 1;
}

.coming-to-sclad-tooltip__th {
  font-weight: 700;
  background-color: #373d51;
}

.coming-to-sclad-tooltip__th,
.coming-to-sclad-tooltip__td {
  border: none;
  border-left: 0.5px solid var(--white);
  padding: 8px 11.5px;
  height: 40px;
}

.coming-to-sclad-tooltip__td {
  background-color: var(--black2);
  border-bottom: 0.5px solid var(--white);
}

.coming-to-sclad-tooltip__body:has(.coming-to-sclad-tooltip__tr_total)
  .coming-to-sclad-tooltip__tr:nth-last-child(2)
  .coming-to-sclad-tooltip__td,
.coming-to-sclad-tooltip__tr:last-child .coming-to-sclad-tooltip__td {
  border-bottom: none;
}

.coming-to-sclad-tooltip__tr_total .coming-to-sclad-tooltip__td {
  border-top: 0.5px solid var(--white);
}

.coming-to-sclad-tooltip__tr_total {
  position: sticky;
  bottom: 0;
  z-index: 1;
}
.coming-to-sclad-tooltip__td_sum {
  white-space: nowrap;
}

.coming-to-sclad-tooltip__td_total {
  text-align: center;
  background-color: var(--black2);
}

.coming-to-sclad-tooltip__th:first-child,
.coming-to-sclad-tooltip__td:first-child {
  border-left: none;
}

.coming-to-sclad-tooltip__td_center {
  text-align: center;
}

.coming-to-sclad-tooltip__td_kol {
  width: 80px;
}
</style>
