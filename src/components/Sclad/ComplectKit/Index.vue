<template>
	<div> 
		<h3>Скомплектованные наборы</h3>
    <div class='table_block'>
      <ShipmentList
        @unmount_set='toSetOrders'
        :getShipments='getShipments'
        @unmount_set_work='toSetOrdersAss'
        @unmount_get_all="unmount_get_all"
        :workings='assemblyWorkings'
      />

       <div class="table-scroll" style='margin-left: 5px;'>
        <table>
          <tr class='fixed_table_85'>
            <th>№</th>
            <th>Тип</th>
            <th>Обозначение сборки</th>
            <th>Наименование сборки</th>
            <th>Кол-во</th>
            <th>Дата комплектаци</th>
            <th>Исполнитель</th>
            <th>Заказы</th>
            <th>Статус</th>
            <th>Дата передачи на производство</th>
            <th>Кол-во</th>
            <th>ФИО Принимающего</th>
            <th>Док-ты</th>
            <th>Примечание</th>
            <th>Пометка о передаче на сборку</th>
          </tr>
          <tr>
            <th colspan="4">
                <Search 
                  :placeholder="'Поиск по Артиклу и Наименованию'"
                  @unmount='keySearch'
                />
              </th>
              <th colspan="13"></th>
          </tr>
          <tr 
            v-for='(ass, inx) of getAssembles'
            :key='ass'
            @click="e => setTr(ass, e.target.parentElement)"
            class='td-row'>
            <td class="center">{{ inx + 1 }}</td>
            <td class="center">{{ ass.type_izd === 'cbed' ? 'Сб.' : 'Изд.' }}</td>
            <td class='center'>
              {{ ass.cbed.articl }}</td><!-- Обозначение -->
            <td class='center' @click='showInformIzdel(ass.cbed)'>
              {{ ass.cbed.name }}</td> <!-- Наиенование -->

            <td class='center'>
              {{ ass?.kit?.kolvo_collected }}
            </td> <!-- Кол-во --> 
            <td class="center">{{ getReversDate(ass?.kit?.createdAt) }}</td> <!-- Дата комплектации --> 
            <td></td><!-- ФИО Исполнитель -->
            <td class="center">
              <img src="@/assets/img/link.jpg" @click='returnShipmentsDateModal(ass?.cbed)' class='link_img' atl='Показать' />
            </td> <!-- Заказы -->
            <td class='center'>{{ ass?.kit?.status }}</td> <!-- Статус -->

            <td></td><!-- Дата передачи на производство --> 
            <td></td><!-- Колво --> 
            <td>{{ }}</td><!-- ФИО принимающего-->
            <td class='center' id='doc'>
              <img src="@/assets/img/link.jpg" @click='openDocuments(ass)' class='link_img' atl='Показать' />
            </td> <!-- Документы -->
            <td class='center'>
              <img src="@/assets/img/link.jpg" @click='openDescription(ass.description)' class='link_img' atl='Показать' />
            </td> <!-- Примечание -->
            <td></td>
          </tr>
        </table>
      </div> 
    </div>
    <OpensFile 
      :parametrs='itemFiles' 
      v-if="itemFiles.length" 
      :key='keyWhenModalGenerateFileOpen'
    />
    <ShipmentsModal 
      :shipments='shipments'
      v-if='izdForSchipment'
      :key='shipmentKey'
      :izd='izdForSchipment'
      :scladWorking='assemblyWorkings'
    />
    <OperationPathModal
      :ass='ass_props'
      v-if="ass_props" 
      :key='keyOperationPathModal'
    />
    <DescriptionModal 
      v-if='description'
      :key='descriptionKey'
      :parametrs='description'
    />
    <CbedModalInfo
      :id='parametrs_cbed'
      :key='cbedModalKey'
      v-if='parametrs_cbed'
    />
    <Loader v-if='loader' />
	</div>
</template>
<script>
import { 
  showMessage, 
  getReversDate } from '@/js/';
  import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import { moreMinusNum } from '@/js/methods';
import OpensFile from '@/components/FileBase/OpenFile';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import DescriptionModal from '@/components/DescriptionModal';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import OperationPathModal from '@/components/Metalloworking/OperationPathMetaloworking';
import { returnShipmentsDate, returnStatus, worksHorsOperations } from '@/js/operation';

export default {
	data() {
		return{

      assembles: [],
      shipments: null,
      izdForSchipment: null,
      shipmentKey: random(1, 999),
      loader: false,
      keyWhenModalGenerateFileOpen: random(1, 999),
      itemFiles: [],

      selectedAss: null,
      span: null,
      type_open: 'open',
      assemblyWorkings: [],
      
      keyOperationPathModal: false,
      ass_props: null,
      description: '',
      descriptionKey: random(1, 999),

      parametrs_cbed: null,
      cbedModalKey: null
		}
	},
	components: {
    OpensFile,
    ShipmentList,
    ShipmentsModal,
    OperationPathModal,
    DescriptionModal,
    CbedModalInfo
  },
  computed: mapGetters([
      'getShipments',
      'getAssembles',
      'getWorkings'
    ]),
	methods: {
    ...mapActions([
      'fetchAllShipmentsAssemble',
      'fetchGetAllAssembleKit',
      'fetchAllWorkings',
      'getOneCbEdField'
    ]),
    ...mapMutations([
      'filterAssemblByShipments',
      'sortAssemply',
    ]),
    moreMinNull(num) {
      return moreMinusNum(num);
    },
    async unmount_get_all() {
      this.loader = true;
      await this.fetchAllShipmentsAssemble({sort: undefined, light: true});
      this.loader = false;
    },
    toSetOrders(shipments) {
      if (shipments.cbeds && shipments.cbeds.length)
        this.filterAssemblByShipments(shipments.cbeds);
    },
    getReversDate(str) {
      if (!str) return false;
      const dt = getReversDate(str);
      return dt.date;
    },
    precentWorks(ass) {
      return ass.precentCreated + '%';
    },
    toSetOrdersAss(work) {
      if (!work.assemble || !work.assemble.length) return false;
      const arr = [];
      for (const item of work.assemble) {
        if (item.cbed) arr.push(item.cbed);
      }
      this.filterAssemblByShipments(arr);
    },
    returnFirstDate(shipments, znach_return = 1) {
      return returnShipmentsDate(shipments, znach_return);
    },
    showOperationLength(obj) {
      return obj?.tech_process?.operations?.length || 0;
    },
    async returnShipmentsDateModal(izd) {
      if (!izd.id) return false;
      this.loader = true;
      const { shipments } = await this.getOneCbEdField({
        fields: 'shipments', id: izd.id
      });
      this.loader = false;

      if (!shipments) return showMessage('', 'Нет Заказов', 'i');

      this.shipments = izd.shipments;
      this.izdForSchipment = { izd, type: 'cbed' };
      this.shipmentKey = random(1, 999);
    },
    openOperationPath(ass) {
      if (!ass.tech_process || !ass.tech_process.operations) return showMessage('', 'Нет Технологической операции!', 'w');
      this.ass_props = ass;
      this.keyOperationPathModal = random(1, 999);
    },
    returnStatus(status, precent = 0) {
      return returnStatus(status, precent);
    },
    openDescription(description) {
      this.description = description;
      this.descriptionKey = random(1, 999);
    },
    showAllTimers(work) {
      const operations = work?.tech_process?.operations;
      if (!operations || operations.length == 0) return 0;

      return worksHorsOperations(operations, work.kolvo_shipments);
    },
    showInformIzdel(cbed) {
      if (!cbed || !cbed.id) return showMessage('', 'Ошибка при открытии подробной информации', 'w');
      this.parametrs_cbed = cbed.id;
      this.cbedModalKey = random(1, 999);
		},
    async openDocuments(ass) {
      if (!ass?.cbed) return false;
      if (ass.type_izd !== 'cbed') return false;

      const cb = ass.type_izd == 'prod' ? 
        await this.getAllProductById(ass.cbed.id) :
        await this.getOneCbEdField({fields: 'documents', id: ass.cbed.id});

      if (cb.documents && cb.documents.length) {
        this.keyWhenModalGenerateFileOpen = random(1, 999);
        this.itemFiles = cb.documents;
      } else showMessage('', 'Документов нет', 'w');
    },
    setTr(ass, span) {
      console.log(ass);
      this.span = eSelectSpan(this.span, span);
      this.selectedAss = ass;
    },
    keySearch(str) {
      this.sortAssemply(str);
    },
	},
	async mounted() {
    this.loader = true;
    await this.fetchAllShipmentsAssemble({sort: undefined, light: true});
    await this.fetchGetAllAssembleKit();

    console.log(this.getAssembles)

    await this.fetchAllWorkings();
    this.assemblyWorkings = this.getWorkings.filter(el => el.type == 'ass');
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