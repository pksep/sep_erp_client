<template>
	<div> 
		<h3>Комплектация Изделий на план</h3>
    <div class='table_block'>
      <TableComplect />
    </div>
    <Loader v-if='loader' />
	</div>
</template>
<script>
import { mapActions } from 'vuex';
import TableComplect from '@/components/Sclad/Complect/TableComplect';


export default {
	data() {
		return{
      loader: false,
		}
	},
	components: {
    TableComplect
  },
	methods: {
    ...mapActions([
      'fetchAssemblePlan',
      'fetchAllShipmentsAssemble'
    ]),
	},
	async mounted() {
    this.loader = true;

    await this.fetchAllShipmentsAssemble({ light: true });
    await this.fetchAssemblePlan('prod');

    this.loader = false;
	}
}
</script>
<style scoped>
.block {
  padding: 5px;
}
.block .btn {
  margin: 0px;
}
#operation>p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}
</style>