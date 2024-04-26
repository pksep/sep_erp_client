<template>
  <div class="button r button-3">
    <input
      type="checkbox"
      class="checkbox"
      @change="toChange"
      :checked="state.changes"
    />
    <div class="knobs"></div>
    <div class="layer"></div>
  </div>
</template>

<script setup>
import { onMounted, reactive } from 'vue';

const props = defineProps({
  defaultValue: {
    type: Boolean,
    default: false
  },
  item: {
    default: null
  }
});

const emits = defineEmits(['unmount']);

const state = reactive({
  changes: false
});

const toChange = () => {
  state.changes = !state.changes;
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
