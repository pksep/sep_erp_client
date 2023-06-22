<template>
  <div> 
    <h3>Ревизия на складе</h3>

    <p style="font-size: 14px;">
      <span style="color: red; font-size: 20px;">*</span>
      Для того чтобы изменения применились, <br>
      введите требуемое кол-во в столбец "Фактическое" и нажмите "Enter"
    </p>
 
    <div class='main'>
      <div class="mini_navigation">
        <MiniNavigation
          @unmount='filterType'
          :arrData='arrData'
          :pos="'x'"
          :default_item='false' />
      </div>
      <div class='main_container'>
        <div class='table_content'>
          <TableIzd v-if='selectItem == 1' @unmount='unmount_table'/>
          <TableCbed v-if='selectItem == 2' @unmount='unmount_table'/>
          <TableDetal v-if='selectItem == 3' @unmount='unmount_table'/>
          <TableMaterial v-if='selectItem == 4' @unmount='unmount_table'/>
        </div>

        <TableRevision
          :sort_revision='sort_revision'
          :type_object='type_object'
          @unmount='unmount_keysearch'
        />

      </div>
    </div>
  </div>
  <Loader v-if='loader' />
</template>
<script>
import TableIzd from './TableIzd';
import { showMessage } from '@/js/';
import TableCbed from './TableCbed';
import TableDetal from './TableDetal';
import TableRevision from './TableRevision';
import TableMaterial from './TableMaterial';
import { mapActions, mapGetters } from 'vuex';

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
      sort_revision: [],
      type_object: '',
    }
  },
  components: {
    TableDetal,
    TableIzd,
    TableCbed,
    TableMaterial,
    TableRevision,
  },
  computed: mapGetters(['getAuth', 'getRevisions']),
  methods: {
    ...mapActions([
      'fetchRemains',
      'putRemains',
      'fetchHistoryRevision',
    ]),
    async unmount_table(data) {
      console.log("unmount_table: ", data);
      if (!data || !this.getAuth?.id) return false;


      data.id_user = this.getAuth.id;
      console.log(data)
      const result = await this.putRemains(data);
      if (result) {
        this.filterType(this.selectItem + 1);
        return showMessage('', 'Количество изменено', 's');
      }
    
      showMessage('', 'Произошла ошибка при изменении количества', 'e');
    },
    unmount_keysearch(str) {
      if (!str)
        this.filterType(this.selectItem + 1);
      
      this.sort_revision = this.sort_revision.filter(el => 
        el.name.toLocaleLowerCase().indexOf(str.toLocaleLowerCase()) != -1 ||
        el.articl.toLocaleLowerCase().indexOf(str.toLocaleLowerCase()) != -1
      );
    },
    async filterType(number) {
      this.selectItem = number - 1;
      
      this.loader = true;
      switch (this.selectItem) {
        case 1:
          this.type_object = 'product';
          break;
        case 2:
          this.type_object = 'cbed';
          break;
        case 3:
          this.type_object = 'detal';
          break;
        case 4:
          this.type_object ='material';
          break;
        default:
          return false;
      }
      this.sort_revision = this.getRevisions.filter(el => el.type_object === this.type_object);
      await this.fetchRemains(this.type_object);
      this.loader = false;
    }
  },
	async mounted() {
    await this.filterType(2);
    await this.fetchHistoryRevision();
    this.sort_revision = this.getRevisions.filter(el => el.type_object === 'product');
	}
}
</script>

<style scoped>
.main {
  display: flex;
	flex-direction: column;
}

.main_container {
  display: flex;
}
.main_container>div:first-child {
  width: 800px !important;
}
.main_container>div>:first-child>table {
  width: 800px !important;
}

.table_content {
	height: 700px;
  overflow: auto;
  display: block;
}

.main_container>div:last-child {
  margin-left: 50px;
  width: 600px;
  max-width: 600px;
}
</style>