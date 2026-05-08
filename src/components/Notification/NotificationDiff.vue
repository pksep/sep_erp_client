<template>
  <div class="diff">
    <div v-for="(change, i) in changes" :key="i" class="diff-block">
      <div class="diff-block__label">{{ change.label }}:</div>

      <div v-for="(item, j) in change.items" :key="j" class="diff-item">
        <div class="diff-row">
          <span
            v-if="item.label && item.label !== change.label"
            class="diff-row__label"
          >
            {{ item.label }}:
          </span>

          <template v-if="item.type === 'update'">
            <span v-if="item.before" class="diff-value--before">{{
              item.before
            }}</span>
            <span v-if="item.before && item.after" class="diff-arrow">→</span>
            <span v-if="item.after" class="diff-value--after">{{
              item.after
            }}</span>
          </template>

          <template v-else-if="item.type === 'add'">
            <span class="diff-value--after">{{ item.after }}</span>
          </template>

          <template v-else-if="item.type === 'remove'">
            <span class="diff-value--before">{{ item.before }}</span>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
type DiffValue = {
  type: 'update' | 'add' | 'remove';
  label?: string;
  groupLabel?: string;
  before?: string;
  after?: string;
};

type ChangeBlock = {
  type: 'update' | 'add' | 'remove';
  label: string;
  items: DiffValue[];
};

defineProps<{
  changes: ChangeBlock[];
}>();
</script>

<style scoped>
.diff {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.diff-block {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.diff-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
}

.diff-row > * {
  min-width: 0;
}

.diff-row__label {
  padding-right: 6px;
}

.diff-value--before,
.diff-value--after {
  padding: 2px 5px;
  border-radius: 5px;
  color: var(--color-text);
}

.diff-value--before {
  background: #f5f5f5;
}

.diff-value--after {
  background: #d8f2da;
}

.diff-arrow {
  flex-shrink: 0;
}
</style>
