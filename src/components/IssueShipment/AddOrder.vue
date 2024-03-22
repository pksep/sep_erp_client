<template>
  <div>
    <h4 v-if="Number(this.$route.params.parent)">Прикрепить к заказу</h4>
    <TableShipments
      v-if="getParentsShipments.length && Number(this.$route.params.parent)"
      :shipmentsArr="getParentsShipments"
      :no_set="true"
    />

    <h3>
      {{ $route.params?.edit == 'true' ? 'Изменить' : 'Создать' }} заказ
      {{ number_order }}
    </h3>
    <div class="block">
      <p class="p_flex">
        <span>Дата заказа:</span>
        <DatePicterCustom
          :key="date_order"
          @unmount="changeDatePicter"
          :dateStart="date_order"
        />
        <span>Выбрать изделие: </span>
        <span
          v-if="select_product && !is_custom_product"
          class="select_span_href"
          @click="openIzd(select_product)"
          >{{ sliceName(select_product.name) }}</span
        >
        <button
          class="btn-small btn-add"
          @click="selectProduct"
          :disabled="is_custom_product"
          v-if="!is_custom_product"
        >
          Выбрать
        </button>

        <input
          type="text"
          v-model="name_custom_product"
          v-else
          placeholder="Введите название изделия"
          style="width: 200px"
        />
        <label for="is_custom_product">Кастомное изделие ?:</label>
        <input
          id="is_custom_product"
          type="checkbox"
          v-model="is_custom_product"
        />

        <span>Количество:</span>
        <input
          type="number"
          min="1"
          v-model="kol"
          :disabled="is_custom_product"
        />
        <button
          v-if="hasRoleAcess('issueShipments', 'changeEverything') && changeKol"
          class="btn-add"
          @click="changeKolStart"
        >
          Применить изменения
        </button>
      </p>
      <p class="p_flex">
        <span>Дата План. отгрузки:</span>
        <DatePicterCustom
          :key="date_shipments"
          @unmount="changeDatePicterShipments"
          :dateStart="date_shipments"
        />
        <label for="bran">Бронь:</label>
        <input id="bran" type="checkbox" v-model="bron" />

        <label for="file_folder">Основание:</label>
        <span class="active" style="margin-left: 20px; margin-right: 20px">{{
          base
        }}</span>

        <span class="hover" @click="selectBuyer">Покупатель:</span>

        <span class="tooltip">
          <select class="select-small buyer_select" v-model="buyer">
            <option v-for="buyer in allBuyer" :key="buyer" :value="buyer.id">
              {{ buyer.name }}
            </option>
          </select>
          <span class="tooltiptext"> {{ returnObj() }}</span>
        </span>
      </p>
    </div>

    <div class="table_block">
      <div>
        <h3>Комплектация изделия</h3>
        <table>
          <tr>
            <th>№</th>
            <th>Тип</th>
            <th>Артикул</th>
            <th style="width: 400px">Наименование СБ или детали</th>
            <th>Кол-во</th>
          </tr>
          <tbody v-for="(obj, inx) of list_cbed_detal" :key="obj">
            <tr
              style="position: relative"
              class="td-row"
              @click="
                (e) => {
                  selectTr(inx, e.target.parentElement);
                }
              "
            >
              <td>{{ inx + 1 }}</td>
              <td class="center">{{ obj.type == 'cbed' ? 'СБ' : 'Д' }}</td>
              <td>{{ obj.obj.articl }}</td>
              <td @dblclick="showInformIzdel(obj.obj.id, obj.type)">
                {{ obj.obj.name }}
              </td>
              <td class="center">
                <input
                  type="number"
                  :value="obj.kol"
                  class="input_kol center"
                  min="1"
                  @change="
                    (e) => editKolVo(inx, e.target.value, list_cbed_detal)
                  "
                />
              </td>
            </tr>
          </tbody>
        </table>
        <div
          class="btn-control"
          v-if="hasRoleAcess('issueShipments', 'changeEverything')"
        >
          <button class="btn-small btn-add" v-if="tr" @click="updateKolvo">
            Обновить спетификацию
          </button>
          <button class="btn-small" @click="deleteCbEdDetal">Удалить</button>
          <button class="btn-small" @click="addCbEdDetal">
            Добавить СБ/деталь
          </button>
        </div>

        <!-- Комплектация -->
        <div class="scroll-table">
          <div class="card" @click="showAllComplect = !showAllComplect">
            {{ showAllComplect ? 'Закрыть' : 'Открыть' }} спетификацию Задачи на
            отгрузку
          </div>
          <table v-if="showAllComplect">
            <tr>
              <th>№</th>
              <th>Тип</th>
              <th>Артикул</th>
              <th style="width: 400px">Наименование СБ или детали</th>
              <th>Кол-во</th>
            </tr>
            <tr
              v-for="(obj, inx) of list_hidden_cbed_detal"
              :key="obj"
              class="td-row"
            >
              <td>{{ inx + 1 }}</td>
              <td class="center">{{ obj.type == 'cbed' ? 'СБ' : 'Д' }}</td>
              <td>{{ obj.obj.articl }}</td>
              <td @click="showInformIzdel(obj.obj.id, obj.type)">
                {{ obj.obj.name }}
              </td>
              <td class="center">{{ obj.kol }}</td>
            </tr>
          </table>
        </div>
      </div>
      <div>
        <h3>Примечание</h3>
        <textarea maxlength="250" v-model="description"></textarea>
        <h3 class="link_h3" @click="historyAction()">История изменений</h3>
      </div>
      <div class="file_content">
        <h3>Документы</h3>
        <div v-if="documents.length">
          <table>
            <tr>
              <th>Файл</th>
            </tr>
            <tr
              v-for="fil of documents"
              :key="fil"
              class="td-row"
              @click="setDocs(fil)"
            >
              <td
                :class="fil.ban ? 'del_background' : ''"
                :style="fil.ava ? 'background: orange; ' : ''"
              >
                {{ fil.name }}
              </td>
            </tr>
          </table>
        </div>
        <div style="height: 50px">
          <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
          <div
            class="btn-control"
            style="margin-top: 20px"
            v-if="hasRoleAcess('issueShipments', 'changeEverything')"
          >
            <button class="btn-small" @click="addFileModal">
              Добавить из базы
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="childrens.length">
      <h4>Остальные заказы</h4>
      <TableShipments
        v-if="childrens.length"
        :shipmentsArr="childrens"
        :select_sh="getOneShipments.id"
        :no_set="true"
      />
    </div>

    <PrintComplect
      v-if="tablebody"
      :shipments="getOneShipments"
      @unmount_print="unmount_print"
    />

    <div class="container__out-btn-control">
      <div class="btn-control out-btn-control">
        <button class="btn-status" style="height: 0px" @click="printPage()">
          Печать
        </button>
        <button class="btn-status" style="height: 0px" @click="$router.back()">
          Отменить
        </button>
        <button
          v-if="hasRoleAcess('issueShipments', 'changeEverything')"
          class="btn-status"
          style="height: 0px"
          @click="addNewPositionProduct"
        >
          Добавить новое изделие к заказу
        </button>
        <button
          v-if="hasRoleAcess('issueShipments', 'changeEverything')"
          class="btn-status btn-black"
          style="height: 0px"
          @click="save_order"
        >
          Сохранить Заказ
        </button>
      </div>
    </div>

    <ProductList
      v-if="showProduct"
      :key="keyProductModal"
      @unmount="unmount_product"
    />
    <BaseProductModal
      v-if="showModalDetalCb"
      :key="keyModalDetalCb"
      :enum="'two'"
      @unmount="responseDetalCb"
    />
    <ProductModalInfo
      :id="parametrs_product"
      :key="productModalKey"
      v-if="parametrs_product"
    />
    <OpensFile
      :parametrs="itemFiles"
      v-if="itemFiles"
      :key="keyWhenModalGenerateFileOpen"
    />
    <DetalModal
      :key="detalModalKey"
      :acess="hasRoleAcess('issueShipments', 'changeEverything')"
      v-if="parametrs_detal"
      :id="parametrs_detal"
    />
    <CbedModalInfo
      :id="parametrs_cbed"
      :key="cbedModalKey"
      v-if="parametrs_cbed"
    />
    <BaseBuyer
      :key="keyGenerateBuyer"
      v-if="showBuyer"
      @unmount="unmount_buyer"
    />
    <BaseFileModal
      v-if="showModalFile"
      :key="fileModalKey"
      :fileArrModal="documentsData"
      @unmount="unmount_filemodal"
    />
    <HistoryActions
      v-if="action_modal_key && number_order"
      :key="action_modal_key"
      :type="'shipment'"
      :object_id="getOneShipments.id"
      :name="`Номер заказа: ${number_order}`"
    />
    <Loader v-if="loader" />
  </div>
</template>

<script>
import { random } from 'lodash';
import { showMessage } from '@/js/';
import { pushElement } from './js/';
import { parserListIzd } from './js/';
import { checkedJsonList } from './js/';
import PrintComplect from './PrintComplect';
import { sliceName, eSelectSpan } from '@/js/methods';
import DatePicterCustom from '@/UI/DatePicter';
import OpensFile from '@/components/FileBase/OpenFile';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import HistoryActions from '@/components/HistoryAction';
import BaseBuyer from '@/components/BaseBuyer/ListBuyer';
import DetalModal from '@/components/BaseDetal/DetalModal';
import { mapActions, mapGetters, mapMutations } from 'vuex';
import BaseFileModal from '@/components/FileBase/BaseFilesModal';
import ProductList from '@/components/BaseProduct/AllProductModal';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';
import TableShipments from '@/components/IssueShipment/TableKomplect';
import BaseProductModal from '@/components/BaseProduct/BaseProductAllModal';

export default {
  data() {
    return {
      showProduct: false,
      keyProductModal: random(1, 999),

      showModalDetalCb: false,
      keyModalDetalCb: random(1, 999),
      isChangeFolderFile: false,
      keyWhenModalGenerate: random(1, 999),
      keyWhenModalGenerateFileOpen: random(1, 999),

      loader: false,

      select_tr_inx: null,
      tr: null,
      formData: new FormData(),
      documents: [],
      itemFiles: null,

      detalModalKey: random(1, 999),
      parametrs_detal: false,
      parametrs_cbed: null,
      cbedModalKey: random(1, 999),
      showBuyer: false,
      keyGenerateBuyer: random(1, 999),
      documentsData: [],

      date_order: new Date().toLocaleDateString('ru-RU'),
      date_shipments: new Date().toLocaleDateString('ru-RU'),
      kol: 1,
      bron: false,
      base: '',
      buyer: 0,
      select_product: null,
      description: '',
      name_custom_product: '',
      list_cbed_detal: [],
      list_hidden_cbed_detal: [],
      is_custom_product: false,
      parametrs_product: false,
      productModalKey: random(1, 999),

      number_order: null,

      showModalFile: false,
      fileModalKey: random(1, 999),

      tablebody: false,
      childrens: [],

      showAllComplect: false,

      changeKol: false,
      action_modal_key: null,
    };
  },
  watch: {
    kol: async function () {
      this.changeKol = true;
    },
    is_custom_product: function (val) {
      if (val) this.select_product = null;
    },
  },
  computed: mapGetters([
    'allBuyer',
    'getOneShipments',
    'getParentsShipments',
    'hasRoleAcess',
  ]),
  components: {
    DatePicterCustom,
    ProductList,
    BaseProductModal,
    OpensFile,
    DetalModal,
    CbedModalInfo,
    TableShipments,
    BaseBuyer,
    BaseFileModal,
    ProductModalInfo,
    PrintComplect,
    HistoryActions,
  },
  updated() {
    if (!this.getOneShipments) return false;
  },
  methods: {
    ...mapActions([
      'fetchCreateShipments',
      'fetchAllBuyers',
      'getAllProductByIdLight',
      'getAllProductById',
      'fetchUpdateShipments',
      'fetchAllShipmentsById',
      'fetchIncludesFolderSh',
    ]),
    ...mapMutations(['setOneShipment', 'filterToParentShipments']),
    unmount_buyer(buyer) {
      if (buyer) this.buyer = buyer.id;
    },
    file_unmount(e) {
      if (!e) return 0;
      this.formData = e.formData;

      for (const doc of e.formData.getAll('document')) {
        this.documents.push(doc);
      }
    },
    unmount_filemodal(res) {
      if (res) res.forEach((doc) => this.documents.push(doc));
    },
    unmount_print() {
      this.tablebody = false;
    },
    async changeKolStart() {
      this.changeKol = false;

      if (!this.select_product) return 0;
      this.loader = true;
      this.list_cbed_detal = [];
      this.list_hidden_cbed_detal = [];
      await checkedJsonList(this.select_product, this, true);
      this.loader = false;

      const arr = this.list_cbed_detal.concat(this.list_hidden_cbed_detal);
      for (const item of arr) {
        const kol = Number(item.kol) * Number(this.kol);
        item.kol = kol;
      }
    },
    historyAction() {
      this.action_modal_key = random(1, 888);
    },
    returnObj() {
      if (!this.buyer) return 'нет';
      const buyer = this.allBuyer.filter((e) => e.id == this.buyer);
      if (!buyer || !buyer.length) return 'нет';
      return buyer[0]?.name || 'нет';
    },
    printPage() {
      this.tablebody = true;
    },
    addFileModal() {
      this.fileModalKey = random(1, 999);
      this.showModalFile = true;
    },
    selectBuyer() {
      this.showBuyer = true;
      this.keyGenerateBuyer = random(1, 999);
    },
    async addNewPositionProduct() {
      if (this.$route.params.edit != 'true')
        return showMessage('', 'Сначала сохраните заказ', 'w');
      if (!this.$route.params.id)
        return showMessage(
          '',
          'Выберите заказ к которому хотите присвоить изделие',
          'w',
        );

      const id = this.getOneShipments.parent_id || this.$route.params.id;

      this.loader = true;
      await this.updateData(id);
      this.loader = false;

      this.filterToParentShipments(id);

      this.$router.push(`/addorder/false/${id}/${0}`);
    },
    addCbEdDetal() {
      this.showModalDetalCb = true;
      this.keyModalDetalCb = random(1, 999);
    },
    changeDatePicter(date) {
      this.date_order = date;
    },
    changeDatePicterShipments(date) {
      this.date_shipments = date;
    },
    selectProduct() {
      this.kol = 1;
      this.showProduct = true;
      this.keyProductModal = random(1, 999);
    },
    async unmount_product(product) {
      if (!product) return 0;
      this.list_cbed_detal = [];
      this.list_hidden_cbed_detal = [];
      this.kol = 1;

      this.loader = true;
      this.select_product = await this.getAllProductById(product.id);

      await checkedJsonList(this.select_product, this, true);
      this.loader = false;
    },
    setDocs(dc) {
      this.itemFiles = dc;
      this.keyWhenModalGenerateFileOpen = random(10, 999);
    },
    /**
     * Добавляем СБ или Д
     */
    async responseDetalCb(res, kolvo = 1) {
      if (!res) return false;

      if (res && res.type == 'cbed') {
        this.loader = true;
        await parserListIzd(res.obj, kolvo, this);
        pushElement(
          [res.obj],
          [
            {
              id: res.obj?.id,
              name: res.obj?.name,
              cb: res.obj,
              kol: kolvo,
              ez: 1,
            },
          ],
          'cbed',
          this,
          true,
        );
        return (this.loader = false);
      }

      const check_dublecate = this.checkDublecate(this.list_cbed_detal, res);
      if (check_dublecate != null) {
        this.list_cbed_detal[check_dublecate].kol = Number(
          this.list_cbed_detal[check_dublecate].kol,
        );
        this.list_cbed_detal[check_dublecate].kol += kolvo;
      }
      this.list_cbed_detal.push({
        ...res,
        obj: { id: res.obj.id, name: res.obj.name, articl: res.obj.articl },
        kol: kolvo,
      });
    },
    /**
     * Осуществляем проверку на дублирование
     */
    checkDublecate(arr, res) {
      for (let inx in arr) {
        if (arr[inx].obj.id == res.obj.id && arr[inx].type == res.type)
          return inx;
      }
      return null;
    },
    // ТО DO: Изменение работает только для определенного элемента на детей оно не распростроняется!!!
    editKolVo(inx, val, arr) {
      if (!arr[inx].kol) return false;

      const new_kol = Number(val);
      arr[inx].kol = new_kol;
    },
    async updateKolvo() {
      this.loader = true;

      const difference_array = this.list_cbed_detal;
      this.list_cbed_detal = [];
      this.list_hidden_cbed_detal = [];

      for (const item of difference_array) {
        if (item.type != 'cbed') {
          this.list_cbed_detal.push(item);
        } else await this.responseDetalCb(item, item.kol);
      }

      this.tr = null;
      this.loader = false;
    },
    deleteCbEdDetal() {
      if (this.select_tr_inx == null) return 0;

      this.list_cbed_detal = this.list_cbed_detal.filter(
        (_, inx) => inx != this.select_tr_inx,
      );
      this.select_tr_inx = null;
    },
    selectTr(inx, e) {
      if (this.select_tr_inx == inx && this.tr) {
        this.tr.classList.remove('td-row-all');
        return (this.select_tr_inx = null);
      }

      this.tr = eSelectSpan(this.tr, e);
      this.select_tr_inx = inx;
    },
    save_order() {
      if (!this.is_custom_product && !this.select_product)
        return showMessage('', 'Выберите Изделие', 'w');

      if (this.tr)
        return showMessage(
          '',
          'Вы не обновили Комплектацию изделия которое изменяли!',
          'w',
        );

      if (!this.buyer)
        return showMessage('', 'Выберите Покупателя или склад', 'w');
      this.loader = true;
      const data = {
        date_order: this.date_order,
        date_shipments: this.date_shipments,
        kol: this.kol,
        bron: this.bron,
        base: this.base,
        buyer: this.buyer,
        is_custom_product: this.is_custom_product,
        description: this.description,
        list_cbed_detal: JSON.stringify(this.list_cbed_detal),
        list_hidden_cbed_detal: JSON.stringify(this.list_hidden_cbed_detal),
        name_custom_product: this.name_custom_product,
      };

      if (this.documentsData.length) {
        const new_arr = [];
        for (const dat of this.documentsData) {
          new_arr.push(dat.id);
        }
        data['documentsData'] = JSON.stringify(new_arr);
      }

      if (this.select_product) {
        data['product'] = {
          id: this.select_product.id,
          name: this.select_product.name,
        };
      }

      if (this.$route.params.edit && this.$route.params.edit == 'true') {
        data['id'] = this.getOneShipments.id;
        this.formData.append('data', JSON.stringify(data));
        this.fetchUpdateShipments(this.formData)
          .then((res) => {
            this.loader = false;
            setTimeout(() => this.$router.push('/issueshipment'), 3000);
            if (res)
              return showMessage(
                '',
                'Заказ успешно обновлен!, Перенаправление на главную страницу.',
                's',
              );
            else
              return showMessage(
                '',
                'Произошла ошибка при создании заказа',
                'e',
              );
          })
          .catch((err) => {
            showMessage('', 'Произошла ошибка при создании заказа', 'e');
            console.error(err);
          });
      } else {
        if (Number(this.$route.params.parent))
          data['parent_id'] = Number(this.$route.params.parent);
        this.formData.append('data', JSON.stringify(data));
        this.fetchCreateShipments(this.formData)
          .then((res) => {
            setTimeout(() => {
              this.loader = false;
              this.$router.push(`/addorder/true/false/${res.id}`);
              setTimeout(() => window.location.reload());
            }, 3000);
            if (res)
              return showMessage(
                '',
                'Заказ успешно создан!, Дождитесь обновления...',
                's',
              );
            else
              return showMessage(
                '',
                'Произошла ошибка при создании заказа',
                'e',
              );
          })
          .catch((err) => {
            showMessage('', 'Произошла ошибка при создании заказа', 'e');
            console.error(err);
          });
      }
    },
    async editVariable() {
      this.date_order = this.getOneShipments.date_order;
      this.date_shipments = this.getOneShipments.date_shipments;
      this.kol = this.getOneShipments.kol;
      this.bron = this.getOneShipments.bron;
      this.base = this.getOneShipments.base;
      this.buyer = this.getOneShipments.buyer?.id;
      this.number_order = this.getOneShipments.number_order;
      this.is_custom_product = this.getOneShipments.is_custom_product;

      if (this.getOneShipments.productId) {
        const res = await this.getAllProductByIdLight(
          this.getOneShipments.productId,
        );
        if (res) this.select_product = res;

        if (this.is_custom_product && this.select_product) {
          const { name } = this.select_product;
          const chank = name?.split('№')[0];
          this.name_custom_product = chank?.split('КИ')[1]?.trim();
        }
      }
      if (this.getOneShipments.documents)
        this.documents = this.getOneShipments.documents;
      try {
        if (this.getOneShipments.list_cbed_detal)
          this.list_cbed_detal = JSON.parse(
            this.getOneShipments.list_cbed_detal,
          );
        if (this.getOneShipments.list_hidden_cbed_detal)
          this.list_hidden_cbed_detal = JSON.parse(
            this.getOneShipments.list_hidden_cbed_detal,
          );
      } catch (e) {
        console.error(e);
      }
      this.description = this.getOneShipments.description;
    },
    showInformIzdel(id, type) {
      if (type == 'cbed') {
        if (id) {
          this.parametrs_cbed = id;
          this.cbedModalKey = random(1, 999);
        }
      }
      if (type == 'detal') {
        if (id) {
          this.parametrs_detal = id;
          this.detalModalKey = random(1, 999);
        }
      }
    },
    openIzd(izd) {
      if (!izd || !izd.id) return false;
      this.parametrs_product = izd.id;
      this.productModalKey = random(1, 999);
    },
    sliceName(str) {
      return sliceName(str, 32);
    },
    async updateData(id = this.$route.params.id) {
      const shipments = await this.fetchAllShipmentsById({ id, light: true });
      if (!shipments) {
        this.loader = false;
        return this.$router.back();
      }
      this.setOneShipment(shipments);
      this.editVariable();

      const ship_id_for_children = shipments.parent_id || shipments.id;

      const childrens = await this.fetchIncludesFolderSh({
        id: ship_id_for_children,
        includes: ['childrens'],
      });
      if (childrens)
        this.childrens = childrens.childrens.filter(
          (el) => el.id != shipments.id,
        );
      this.childrens.push(shipments);
    },
  },
  async mounted() {
    this.loader = true;

    this.fetchAllBuyers(true);
    // await this.fetchAllShipmentsTo();

    this.list_cbed_detal = [];
    this.list_hidden_cbed_detal = [];

    if (this.$route.params.edit && this.$route.params.edit == 'true') {
      if (!this.$route.params?.id) {
        this.loader = false;
        return this.$router.back();
      }

      await this.updateData();
    } else if (Number(this.$route.params.parent))
      this.filterToParentShipments(Number(this.$route.params.parent));

    this.loader = false;
  },
};
</script>
<style scoped>
.card {
  width: 90%;
  height: 40px;
}
.buyer_select {
  width: fit-content;
}
.file_content {
  max-width: 500px;
  padding: 40px;
}
.file_content td {
  max-width: 500px !important;
  overflow: hidden;
}
select {
  width: 100px;
}
label {
  margin: 0px;
  padding: 0px;
  color: black;
  font-weight: bold;
  margin-left: 5px;
  font-size: 15px;
  cursor: pointer;
  user-select: none;
}
.input_kol {
  width: 50px;
}
.block p * {
  margin-left: 5px;
}
.block p input[type='text'],
.block p input[type='number'] {
  width: 60px;
}
.table_block {
  display: flex;
}
.table_block div {
  margin: 10px;
}
textarea {
  height: 140px;
}
.out-btn-control {
  position: fixed;
  width: 85%;
  bottom: 10px;
}
.p_flex {
  display: flex;
  align-items: center;
}
.table_inform th {
  width: 200px;
}
.hover {
  text-decoration: underline;
}
</style>
