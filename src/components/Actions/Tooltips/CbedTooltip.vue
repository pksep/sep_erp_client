<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Наименование</th>
          <th>Обозначение</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>
            {{ state.entity.name }}
          </td>
          <td>
            {{ state.entity.designation || '-' }}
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
import { useCbedStore } from '@/stores/cbed';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const cbedStore = useCbedStore();

const state = reactive({
  loader: false,
  entity: null
});

const getCbedInfo = async (cbedId: number): Promise<void | boolean> => {
  if (!cbedId) return false;
  try {
    state.loader = true;
    state.entity = await cbedStore.getOneCbEdById({ id: cbedId });

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getCbedInfo(props.entityId);
  state.loader = false;
});
</script>
