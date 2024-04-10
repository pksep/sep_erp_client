<template>
  <div class="pagination-main">
    <div class="item menu_span td-row slider" @click="paginateIncrement">
      <unicon name="angle-left-b" fill="blue" width="20" height="15" />
    </div>

    <div class="container_item">
      <div
        v-for="item of Array.from({ length: getLength() }, (_, inx) => inx)"
        :key="item"
        :class="'item menu_span td-row ' + (current == item && 'td-row-all')"
        @click="changePaginate(item)"
      >
        {{ item + 1 }}
      </div>
    </div>

    <div class="item menu_span td-row slider" @click="paginateDecrement">
      <unicon name="angle-right-b" fill="blue" width="20" height="15" />
    </div>
  </div>
</template>

<script>
export default {
  props: {
    len: Number
  },
  data() {
    return {
      current: 0
    };
  },
  methods: {
    changePaginate(item) {
      this.current = item;
      this.$emit('unmount', this.current);
    },
    paginateIncrement() {
      if (this.current > 0) this.current--;
      this.$emit('unmount', this.current);
    },
    paginateDecrement() {
      if (this.current < this.getLength() - 1) this.current++;
      this.$emit('unmount', this.current);
    },
    getLength() {
      return Math.ceil(this.len / 25);
    }
  }
};
</script>

<style scoped>
.pagination-main {
  display: flex;
  user-select: none;
  max-width: 100%;
  justify-content: center;
  align-items: center;
}
.container_item {
  max-width: 80%;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: auto;
}

.item {
  padding: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.pagination-main .slider:first-child {
  margin-right: 5px;
}

.pagination-main .slider:last-child {
  margin-left: 5px;
}
</style>
