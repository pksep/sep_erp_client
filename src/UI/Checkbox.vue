<template>
  <div class="button r button-3">
    <input
      type="checkbox"
      class="checkbox"
      @change="toChange"
      :checked="state.changes"
      :key="state.key"
    />
    <div class="knobs"></div>
    <div class="layer"></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { random } from 'lodash';
import { ICheckboxProps } from '@/UI/interfaces/interfaces';

const props = withDefaults(defineProps<ICheckboxProps>(), {
  defaultValue: false,
  item: null
});

const emits = defineEmits(['unmount']);

const state = reactive({
  changes: false,
  key: 0
});

const toChange = () => {
  state.changes = !state.changes;
  state.key = random(0, 10000);
  emits('unmount', {
    changes: state.changes,
    item: props.item
  });
};

onMounted(() => {
  state.changes = props.defaultValue;
});
</script>

<style scoped>
.button {
  position: relative;
  top: 50%;
  width: 50px;
  height: 27px;
  overflow: hidden;
  margin: 0px;
}
</style>
