<template>
	<div class='picter'>
		<DatePicker
			:masks='masks'
      v-model='range'
			is-dark
      is-range
			color='gray'
			:select-attribute='modelAttribute'
		> 
			<template v-slot="{ inputValue, inputEvents }">
        <div class='block-picter'>
          <span>Выбрать период, с:</span>
          <input
            :value="inputValue.start"
            v-on="inputEvents.start"
          />
          <span>по: </span>
          <input
            :value="inputValue.end"
            v-on="inputEvents.end"
          />
          <button class="btn-small" @click='clearDate'>Сбросить период или дату</button>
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
			modelAttribute: {
				dot: true,
			},
      range: {
        end: new Date(),
        start: new Date()
      }
		}
	},
  watch: {
    range: function(val) {
      this.$emit('unmount', val);
    }
  },
  methods: {
    clearDate() {
      const date40YearsAgo = new Date(new Date());
      date40YearsAgo.setFullYear(new Date().getFullYear() - 40);
      
      this.range = {
        end: new Date(),
        start: date40YearsAgo
      }

      this.range.start = date40YearsAgo;
      this.$emit('unmount', this.range);
    }
  },
  updated() {
    if (this.set_ranges) {
      // Сравниваем если пропс == с уже заданым - ничего не делаем.
      if (
        comparison(dataFormat(this.range.start), dataFormat(this.set_ranges.start)) &&
        comparison(dataFormat(this.range.end), dataFormat(this.set_ranges.end)))
        return false;

      this.range = this.set_ranges;
    } 
  },
  mounted() {
    this.$emit('unmount', this.range);
  }
}
</script>

<style scoped>
input {
	width: 80px;
}
.picter {
	widows: fit-content;
}
.block-picter *  {
  margin-left: 8px;
}
</style>