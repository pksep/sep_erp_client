<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Тип сущности</th>
          <th>Обозначение сущности</th>
          <th>Количество операций</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>
            {{ state.entity?.type }}
          </td>
          <td>
            {{ state.entity?.designation }}
          </td>
          <td>
            {{ state.entity.operations.length || 'Нет операций' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { ITooltipProps } from '@/components/Actions/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { useTechProcess } from '@/stores/techprocess';
import { ActionObjTypeRuLang } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const techProcessStore = useTechProcess();

const state = reactive({
  loader: false,
  entity: null
});

const getTechProcessInfo = async (
  techProcessID: number
): Promise<void | boolean> => {
  if (!techProcessID) return false;
  try {
    state.loader = true;
    state.entity = await techProcessStore.fetchTechProcess(techProcessID);
    state.entity.type = state.entity?.detal
      ? ActionObjTypeRuLang.metaloworking
      : ActionObjTypeRuLang.ass;

    state.entity.designation = state.entity?.detal
      ? state.entity.detal.designation
      : state.entity.cbed.designation;
    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;
  await getTechProcessInfo(props.entityId);
  state.loader = false;
});
</script>
