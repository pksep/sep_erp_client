<template>
	<div> 
		<h3>Скомплектованные наборы</h3>
    <div class="block">
      <strong style='margin-left: 20px'>Фильтрация по наборам:</strong>
      <select class='btn-small select-small' v-model='sort_kit_count'>
        <option value="all">Все</option>
        <option value="no_transfer">Не переданы на производство</option>
        <option value="no_ship">Не отгружены полностью</option>
      </select>

      <div class="filter-resp-body">
        <div class="filter-resp">
          <strong style='margin-left: 20px'>Фильтрация по сборщикам:</strong>
          <img
            src="@/assets/img/link.jpg"
            @click='selectUser("filter_responsible")' class='link_img' atl='Показать'
          />
        </div>
        <span>{{ responsible_user?.initial }}</span>
      </div>
    </div>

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
            <th rowspan="3">
              <unicon name="check" fill="royalblue" />
            </th>
            <th rowspan="3">№</th>
            <th rowspan="3">Изображение</th>
            <th rowspan="3">Тип</th>
            <th rowspan="3">Обозначение</th>
            <th rowspan="3">Наименование</th>
            <th rowspan="3">Заказано / Сделано / Осталось / Отгружено / Осталось</th>
            <th rowspan="3">Планируемая отгрузка</th>
            <th colspan="16">Наборы</th>
          </tr>
          <tr>
            <th rowspan="2">Надо собрать</th>
            <th rowspan="2">Собрано</th>
            <th colspan="6">Инфо о сборке набора</th>

            <th rowspan="2">Осталось собрать</th>
            <th rowspan="2">На складе</th>
            <th rowspan="2">Отгружено на сборку</th>
            <th rowspan="2">Осталось отгрузить</th>
            <th colspan="5">Инфо об отгрузки</th>
          </tr>
          <tr>
            <th>Выделить</th>
            <th>Кол-во</th>
            <th>№ Набора</th>
            <th>Сотрудник</th>
            <th>Информация</th>

            <th>Кол-во</th>
            <th>№ Набора</th>
            <th>Дата</th>
            <th>ФИО</th>
            <th>Информация</th>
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
            <td class="center">
              <img
                v-if="ass?.cbed?.ava_path"
                width="100" height="100" :src="pathCDN + ass?.cbed?.ava_path" alt="">
              <img v-else width="100" height="100" src="@/assets/img/not_fount_img.jpg" alt="">
            </td>
            <td class="center">{{ ass.type_izd === 'cbed' ? 'Сб.' : 'Изд.' }}</td>
            <td class='center'>
              {{ ass.cbed?.articl }}</td><!-- Обозначение -->
            <td class='center' @click='showInformIzdel(ass.cbed)'>
              {{ ass.cbed?.name }}</td> <!-- Наиенование -->
            <td class='center'>
              {{ ass?.readinessVariables }}
            </td> <!-- Заказано / Сделано / Осталось / Отгружено / Осталось -->
            <td class="center">
              {{ returnFirstDate(ass) }}
            </td> <!-- Планируемая отгрузка -->

            <td class="center">{{ ass.kolvo_shipments }}</td> <!-- Надо собрать  -->
            <td class="center">{{ ass?.KOLVO_COLLECTED }}</td> <!-- Собрано -->
            <td class="center">{{ 0 }}</td> <!-- Выделить -->
            <td class="center">{{ firstKits(ass)?.kolvo_collected }}</td> <!-- Кол-во -->
            <td class="center">{{ formingNumberKits(ass) }}</td> <!-- № Набора -->
            <td class="center">{{ showUserInitial(firstKits(ass)?.responsible_id) }}</td> <!-- Сотрудник -->
            <td class="center">
              <img
                src="@/assets/img/link.jpg"
                class='link_img' atl='Показать'
                @click='openDescription(firstKits(ass)?.description)'
              />
            </td> <!-- Информация -->

            <td class="center">{{ needCollect(ass) }}</td> <!-- Осталось собрать -->
            <td class="center">{{ ass.KOLVO_COLLECTED }}</td> <!-- На складе -->
            <td class="center">{{ ass.KOLVO_SUBMITTED }}</td> <!-- Отгружено на сборку -->
            <td class="center">{{ leftSubmitted(ass) }}</td> <!-- Осталось отгрузить -->
            <td class="center">{{ '-' }}</td> <!-- Кол-во -->
            <td class="center">{{ '-' }}</td> <!-- № Набора -->
            <td class="center">{{ '-' }}</td> <!-- Дата -->
            <td class="center">{{ '-' }}</td> <!-- ФИО -->
            <td class="center">{{ '-' }}</td> <!-- Информация -->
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
import { PATH_TO_FILE_CDN } from '@/js/path';
import { returnStatus } from '@/js/operation';
import ComplectKitModal from './ComplectKitModal';
import OpensFile from '@/components/FileBase/OpenFile';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import DescriptionModal from '@/components/DescriptionModal';
import ModalUsersList from '@/components/Users/ModalListUser';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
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
      type_open_user: 'set_for_kits', // filter_responsible
      selectOneAssKit: null,
      kolvo_uncomplit: 1,

      val_status: 'Собрано',
      val_search_str: null,
      val_change_offset: 0,

      sort_kit_count: 'all',
      sort_responsible_id: 0,

      responsible_user: null,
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
  watch: {
    sort_kit_count: async function() {
      this.loader = true;
      await this.updateData();
      this.loader = false;
    }
  },
  computed: {
    ...mapGetters([
      'getShipments',
      'getAssembles',
      'getWorkings',
      'getUsers'
    ]),
    pathCDN() {
      return PATH_TO_FILE_CDN;
    }
  },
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
      if (this.type_open_user === 'set_for_kits') {
        this.fetchUpdateAssembleKitResponsible({
          id: this.getAssembles[this.selectUserIndex]?.kit?.id,
          user_id: user?.id,
        });
      }
      if (this.type_open_user === 'filter_responsible') {
        this.responsible_user = user; 
      }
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
        const [kit] = ass.assembly_kits;
        ass.kit = kit;
        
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
    /**
     * set_for_kits - Для выбора исполнителя для набора, передается с индексом 
     * filter_responsible - пользователь по которому будут отсортированы наборы
     */
    selectUser(type_open = 'set_for_kits', inx = null) {
      if (type_open === 'set_for_kits')
        this.selectUserIndex = inx;

      this.type_open_user = type_open;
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
    returnFirstDate(ass) {
      const { shipments } = ass?.cbed;
  
      return shipments && shipments.length ? shipments[0].date_shipments : '-';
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
        search_str: this.val_search_str,
        sort_kit_count: this.sort_kit_count,
        responsible_id: this.responsible_user?.id
      });

      await this.fetchGetAllAssembleKit({
        offset: this.val_change_offset,
        status: this.val_status,
        search_str: this.val_search_str,
        sort_kit_count: this.sort_kit_count,
        responsible_id: this.responsible_user?.id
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
    },
    needCollect({ kolvo_shipments, KOLVO_COLLECTED }) {
      return moreMinusNum(kolvo_shipments - KOLVO_COLLECTED);
    },
    firstKits({ assembly_kits }) {
      const [kit] = assembly_kits;
      return kit;
    },
    formingNumberKits({ assembly_kits }) {
      const [kit] = assembly_kits;
      if (!kit) return '-';
      
      const date = new Date(kit.createdAt).toLocaleDateString("ru-RU");
      return `${kit?.number_order || kit.id}-${date}`
    },
    leftSubmitted({ KOLVO_SUBMITTED, KOLVO_COLLECTED }) {
      return moreMinusNum(KOLVO_COLLECTED - KOLVO_SUBMITTED);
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
  display: flex;
  align-items: center;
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
.filter-resp-body {
  display: flex;
  flex-direction: column;
}
.filter-resp-body span {
  padding-left: 20px;
}
.filter-resp {
  display: flex;
  align-items: center;
}
.filter-resp>img {
  margin-left: 5px;
}
</style>