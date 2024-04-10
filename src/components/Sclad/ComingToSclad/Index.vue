<template>
  <div>
    <h3>Приход на склад от поставщика и производства</h3>
    <div>
      <div class="block header_block">
        <DatePicterRange @unmount="changeDatePicterRange" v-if="!loader" />
      </div>
    </div>
    <div style="width: fit-content">
      <div class="table-scroll">
        <table>
          <tbody class="fixed_table">
            <tr>
              <th>№</th>
              <th>№ Накладной</th>
              <th>Дата прихода</th>
              <th>№ Заказа</th>
              <th>Поставщик</th>
              <th>Основание</th>
              <th>Сумма, руб.</th>
              <th>Примечание</th>
              <th>Подробнее</th>
            </tr>
            <tr>
              <td colspan="1">Поиск:</td>
              <td colspan="8">
                <Search
                  :placeholder="'Поиск по Артиклу и Наименованию'"
                  @unmount="keySearch"
                />
              </td>
            </tr>
          </tbody>
          <tr
            class="td-row"
            v-for="(waybill, inx) of getAllWaybills"
            @dblclick="e => selectOrder(waybill, e.target.parentElement)"
            :key="waybill"
          >
            <td class="center">{{ inx + 1 }}</td>
            <td>{{ waybill.name }}</td>
            <td>
              {{
                new Date(waybill.createdAt)
                  .toLocaleString('ru-RU')
                  .split(',')[0]
              }}
            </td>
            <td>{{ waybill.name }}</td>
            <td
              v-if="
                waybill.type_сoming != 'Металлообработка' &&
                waybill.type_сoming != 'Сборка'
              "
            >
              {{ waybill.provider?.name || 'Склад' }}
            </td>
            <td v-else>
              {{
                waybill.type_сoming == 'Металлообработка'
                  ? 'Металлообработка'
                  : 'Сборка'
              }}
            </td>
            <td @click="openCheck(waybill.documents)" class="select_span_href">
              {{ waybill.documents.length ? waybill.documents[0].name : '' }}
            </td>
            <td class="center">{{ getAllSum(waybill.product) }}</td>
            <td @click="OpenDescription(waybill.description)" class="center">
              <img
                src="@/assets/img/link.jpg"
                class="link_img"
                atl="Показать"
              />
            </td>
            <td class="center tooltip" @mousemove="getDetals(waybill)">
              <div class="tooltiptext">
                <table>
                  <tr>
                    <th>Артикул</th>
                    <th>Наименование</th>
                    <th>ЕИ</th>
                    <th>Кол-во</th>
                    <th>Сумма, руб (за шт.)</th>
                    <th>Примечание</th>
                  </tr>
                  <tr v-for="prod of detals_order" :key="prod" class="td-row">
                    <td>{{ prod.art }}</td>
                    <td>{{ prod.name }}</td>
                    <td>
                      <span :value="1" v-if="prod.units_type == 1">шт</span>
                      <span :value="2" v-if="prod.units_type == 2">л</span>
                      <span :value="3" v-if="prod.units_type == 3">кг</span>
                      <span :value="4" v-if="prod.units_type == 4">м</span>
                      <span :value="5" v-if="prod.units_type == 5">м.куб</span>
                    </td>
                    <td>{{ prod.kol }}</td>
                    <td class="tooltip">
                      {{ prod.sum }}
                      <span class="tooltiptext"
                        >Общая сумма:
                        {{ Number(prod.kol) * Number(prod.sum) }}</span
                      >
                    </td>
                    <td>{{ prod.description }}</td>
                  </tr>
                </table>
              </div>
              <img
                src="@/assets/img/link.jpg"
                class="link_img"
                atl="Показать"
              />
            </td>
          </tr>
        </table>
      </div>
      <div class="btn-control">
        <button class="btn-small">Печать</button>
        <button
          class="btn-small btn-add"
          v-if="
            hasRoleAcess(
              'sclad',
              'changeEverything',
              'receiptsWarehouseForSuppliersAndProduction',
              true
            )
          "
          @click="startComing"
        >
          Создать Приход
        </button>
      </div>
    </div>
    <OpensFile
      :parametrs="itemFiles"
      v-if="itemFiles"
      :key="keyWhenModalGenerateFileOpen"
    />
    <DescriptionModal
      :key="key_description"
      v-if="description"
      @unmount="unmount_description"
      :parametrs="description"
    />
    <ComingModal
      :key="key_coming"
      v-if="show_coming"
      :parametrs="parametrs"
      @unmount="unmount_waybill"
    />
    <UpdateComingModal
      :key="key_up_coming"
      v-if="key_up_coming"
      :order="order"
      @unmount="unmount_waybill"
    />

    <Loader v-if="loader" />
  </div>
</template>
<script>
import { random } from 'lodash';
import ComingModal from './ComingModal';
import { eSelectSpan } from '@/js/methods';
import UpdateComingModal from './UpComingModal';
import DatePicterRange from '@/UI/DatePicterRange';
import DescriptionModal from '@/UI/DescriptionModal';
import OpensFile from '@/components/FileBase/OpenFile';
import { handleScroll } from '@/js/pagination';
import { mapGetters, mapActions, mapMutations } from 'vuex';

export default {
  data() {
    return {
      showAddOrder: false,
      AddOrderKey: random(1, 999),

      searchStr: '',
      currentPage: 1,
      range: null,
      isScrolling: false,

      detals_order: [],
      span: null,
      order: null,
      order_parametr: null,
      itemFiles: null,
      keyWhenModalGenerateFileOpen: random(1, 999),

      description: '',
      key_description: random(1, 999),

      key_coming: random(1, 999),
      show_coming: false,

      loader: false,
      parametrs: 0,
      key_up_coming: null
    };
  },
  computed: mapGetters([
    'getAllWaybills',
    'getAllWaybillsCount',
    'hasRoleAcess'
  ]),
  components: {
    DatePicterRange,
    OpensFile,
    DescriptionModal,
    ComingModal,
    UpdateComingModal
  },
  methods: {
    ...mapActions(['fetchWaybill']),
    ...mapMutations(['removeWaybillById', 'clearWaybill']),
    async unmount_waybill(res) {
      this.loader = true;
      if (res && res?.action_type && res.action_type == 'del')
        this.removeWaybillById(res.id);
      this.loader = false;
    },
    unmount_description() {
      this.description = '';
    },
    keySearch(str) {
      this.loader = true;
      this.clearWaybill();
      this.searchStr = str;
      this.currentPage = 1;
      this.getWaybills();
      this.loader = false;
    },
    addOrder() {
      this.showAddOrder = true;
      this.AddOrderKey = random(1, 999);
    },
    getDetals(order) {
      if (!order.product) return false;
      try {
        const prod = JSON.parse(order.product);
        this.detals_order = prod;
      } catch (e) {
        console.error(e);
      }
    },
    getAllSum(product) {
      if (!product) return 0;

      try {
        let count = 0;
        const pars = JSON.parse(product);
        for (const prod of pars) {
          count = count + Number(prod.kol) * Number(prod.sum);
        }
        return count;
      } catch (e) {
        console.error(e);
      }
    },
    selectOrder(order, span) {
      this.order = order;
      this.key_up_coming = random(1, 999);
      this.span = eSelectSpan(this.span, span);
    },
    editOrder() {
      if (!this.order) return 0;
      this.showAddOrder = true;
      this.AddOrderKey = random(1, 999);
      this.order_parametr = this.order;
    },
    changeDatePicterRange(range) {
      if (
        range.end.toString() !== this.range?.end.toString() ||
        range.start.toString() !== this.range?.start.toString()
      ) {
        this.loader = true;
        this.clearWaybill();
        this.range = range;
        this.searchStr = '';
        this.currentPage = 1;
        this.getWaybills();
        this.loader = false;
      }
    },
    async getWaybills() {
      await this.fetchWaybill({
        searchString: this.searchStr,
        currentPage: this.currentPage,
        start: this.range.end,
        end: this.range.start
      });
    },
    async paginationFetch() {
      this.currentPage++;
      const res = await this.getWaybills();
      return res;
    },
    changeScroll(parametr) {
      this.isScrolling = parametr;
    },
    callPagination(event) {
      handleScroll(
        event,
        this.paginationFetch,
        this.getAllWaybillsCount,
        this.getAllWaybills.length,
        this.changeScroll,
        this.isScrolling,
        '.table-scroll',
        this.$el
      );
    },
    openCheck(documents) {
      if (!documents || documents.length == 0) return 0;
      this.itemFiles = documents[0];
      this.keyWhenModalGenerateFileOpen = random(1, 999);
    },
    OpenDescription(val) {
      this.description = val;
      this.key_description = random(1, 999);
    },
    startComing() {
      this.parametrs = this.getAllWaybills.length;
      this.key_coming = random(1, 999);
      this.show_coming = true;
    }
  },
  async mounted() {
    const scrollBlock = this.$el.querySelector('.table-scroll');
    scrollBlock.addEventListener('scroll', this.callPagination);
  },
  beforeUnmount() {
    const scrollBlock = this.$el.querySelector('.table-scroll');
    scrollBlock.removeEventListener('scroll', this.callPagination);
  }
};
</script>

<style scoped>
.tooltiptext {
  margin-top: 40px;
}
.table-scroll {
  max-height: 660px;
  overflow: auto;
}
</style>
