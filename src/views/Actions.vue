<template>
	<div>
		<h3>Действия пользователей</h3>
		<div class="main-block">
			<MiniNavigation
				v-if="objectActionTypesValues.length"
				@unmount='filterType'
				:key="update_mini_nav"
				:arrData='objectActionTypesValues'
				:pos="'y'"
			/>

			<TableAction
				:actions="[]"
				:typeObjects="objectActionTypes"
			/>
		</div>

		<Loader
			v-if="loader"
		/>
	</div>
</template>
<script>
import { mapActions } from 'vuex';
import TableAction from '@/components/Actions/TableAction';

export default {
	data() {
		return {
			objectActionTypes: [],
			objectActionTypesValues: [],
			loader: false,
		}
	},
	components: {
		TableAction
	},
	methods: {
		...mapActions([
			'fetchActionTypesObject'
		]),
		filterType(type) {
			console.log(type)
		},
	},
	async mounted () {
		this.loader = true;
		const result = await this.fetchActionTypesObject();
		if (result) {
			console.log(result);
			this.objectActionTypes = result;
			this.objectActionTypesValues = Object.values(result);
		}
		this.loader = false;	
	}
}
</script>
<style scoped>
.main-block {
	display: flex;
	
}
</style>