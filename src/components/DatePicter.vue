<template>
	<div class='picter'>
		<DatePicker
			v-model="date"
			locale="ru"
			color='gray'
			:masks='masks'
		>
			<template #default="{ inputValue, inputEvents }">
				<input
					:value="inputValue"
					v-on="inputEvents"
				/>
			</template>
		</DatePicker>
	</div>
</template>
<script>
import { toFormatString } from '../js';

export default {
	props: {
		// Задается только 1 раз,
		// Формат DD.MM.YYYY
		dateStart: {
			type: String,
		}
	},
	data() {
		return {
			date: new Date().toLocaleDateString('ru-RU'),
			modelAttribute: {
				dot: true,
			},
			masks: {
        input: 'DD.MM.YYYY'
      },

			notWatch: false,
		}
	},
	watch: {
		date: function(new_value, old_value) {
			const compar = new Date(old_value).getTime() == new Date(new_value).getTime();
			// console.log(new_value + '\n' +this.date);
			// console.log("compar: ", compar);
			if (compar) return false;

			const dFormat = new Date(new_value).toLocaleDateString('ru-RU');

			if (!this.notWatch) {
				this.$emit('unmount', dFormat);
			} else this.notWatch = false;
		},
	},
	mounted() {
		
		console.log("mounted");
		console.log(this.dateStart);
		console.log('\n\n\n')

		if (this.dateStart) {
			this.notWatch = true;
			const dateFormat = new Date(toFormatString(this.dateStart));
			this.date = dateFormat;
		}

	}
}
</script>

<style scoped>
input {
	width: 100px;
	font-size: 20px;
}
.picter {
	widows: fit-content;
}
</style>