<template>
  <div class="tooltiptext" v-if="state.entity">
    <table>
      <thead>
        <tr>
          <th>Тип объекта</th>
          <th>Название операции</th>
          <th>Наименование</th>
          <th>Обозначение</th>
          <th>Инициалы</th>
          <th>Кол-во сделанных</th>
          <th>Дата выполнения</th>
        </tr>
      </thead>

      <tbody>
        <tr class="td-row">
          <td>
            {{
              state.entity?.typeIzd === ProductionOperationType.assembly
                ? 'СБ:'
                : 'Д'
            }}
          </td>
          <td>
            {{
              state.entity?.current?.name
                ? `${state.entity?.current?.name}. ${state.entity?.current?.full_name}`
                : '-'
            }}
          </td>
          <td>
            {{ state.entity?.entityName || '-' }}
          </td>
          <td>
            {{ state.entity?.entityDesignation || '-' }}
          </td>
          <td>
            {{ state.entity?.userName }}
          </td>
          <td>
            <span style="font-weight: bold"
              >{{ moreMinusNum(state.entity.kol) }}
            </span>
          </td>
          <td>{{ state.entity?.dateBuild || '-' }}</td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" />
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
