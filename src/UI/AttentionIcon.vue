<template>
  <span
    class="warning-block"
    :data-testid="`${props.dataTestid}-Tbody-Attention`"
  >
    <YIcon
      name="alert-triangle"
      width="20"
      height="20"
      :data-testid="`${props.dataTestid}-Attention-Icon`"
    />
  </span>
</template>

<script lang="ts" setup>
import type { IDataTestidProp } from '@/utils/types/types';

const props = withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'Attention'
});
</script>

<style scoped>
.warning-block {
  float: right;
  color: #ffb833;
  margin: -2px 2px;
  height: 20px;
  vertical-align: middle;

  &.small {
    margin-top: 1px;
  }

  &:hover {
    color: #ffb833;
  }
}
</style>

