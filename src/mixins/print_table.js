export default {
  data() {
    return {};
  },
  methods: {
    showOrHiddenTh(id) {
      for (const item of this.hide_ths_print) {
        if (item === id) return false;
      }
      return true;
    },
    thToggleShow(id) {
      let find = false;
      for (const inx in this.hide_ths_print) {
        if (this.hide_ths_print[inx] === id) {
          find = true;
          // Удаляем из массива
          this.hide_ths_print.splice(inx, 1);
          break;
        }
      }
      if (!find) this.hide_ths_print.push(id);
    }
  }
};
