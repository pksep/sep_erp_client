<template>
	<div>
		<h3>Металлообработка</h3>
    <p
      class='hover active'
      style="text-align: end;"
      @click='showArchive'>
      {{ isArchive ? "все металлообработки" : "металлообработки в архиве" }}
    </p>
		<div class="block open_operations"> 
      <button class="btn" @click='openOperation'>Детали по операциям</button>
      <span style="margin-left: 10px;">Всего операций: {{ operation_stack.length }}</span>
      
      <span class='sort_span'>
      </span>
    </div>

    <h4>Сортировка по родителю по родителю: </h4>
    <SelectObject @unmount="unmount_select_object" />

    <div class='table_block'>
      <div>
        <ShipmentList
          @unmount_set='toSetOrders'
          @unmount_set_work='toSetOrdersMetal'
          @unmount_get_all='unmount_get_all'
          :getShipments='getShipments'
          :workings='metalloworkingsWorkings'
        />
      </div>
      <div class="table-scroll" style='margin-left: 5px;'>
        <table id='tablebody'>
          <tbody class='fixed_table'>
            <tr>
              <th>№</th> 
              <th>Артикул Детали</th>
              <th>Нимаенование Деталь</th>
              <th>Заказано / Сделано / Осталось / Отгружено/ Осталось </th>
              <th>Дата план. отгрузки</th>
              <th>Заказы</th>
              <th class='th_showZagParam' @click='showZagParam = !showZagParam'>
                <p v-if='showZagParam' >Параметры Заготовки</p>
                <p v-else class='showZagParam tooltip'>
                  <span class='tooltiptext'>Показать параметры Заготовки</span>
                </p>
              </th>
              <th>Материал</th>
              <th id='operation'>Операции</th>
              <th>Готовность</th>
              <th id='doc'>Документы</th>
              <th>Время на изг-е, ч</th>
              <th>Отходы (стружка), кг</th>
              <th id='discription'>Прим.</th>
            </tr> 
            <tr>
              <th colspan="4">
                <Search
                  :placeholder="'Поиск по Артиклу, Наименованию и Заготовки'"
                  @unmount='keySearch'
                />
              </th>
              <th colspan="13"></th>
            </tr>
          </tbody>
          <tr
            v-for='(metalowork, inx) of getMetaloworkings' :key='metalowork'
            @click='e => setObject(metalowork, e.target.parentElement)'
            :class='metalowork?.detal.ban === true ? "delete_operation td-row" : "td-row"'>
            <th>{{ inx + 1 }}</th>
            <td npo-copy npo-copy-content>{{ metalowork?.detal?.articl || "Нет детали" }}</td> <!-- Артикл Детали -->
            <td @dblclick="showInformIzdel(metalowork?.detal.id)"
              npo-copy npo-copy-content>{{ metalowork?.detal?.name || "Нет детали" }}</td> <!-- Наименование Детали -->
            <td class='center tooltip'>
              {{ metalowork.kolvo_shipments  }} |
              {{ metalowork.kolComplitOperation }} |
              {{ moreMinNull((metalowork.kolvo_shipments) - (metalowork.kolComplitOperation || 0)) }}
              <br />
              {{ metalowork.kolvo_create }} | 
              {{ moreMinNull((metalowork.kolvo_shipments) - metalowork?.kolvo_create) }}
              <span class='tooltiptext'>
                Заказано: {{ metalowork.kolvo_shipments }} <bt />
                Сделано: {{ metalowork.kolComplitOperation }}
                Осталось обработать: {{ moreMinNull((metalowork.kolvo_shipments) - (metalowork.kolComplitOperation || 0)) }}
                Отгружено: {{ metalowork.kolvo_create }}
                Осталось отгрузить: {{ moreMinNull((metalowork.kolvo_shipments) - metalowork?.kolvo_create) }}
              </span>
            </td>  <!-- Заказано / Сделано / Осталось / Отгружено/ Осталось  -->
            <td class='center'>
              {{ returnFirstDate(metalowork) }}
            </td> <!-- Дата план отгрузки -->
            <td class="center">
              <img src="@/assets/img/link.jpg" @click='returnShipmentsDateModal(metalowork?.detal, metalowork)' class='link_img' atl='Показать' />
            </td> <!-- Заказы -->
            <td class='params_td' v-if='showZagParam'>
              <TbodyZag :detal='metalowork.detal' />
            </td>
            <td v-else></td>
            <td>{{ metalowork.detal && metalowork.detal.mat_za_obj ?  metalowork.detal.mat_za_obj.name : 'Нет заготовки' }}</td>
            <td class='center' id='operation'>
              <p>{{ showOperationLength(metalowork) }}</p>
              <img src="@/assets/img/link.jpg" @click='openOperationPath(metalowork)' class='link_img' atl='Показать' />
            </td> <!-- Операции -->
            <td
              v-if="metalowork.status !== 'Проведено'"
              :class='returnStatus(metalowork.status, precentWorks(metalowork)) + " tooltip center"'>
              <span>{{ precentWorks(metalowork) }}</span>
              <span class="tooltiptext">{{ metalowork.status }}</span>
            </td>
            <td v-else :class='returnStatus(metalowork.status) + " tooltip center"'>
              <span class="tooltiptext">{{ metalowork.status }}</span>
              <unicon name="check" fill="black" />
            </td> <!-- Готовность -->
            <td class='center' id='doc'>
              <img src="@/assets/img/link.jpg" v-if='metalowork.detal' @click='openDocuments(metalowork.detal)' class='link_img' atl='Показать' />
            </td> <!-- Документы -->
            <td class='hover center'>{{ showAllTimers(metalowork) }}</td> <!-- Время на изготовление -->
            <td class='center'>{{metalowork.detal?.trash ? Number(metalowork.detal.trash)?.toFixed(3) : 'Нет детали'}}</td>
            <td class='center' id='discription'>
              <img src="@/assets/img/link.jpg" @click='openDescription(metalowork.description)' class='link_img' atl='Показать' />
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

      <button class="btn-small" @click='exportToExcel'>Экспорт в EXCEL</button>
      <button class="btn-small" @click='printPage'>Печать</button>
    </div>
    <DescriptionModal
      v-if='description'
      :key='descriptionKey'
      :parametrs='description'
    />
    <OpensFile
      :parametrs='itemFiles'
      v-if="itemFiles.length"
      :key='keyWhenModalGenerateFileOpen'
    />
    <OperationPathModal
      :metaloworking='metaloworking_props'
      v-if="showOperationPathModal"
      :key='keyOperationPathModal'
    />
    <OperationModal
      :key='key_operation_m'
      v-if='show_operaiton_m && operation_stack.length'
      :parametrs='operation_stack'
      :is_type='"det"'
    />
    <ShipmentsModal
      v-if='shipmentKey'
      :key='shipmentKey'
      :izd='izdForSchipment'
    />
    <DetalModal
      :key='detalModalKey'
      v-if='parametrs_detal'
      :id='parametrs_detal'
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
import SelectObject from '@/components/SelectObject';
import { worksHorsOperations } from '@/js/operation';
import { returnShipmentsDate } from '@/js/operation';
import OpensFile from '@/components/FileBase/OpenFile';
import { enumStatus, returnStatus } from '../js/operation';
import DetalModal from '@/components/BaseDetal/DetalModal';
import { mapActions, mapGetters, mapMutations } from 'vuex';
import TbodyZag from '@/components/Metalloworking/TableZag';
import DescriptionModal from '@/components/DescriptionModal';
import ShipmentsModal from  '@/components/Sclad/ShipmentsToIzed';
import OperationModal from '@/components/Sclad/WorkingsOperations';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import OperationPathModal from '@/components/Metalloworking/OperationPathMetaloworking';

export default {
	data() {
		return{
      metaloworking: [],

      descriptionKey: random(1, 999),
      description: '',
      itemFiles: [],
      keyWhenModalGenerateFileOpen: random(1, 999),
      key_operation_m: random(1, 999),
      show_operaiton_m: false, 
      operation_stack: [],

      shipmentKey: null,

      keyOperationPathModal: random(1, 999),
      showOperationPathModal: false,

      metaloworking_props: null,

      loader: false,
      showZagParam: false,

      enumStatus: enumStatus,

      span: null,
      selectMetalloworking: null,
      isArchive: false,
      izdForSchipment: null,

      detalModalKey: random(1, 999),
			parametrs_detal: false,
      metalloworkingsWorkings: [],
		}
	},
	computed: {
    ...mapGetters([
      'getShipments',
      'getTypeOperations',
      'getMetaloworkings',
      'ShipmentList',
      'getWorkings'
    ])
  },
	components: {
    DescriptionModal,
    OpensFile,
    TbodyZag,
    OperationPathModal,
    OperationModal, 
    ShipmentsModal,
    ShipmentList,
    DetalModal,
    SelectObject
  },
	methods: {
    ...mapActions([
      'fetchAllShipmentsMetaloworking', 
      'fetchMetaloworking',
      'getAllTypeOperationsStatic',
      'fetchMetalloworkingDelete',
      'fetchCombackMetallowork',
      'fetchAllWorkings',
      'fetchIncludesDetal',
      'getAllChildrensListCbed',
      'getAllChildrensListProduct',
      'fetchExportExcelMetalloworking'
    ]),
    ...mapMutations([
      'filterMetaloworkingByShipments', 
      'breackFIlterMetal',
      'sortMetallZag'
    ]),
    async unmount_get_all() {
      this.loader = true;
      await this.fetchAllShipmentsMetaloworking({ light: true });
      this.loader = false;
    },
    async unmount_select_object(data) {
      if (!data) {
        this.loader = true;
        this.breackFIlterMetal();
        this.loader = false;
        return null;
      }
			const { select_type, obj } = data;

      this.loader = true;
      // Получить всех детей по выбранному объекту
      const { detals } = select_type == 'prod' ? 
        await this.getAllChildrensListProduct(obj.id)
        : await this.getAllChildrensListCbed(obj.id);

      this.loader = false;

      if (detals)
        this.filterMetaloworkingByShipments(detals);
      else return showMessage('', 'Не удалось получить детали для выбранного объекта', 'e');
    },
    moreMinNull(num) {
      return moreMinusNum(num);
    },  
    keySearch(str) {
      this.sortMetallZag(str);
    },
    showOperationLength(obj) {
      return obj?.tech_process?.operations?.length || 0;
    },
    showInformIzdel(id) {
      if (!id) return false;
      this.parametrs_detal = id;
      this.detalModalKey = random(1, 999);
		},
    returnStatus(status, precent = 0) {
      return returnStatus(status, precent);
    },
    precentWorks(metal) {
      return metal.precentCreated + '%';
    },
    returnFirstDate(metall, znach_return = 1) {
      const shipments = metall?.detal?.shipments;
      return shipments ? returnShipmentsDate(shipments, znach_return) : '-';
    },
    combackArchive() {
      if (!this.selectMetalloworking)
        return showMessage('', 'Выберите объект для изменения', 'w');

      this.fetchCombackMetallowork(this.selectMetalloworking.id)
        .then(() => {
          return showMessage('', 'Металлообработка возвращена из архива', 's');
        })
        .catch(() => {
          return showMessage('', 'Металлообработку не удалось вернуть из архива', 's');
        });
    },
    showArchive() {
      this.isArchive = !this.isArchive;
      this.fetchMetaloworking(this.isArchive);
    }, 
    setObject(obj, e) {
      console.log(obj);
      this.span = eSelectSpan(this.span, e);
      this.selectMetalloworking = obj;
    },
    async removeObject() {
      if (!this.selectMetalloworking) return showMessage('', 'Выберите объект для удаления', 'w');
      await this.fetchMetalloworkingDelete(this.selectMetalloworking.id);
      return showMessage('', 'Статус Металлообработки изменен', 's');
    },
    printPage() {
      this.showZagParam = true;
      print({
        printable: 'tablebody',
        type: 'html',
        targetStyles: ['*'],
        documentTitle: 'Металлообработка',
        ignoreElements: ['operation', 'doc', 'discription'],
        font_size: '10pt'
      });
    },
    toSetOrders(shipments) {
      this.filterMetaloworkingByShipments(shipments.detals);
    },
    toSetOrdersMetal(work) {
      if (!work.metall || !work.metall.length) return false;
      const arr = [];
      for (const item of work.metall) {
        if (item.detal) arr.push(item.detal);
      }
      this.filterMetaloworkingByShipments(arr);
    },
    openOperationPath(metalowork) {
      if (!metalowork.tech_process || !metalowork.tech_process.operations)
        return showMessage('', 'Нет Технологической операции!', 'w');

      this.metaloworking_props = metalowork;
      this.keyOperationPathModal = random(1, 999);
      this.showOperationPathModal = true;
    },
    async openDocuments(detal) {
      // Получить документы
      this.loader = true;
      const res = await this.fetchIncludesDetal({
        id: detal.id,
        include: ['documents']
      });
      if (!res || !res.documents) return showMessage('', 'Нет документов', 'w');
      this.loader = false;

      this.keyWhenModalGenerateFileOpen = random(1, 999);
      this.itemFiles = res.documents;
    },
    openDescription(description) {
      this.descriptionKey = random(1, 999);
      this.description = description;
    },
    openOperation() {
      this.key_operation_m = random(1, 999);
      this.show_operaiton_m = true;
    },
    async returnShipmentsDateModal(izd) {
      this.shipmentKey = random(1, 999);
      this.izdForSchipment = { izd, type: 'detal' };
    },
    filterOperation() {
      for (const metal of this.getMetaloworkings) {
        if (!metal.tech_process || !metal.tech_process.operations) continue;
        for (const oper of metal.tech_process.operations) {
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
    async exportToExcel() {
      const blob = await this.fetchExportExcelMetalloworking();
      if (!blob) return showMessage('', "Не удалось сформировать таблицу", 'e');
      console.log(blob)

      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);

      let dt = new Date().toLocaleString('ru-RU').split(', ');
      dt = dt.join('_');
    
      link.download = `Металлообработка_${dt}.xlsx`;
      link.click();
      
      URL.revokeObjectURL(link.href);
      link.remove();
    }
  },
	async mounted() {
    this.loader = true;
    await this.fetchAllShipmentsMetaloworking({ light: true });
    await this.getAllTypeOperationsStatic({
      forWorking: 'metal'
    });
    await this.fetchMetaloworking();
    this.filterOperation();

    await this.fetchAllWorkings();
    this.metalloworkingsWorkings = this.getWorkings.filter(el => el.type == 'metall');
    this.loader = false;
	}
}
</script>
<style scoped>
.table_block {
  display: flex;
  overflow: auto;
  height: 800px;
}
.table_block>div:first-child {
  display: flex;
  margin-top: 10px;
}
#operation>p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}
.block {
  padding: 5px;
  display: flex;
  align-items: center;
}
.block .btn {
  margin: 0px;
}
td {
  width: 100px;
  word-break: break-all;
}
.sort_span {
  margin-left: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
}
.sort_span>label {
  color: black;
  margin: 0px;
}
.params_td {
	padding: 0px;
}
</style>