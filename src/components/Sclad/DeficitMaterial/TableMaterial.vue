<template>
  <div class="table_body">
    <table id="tablebody">
      <tbody class="fixed_table_10">
        <tr>
          <th class="center" v-if="type_view == 'def' || type_view == 'mini'">
            №
          </th>
          <th
            class="min_width-50"
            v-if="type_view == 'def' || type_view == 'mini'"
          >
            Наименование
          </th>
          <th class="min_width-50" v-if="type_view == 'def'">Заказы</th>
          <th class="min_width-50" v-if="type_view == 'def'">Принадлежность</th>
          <th
            class="min_width-50"
            v-if="type_view == 'def' || type_view == 'mini'"
          >
            ЕИ
          </th>
          <th
            class="min_width-50"
            v-if="type_view == 'def' || type_view == 'mini'"
          >
            Дефицит
          </th>
          <th
            class="min_width-50"
            v-if="type_view == 'def' || type_view == 'mini'"
          >
            Потребность по заказам склада
          </th>
          <th
            class="min_width-50"
            v-if="type_view == 'def' || type_view == 'plan'"
          >
            Дефицит на план
          </th>
          <th class="min_width-50" v-if="type_view == 'def'">Стоимость 1 ЕД</th>
          <th class="min_width-50" v-if="type_view == 'def'">
            Стоимость Дефицита
          </th>
          <th class="min_width-50" v-if="type_view == 'def'">
            Дефицит по заказ покупателя
          </th>
          <th class="min_width-50" v-if="type_view == 'def'">
            Потребность по заказам покупателя
          </th>
          <th class="min_width-50" v-if="type_view == 'def'">Остаток</th>
          <th class="min_width-50" v-if="type_view == 'def'">
            Минимальный остаток
          </th>
          <th class="min_width-50" v-if="type_view == 'def'">
            Рекомендуемый Остаток
          </th>
          <th class="min_width-50" v-if="type_view == 'def'">
            Рекомендуемый заказ
          </th>
          <th class="min_width-50" v-if="type_view == 'def'">Приход. кол-во</th>
          <th class="min_width-50" v-if="type_view == 'def'">
            Дата планируемого прихода
          </th>
          <th class="min_width-50" v-if="type_view == 'def'">
            Остаток с учетом заказов покупателя и прихода
          </th>
          <th class="min_width-50" v-if="type_view == 'def'">Статус</th>
          <th class="min_width-50" v-if="type_view == 'def'">Примечание</th>
        </tr>
        <tr>
          <td colspan="1">Поиск:</td>
          <td colspan="5">
            <Search
              :placeholder="'Поиск по Наименованию'"
              @unmount="keySearch"
            />
          </td>
          <td colspan="15"></td>
        </tr>
      </tbody>
      <tbody v-for="(item, inx) of getOneSubtypeMaterial" :key="item.id">
        <tr>
          <td
            class="center"
            :rowspan="getRowspanCount(item)"
            v-if="type_view == 'def' || type_view == 'mini'"
          >
            {{ inx + 1 }}
          </td>
          <td
            @click="e => setMaterial(item, e.target.parentElement)"
            :rowspan="getRowspanCount(item)"
            v-if="type_view == 'def' || type_view == 'mini'"
            class="td-row"
            npo-copy
            npo-copy-content
          >
            {{ item.name }}
          </td>
          <td
            class="center"
            @click="openShipmentsModal(item)"
            :rowspan="getRowspanCount(item)"
            v-if="type_view == 'def'"
          >
            <img src="@/assets/img/link.jpg" class="link_img" atl="Показать" />
          </td>
          <td
            class="center"
            @click="showRemaningParent(item.id)"
            :rowspan="getRowspanCount(item)"
            v-if="type_view == 'def'"
          >
            <img src="@/assets/img/link.jpg" class="link_img" atl="Показать" />
          </td>
          <!-- Принадлежность -->
        </tr>

        <tr v-for="it of getRowspanCount(item) - 1" :key="it">
          <td class="center" v-if="type_view == 'def' || type_view == 'mini'">
            {{ getUnit(item, it) }}
          </td>
          <!-- Единица измерения -->
          <td
            class="center min_width"
            v-if="type_view == 'def' || type_view == 'mini'"
          >
            {{ getDeficit(item, it) }}
          </td>
          <!-- Дефицит -->
          <td
            class="center min_width href"
            v-if="type_view == 'def' || type_view == 'mini'"
          >
            {{ warehouseRequirement(item, it) }}
          </td>
          <!-- Потребность по заказам склада -->
          <td
            class="center min_width"
            v-if="type_view == 'def' || type_view == 'plan'"
          >
            {{ getDeficit(item, it) }}
          </td>
          <!-- Дефицит на план -->
          <td class="center min_width" v-if="type_view == 'def'">
            {{ getCostForItem(item, it) }}
          </td>
          <!-- Стоимость 1 ЕД -->
          <td class="center min_width" v-if="type_view == 'def'">
            {{ getDeficitInPrice(item, it) }}
          </td>
          <!-- Стоимость дефицита -->
          <td class="center min_width" v-if="type_view == 'def'">
            {{
              getUsedUnitsMeasurement(item, it).quantity -
              getUsedUnitsMeasurement(item, it).shipments
            }}
          </td>
          <!-- Дефицит по заказ покупателя -->
          <td class="center min_width" v-if="type_view == 'def'">
            {{ getUsedUnitsMeasurement(item, it).shipments }}
          </td>
          <!-- Потребность по заказам покупателя -->
          <td class="center min_width" v-if="type_view == 'def'">
            {{ getUsedUnitsMeasurement(item, it).quantity }}
          </td>
          <!-- Остаток -->
          <td class="center min_width" v-if="type_view == 'def'">
            <strong>{{ getMinRemaining(item, it) }}</strong>
          </td>
          <!-- Минимальный остаток -->
          <td class="center min_width" v-if="type_view == 'def'">
            <strong>{{ getRecommendedResidual(item, it) }}</strong>
          </td>
          <td class="center min_width" v-if="type_view == 'def'">
            {{ getRecommendedOrder(item, it) }}
          </td>
          <!-- Рекомендуемый заказ -->
          <td class="center min_width" v-if="type_view == 'def'">
            {{ getUsedUnitsMeasurement(item, it).delivery }}
          </td>
          <!-- Приход. кол-во -->
          <td class="center tooltip min_width" v-if="type_view == 'def'">
            {{ getDateComing(item, it) }}
          </td>
          <!-- Дата планируемого прихода -->
          <td class="center min_width" v-if="type_view == 'def'">
            {{ getPlanBalabceAfterIncomePlan(item, it) }}
          </td>
          <!-- Остаток с учетом заказов покупателя и прихода -->
          <td v-if="!getStatus(item, it)" class="center work_operation">
            Не заказано
          </td>
          <!-- Статус -->
          <td v-else class="center success_operation">Заказано</td>
          <!-- Статус -->

          <td class="center min_width" v-if="type_view == 'def'">
            <img
              src="@/assets/img/link.jpg"
              class="link_img"
              atl="Показать"
              @click="openDescription(item?.description)"
            />
          </td>
        </tr>
      </tbody>
    </table>

    <MaterialParentModal
      :mat_id="mat_id"
      v-if="mat_id"
      :key="materialParentKey"
    />
    <ShipmentsModal
      :shipments="shipments"
      :shipments_key="shipments_key"
      :izd="material"
      :key="shipments_key"
      v-if="shipments_key"
    />
    <DescriptionModal
      v-if="descriptionKey"
      :key="descriptionKey"
      :parametrs="description"
    />
    <Loader v-if="loader" :description="'Получение Материала'" />
  </div>
</template>

<script>
import { random } from 'lodash';
import { showMessage } from '@/js/';
import { eSelectSpan } from '@/js/methods';
import ShipmentsModal from './ShipmentsToMaterial';
import MaterialMixin from '@/mixins/materials_deficit';
import MaterialParentModal from './MaterialParentModal';
import { mapGetters, mapMutations, mapActions } from 'vuex';
import DescriptionModal from '@/UI/DescriptionModal';

export default {
  props: {
    type_view: {
      default: 'def' // mini, ostat
    },
    typeCategory: {
      default: 'mat'
    },
    sortByWorkings: {
      default: 'all'
    }
  },
  data() {
    return {
      span: null,
      instansLet: 0,

      material: null,
      span_material: null,

      mat_id: null,
      materialParentKey: random(1, 999),

      shipments: [],
      shipments_key: null,

      e_type_material: null,
      e_ptype_material: null,

      description: '',
      descriptionKey: null,

      loader: false
    };
  },
  computed: mapGetters(['getOneSubtypeMaterial']),
  mixins: [MaterialMixin],
  components: {
    MaterialParentModal,
    ShipmentsModal,
    DescriptionModal
  },
  methods: {
    ...mapActions(['fetchGetAllDeficitPPM', 'getShipmentsForOneMaterial']),
    ...mapMutations(['clearCascheMaterial', 'searchMaterialMutation']),
    setMaterial(material, span) {
      console.log('meterial:', material);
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
      this.$emit('unmount_material', this.material);
    },
    async openShipmentsModal(material) {
      this.loader = true;
      const res = await this.getShipmentsForOneMaterial(material.id);
      this.loader = false;

      if (!res) return showMessage('', 'Произошла ошибка.', 'i');
      else if (!res?.length) return showMessage('', 'Нет заказов.', 'i');

      this.material = material;
      this.shipments_key = random(1, 999);
      this.shipments = res;
    },
    showRemaningParent(id) {
      if (!id) return false;
      this.mat_id = id;
      this.materialParentKey = random(1, 999);
    },
    keySearch(str) {
      this.searchMaterialMutation(str);
    },
    openDescription(description) {
      this.descriptionKey = random(1, 999);
      this.description = description;
    }
  },
  async mounted() {
    this.loader = true;

    this.clearCascheMaterial();

    await this.fetchGetAllDeficitPPM({
      working: this.sortByWorkings
    });

    this.loader = false;
  }
};
</script>

<style scoped>
.table_material {
  height: 600px;
}
.table_material > table:first-child {
  height: fit-content;
}
.table_body {
  height: 800px;
  width: 1150px;
  overflow: auto;
  margin-left: 20px;
}
th {
  font-size: 11px;
}
</style>
