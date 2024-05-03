<template>
  <div class="checkboxing-stil">
    <span>{{ props.title }}</span>
    <div>
      <div class="button r button-3">
        <input
          type="checkbox"
          class="checkbox"
          @change="changeRoleAssets()"
          :checked="props.assets_field"
        />
        <div class="knobs"></div>
        <div class="layer"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  title: String,
  assets_field: {}
});
const emit = defineEmits(['unmount_checked']);

const changeRoleAssets = () => {
  emit('unmount_checked', !this.accesses_field);
};
</script>

<style scoped>
.checkboxing-stil {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  margin-top: 14px;
}
.checkboxing-stil > span {
  padding: 1px;
}
</style>
