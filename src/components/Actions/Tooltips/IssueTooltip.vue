<template>
  <div class="tooltiptext">
    <table>
      <thead>
        <tr>
          <th>Наименование</th>
          <th>Норма времени</th>
          <th>Статус</th>
        </tr>
      </thead>

      <tbody v-if="state.entity">
        <tr class="td-row">
          <td>{{ state.entity.name }}</td>
          <td>
            {{ state.entity?.normTime || '-' }}
          </td>
          <td>
            {{ state.entity?.status || '-' }}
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
import { useIssueStore } from '@/stores/issue';

const props = withDefaults(defineProps<ITooltipProps>(), {});

const issueStore = useIssueStore();

const state = reactive({
  loader: false,
  entity: null
});

const getIssueInfo = async (issueId: number): Promise<void | boolean> => {
  if (!issueId) return false;
  try {
    state.loader = true;
    state.entity = await issueStore.getOneIssue(issueId);

    state.loader = false;
  } catch (e) {
    console.error(e);
  }
};

onMounted(async () => {
  state.loader = true;

  await getIssueInfo(props.entityId);
  state.loader = false;
});
</script>
