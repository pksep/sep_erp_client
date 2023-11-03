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
// import { toFormatString } from '../js';

export default {
	props: {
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
		}
	},
	watch: {
		// date: function(val) {
		// 	this.$emit('unmount', val);
		// },
		dateStart: function(val) {
			console.log(val)
			this.date = val;
		}
	},
	async mounted() {
		if (this.dateStart == '31.08.2023') {
			console.log("DATE PICKER");
			console.log("this.$props.dateStart: ", this.dateStart);
		}
		if (this.dateStart) {
			console.log('\n\n\n');
			// const ds = toFormatString(this.dateStart);
			// const fData = new Date(ds);
			// console.log("ds", ds)

			// console.log("fData: ", fData);
			this.date = this.dateStart;
			console.log('\n\n\n');
		};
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