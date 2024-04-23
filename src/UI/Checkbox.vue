<template>
  <div class="button r button-3">
    <input type="checkbox" class="checkbox" @change="emit" :checked="changes" />
    <div class="knobs"></div>
    <div class="layer"></div>
  </div>
</template>

<script>
export default {
  props: {
    defaultValue: {
      default: false
    },
    item: {
      default: () => null
    }
  },
  data() {
    return {
      changes: false
    };
  },
  methods: {
    emit() {
      this.changes = !this.changes;
      return this.$emit('unmount', {
        changes: this.changes,
        item: this.item
      });
    }
  },
  mounted() {
    this.changes = this.defaultValue;
  }
};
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
