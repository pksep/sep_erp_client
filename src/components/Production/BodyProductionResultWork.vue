<template>
  <div class="body-production-result-work">
    <YCalendar
      is-range
      :range
      class="body-production-result-work__calendar"
      @change="handleChange"
    />

    <div class="body-production-result-work__table-wrapper">
      <YSwitch
        class="body-production-result-work__switch"
        :items="switchTypes"
        @change="unmountSwitch"
      />

      <TableProductionResultWork
        class="body-production-result-work__table"
        :items="stateTable.items"
      />
    </div>

    <YButton class="body-production-result-work__button" size="small">
      <template #left-icon>
        <YIcon
          class="body-production-result-work__icon"
          name="printer"
          width="16"
          height="16"
        />
      </template>

      <template #default> Печать </template>
    </YButton>

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import useTableProductionResultWork from '@/components/Production/extensions/use-table-production-result-work';
import TableProductionResultWork from '@/components/Production/TableProductionResultWork.vue';
import { reactive } from 'vue';

defineOptions({
  name: 'BodyProductionResultWork'
});

const {
  unmountSwitch,
  switchTypes,
  range,
  handleChange,
  state: stateTable
} = useTableProductionResultWork({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const state = reactive<{
  loader: boolean;
}>({
  loader: false
});
</script>

<style scoped>
.body-production-result-work,
.body-production-result-work__table-wrapper {
  display: flex;
  flex-direction: column;
}

.body-production-result-work {
  gap: 15px;
}

:deep(.body-production-result-work__calendar button button) {
  padding: 0;
  min-height: auto;
}

.body-production-result-work__table-wrapper {
  gap: 10px;
}

.body-production-result-work .body-production-result-work__switch {
  background-color: var(--blue15);
  align-self: flex-start;
}

.body-production-result-work__table {
  max-height: calc(100vh - 552px);
}

.body-production-result-work__button {
  align-self: flex-end;
}

.body-production-result-work__icon {
}
</style>
