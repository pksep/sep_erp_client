<template>
	<div> 
		<h3>Комплектация сборок на план</h3>
    <h4>Сортировка по родителю по родителю: </h4>
    <SelectObject @unmount="unmount_select_object" />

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
            <th>Обозначение сборки</th>
            <th>Наименование сборки</th>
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
      v-if='keyAddWaybill'
      :key='keyAddWaybill'
      :type_open='type_open'
      :assembly='selectedAss'
    />
    <OpensFile
      :parametrs='itemFiles'
      v-if="itemFiles.length"
      :key='keyWhenModalGenerateFileOpen'
    />
    <ShipmentsModal
      v-if='shipmentKey'
      :key='shipmentKey'
      :izd='izdForSchipment'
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
import { random } from 'lodash';
import { showMessage } from '@/js/';
import AddWaybill from './AddWaybill';
import { eSelectSpan } from '@/js/methods';
import { moreMinusNum } from '@/js/methods';
import SelectObject from '@/components/SelectObject';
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
      keyAddWaybill: null,

      assembles: [],
      izdForSchipment: null,
      shipmentKey: null,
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
    AddWaybill,
    OpensFile,
    ShipmentList,
    ShipmentsModal,
    OperationPathModal,
    DescriptionModal,
    CbedModalInfo,
    SelectObject
  },
  computed: mapGetters([
      'getShipments',
      'getAssembles',
      'getWorkings'
    ]),
	methods: {
    ...mapActions([
      'fetchAllShipmentsAssemble',
      'getOneCbEdField',
      'fetchAssemblePlan',
      'getAllProductById',
      'fetchAllWorkings',
      'getAllChildrensListProduct',
      'getAllChildrensListCbed',
    ]),
    ...mapMutations([
      'filterAssemblByShipments',
      'sortAssemply',
      'breackFIlterAssembl'
    ]),
    async unmount_select_object(data) {
      if (!data) {
        this.loader = true;
        this.breackFIlterAssembl();
        this.loader = false;
        return null;
      }
			const { select_type, obj } = data;

      this.loader = true;

      let children_cbeds = null;
      // Получить всех детей по выбранному объекту
      if (select_type == 'prod') {
        const { cbeds } = await this.getAllChildrensListProduct(obj.id);
        if (cbeds) children_cbeds = cbeds;

      } else if (select_type == 'cbed') {
        const { cbeds } = await this.getAllChildrensListCbed(obj.id);
        if (cbeds) children_cbeds = cbeds;
      }
      this.loader = false;

      if (children_cbeds)
        this.filterAssemblByShipments(children_cbeds);
      else return showMessage('', 'Не удалось получить детали для выбранного объекта', 'e');
    },
    moreMinNull(num) {
      return moreMinusNum(num);
    },  
    addWaybill(to = 'add') {
      this.keyAddWaybill = random(1, 999);
      this.type_open = to;
    },
    async unmount_get_all() {
      this.loader = true;
      await this.fetchAllShipmentsAssemble({ light: true });
      this.loader = false;
    },
    toSetOrders(shipments) {
      if (shipments.cbeds && shipments.cbeds.length)
        this.filterAssemblByShipments(shipments.cbeds);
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
      this.span = eSelectSpan(this.span, span);
      this.selectedAss = ass;
    },
    keySearch(str) {
      this.sortAssemply(str);
    },
	},
	async mounted() {
    this.loader = true;
    await this.fetchAllShipmentsAssemble({ light: true });
    await this.fetchAssemblePlan('cbed');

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