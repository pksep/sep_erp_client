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
    default: {
      default: false,
    },
  },
  data() {
    return {
      changes: false,
    };
  },
  methods: {
    emit() {
      this.changes = !this.changes;
      this.$emit('change', this.changes);
    },
  },
  mounted() {
    this.changes = this.default;
  },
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
