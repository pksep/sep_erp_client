<template>
  <div class="main_product_block">
    <div class="block_product">
      <h3>Изделия</h3>
      <div class="main_table_control">
        <div class="scroll-table">
          <QuickFilter
            @attention="sortToAttention"
            @date_first="sortToDate"
            @my_object="sortToMyObject"
          />
          <table class="table-base-detal">
            <tr>
              <th style="font-size: 12px">Кол-во: {{ allProduct.length }}</th>
              <th style="font-size: 12px">
                Без операций:
                {{ сolNotOperation(allProduct, productOperation) }}
              </th>
              <th style="font-size: 12px">
                <span class="hover tooltip" @click="sortOperationProduct"
                  >Сортировать
                  <span class="tooltiptext"
                    >Показать
                    {{
                      allProduct.length == productOperation.length
                        ? 'все'
                        : 'без операций'
                    }}</span
                  ></span
                >
              </th>
            </tr>
            <tbody class="fixed_table_10">
              <tr>
                <th colspan="3" scope="col">Изделие</th>
              </tr>
              <tr>
                <th>Заводской номер</th>
                <th>Артикул</th>
                <th>Наименование</th>
              </tr>
              <tr>
                <td colspan="3">
                  <Search
                    :placeholder="'Поиск по Артиклу, Наименованию и Номеру'"
                    @unmount="keySearch"
                  />
                </td>
              </tr>
            </tbody>
            <tr
              v-for="product in allProduct"
              :key="product"
              class="td-row"
              @click="(e) => setProduct(product, e.target.parentElement)"
            >
              <td>{{ product.fabricNumber }}</td>
              <td>{{ product.articl }}</td>
              <td>
                {{ product.name
                }}<span class="exclamation_item" v-if="product.attention"
                  >!</span
                >
              </td>
            </tr>
            <tr>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </table>
        </div>
      </div>
      <div class="btn-control">
        <p>
          <button
            class="btn-small btn-add"
            @click="createProduct"
            v-if="
              getRoleAccesses.accesses.baseProduct.changeEverything ||
              getRoleAccesses.accesses.baseProduct.changeYour
            "
          >
            Создать
          </button>
          <button
            class="btn-small btn-add"
            @click="createCopy"
            v-if="
              getRoleAccesses.accesses.baseProduct.changeEverything ||
              getRoleAccesses.accesses.baseProduct.changeYour
            "
          >
            Создать копированием
          </button>
          <button
            v-if="
              getRoleAccesses.accesses.baseProduct.changeEverything ||
              getRoleAccesses.accesses.baseProduct.changeYour
            "
            class="btn-small"
            @click="editProduct"
          >
            Редактировать
          </button>
        </p>
        <p>
          <button
            class="btn-small"
            v-if="
              getRoleAccesses.accesses.baseProduct.changeEverything ||
              getRoleAccesses.accesses.baseProduct.changeYour
            "
            @click="deleteProduct"
          >
            В архив
          </button>
        </p>
      </div>
    </div>

    <div class="right_info_block" v-if="selecteProduct">
      <h3>Краткая Информация о изделии</h3>
      <div class="block">
        <p>
          <span class="title_span">Наименование: </span>
          <span style="font-weight: bold">{{ selecteProduct.name }}</span>
        </p>
        <p>
          <span class="title_span">Артикул: </span>
          <span style="font-weight: bold">{{ selecteProduct.articl }}</span>
        </p>
        <p>
          <span class="title_span">Ответственный: </span>
          <span style="font-weight: bold">{{
            selecteProduct.user ? selecteProduct.user.login : ''
          }}</span>
        </p>
        <MediaSlider
          v-if="selecteProduct.documents.length"
          :data="selecteProduct.documents"
          :key="selecteProduct.documents"
        />
        <button
          style="width: 98%"
          class="btn"
          v-if="selectedCbEd"
          @click="editProduct"
        >
          Полная информация
        </button>
        <div>
          <h3>Спецификация Изделия</h3>
          <TableSpetification
            :listCbed="listCbed"
            :listDetal="listDetal"
            :listPokDet="listPokDet"
            :materialList="materialList"
            :izd="selecteProduct"
            :type_izd="'izd'"
          />
        </div>
        <div v-if="selecteProduct.characteristic">
          <h3>Характеристики</h3>
          <p v-for="har in selecteProduct.characteristic" :key="har">
            <span>{{ har?.name }}({{ har?.ez }}): </span>
            <span style="font-weight: bold">{{ har?.znach }} </span>
          </p>
        </div>
        <div v-if="selecteProduct.parametrs">
          <h3>Параметры</h3>
          <p v-for="par in selecteProduct.parametrs" :key="par">
            <span>{{ par?.name }}({{ par?.ez }}): </span>
            <span style="font-weight: bold">{{ par?.znach }} </span>
          </p>
        </div>

        <h3
          class="link_h3"
          @click="showTechProcess"
          v-if="selecteProduct?.techProcesses"
        >
          Технологический процес
          <span style="font-size: 12px">
            ({{
              selecteProduct.techProcesses &&
              selecteProduct.techProcesses.operations
                ? selecteProduct.techProcesses.operations.length
                : '0'
            }}
            операции)</span
          >
        </h3>
        <h3 v-else class="link_h3" @click="createTechProcess">
          Добавить технологический процесс
        </h3>

        <div>
          <span>Описание / Примечание</span>
          <textarea
            maxlength="250"
            style="width: 90%; height: 120px"
            cols="30"
            rows="10"
            :value="selecteProduct.description"
          >
          </textarea>
        </div>

        <TableDocument
          v-if="selecteProduct.documents.length"
          :documents="selecteProduct.documents"
          :key="selecteProduct.id"
        />

        <h3 class="link_h3" @click="showModalNode">Принадлежность</h3>
        <NodeParent
          v-if="selecteProduct && show_node_modal"
          :izd="selecteProduct"
          :key="key_node_modal"
          :no_show_det="'true'"
          :no_show_cb="'true'"
          :css="'full'"
          :title="' '"
        />
      </div>
    </div>
    <Loader v-if="loader" />
    <TechProcess
      v-if="techProcessKey"
      :key="techProcessKey"
      :type_open="type_open_techprocess"
      :izd="selecteProduct"
      :izd_type="'product'"
      :documents="selecteProduct.documents"
      @unmount="unmount_tech_process"
      :techProcessID="this.selecteProduct?.techProcesses?.id"
    />
  </div>
</template>
<script>
import { random, isEmpty } from 'lodash';
import NodeParent from '@/components/Materials/TableNode';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { eSelectSpan, parseSpetification } from '@/js/methods';
import TableDocument from '@/components/FileBase/TableDocument';
import TechProcess from '@/components/BaseDetal/TechProcessModal';
import TableSpetification from '@/components/CbEd/TableSptification';

export default {
  data() {
    return {
      selecteProduct: null,
      tr: null,

      itemFiles: null,
      showFile: false,
      keyWhenModalGenerateFileOpen: random(1, 999),
      techProcessID: null,
      techProcessKey: null,
      type_open_techprocess: 'edit',
      show_node_modal: false,
      key_node_modal: random(1, 999),

      materialList: [],
      listPokDet: [],
      listDetal: [],
      listCbed: [],

      productOperation: [],

      loader: false,

    };
  },
  computed: mapGetters(['allProduct', 'getAuth', 'getRoleAccesses']),

  components: {
    TableDocument,
    MediaSlider,
    TechProcess,
    TableSpetification,
    NodeParent,
  },
  methods: {
    ...mapActions([
      'getAllProduct',
      'getAllProductById',
      'fetchDeleteProduct',
      'fetchAllProductOperation',
      'getOneProductTechProcess',
    ]),
    ...mapMutations([
      'setOneProduct',
      'searchProduct',
      'filterToAttentionProduct',
      'sortByNonOperationProduct',
      'filterProductToDate',
      'filterProductToMyObject',
    ]),
    unmount_tech_process(tp) {
      this.type_open_techprocess = null;
      if (tp && tp.id) {
        this.selecteProduct.techProcesses = tp;
        this.selecteProduct.techProcesses.operations = tp.opers;
      }
    },
    async setProduct(product, e) {
      this.loader = true;

      this.show_node_modal = false;
      if (!product) return false;
      const res = await this.getAllProductById(product.id);
      if (!res) return false;

      this.selecteProduct = res;
      this.setOneProduct(res);
      this.parseSpetification(res);

      const { techProcesses } = await this.getOneProductTechProcess(res.id);
      if (techProcesses) this.selecteProduct.techProcesses = techProcesses;

      this.tr = eSelectSpan(this.tr, e);
      this.loader = false;
    },
    createTechProcess() {
      this.techProcessKey = random(1, 999);
      this.type_open_techprocess = 'create';
    },
    showModalNode() {
      this.show_node_modal = !this.show_node_modal;
      this.key_node_modal = random(1, 999);
    },
    parseSpetification(obj) {
      const res = parseSpetification(obj);
      this.materialList = res.materialList;
      this.listPokDet = res.listPokDet;
      this.listDetal = res.listDetal;
      this.listCbed = res.listCbed;
    },
    sortToAttention() {
      this.filterToAttentionProduct();
    },
    sortToDate() {
      this.filterProductToDate();
    },
    sortToMyObject() {
      this.filterProductToMyObject(this.getAuth.id);
    },
    editProduct() {
      if (!this.selecteProduct) return 0;

      this.$router.push({
        path: `/product/edit/false/${this.selecteProduct.id}`,
      });
    },
    createProduct() {
      this.$router.push('/createproduct');
    },
    createCopy() {
      if (!this.selecteProduct) return 0;

      this.$router.push({
        path: `/product/edit/true/${this.selecteProduct.id}`,
      });
    },
    keySearch(v) {
      this.searchProduct(String(v));
    },
    deleteProduct() {
      if (!this.selecteProduct) return 0;

      this.fetchDeleteProduct(this.selecteProduct.id);
    },
    сolNotOperation(arr_one, arr_two) {
      let counter = 0;
      for (const item of arr_one) {
        for (const id of arr_two) {
          if (item.id == id) counter++;
        }
      }
      return counter;
    },
    sortOperationProduct() {
      this.sortByNonOperationProduct(this.productOperation);
    },
    setDocs(dc) {
      this.itemFiles = dc;
      this.showFile = true;
      this.keyWhenModalGenerateFileOpen = random(1, 999);
    },
    showTechProcess() {
      if (isEmpty(this.selecteProduct)) return false;
      if (!this.selecteProduct.techProcesses) return false;
      this.techProcessID = this.selecteProduct.techProcesses.id;
      this.techProcessKey = random(1, 999);
      this.type_open_techprocess = 'create';
    },
  },
  async mounted() {
    this.loader = true;
    await this.getAllProduct({ light: true });
    this.productOperation = await this.fetchAllProductOperation();
    this.loader = false;
  },
};
</script>

<style scoped>
.block_cb_ed {
  width: 870px;
}
.table-base-detal {
  float: left;
  width: 500px;
}
.scroll-table {
  height: 700px;
}
.tb-title {
  height: 50px;
  text-align: center;
}
.btn-control {
  flex-direction: column;
  align-items: flex-end;
}
.btn-control button {
  margin: 2px;
}
table {
  font-size: 14px;
}
td {
  height: 10px;
}
.main_table_control {
  display: flex;
}
.block_product {
  width: 500px;
}
.right_info_block {
  width: 450px;
  margin-left: 40px;
}
.main_product_block {
  display: flex;
}
</style>
