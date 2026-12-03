<template>
  <span class="workload-day-cell">
    <span v-if="chains?.length" class="workload-day-cell__chains">
      <span
        v-for="(chain, index) in chains"
        :key="index"
        class="workload-day-chain"
      >
        <svg
          aria-hidden="true"
          fill="none"
          height="16"
          viewBox="0 0 24 24"
          width="16"
        >
          <g stroke="currentColor" stroke-width="1.5">
            <path d="M7 7V19.5H13M7 12.5H13" stroke-linejoin="round" />
            <path
              d="M4.5 2H9.5C10.3284 2 11 2.67157 11 3.5V5.5C11 6.32843 10.3284 7 9.5 7H4.5C3.67157 7 3 6.32843 3 5.5V3.5C3 2.67157 3.67157 2 4.5 2Z"
            />
            <path
              d="M14.5 10H19.5C20.3284 10 21 10.6716 21 11.5V13.5C21 14.3284 20.3284 15 19.5 15H14.5C13.6716 15 13 14.3284 13 13.5V11.5C13 10.6716 13.6716 10 14.5 10Z"
            />
            <path
              d="M14.5 17H19.5C20.3284 17 21 17.6716 21 18.5V20.5C21 21.3284 20.3284 22 19.5 22H14.5C13.6716 22 13 21.3284 13 20.5V18.5C13 17.6716 13.6716 17 14.5 17Z"
            />
          </g>
        </svg>
        {{ chain.start }}-{{ chain.end }}
      </span>
    </span>
    <span class="workload-day-cell__values"><slot /></span>
  </span>
</template>

<script setup lang="ts">
import type { IWorkloadChain } from '@/api/interface/workload-calendar-response.interface';

defineProps<{ chains?: IWorkloadChain[] }>();
</script>

<style scoped>
/* Равные области сверху и снизу удерживают показатели в центре всей ячейки. */
.workload-day-cell {
  display: grid;
  height: 100%;
  grid-template-rows: 1fr auto 1fr;
  text-align: center;
  white-space: nowrap;
}

.workload-day-cell__chains {
  grid-row: 1;
  align-self: start;
  display: grid;
  justify-items: center;
  gap: 4px;
  padding-bottom: 4px;
}

.workload-day-cell__values {
  grid-row: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.workload-day-chain {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 12px;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.workload-day-chain svg {
  flex: none;
  color: var(--text-link, #407bff);
}
</style>
