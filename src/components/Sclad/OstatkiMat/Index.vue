<template>
  <div>
    <h3>Остатки материалов на складе</h3>
    <div>
      <div class="block header_block">
        <DatePicterRange @unmount="changeDatePicterRange" />
      </div>
    </div>

    <div>
      <div class="scroll-table table_material" style="height: 100%">
        <table style="width: 200px">
          <tr>
            <th>Категория</th>
          </tr>
          <tr
            :class="`td-row + ${typeCategory == 'all' ? ' td-row-all' : ''}`"
            @click="setCategories('all')"
          >
            <td>Все</td>
          </tr>
          <tr
            :class="`td-row + ${typeCategory == 'mat' ? ' td-row-all' : ''}`"
            @click="setCategories('mat')"
          >
            <td>Материалы</td>
          </tr>
          <tr
            :class="`td-row + ${typeCategory == 'tools' ? ' td-row-all' : ''}`"
            @click="setCategories('tools')"
          >
            <td>Инструмент</td>
          </tr>
          <tr
            :class="`td-row + ${typeCategory == 'eq' ? ' td-row-all' : ''}`"
            @click="setCategories('eq')"
          >
            <td>Обдование</td>
          </tr>
          <tr
            :class="`td-row + ${typeCategory == 'inventary' ? ' td-row-all' : ''}`"
            @click="setCategories('inventary')"
          >
            <td>Техника и Инвенарь</td>
          </tr>
          <tr class="td-row">
            <td>Склад Отходов</td>
          </tr>
        </table>
        <table style="width: 150px">
          <tr>
            <th>Тип</th>
          </tr>
          <tr
            class="td-row"
            v-for="typ of alltypeMaterials"
            :key="typ"
            @click="clickMat(typ, 'type')"
          >
            <td>{{ typ.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="typ of allEquipmentType"
            :key="typ"
            @click="clickEq(typ, 'type')"
          >
            <td>{{ typ.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="typ of allTInstrument"
            :key="typ"
            @click="clickTools(typ, 'type')"
          >
            <td>{{ typ.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="typ of getTInventary"
            :key="typ"
            @click="clickInventary(typ, 'type')"
          >
            <td>{{ typ.name }}</td>
          </tr>
        </table>
        <table style="width: 150px">
          <tr>
            <th>Подтип</th>
          </tr>
          <tr
            class="td-row"
            v-for="p_type of allSubTypeMaterial"
            :key="p_type"
            @click="clickMat(p_type, 'subtypeMaterial')"
          >
            <td>{{ p_type.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="p_type of allEquipmentPType"
            :key="p_type"
            @click="clickEq(p_type, 'podT')"
          >
            <td>{{ p_type.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="p_type of allPTInstrument"
            :key="p_type"
            @click="clickTools(p_type, 'podT')"
          >
            <td>{{ p_type.name }}</td>
          </tr>
          <tr
            class="td-row"
            v-for="p_type of getPTInventary"
            :key="p_type"
            @click="clickInventary(p_type, 'podT')"
          >
            <td>{{ p_type.name }}</td>
          </tr>
        </table>

        <TableItems
          :items="selectItems"
          :key="typeCategory"
          :typeCategory="typeCategory"
        />
        <h3 v-if="!selectItems.length" style="margin-left: 10px">
          Результаты отстутствуют
        </h3>
      </div>
    </div>
    <Loader v-if="loader" />
  </div>
</template>
<script>
import TableItems from './TableItems';
import { eSelectSpan } from '@/js/methods';
import DatePicterRange from '@/UI/DatePicterRange';
import { mapGetters, mapActions, mapMutations } from 'vuex';

export default {
  data() {
    return {
      span: null,
      instansLet: 0,
      loader: false,

      material: null,
      span_material: null,

      selectItems: [],
      typeCategory: 'all'
    };
  },
  components: { DatePicterRange, TableItems },
  computed: mapGetters([
    'alltypeMaterials',
    'allSubTypeMaterial',
    'getOneSubtypeMaterial',

    'allTInstrument',
    'allPTInstrument',
    'allPPTInstrument',

    'allEquipmentType',
    'allEquipmentPType',
    'allEquipment',

    'getTInventary',
    'getPTInventary',
    'getInventary'
  ]),
  watch: {
    typeCategory: async function (news) {
      this.loader = true;

      if (news == 'mat') await this.getOnlyMaterialDeficit();
      if (news == 'tools') await this.getOnlyInstrumentDeficit();
      if (news == 'eq') await this.getOnlyEquipmentDeficit();
      if (news == 'inventary') await this.getOnlyInventarytDeficit();

      this.loader = false;
    }
  },
  methods: {
    ...mapActions([
      'getAllTypeMaterial',
      'getAllSubtypeMaterial',
      'fetchMaterialsNoLight',
      'getAllNameInstrument',
      'fetchAllEquipment',
      'fetchAllNameInventary',
      'getAllEquipmentPType',
      'fetchAllEquipmentType',
      'getOneEquipmentPType',
      'fetchAllInstruments',
      'getPTInstrumentList',
      'getAllPTInstances',
      'fetchAllInventary',
      'fetchAllPInventary'
    ]),
    ...mapMutations([
      'filterByNameMaterialById',
      'filterMaterialBySubtype',
      'clearCascheMaterial',
      'clearCascheInstrument',
      'clearCascheEquipment',
      'clearCascheInventary',
      'filterAllPTEquipment',
      'filterAllpInstrument',
      'filterNameInventaryByPT',
      'setOneTypeMaterialMytation'
    ]),
    setMaterial(material, span) {
      if (
        this.material &&
        this.material.id == material.id &&
        this.span_material
      ) {
        this.material = null;
        return (this.span_material = null);
      }

      this.span_material = eSelectSpan(this.span_material, span);
      this.material = material;
    },
    returnOstatokWays(material) {
      if (!material.deliveries) return 0;

      let count = 0;
      for (const dev of material.deliveries) {
        if (!dev.product) continue;
        try {
          const pars = JSON.parse(dev.product);
          for (const product of pars) {
            if (product.id == material.id) count = count + Number(product.kol);
          }
        } catch (e) {
          console.error(e);
        }
      }
      if (count - material.shipments_kolvo < 0) return +count;
      return count - material.shipments_kolvo;
    },
    clickMat(mat, type) {
      if (type == 'type') {
        this.material = mat;
        this.setOneTypeMaterialMytation(mat);
        this.filterByNameMaterialById(mat);
        if (
          mat.subtypeMaterials &&
          mat.subtypeMaterials.length &&
          this.instansLet != 1
        )
          this.filterMaterialBySubtype(mat.subtypeMaterials);
        else this.getAllSubtypeMaterial(1);
      }

      if (type == 'subtypeMaterial') this.filterByNameMaterialById(mat);
    },
    clickEq(eq, type) {
      if (type == 'type') this.filterAllPTEquipment(eq);
      if (type == 'podT') this.getOneEquipmentPType(eq.id);
    },
    clickTools(tools, type) {
      if (type == 'type') this.filterAllpInstrument(tools);
      if (type == 'podT') this.getAllPTInstances(tools.id);
    },
    clickInventary(inventary, type) {
      if (type == 'type') this.filterNameInventaryByPT(inventary.inventary);
      if (type == 'podT') this.filterNameInventaryByPT(inventary.inventary);
    },
    setCategories(type) {
      this.typeCategory = type;
    },
    changeDatePicterRange(val) {
      console.log(val);
    },
    async getOnlyMaterialDeficit() {
      this.clearAllState();

      await this.getAllTypeMaterial();
      await this.getAllSubtypeMaterial();
      await this.fetchMaterialsNoLight();

      this.selectItems = this.getOneSubtypeMaterial;
    },
    async getOnlyInstrumentDeficit() {
      this.clearAllState();

      await this.getAllNameInstrument();
      await this.fetchAllInstruments();
      await this.getPTInstrumentList();

      this.selectItems = this.allPPTInstrument;
    },
    async getOnlyEquipmentDeficit() {
      this.clearAllState();

      await this.fetchAllEquipment(true);
      await this.getAllEquipmentPType();
      await this.fetchAllEquipmentType();

      this.selectItems = this.allEquipment;
    },
    async getOnlyInventarytDeficit() {
      this.clearAllState();

      await this.fetchAllInventary();
      await this.fetchAllPInventary();
      await this.fetchAllNameInventary();

      this.selectItems = this.getInventary;
    },
    clearAllState() {
      this.clearCascheMaterial();
      this.clearCascheInstrument();
      this.clearCascheEquipment();
      this.clearCascheInventary();

      this.selectItems = [];
    }
  },
  async mounted() {
    this.loader = true;

    this.clearAllState();

    this.typeCategory = 'mat';

    this.loader = false;
  }
};
</script>

<style scoped>
.table_material {
  display: flex;
}
table {
  height: fit-content;
}
.span_td {
  display: flex;
  flex-direction: column;
}
.span_td > span {
  text-align: center;
}
.tooltiptext {
  display: flex;
  flex-direction: column;
}
.number_td {
  width: 10px;
}
</style>
