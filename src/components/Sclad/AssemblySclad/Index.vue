<template>
	<div>
		<h3>Сборка Склад</h3>
    
    <h4>Сортировка по родителю по родителю: </h4>
    <SelectObject @unmount="unmount_select_object" />

    <div class='table_block'> 
      <ShipmentList
        @unmount_set='toSetOrders'
        @unmount_get_all="unmount_get_all"
        @unmount_set_work='toSetOrdersAss'
        :getShipments='getShipments'
        :workings='assemblyWorkings'
      /> 
      <div class="table-scroll" style="margin-left: 5px;">
        <table id='tablebody'>
          <tr class='fixed_table_85'>
            <th>№</th>
            <th>Тип</th>
            <th>Артикул</th>
            <th>Наименование</th>
            <th>Заказано / Сделано / Осталось / Отгружено/ Осталось </th>
            <th>Дата план. отгрузки</th>
            <th>Заказы</th>
            <th>Потребность по заказам покупателя</th>
						<th>Дефицит с уч. мин. остатка</th>
						<th>Кол-во на складе</th>
            <th id='operation'>Операции</th>
						<th>Готовность в %</th>
						<th>Редактировать</th>
						<th style="cursor: pointer;">
							<unicon
                name="check"
                fill="royalblue"
                v-if="!seleciton_tr.length"
                @click="selectAllObject('add')" />
              <unicon name="times" fill="red" v-else @click="selectAllObject('clear')" />
						</th>
          </tr> 
          <tr>
            <th colspan="5">
              <Search
                :placeholder="'Поиск по Артиклу и Наименованию'"
                @unmount='keySearch'
              />
            </th>
            <th colspan="13"></th>
          </tr>
          <tr
            v-for='(assemble, inx) of getAssembles' :key='assemble'
            @click='e => setObject(assemble, e.target.parentElement)'
            @dblclick='openIzd(assemble)'
            class='td-row'>
            <td class="center">{{ inx + 1}}</td>
            <td class="center"><strong>{{ assemble.type_izd == 'prod' ? 'Изд.' : 'СБ' }}</strong></td>
            <td>{{ assemble?.cbed?.articl || 'Нет артикла' }}</td>
            <td>{{ assemble?.cbed?.name || 'Нет наименования' }}</td>
            <td class='center tooltip'>
              {{ assemble.kolvo_shipments }} |
              {{ assemble.kolComplitOperation }} |
              {{ moreMinNull(assemble.kolvo_shipments - (assemble.kolComplitOperation || 0)) }}
              <br />
              {{ assemble.kolvo_create }} |
              {{ moreMinNull(assemble.kolvo_shipments - assemble?.kolvo_create) }}
              <span class='tooltiptext'>
                Заказано: {{ assemble.kolvo_shipments }} <bt />
                Сделано: {{ assemble.kolComplitOperation }}
                Осталось обработать: {{ moreMinNull(assemble.kolvo_shipments - (assemble.kolComplitOperation || 0)) }}
                Отгружено: {{ assemble.kolvo_create }}
                Осталось отгрузить: {{ moreMinNull(assemble.kolvo_shipments - assemble?.kolvo_create) }}
              </span>
            </td>  <!-- Заказано / Сделано / Осталось / Отгружено/ Осталось  -->            
            <td class='center'>
              {{ returnFirstDate(assemble?.cbed?.shipments) == '-' ? returnFirstDate(assemble?.workings) : returnFirstDate(assemble?.cbed?.shipments) }}
            </td> <!-- Дата план. отгрузки -->
            <td class="center">
              <img src="@/assets/img/link.jpg" @click='returnShipmentsDateModal(assemble?.cbed, assemble.type_izd)' class='link_img' atl='Показать' />
            </td> <!-- Заказы -->
						<td class="center">{{ assemble?.cbed?.shipments_kolvo }}</td> <!-- Потребность по заказам покупателя -->
            <td class="center">{{ returnDificit(assemble?.cbed, assemble.type_izd) }}</td> <!-- Дефицит с уч. мин. остатка -->
            <td class="center">{{ assemble?.type_izd === 'cbed' ? assemble.cbed?.cbed_kolvo : assemble.cbed?.product_kolvo }}</td> <!-- Кол-во на складе -->
            <td class='center' id='operation'>
              <p>{{ showOperationLength(assemble) }}</p>  
              <img src="@/assets/img/link.jpg" @click='openOperationPath(assemble)' class='link_img' atl='Показать' />
            </td> <!-- Операции -->
            <td 
              v-if="assemble.status !== 'Проведено'"
              :class='returnStatus(assemble.status, precentWorks(assemble)) + " tooltip center"'>
              <span>{{ precentWorks(assemble) }}</span>
              <span class="tooltiptext">{{ assemble.status }}</span>
            </td>
            <td v-else :class='returnStatus(assemble.status) + " tooltip center"'>
              <span class="tooltiptext">{{ assemble.status }}</span>
              <unicon name="check" fill="black" />
            </td> <!-- Готовность -->
            <td class="center">
              <!-- Здесь открывается модальное окно со всеми Запусками в производство -->
              <img src="@/assets/img/link.jpg" @click='OpenWorkersForIzd(assemble)' class='link_img' atl='Показать' />
            </td>
            <td class="center">
              <div class='center_block checkbox_parent' style="border: none; border-bottom: 1px solid #e4e4e4ce">
                <p class="checkbox_block" @click="e => selectItem(e.currentTarget, assemble)"></p>
              </div>
            </td>
          </tr>
        </table> 
      </div>
    </div> 
    <div class="container__out-btn-control">
      <div class="btn-control out-btn-control wh_70p">
        <button class="btn-small" @click='printPage'>Печать</button>
        <button class="btn-small btn-del" @click='toArchive'>Переместить в архив</button>
      </div>
    </div>
    <DescriptionModal
      v-if='descriptionKey'
      :key='descriptionKey'
      :parametrs='description'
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

    <CbedModalInfo
      :id='open_cbed'
      :key='cbedModalKey'
      v-if='open_cbed'
    />
    <ProductModalInfo
      :id='parametrs_product'
      :key='productModalKey'
      v-if='parametrs_product'
    />
		<WorkersForIzd
      v-if="WorkersForIzdKey && WorkersForIzdIzd"
      :ass="WorkersForIzdArr"
      :key="WorkersForIzdKey"
      :izd="WorkersForIzdIzd"
    />
    <PromptMiniModal
      v-if="promtKeys"
      :text="'Перенести ' + seleciton_tr.length + ' в архив?'"
      :key="promtKeys"
      @unmount="unmount_promt"
    />
    <OperationPathModal
      :assemble='assemble_props'
      v-if="showOperationPathModal"
      :key='keyOperationPathModal'
    />

    <Loader v-if='loader' />
	</div>
</template>

<script>
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/js/';
import { eSelectSpan } from '@/js/methods';
import { enumStatus } from '@/js/operation';
import WorkersForIzd from '../WorkersForIzd.vue';
import SelectObject from '@/components/SelectObject';
import { returnShipmentsDate } from '@/js/operation';
import { worksHorsOperations } from '@/js/operation';
import OpensFile from '@/components/FileBase/OpenFile';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import { precentWorksAsOperation } from '@/js/operation';
import PromptMiniModal from '@/components/PromptMiniModal';
import { moreMinusNum, returnDificit } from '@/js/methods';
import { mapActions, mapGetters, mapMutations } from 'vuex';
import DescriptionModal from '@/components/DescriptionModal';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import OperationPathModal from '@/components/Assembly/OperationPathModal';

export default {
	data() {
		return{
      assembles: [],
      descriptionKey: null,
      description: '',
      itemFiles: [],
      keyWhenModalGenerateFileOpen: random(1, 999),

      operation_stack: [],

      izdForSchipment: null,
      shipmentKey: null,
      assemblyWorkings: [],

      loader: false,

      enumStatus: enumStatus,

      span: null,
      selectAssembly: null,

      open_cbed: null,
      cbedModalKey: null,
 
      parametrs_product: null,
      productModalKey: null,

      sort_type: 'all',

			WorkersForIzdArr: [],
			WorkersForIzdKey: 0,
			WorkersForIzdIzd: null,

      seleciton_tr: [],
      promtKeys: 0,

      keyOperationPathModal: random(1, 999),
      showOperationPathModal: false,
      assemble_props: null,
		}
	},
  computed: mapGetters([
    'getShipments',
    'getAssembles',
    'getWorkings'
  ]),
	components: {
    DescriptionModal,
    OpensFile,
    ShipmentsModal,
    ShipmentList,
    CbedModalInfo,
    ProductModalInfo,
		WorkersForIzd,
    PromptMiniModal,
    OperationPathModal,
    SelectObject
  },
  watch: {
    sort_type: function(val) {
      this.sortAssemblyType(val);
    }
  },
	methods: {
    ...mapActions([
      'fetchAllShipmentsAssemble',
      'fetchAssemble',
      'getOneCbEdField',
      'fetchAssemblyDelete',
      'fetchCombackAssemble',
      'fetchAllWorkings',
      'fetchIncludesProduct',
      'fetchAssemblyDelete'
    ]),
    ...mapMutations([
      'filterAssemblByShipments',
      'sortAssemply',
      'sortAssemblyType',
      'breackFIlterAssembl'
    ]),
    async combackArchive() {
      if (!this.selectAssembly)
        return showMessage('', 'Выберите объект для изменения', 'w');

      const res = await this.fetchCombackAssemble(this.selectAssembly.id);
      if (res) return showMessage('', 'Сборка возвращена из архива', 's');
      else return showMessage('', 'Сборку не удалось вернуть из архива', 's');
    },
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
        const { cbeds } = await this.fetchIncludesProduct({ id: obj.id, include: ["cbeds"] });
        if (cbeds) children_cbeds = cbeds;

      } else if (select_type == 'cbed' && obj?.listCbed) {
        const { listCbed } = obj;
        const pars_cbed = listCbed ? JSON.parse(listCbed) : [];
        if (pars_cbed && pars_cbed.length) {
          children_cbeds = pars_cbed.map(el => el.cb );
        }
      }
      this.loader = false;

      if (children_cbeds)
        this.filterAssemblByShipments(children_cbeds);
      else return showMessage('', 'Не удалось получить детали для выбранного объекта', 'e');
    },
		async unmount_get_all() {
      this.loader = true;
      await this.fetchAllShipmentsAssemble({ light: true });
      this.loader = false;
    },
    async unmount_promt(isOk) {
      this.promtKeys = 0;

      if (isOk) { 
        this.loader = true;
        for (const item of this.seleciton_tr) {
          await this.fetchAssemblyDelete(item.id);
        }
      }

      this.seleciton_tr = [];
      this.setAllItemTr();
      this.loader = false;
    },
    selectAllObject(actions) {
      const items_td = document.querySelectorAll("#tablebody .checkbox_block");

      if (actions === 'add') this.seleciton_tr = this.getAssembles;
      else this.seleciton_tr = [];

      items_td.forEach(el => {
        if (actions === 'add')
          el.classList.add("checkbox_block_select");
        else el.classList.remove("checkbox_block_select");
      });
    },
    setAllItemTr() {
      const items = document.getElementsByClassName('checkbox_block_select');
      for (const item of items) {
        console.log(item);
        item?.classList?.remove('checkbox_block_select');
      }
    },
		OpenWorkersForIzd(ass) {
      this.WorkersForIzdArr = ass;
      this.WorkersForIzdKey = random(1, 999);
      this.WorkersForIzdIzd = ass?.cbed;
    },
		returnDificit(cbed, type) {
      if (!cbed) return 0;
      const kol = type == 'cbed' ? cbed?.cbed_kolvo : cbed?.product_kolvo;
      return returnDificit(cbed, kol);
    },
		openModalWorkings(cbed) {
      if (!cbed) return 0;
    },
    keySearch(str) {
      this.sortAssemply(str);
    },
    showOperationLength(obj) {
      return obj?.tech_process?.operations?.length || 0;
    },
    setObject(obj, e) {
      console.log(obj);
      this.span = eSelectSpan(this.span, e);
      this.selectAssembly = obj;
    },
    async removeObject() {
      if (!this.selectAssembly) return showMessage('', 'Выберите объект для удаления', 'w');
      await this.fetchAssemblyDelete(this.selectAssembly.id);

      return showMessage('', 'Статус Сборки изменен', 's');
    },
    printPage() {
      print({
        printable: 'tablebody',
        type: 'html',
        targetStyles: ['*'],
        documentTitle: 'Сборка',
        ignoreElements: ['operation', 'doc', 'discription'],
        font_size: '10pt'
      });
    },
    moreMinNull(num) {
      return moreMinusNum(num);
    },  
    precentWorks(ass) { 
      return precentWorksAsOperation(ass);
    },
    returnStatus(status, precent = null) {
      if (status == this.enumStatus[1] || status == this.enumStatus[4] || precent == '100%') return 'success_operation';
      if (status == this.enumStatus[0]) return 'work_operation';
      return 'delete_operation';
    },
    toSetOrders(shipments) {
      if (shipments.cbeds && shipments.cbeds.length)
        this.filterAssemblByShipments(shipments.cbeds);
    },
    openIzd(ass) {
      const id = ass.cbed.id;
      if (!id) return false;
      if (ass.type_izd == 'cbed') {
        this.open_cbed = id;
        this.cbedModalKey = random(1, 999);
      } else {
        this.parametrs_product = id;
        this.productModalKey = random(1, 999);
      }
    },
    openDescription(description) {
      this.descriptionKey = random(1, 999);
      this.description = description;
    },
    async openDocuments(id, type_izd) {
      this.loader = true;
      let obj = type_izd == 'cbed' ? await this.getOneCbEdField({fields: 'documents', id}) :
        await this.fetchIncludesProduct({include: ['documents'], id});
      this.loader = false;

      if (!obj?.documents && !obj?.documents?.length)
        return showMessage('', 'Документов нет', 'w', this);

      this.keyWhenModalGenerateFileOpen = random(1, 999);
      this.itemFiles = obj.documents;
    },
    returnFirstDate(shipments, znach_return = 1) {
      return returnShipmentsDate(shipments, znach_return);
    },
    showAllTimers(work) {
      const operations = work?.tech_process?.operations;
      if (!operations || operations.length == 0) return 0;

      return worksHorsOperations(operations, work.kolvo_shipments);
    },
    toSetOrdersAss(work) {
      if (!work.assemble || !work.assemble.length) return false;
      const arr = [];
      for (const item of work.assemble) {
        if (item.cbed) arr.push(item.cbed);
      }
      this.filterAssemblByShipments(arr);
    },
    returnShipmentsDateModal(izd, type) {
      this.izdForSchipment = { izd, type: type };
      this.shipmentKey = random(1, 999);
    },
    selectItem(el, obj) {
      el.classList.toggle("checkbox_block_select");

      this.seleciton_tr = this.seleciton_tr.filter(el => el.id !== obj);

      let find = false;
      for (const item of this.seleciton_tr) {
        if (item.id === obj.id) find = true;
      }

      if (find) this.seleciton_tr = this.seleciton_tr.filter(el => el.id !== obj);
      else if (!find || !this.seleciton_tr.length)
        this.seleciton_tr.push(obj);
    },
    toArchive() {
      this.promtKeys = random(1, 999);
    },
    openOperationPath(assemble) {
      if (!assemble?.tech_process?.operations) return showMessage('', 'Нет Технологической операции или операций! ', 'w');
      this.assemble_props = assemble;
      this.keyOperationPathModal = random(1, 999);
      this.showOperationPathModal = true;
    },
	},
	async mounted() {
    this.loader = true;
    await this.fetchAllShipmentsAssemble({ light: true });
    await this.fetchAssemble();

    await this.fetchAllWorkings();
    this.assemblyWorkings = this.getWorkings.filter(el => el.type == 'ass');
    this.loader = false;
	}
}
</script>
<style scoped>
#operation>p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}
.table_block{
  display: flex;
} 
.block {
  padding: 5px;
}
.block .btn {
  margin: 0px;
}
td {
  width: 100px;
  word-break: break-all;
}
</style>