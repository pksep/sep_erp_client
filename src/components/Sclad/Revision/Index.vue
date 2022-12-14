<template>
  <div> 
    <h3>Ревизия</h3>

    <div class='main'>
      <div class="mini_navigation">
        <MiniNavigation
          @unmount='filterType'
          :arrData='arrData'
          :pos="'x'"
          :default_item='false' />
      </div>
      <div class='table_content'>
        <TableIzd v-if='selectItem == 1' />
        <TableCbed v-if='selectItem == 2' />
        <TableDetal v-if='selectItem == 3' />
        <TableMaterial v-if='selectItem == 4' />
      </div>
    </div>
  </div>
  <Loader v-if='loader' />
</template>
<script>
import { mapActions } from 'vuex';
import TableIzd from './TableIzd';
import TableCbed from './TableCbed';
import TableDetal from './TableDetal';
import TableMaterial from './TableMaterial';

export default {
  data() {
    return {
      loader: false,
      arrData: [
        'Изделия',
        'Сборки',
        'Детали',
        'Материалы',
      ],
      selectItem: 0,
    }
  },
  components: {
    TableDetal,
    TableIzd,
    TableCbed,
    TableMaterial,
  },
  methods: {
    ...mapActions([
      'getAllProduct',
      'getAllCbed',
      'getAllDetals',
      'fetchGetAllPPM',
    ]),
    async filterType(number) {
      this.selectItem = number - 1;
      
      this.loader = true;
      switch (this.selectItem) {
        case 1:
          await this.getAllProduct({
						light: true,
						attributes: '["product_kolvo"]'
					});
          break;
        case 2:
          await this.getAllCbed({ light: true, attributes: '["cbed_kolvo"]'});
          break;
        case 3:
          await this.getAllDetals({ light: true, attributes: '["detal_kolvo"]'});
          break;
        case 4:
          await this.fetchGetAllPPM();
          break;
      }
      this.loader = false;
    }
  },
	async mounted() {
    await this.filterType(2);
	}
}
</script>

<style scoped>
.table_content {
  height: 700px;
  overflow: auto;
  display: block;
}

.main {
  display: flex;
	flex-direction: column;
	margin-left: 50px;
}

.table_content {
	width: 800px !important;
}
.table_content table {
	width: 800px !important;
}
</style>