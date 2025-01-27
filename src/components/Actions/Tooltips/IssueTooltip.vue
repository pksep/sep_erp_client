<template>
  <div class="tooltiptext" data-testid="IssueTooltip-tooltiptext-container">
    <table data-testid="IssueTooltip-table">
      <thead data-testid="IssueTooltip-thead">
        <tr data-testid="IssueTooltip-thead-row">
          <th data-testid="IssueTooltip-thead-row-name">Наименование</th>
          <th data-testid="IssueTooltip-thead-row-normTime">Норма времени</th>
          <th data-testid="IssueTooltip-thead-row-status">Статус</th>
        </tr>
      </thead>

      <tbody v-if="state.entity" data-testid="IssueTooltip-tbody">
        <tr class="td-row" data-testid="IssueTooltip-tbody-row">
          <td data-testid="IssueTooltip-tbody-row-name">
            {{ state.entity.name }}
          </td>
          <td data-testid="IssueTooltip-tbody-row-normTime">
            {{ state.entity?.normTime || '-' }}
          </td>
          <td data-testid="IssueTooltip-tbody-row-status">
            {{ state.entity?.status || '-' }}
          </td>
        </tr>
      </tbody>
    </table>
    <Loader v-if="state.loader" data-testid="IssueTooltip-loader" />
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
