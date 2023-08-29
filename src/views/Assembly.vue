<template>
	<div>
		<h3>Сборка</h3>
    <p
      class='hover active'
      style='text-align: end;'
      @click='showArchive'>
      {{ isArchive ? "все сборки" : "сборки в архиве" }}
    </p>
		<div class="block">
      <button class="btn" @click='openOperation'>Сборочные единицы по операциям</button>
      <span style='margin-left: 10px;'>Всего операций: {{ operation_stack.length }}</span>
      <strong style='margin-left: 20px'>Сортировка по типу:</strong>
      <select class='btn-small select-small' v-model='sort_type'>
        <option value="all">Все</option>
        <option value="cbed">Сборки</option>
        <option value="prod">Изделия</option>
      </select>

      <strong style='margin-left: 20px'>Готовность к сборке:</strong>
      <select class='btn-small select-small' v-model='sort_readiness'>
        <option value="any">Любая</option>
        <option value="yes">Да</option>
        <option value="no">Нет</option>
      </select>
    </div>

    <h4>Сортировка по родителю по родителю: </h4>
    <SelectObject @unmount="unmount_select_object" />

    <div class='table_block'> 
      <div>
        <ShipmentList
          @unmount_set='toSetOrders'
          @unmount_get_all="unmount_get_all"
          @unmount_set_work='toSetOrdersAss'
          :getShipments='getShipments'
          :workings='assemblyWorkings'
        /> 
      </div>
      <div class="table-scroll" style='margin-left: 5px;'>
        <table id='tablebody'>
          <tr class='fixed_table'>
            <th>№</th>
            <th>Тип</th>
            <th>Артикул</th>
            <th>Наименование</th>
            <th>Заказано / Сделано / Осталось / Отгружено/ Осталось </th>
            <th>Дата план. отгрузки</th>
            <th>Заказы</th>
            <th id='operation'>Операции</th>
            <th>Готовность</th>
            <th>Готовность к сборке
              <span style="
                font-size: 10px;
                font-weight: normal;
                ">Собрано|Передано
              </span>
            </th>
            <th id='doc'>Документы</th>
            <th>Время на сборку, ч</th>
            <th id='discription'>Примечание</th>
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
            <td npo-copy npo-copy-content>{{ assemble?.cbed?.articl || 'Нет артикла' }}</td>
            <td npo-copy npo-copy-content>{{ assemble?.cbed?.name || 'Нет наименования' }}</td>
            <td class='center tooltip'>
              {{ assemble.kolvo_shipments }} |
              {{ assemble.kolComplitOperation }} |
              {{ moreMinNull((assemble.kolvo_shipments) - (assemble.kolComplitOperation || 0)) }}
              <br />
              {{ assemble.kolvo_create }} |
              {{ moreMinNull((assemble.kolvo_shipments) - assemble?.kolvo_create) }}
              <span class='tooltiptext'>
                Заказано: {{ assemble.kolvo_shipments }} <bt />
                Сделано: {{ assemble.kolComplitOperation }}
                Осталось обработать: {{ moreMinNull((assemble.kolvo_shipments)- (assemble.kolComplitOperation || 0)) }}
                Отгружено: {{ assemble.kolvo_create }}
                Осталось отгрузить: {{ moreMinNull((assemble.kolvo_shipments) - assemble?.kolvo_create) }}
              </span>
            </td>  <!-- Заказано / Сделано / Осталось / Отгружено/ Осталось  -->            
            <td class='center'>
              {{ returnFirstDate(assemble) }}
            </td> <!-- Дата план. отгрузки -->
            <td class="center">
              <img src="@/assets/img/link.jpg" @click='returnShipmentsDateModal(assemble?.cbed, assemble.type_izd)' class='link_img' atl='Показать' />
            </td> <!-- Заказы -->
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
            <td class='center'>
                {{ assemble?.KOLVO_SUBMITTED >= assemble.kolvo_shipments ? "Да" : "Нет" }} <br>
                <span
                  style="font-size: 12px;
                    font-weight: normal;"
                >{{ assemble.KOLVO_COLLECTED }} | {{ assemble.KOLVO_SUBMITTED }}</span>
            </td>
            <td class='center' id='doc'>
              <img src="@/assets/img/link.jpg" v-if='assemble.cbed' @click='openDocuments(assemble.cbed.id, assemble.type_izd)' class='link_img' atl='Показать' />
            </td>
            <td class='hover center'>{{ showAllTimers(assemble) }}</td>
            <td class='center' id='discription'>
              <img src="@/assets/img/link.jpg" @click='openDescription(assemble.description)' class='link_img' atl='Показать' />
            </td>
          </tr>
        </table> 
      </div>
    </div>
    <div class="btn-control">
      <button class="btn-small btn-del" v-if='!isArchive'
        @click='removeObject'>Переместить в архив</button>

      <button class="btn-small btn-add" v-if='isArchive'
        @click='combackArchive'>Вернуть из Архива</button>
      <button class="btn-small btn-del" v-if='isArchive'
        @click='removeObject'>Удалить безвозвратно</button>

      <button class="btn-small" @click='printPage'>Печать</button>
      <button class="btn-small" @click='exportToExcel'>Экспорт в EXCEL</button>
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
    <OperationPathModal
      :assemble='assemble_props'
      v-if="showOperationPathModal"
      :key='keyOperationPathModal'
    />
    <OperationModal
      :key='key_operation_m'
      v-if='show_operaiton_m && operation_stack.length'
      :parametrs='operation_stack'
      :is_type='"cb"'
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

    <Loader v-if='loader' />
	</div>
</template>

<script>
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/js/';
import { eSelectSpan } from '@/js/methods';
import { moreMinusNum } from '../js/methods';
import { enumStatus } from '../js/operation';
import SelectObject from '@/components/SelectObject';
import { worksHorsOperations } from '@/js/operation';
import { returnShipmentsDate } from '@/js/operation';
import OpensFile from '@/components/FileBase/OpenFile';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import { precentWorksAsOperation } from '@/js/operation';
import { mapActions, mapGetters, mapMutations } from 'vuex';
import DescriptionModal from '@/components/DescriptionModal';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
import OperationModal from '@/components/Sclad/WorkingsOperations';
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

      keyOperationPathModal: random(1, 999),
      showOperationPathModal: false,
      key_operation_m: random(1, 999),
      show_operaiton_m: false,

      izdForSchipment: null,
      shipmentKey: null,

      assemblyWorkings: [],

      assemble_props: null,

      loader: false,

      enumStatus: enumStatus,

      span: null,
      selectAssembly: null,
      isArchive: false,

      open_cbed: null,
      cbedModalKey: null,
 
      parametrs_product: null,
      productModalKey: null,

      sort_type: 'all',
      sort_readiness: 'any'
		}
	},
  computed: mapGetters([
    'getShipments',
    'getTypeOperations',
    'getAssembles',
    'getWorkings'
  ]),
	components: {
    OperationModal,
    DescriptionModal,
    OpensFile,
    OperationPathModal,
    ShipmentsModal,
    ShipmentList,
    CbedModalInfo,
    ProductModalInfo,
    SelectObject
  },
  watch: {
    sort_type: function(val) {
      this.sortAssemblyType(val);
    },
    sort_readiness: function(val) {
      this.sortAssemblyReadiness(val);
    }
  },
	methods: {
    ...mapActions([
      'fetchAllShipmentsAssemble',
      'fetchAssemble',
      'getAllTypeOperationsStatic',
      'getOneCbEdField',
      'fetchAssemblyDelete',
      'fetchCombackAssemble',
      'fetchAllWorkings',

      'getAllChildrensListCbed',
      'getAllChildrensListProduct',
      
      'fetchExportExcelAssembly'
    ]),
    ...mapMutations([
      'filterAssemblByShipments',
      'breackFIlterAssembl',
      'sortAssemply',
      'sortAssemblyType',
      'sortAssemblyReadiness'
    ]),
    async combackArchive() {
      if (!this.selectAssembly) return showMessage('', 'Выберите объект для изменения', 'w');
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
    keySearch(str) {
      this.sortAssemply(str);
    },
    showOperationLength(obj) {
      return obj?.tech_process?.operations?.length || 0;
    },
    async unmount_get_all() {
      this.loader = true;
      await this.fetchAllShipmentsAssemble({ light: true });
      this.loader = false;
    },
    showArchive() {
      this.isArchive = !this.isArchive;
      this.fetchAssemble(this.isArchive);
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
    precentWorks(metal) {
      return precentWorksAsOperation(metal);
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
    openOperationPath(assemble) {
      if (!assemble?.tech_process?.operations)
        return showMessage('', 'Нет Технологической операции! ', 'w');

      this.assemble_props = assemble;
      this.keyOperationPathModal = random(1, 999);
      this.showOperationPathModal = true;
    },
    openOperation() {
      this.key_operation_m = random(1, 999);
      this.show_operaiton_m = true;
    }, 
    returnFirstDate(ass, znach_return = 1) {
      const { shipments } = ass?.cbed;
  
      return shipments ? returnShipmentsDate(shipments, znach_return) : '-';
    },
    filterOperation() {
      for (const ass of this.getAssembles) {
        if (!ass.tech_process || !ass.tech_process.operations) continue;
        for (const oper of ass.tech_process.operations) {
          for (const ot of this.getTypeOperations) {
            if (oper.name == ot.id) {
              let check = true;
              for (const os of this.operation_stack) {
                if (os.id == ot.id) check = false;
              }
              if (check) {
                this.operation_stack.push(ot);
              } else check = true;
            }
          }
        }
      }
      this.operationFilter();
    },
    operationFilter() {
      if (!this.operation_stack.length) return false;
      for (let inx in this.operation_stack) {
        for (let j in this.operation_stack) {
          if (this.operation_stack[inx].id < this.operation_stack[j].id) {
            let variabl = this.operation_stack[inx];
            this.operation_stack[inx] = this.operation_stack[j];
            this.operation_stack[j] = variabl;
          }
        }
      }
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
    async returnShipmentsDateModal(izd, type) {
      this.izdForSchipment = { izd, type: type };
      this.shipmentKey = random(1, 999);
    },
    async exportToExcel() {
      const blob = await this.fetchExportExcelAssembly();
      if (!blob) return showMessage('', "Не удалось сформировать таблицу", 'e');

      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);

      let dt = new Date().toLocaleString('ru-RU').split(', ');
      dt = dt.join('_');
    
      link.download = `Сборка_${dt}.xlsx`;
      link.click();
      
      URL.revokeObjectURL(link.href);
      link.remove();
    }
	},
	async mounted() {
    this.loader = true;
    await this.fetchAllShipmentsAssemble({ light: true });
    await this.fetchAssemble();
    await this.getAllTypeOperationsStatic({
      forWorking: 'ass'
    });
    this.filterOperation();

    await this.fetchAllWorkings();
    this.assemblyWorkings = this.getWorkings.filter(el => el.type == 'ass');
    this.loader = false;
	}
}
</script>
<style scoped>
.table_block>div:first-child {
  display: flex;
  margin-top: 10px;
}
#operation>p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}
.table_block{
  display: flex;
  height: 800px;
  overflow: auto;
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