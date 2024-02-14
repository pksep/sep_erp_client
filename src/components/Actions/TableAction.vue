<template>
	<div class="action-body">
		<table>
			<thead class="fixed_table_10">
				<th>Дата и Время</th>
				<th>Инициатор</th>
				<th>Тип объекта</th>
				<th>Действие</th>
			</thead>
			<tbody>
				<tr v-for="item of actions" :key="item.id">
					<td class="center">{{ new Date(item).toLocaleString('ru-RU') }}</td>
					<td class="center">{{  }}</td>
					<td class="center">{{ typeObjects(item) }}</td>
					<td class="center" v-html="item.action"></td>
				</tr>
			</tbody>
		</table>
	</div>
</template>

<script>
export default {
	props: {
		actions: Array,
		typeObjects: Object,
	},
	data() {
		return {

		}
	},
	methods: {
		loginUser() {

		},
		typeObjects({ type_object }) {
			return Object.assign(this.typeObjects)[type_object];
		}
	}
}
</script>

<style scoped>
.action-body {
	width: 80%;
}
.action-body>table {
	width: 100%;
	margin-top: 0px;
}
</style>