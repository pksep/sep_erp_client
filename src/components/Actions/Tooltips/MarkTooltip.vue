<template>
  <div
    class="tooltiptext"
    v-if="state.entity"
    data-testid="MarkTooltip-tooltiptext-container"
  >
    <table data-testid="MarkTooltip-table">
      <thead data-testid="MarkTooltip-thead">
        <tr data-testid="MarkTooltip-thead-row">
          <th data-testid="MarkTooltip-thead-row-typeIzd">Тип объекта</th>
          <th data-testid="MarkTooltip-thead-row-name">Название операции</th>
          <th data-testid="MarkTooltip-thead-row-entityName">Наименование</th>
          <th data-testid="MarkTooltip-thead-row-entityDesignation">
            Обозначение
          </th>
          <th data-testid="MarkTooltip-thead-row-userName">Инициалы</th>
          <th data-testid="MarkTooltip-thead-row-kol">Кол-во сделанных</th>
          <th data-testid="MarkTooltip-thead-row-dateBuild">Дата выполнения</th>
        </tr>
      </thead>

      <tbody data-testid="MarkTooltip-tbody">
        <tr class="td-row" data-testid="MarkTooltip-tbody-row">
          <td data-testid="MarkTooltip-tbody-row-typeIzd">
            {{
              state.entity?.typeIzd === ProductionOperationType.assembly
                ? 'СБ:'
                : 'Д'
            }}
          </td>
          <td data-testid="MarkTooltip-tbody-row-name">
            {{
              state.entity?.current?.name
                ? `${state.entity?.current?.name}. ${state.entity?.current?.full_name}`
                : '-'
            }}
          </td>
          <td data-testid="MarkTooltip-tbody-row-entityName">
            {{ state.entity?.entityName || '-' }}
          </td>
          <td data-testid="MarkTooltip-tbody-row-entityDesignation">
            {{ state.entity?.entityDesignation || '-' }}
          </td>
          <td data-testid="MarkTooltip-tbody-row-userName">
            {{ state.entity?.userName }}
          </td>
          <td data-testid="MarkTooltip-tbody-row-kol">
            <span style="font-weight: bold"
              >{{ moreMinusNum(state.entity.kol) }}
            </span>
          </td>
          <td data-testid="MarkTooltip-tbody-row-dateBuild">
            {{ state.entity?.dateBuild || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="MarkTooltip-loader" />
  </div>
</template>
<script setup lang="ts">
import {
  moreMinusNum,
  ProductionOperationType
} from '@sep-erp-server/zod-shared';
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { useMarkStore } from '@/stores/marks';
import { onMounted, reactive } from 'vue';
import { showMessage } from '@/utils';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const marksStore = useMarkStore();

const state = reactive({
  loader: false,
  entity: null
});

const getMarkInfo = async (markId: number): Promise<void | boolean> => {
  if (!markId) return false;
  try {
    state.loader = true;
    const entity = await marksStore.fetchOneMark(markId, true);
    if (!entity) {
      return showMessage(
        'Информация недоступна',
        'Отметка находится в архиве',
        'w'
      );
    }
    const mark = entity?.current?.marks.find(mark => mark.id === markId);

    state.entity = {
      ...entity,
      userName: mark.user?.login || '-',
      kol: mark.kol - mark.quantity_shipped
    };
    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;
  await getMarkInfo(props.entityId);
  state.loader = false;
});
</script>
