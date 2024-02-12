<template>
	<div>
		<h3>Действия пользователей</h3>
		<MiniNavigation
			v-if="objectActionTypes.length"
      @unmount='filterType'
      :key="update_mini_nav"
      :arrData='objectActionTypes' />

		<Loader
			v-if="loader"
		/>
	</div>
</template>
<script>
import { mapActions } from 'vuex'
export default {
	data() {
		return {
			objectActionTypes: [],
			loader: false,
		}
	},
	methods() {
		mapActions([
			'fetchActionTypesObject'
		]);

		
	},
	async mounted () {
		this.loader = true;
		await this.getchActionTypesObject();
		this.loader = false;	
	}
}
</script>
<style scoped>

</style>