<template>
	<div>
		<MiniNavigation
			v-if="objectActionTypes.length"
      @unmount='filterType'
      :key="update_mini_nav"
      :arrData='objectActionTypes' />
	</div>
</template>
<script>
export default {
	data() {
		return {
			objectActionTypes: []
		}
	},

}
</script>
<style scoped>

</style>