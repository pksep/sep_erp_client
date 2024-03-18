<template>
  <div class="button r button-3" @click="handleCheckboxClick">
    <input type="checkbox" class="checkbox" :checked="changes" />
    <div class="knobs"></div>
    <div class="layer"></div>
  </div>
</template>

<script>
export default {
  props: {
    defaultValue: {
      default: false,
    },
    changeValue: Function,
    accessType: String,
    item: String,
    childrenItem: {
      default: null,
    },
  },
  emits: ['accepted'],
  data() {
    return {
      changes: false,
    };
  },
  methods: {
    handleCheckboxClick() {
      this.changes = !this.changes;
      this.changeValue(
        this.accessType,
        this.item,
        this.changes,
        this.childrenItem,
      );
    },
  },
  watch: {
    defaultValue(newVal) {
      this.changes = newVal;
    },
  },
  mounted() {
    this.changes = this.defaultValue;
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
