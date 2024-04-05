<template>
  <div class="picter">
    <DatePicker
      :masks="masks"
      v-model="range"
      is-range
      color="gray"
      locale="ru"
    >
      <template v-slot="{ inputValue, inputEvents }">
        <div class="block-picter">
          <span>Выбрать период, с:</span>
          <input :value="inputValue.start" v-on="inputEvents.start" />
          <span>по: </span>
          <input :value="inputValue.end" v-on="inputEvents.end" />
          <button class="btn-small" @click="clearDate">
            Сбросить период или дату
          </button>
        </div>
      </template>
    </DatePicker>
  </div>
</template>
<script>
import { comparison, dataFormat } from '../js';

export default {
  props: {
    set_ranges: {
      default: null
    }
  },
  data() {
    return {
      masks: {
        input: 'DD.MM.YYYY'
      },
      range: {
        start: new Date(new Date().setHours(0, 0, 0, 0)),
        end: new Date(new Date().setHours(23, 59, 59, 999))
      }
    };
  },

  methods: {
    clearDate() {
      const date40YearsAgo = new Date();
      date40YearsAgo.setFullYear(date40YearsAgo.getFullYear() - 40);
      this.range = { start: date40YearsAgo, end: new Date() };
    },
    handleDateChange() {
      this.$emit('unmount', {
        start: new Date(new Date(this.range.start).setHours(0, 0, 0, 0)),
        end: new Date(new Date(this.range.end).setHours(23, 59, 59, 999))
      });
    }
  },
  updated() {
    if (this.set_ranges) {
      // Сравниваем если пропс == с уже заданым - ничего не делаем.
      if (
        comparison(
          dataFormat(this.range.start),
          dataFormat(this.set_ranges.start)
        ) &&
        comparison(dataFormat(this.range.end), dataFormat(this.set_ranges.end))
      )
        return false;

      this.range = this.set_ranges;
    }
  },
  watch: {
    range: {
      handler: 'handleDateChange',
      deep: true
    }
  },
  mounted() {
    this.$emit('unmount', this.range);
  }
};
</script>

<style scoped>
input {
  width: 80px;
}
.picter {
  widows: fit-content;
}
.block-picter * {
  margin-left: 8px;
}
</style>
