<template>
	<div> 
		<h3>Скомплектованные наборы</h3>
    <Pagination
				:len="count_pagination"
        :key="count_pagination"
				style="margin-top: 10px;"
				@unmount="unmount_pagination"
			/>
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
            <th>
              <unicon name="check" fill="royalblue" />
            </th>
            <th>№</th>
            <th>Тип</th>
            <th>Обозначение</th>
            <th>Наименование</th>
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
            <th colspan="7">
              <Search
                :placeholder="'Поиск по Артиклу и Наименованию'"
                @unmount='keySearch'
              />
            </th>
            <th colspan="13"></th>
          </tr>
          <tr
            v-for='(ass, inx) of getAssembles'
            :key='ass.id'
            @click="selectObject(ass)"
            class='td-row'>
            <td>
              <div class='center_block checkbox_parent' style='border: none; border-bottom: 1px solid #e4e4e4ce'>
                <p class="checkbox_block" @click='e => toProduction(ass, e.target)'></p>
              </div>
            </td>
            <td class="center">{{ returnOffsetInx(inx) }}</td>
            <td class="center">{{ ass.type_izd === 'cbed' ? 'Сб.' : 'Изд.' }}</td>
            <td class='center'>
              {{ ass.cbed?.articl }}</td><!-- Обозначение -->
            <td class='center' @click='showInformIzdel(ass.cbed)'>
              {{ ass.cbed?.name }}</td> <!-- Наиенование -->

            <td class='center'>
              {{ ass?.kit?.kolvo_collected }}
            </td> <!-- Кол-во --> 
            <td class="center">{{ getReversDate(ass?.kit?.createdAt) }}</td> <!-- Дата комплектации --> 
            <td class="center">
              <p>{{ showUserInitial(ass?.kit?.responsible_id) }}</p>
              <img src="@/assets/img/link.jpg" @click='selectUser(inx)' class='link_img' atl='Показать' />
            </td><!-- ФИО Исполнитель -->
            <td class="center">
              <img src="@/assets/img/link.jpg" @click='returnShipmentsDateModal(ass?.cbed, ass.type_izd)' class='link_img' atl='Показать' />
            </td> <!-- Заказы -->
            <td class='center'>{{ ass?.kit?.status }}</td> <!-- Статус -->

            <td class="center">{{ ass?.kit?.date_to_work }}</td><!-- Дата передачи на производство --> 
            <td class="center">{{ ass?.kit?.kolvo_submitted }}</td><!-- Колво --> 
            <td class="center">{{ showUserInitial(ass?.kit?.receiving_user_id) }}</td><!-- ФИО принимающего-->
            <td class='center' id='doc'>
              <img src="@/assets/img/link.jpg" @click='openDocuments(ass)' class='link_img' atl='Показать' />
            </td> <!-- Документы -->
            <td class='center'>
              <img src="@/assets/img/link.jpg" @click='openDescription(ass?.kit?.description)' class='link_img' atl='Показать' />
            </td> <!-- Примечание -->
            <td class='center'>
              <div v-if='ass?.kit?.status !== "Собрано"'>
                <unicon name="check" fill="royalblue" />
              </div>
              <div v-else>
                <unicon name="times" fill="red" />
              </div>
            </td>
          </tr>
        </table>
      </div> 
    </div>

    <div class="container__out-btn-control">
      <div class='btn-control out-btn-control wh_70p'>
        <div v-if="selectOneAssKit" class="uncomplect_block"> 
          <p><strong>Наименование: </strong>{{ cuteObjectName(selectOneAssKit?.cbed?.name) }}</p>
          <div style="width: 40%;">
            <input type="number"
              :value="this.selectOneAssKit.kolvo_uncomplit"
              :min="1"
              :max="this.selectOneAssKit?.kit?.kolvo_collected">

            <p>/ {{ this.selectOneAssKit.kolvo_uncomplit }}</p>

            <button class="btn-small btn-del" @click="uncomplect">Разкомплектовать</button>
          </div>
        </div>
        <button class="btn-small btn-add" @click='start'>Передать на сборку</button>
      </div>
    </div>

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
    <ComplectKitModal
      v-if='keyComplectKitModal'
      :key="keyComplectKitModal"
      :arr="toProductionArr"
    />
    <ModalUsersList
      v-if='keyModalUser'
      :key='keyModalUser'
      :get_one="true"
      @unmount='unmount_user'
    />

    <Loader v-if='loader' />
	</div>
</template>
<script>
import {
  showMessage,
  getReversDate } from '@/js/';
  import { random } from 'lodash';
import { moreMinusNum } from '@/js/methods';
import ComplectKitModal from './ComplectKitModal';
import OpensFile from '@/components/FileBase/OpenFile';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import DescriptionModal from '@/components/DescriptionModal';
import ModalUsersList from '@/components/Users/ModalListUser';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
import { returnShipmentsDate, returnStatus } from '@/js/operation';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';

export default {
	data() {
		return{
      izdForSchipment: null,
      shipmentKey: null,
      loader: false,
      keyWhenModalGenerateFileOpen: random(1, 999),
      itemFiles: [],

      span: null,
      type_open: 'open',
      assemblyWorkings: [],
      
      description: '',
      descriptionKey: random(1, 999),

      parametrs_cbed: null,
      cbedModalKey: null,

      count_pagination: 0,

      toProductionArr: [],
      keyComplectKitModal: 0,
      keyModalUser: 0,
      selectUserIndex: 0,
      selectOneAssKit: null,
      kolvo_uncomplit: 1,

      val_status: 'Собрано',
      val_search_str: null,
      val_change_offset: 0
		}
	},
	components: {
    OpensFile,
    ShipmentList,
    ShipmentsModal,
    DescriptionModal,
    CbedModalInfo,
    ComplectKitModal,
    ModalUsersList
  },
  computed: mapGetters([
    'getShipments',
    'getAssembles',
    'getWorkings',
    'getUsers'
  ]),
	methods: {
    ...mapActions([
      'fetchAllShipmentsAssemble',
      'fetchGetAllAssembleKit',
      'fetchAllWorkings',
      'getOneCbEdField',
      'getAllUsers',
      'fetchUpdateAssembleKitResponsible',
      'fetchAssenblyKitBan',
      'countAssembleKit'
    ]),
    ...mapMutations([
      'filterAssemblByShipments',
    ]),
    returnOffsetInx(inx) {
      return inx + (this.val_change_offset * 25) + 1;
    },
    moreMinNull(num) {
      return moreMinusNum(num);
    },
    async unmount_get_all() {
      this.loader = true;
      await this.fetchAllShipmentsAssemble({sort: undefined, light: true});
      this.loader = false;
    },
    unmount_user(user) {
      this.fetchUpdateAssembleKitResponsible({
        id: this.getAssembles[this.selectUserIndex]?.kit?.id,
        user_id: user?.id,
      });
    },
    uncomplectPrepare() {
      if (!this.toProductionArr.length) {
        this.selectOneAssKit = null;
        this.kolvo_uncomplit = 0;
        return false;
      }

      this.selectOneAssKit = this.toProductionArr[this.toProductionArr.length - 1];
    },
    toProduction(ass, e = null) {
      if (e) {
        if (e.classList.contains('checkbox_block_select')) {
          this.span = null;
          e.classList.remove('checkbox_block_select')
        } else 
          e.classList.add('checkbox_block_select');
      }

      console.log(ass);

      let check = true;
      // Проверяем на дублирование 
      for (const izdd of this.toProductionArr) {
        if (izdd?.id == ass?.id) {
          this.toProductionArr = this.toProductionArr.filter(iz => iz.id != ass.id);
          check = false;
        }
      }
      if (check) {
        this.selectOneAssKit = ass;
        ass.kolvo_uncomplit = ass?.kit?.kolvo_collected;
        this.toProductionArr.push(ass);
      }

      this.uncomplectPrepare();
    },
    showUserInitial(user_id) {
			if (!user_id) return 'Не выбран';
			for (const item of this.getUsers) {
				if (item.id == user_id) return item.login;
			}

			return 'Не выбран';
		},
    toSetOrders(shipments) {
      if (shipments.cbeds && shipments.cbeds.length)
        this.filterAssemblByShipments(shipments.cbeds);
    },
    start() {
      if (!this.selectOneAssKit) return showMessage('', 'Выберите набор', 'i')
      this.keyComplectKitModal = random(1, 999);
    },
    selectUser(inx) {
      this.selectUserIndex = inx;
      this.keyModalUser = random(1, 999);
    },
    getReversDate(str) {
      if (!str) return "";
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
    async returnShipmentsDateModal(izd, type) {
      if (!izd.id) return false;

      this.izdForSchipment = { izd, type };
      this.shipmentKey = random(1, 999);
    },
    returnStatus(status, precent = 0) {
      return returnStatus(status, precent);
    },
    openDescription(description) {
      this.description = description;
      this.descriptionKey = random(1, 999);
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
    async keySearch(str) {
      this.val_search_str = str;
      await this.updateData();
    },
    async uncomplect() {
      if (!this.toProductionArr.length)
        return showMessage('', 'Выберите скомплектованный набор', 'w');


      for (const item of this.toProductionArr) {
        if (!item || !item?.kit?.id) continue;

        const res = await this.fetchAssenblyKitBan({
          kit_id: item.kit.id,
          kolvo: this.selectOneAssKit.kolvo_uncomplit
        });

        if (!res) showMessage('', 'Произошла ошибка', 'e');
        else showMessage('', `Комплект раскомплектован для ${item?.cbed?.name}`, 's');
      }

      this.toProductionArr = [];
      this.selectOneAssKit = null;

      document.querySelectorAll(".checkbox_block_select")
        .forEach(e => e.classList.remove('checkbox_block_select'));
    },
    async unmount_pagination(el) {
			this.loader = true;
			this.val_change_offset = el;
			await this.updateData();
			this.loader = false;
		},
    async updateData() {
      this.loader = true;

      this.count_pagination = await this.countAssembleKit({
        status: this.val_status,
        search_str: this.val_search_str
      });

      await this.fetchGetAllAssembleKit({
        offset: this.val_change_offset,
        status: this.val_status,
        search_str: this.val_search_str
      });

      this.new_request_for_table = random(1, 999);
      this.loader = false;
    },
    cuteObjectName(name) {
      if (!name) return '';

      if (name.length > 30)
        return name.substring(0, 30) + '...';

      return name;
    },
    selectObject(ass) {
      console.log(ass);
    }
  },
	async mounted() {
    this.loader = true;
    await this.fetchAllShipmentsAssemble({ light: true });

    await this.updateData();

    await this.getAllUsers({ light: true, checked_caсhе: false });
    await this.fetchAllWorkings();
    this.assemblyWorkings = this.getWorkings.filter(el => el.type == 'ass');
    this.loader = false;
	}
}
</script>
<style scoped>
.btn-control input {
  width: 50px;
}
.btn-control  {
  align-items: center;
  justify-content: space-between;
}
.uncomplect_block {
  display: flex;
  font-size: 13px;
  align-items: center;
  width: 50%;
}
.uncomplect_block>div * {
  margin-left: 5px;
}
.uncomplect_block>div {
  display: flex;
  align-items: center;
}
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