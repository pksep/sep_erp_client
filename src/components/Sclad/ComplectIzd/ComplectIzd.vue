<template>
	<div> 
		<h3>Комплектация Изделий на план</h3>
    <div class='table_block'>
      <ShipmentList
        @unmount_set='toSetOrders'
        :getShipments='getShipments'
        @unmount_set_work='toSetOrdersAss'
        @unmount_get_all="unmount_get_all"
        :workings='assemblyWorkings'
      />

       <div class="table-scroll" style="margin-left: 5px;">
        <table>
          <tr class='fixed_table_85'>
            <th>№</th>
            <th>Заводской номер</th>
            <th>Обозначение Изделий</th>
            <th>Наименование Изделия</th>
            <th>Заказано / Сделано / Осталось / Отгружено / Осталось</th>
            <th>Дата план. отгрузки</th>
            <th>Заказы</th>
            <th>Ур. готовности комплектации</th>
            <th>Операции</th>
            <th>Готовность в %</th>
            <th>Док-ты</th>
            <th>Время на изготовление</th>
            <th>Примечание</th>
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
            @dblclick="addWaybill()"
            class='td-row'>
            <td class="center">{{ inx + 1 }}</td>
            <td class="center">{{ ass.cbed.fabricNumber }}</td>
            <td class='center'>
              {{ ass.cbed.articl }}</td>
            <td class='center' @click='showInformIzdel(ass.cbed)'>
              {{ ass.cbed.name }}</td>

            <td class='center tooltip'>
              {{ ass.kolvo_shipments }} |
              {{ ass.kolComplitOperation }} |
              {{ moreMinNull(ass.kolvo_shipments - (ass.kolComplitOperation || 0)) }}
              <br />
              {{ ass.kolvo_create }} | 
              {{ moreMinNull(ass.kolvo_shipments - ass?.kolvo_create) }}
              <span class='tooltiptext'>
                Заказано: {{ ass.kolvo_shipments }} <bt />
                Сделано: {{ ass.kolComplitOperation }}
                Осталось обработать: {{ moreMinNull(ass.kolvo_shipments - (ass.kolComplitOperation || 0)) }}
                Отгружено: {{ ass.kolvo_create }}
                Осталось отгрузить: {{ moreMinNull(ass.kolvo_shipments - ass?.kolvo_create) }}
              </span>
            </td>  <!-- Заказано / Сделано / Осталось -->
            <td class='center'> <!-- Дата готовности --> 
              {{ returnFirstDate(ass?.cbed?.shipments) == '-' ? returnFirstDate(ass?.workings) : returnFirstDate(ass?.cbed?.shipments) }}
            </td>
            <td class="center">
              <img src="@/assets/img/link.jpg" @click='returnShipmentsDateModal(ass?.cbed)' class='link_img' atl='Показать' />
            </td> <!-- Заказы -->
            <td class='center'>{{ 0 }}</td> <!-- Ур. готовности комплектации -->
            <td class='center' id='operation'>
              <p>{{ showOperationLength(ass) }}</p>
              <img src="@/assets/img/link.jpg" @click='openOperationPath(ass)' class='link_img' atl='Показать' />
            </td> <!-- Операции -->

            <td 
              v-if="ass.status !== 'Проведено'"
              :class='returnStatus(ass.status, precentWorks(ass)) + " tooltip center"'>
              <span>{{ precentWorks(ass) }}</span>
              <span class="tooltiptext">{{ ass.status }}</span>
            </td>
            <td v-else :class='returnStatus(ass.status) + " tooltip center"'>
              <span class="tooltiptext">{{ ass.status }}</span>
              <unicon name="check" fill="black" />
            </td> <!-- Готовность -->
            <td class='center' id='doc'>
              <img src="@/assets/img/link.jpg" @click='openDocuments(ass)' class='link_img' atl='Показать' />
            </td> <!-- Документы -->
            <td class='hover center'>{{ showAllTimers(ass) }}</td> <!-- Время на изготовление -->
            <td class='center'>
              <img src="@/assets/img/link.jpg" @click='openDescription(ass.description)' class='link_img' atl='Показать' />
            </td> <!-- Примечание -->
          </tr>
        </table>
      </div> 
    </div>
    <AddWaybill
      v-if='showAddWaybill'
      :key='keyAddWaybill'
      :type_open='type_open'
      :type_izd="'prod'"
      :assembly='selectedAss'
    />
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
    <ProductModalInfo
      :id='parametrs_product'
      :key='productModalKey'
      v-if='parametrs_product'
    />
    <Loader v-if='loader' />
	</div>
</template>
<script>
import { random } from 'lodash';
import { showMessage } from '@/js/';
import { eSelectSpan } from '@/js/methods';
import { moreMinusNum } from '@/js/methods';
import AddWaybill from '../CompletCbed/AddWaybill';
import OpensFile from '@/components/FileBase/OpenFile';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import DescriptionModal from '@/components/DescriptionModal';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import OperationPathModal from '@/components/Metalloworking/OperationPathMetaloworking';
import { returnShipmentsDate, returnStatus, worksHorsOperations } from '@/js/operation';

export default {
	data() {
		return{
      showAddWaybill: false,
      keyAddWaybill: random(1, 999),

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

      parametrs_product: null,
      productModalKey: random(1, 999)
		}
	},
	components: {
    AddWaybill,
    OpensFile,
    ShipmentList,
    ShipmentsModal,
    OperationPathModal,
    DescriptionModal,
    ProductModalInfo
  },
  computed: mapGetters([
      'getShipments',
      'getAssembles',
      'getWorkings'
    ]),
	methods: {
    ...mapActions([
      'fetchAllShipmentsAssemble',
      'fetchAssemblePlan',
      'getAllProductById',
      'fetchAllWorkings',
      'getAllProductShipmentsById'
    ]),
    ...mapMutations([
      'filterAssemblByShipments',
      'sortAssemply',
    ]),
    moreMinNull(num) {
      return moreMinusNum(num);
    },  
    addWaybill(to = 'add') {
      this.showAddWaybill = true;
      this.keyAddWaybill = random(1, 999);
      this.type_open = to;
    },
    async unmount_get_all() {
      this.loader = true;
      await this.fetchAllShipmentsAssemble({sort: undefined, light: true});
      this.loader = false;
    },
    toSetOrders(shipments) {
      const product = shipments?.product;
      console.log(shipments)
      if (!product) return showMessage('', 'Нет Изделия у заказа', 'i');
      this.filterAssemblByShipments([product]);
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
    async returnShipmentsDateModal(izd) {
      if (!izd?.id) return false;
      this.loader = true;
      const { shipments } = await this.getAllProductShipmentsById(izd.id);
      this.loader = false;

      if (!shipments) return showMessage('', 'Нет Заказов', 'i');

      this.shipments = shipments;
      this.izdForSchipment = { izd, type: 'prod' };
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
    showInformIzdel(prod) {
      if (!prod || !prod.id) return showMessage('', 'Ошибка при открытии подробной информации', 'w');
      this.parametrs_product = prod.id;
      this.productModalKey = random(1, 999);
		},
    showOperationLength(obj) {
      return obj?.tech_process?.operations?.length || 0;
    },
    async openDocuments(ass) {
      if (!ass?.cbed || ass.type_izd !== 'prod')
        return showMessage('', 'Документов нет', 'w');

      const cb = await this.getAllProductById(ass.cbed.id);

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
    await this.fetchAssemblePlan('prod');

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