<template>
  <div>
    <div :class="pos == 'x' ? 'pos_x menu_span' : 'pos_y menu_span'">
      <span
        class="td-row"
        @click="e => clcikSpan(1, e.target)"
        v-if="default_item"
        ref="one"
        >Все</span
      >
      <span
        class="td-row"
        v-for="(dat, inx) of arrData"
        :key="dat"
        :class="!default_item && inx === 0 ? 'td-row td-row-all' : ''"
        @click="e => clcikSpan(inx + 2, e.target)"
        >{{ dat }}</span
      >
    </div>
  </div>
</template>

<script>
import { eSelectSpan } from '@/js/methods';

export default {
  props: {
    arrData: [],
    pos: {
      type: String,
      default: 'x' // 'x', 'y'
    },
    isAll: {
      type: String,
      default: 'all'
    },
    default_item: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      span: null
    };
  },
  methods: {
    clcikSpan(number, e, init = false) {
      if (!init) {
        const all_tr = document.getElementsByClassName('td-row-all');
        for (const item of all_tr) {
          item.classList.remove('td-row-all');
        }
      }

      this.span = eSelectSpan(this.span, e);
      this.$emit('unmount', number);
    }
  },
  mounted() {
    if (this.$refs.one) this.clcikSpan(1, this.$refs.one, true);
  }
};
</script>

<style>
.pos_y {
  display: flex;
  flex-direction: column;
}
.pos_y > span:not(:last-child) {
  border-bottom: 1px solid #d3d3d3;
}

.pos_y > span {
  font-size: 14px;
  padding: 10px 5px 10px 5px;
}
</style>
