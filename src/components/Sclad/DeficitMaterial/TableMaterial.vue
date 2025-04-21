<!-- компонент не работает. нужно определить функцию getRowspanCount из миксина -->
<template>
  <div class="table_body" :data-testid="props.dataTestid">
    <table id="tablebody">
      <tbody
        class="fixed_table_10"
        data-testid="TableMaterial-MaterialTableBody-TableBody"
      >
        <tr data-testid="TableMaterial-MaterialTableBody-HeaderRow">
          <th
            class="center"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-MaterialTableBody-NumberIndexColumn"
          >
            №
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-MaterialTableBody-NameNameColumn"
          >
            Наименование
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialTableBody-OrdersOrdersColumn"
          >
            Заказы
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialTableBody-BelongingBelongingColumn"
          >
            Принадлежность
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-MaterialTableBody-UnitUnitColumn"
          >
            ЕИ
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-MaterialTableBody-DeficitDeficitColumn"
          >
            Дефицит
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-MaterialTableBody-WarehouseRequirementWarehouseRequirementColumn"
          >
            Потребность по заказам склада
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def' || props.type_view == 'plan'"
            data-testid="TableMaterial-MaterialTableBody-PlanDeficitPlanDeficitColumn"
          >
            Дефицит на план
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialTableBody-CostPerUnitCostPerUnitColumn"
          >
            Стоимость 1 ЕД
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialTableBody-DeficitCostDeficitCostColumn"
          >
            Стоимость Дефицита
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialTableBody-CustomerDeficitCustomerDeficitColumn"
          >
            Дефицит по заказ покупателя
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialTableBody-CustomerRequirementCustomerRequirementColumn"
          >
            Потребность по заказам покупателя
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialTableBody-BalanceBalanceColumn"
          >
            Остаток
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialTableBody-MinBalanceMinBalanceColumn"
          >
            Минимальный остаток
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialTableBody-RecommendedBalanceRecommendedBalanceColumn"
          >
            Рекомендуемый Остаток
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialTableBody-RecommendedOrderRecommendedOrderColumn"
          >
            Рекомендуемый заказ
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialTableBody-IncomingQuantityIncomingQuantityColumn"
          >
            Приход. кол-во
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialTableBody-IncomingDateColumn"
          >
            Дата планируемого прихода
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialTableBody-RemainingBalanceColumn"
          >
            Остаток с учетом заказов покупателя и прихода
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialTableBody-StatusColumn"
          >
            Статус
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialTableBody-NoteColumn"
          >
            Примечание
          </th>
        </tr>
        <tr data-testid="TableMaterial-MaterialTableBody-SearchRow">
          <td
            colspan="1"
            data-testid="TableMaterial-MaterialTableBody-SearchLabelCell"
          >
            Поиск:
          </td>
          <td
            colspan="5"
            data-testid="TableMaterial-MaterialTableBody-SearchInputCell"
          >
            <Search
              :placeholder="'Поиск по наименованию'"
              @unmount="keySearch"
              data-testid="TableMaterial-MaterialTableBody-SearchInput"
            />
          </td>
          <td
            colspan="15"
            data-testid="TableMaterial-MaterialTableBody-SearchEmptyCell"
          ></td>
        </tr>
      </tbody>
      <tbody
        v-for="(item, inx) of state.getAllMaterials"
        :key="item.id"
        :data-testid="`TableMaterial-MaterialRows-TBody-${inx}`"
      >
        <tr data-testid="TableMaterial-MaterialRows-HeaderRow">
          <td
            class="center"
            :rowspan="getRowspanCount(item)"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-MaterialRows-RowIndexIndex"
          >
            {{ inx + 1 }}
          </td>
          <td
            @click="e => setMaterial(item, e.target.parentElement)"
            :rowspan="getRowspanCount(item)"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            class="td-row"
            npo-copy
            npo-copy-content
            data-testid="TableMaterial-MaterialRows-RowNameName"
          >
            {{ item.name }}
          </td>
          <td
            class="center"
            @click="openShipmentsModal(item)"
            :rowspan="getRowspanCount(item)"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialRows-ShipmentsLinkLink"
          >
            <img src="@/assets/img/link.jpg" class="link_img" atl="Показать" />
          </td>
          <td
            class="center"
            @click="showRemaningParent(item.id)"
            :rowspan="getRowspanCount(item)"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialRows-RemainingParentLinkLink"
          >
            <img src="@/assets/img/link.jpg" class="link_img" atl="Показать" />
          </td>
          <!-- Принадлежность -->
        </tr>
        <tr
          v-for="it of getRowspanCount(item) - 1"
          :key="it"
          :data-testid="`TableMaterial-MaterialRows-KitsTableRow-${it}`"
        >
          <td
            class="center"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-MaterialRows-UnitUnit"
          >
            {{ getUnit(item, it) }}
          </td>
          <!-- Единица измерения -->
          <td
            class="center min_width"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-MaterialRows-DeficitDeficit"
          >
            {{ getDeficit(item, it) }}
          </td>
          <!-- Дефицит -->
          <td
            class="center min_width href"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-MaterialRows-WarehouseRequirementWarehouseRequirement"
          >
            {{ warehouseRequirement(item, it) }}
          </td>
          <!-- Потребность по заказам склада -->
          <td
            class="center min_width"
            v-if="props.type_view == 'def' || props.type_view == 'plan'"
            data-testid="TableMaterial-MaterialRows-PlanDeficitPlanDeficit"
          >
            {{ getDeficit(item, it) }}
          </td>
          <!-- Дефицит на план -->
          <td class="center min_width" v-if="props.type_view == 'def'">
            {{ getCostForItem(item, it) }}
          </td>
          <!-- Стоимость 1 ЕД -->
          <td class="center min_width" v-if="props.type_view == 'def'">
            {{ getDeficitInPrice(item, it) }}
          </td>
          <!-- Стоимость дефицита -->
          <td class="center min_width" v-if="props.type_view == 'def'">
            {{
              getUsedUnitsMeasurement(item, it).quantity -
              getUsedUnitsMeasurement(item, it).shipments
            }}
          </td>
          <!-- Дефицит по заказ покупателя -->
          <td class="center min_width" v-if="props.type_view == 'def'">
            {{ getUsedUnitsMeasurement(item, it).shipments }}
          </td>
          <!-- Потребность по заказам покупателя -->
          <td class="center min_width" v-if="props.type_view == 'def'">
            {{ getUsedUnitsMeasurement(item, it).quantity }}
          </td>
          <!-- Остаток -->
          <td class="center min_width" v-if="props.type_view == 'def'">
            <strong>{{ getMinRemaining(item, it) }}</strong>
          </td>
          <!-- Минимальный остаток -->
          <td class="center min_width" v-if="props.type_view == 'def'">
            <strong>{{ getRecommendedResidual(item, it) }}</strong>
          </td>
          <td class="center min_width" v-if="props.type_view == 'def'">
            {{ getRecommendedOrder(item, it) }}
          </td>
          <!-- Рекомендуемый заказ -->
          <td class="center min_width" v-if="props.type_view == 'def'">
            {{ getUsedUnitsMeasurement(item, it).delivery }}
          </td>
          <!-- Приход. кол-во -->
          <td
            class="center tooltip min_width"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialRows-DateComingDateComing"
          >
            {{ getDateComing(item, it) }}
          </td>
          <!-- Дата планируемого прихода -->
          <td
            class="center min_width"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialRows-BalanceAfterIncomeBalanceAfterIncome"
          >
            {{ getPlanBalabceAfterIncomePlan(item, it) }}
          </td>
          <!-- Остаток с учетом заказов покупателя и прихода -->
          <td
            v-if="!getStatus(item, it)"
            class="center work_operation"
            data-testid="TableMaterial-MaterialRows-StatusNotOrdered"
          >
            Не заказано
          </td>
          <!-- Статус -->
          <td
            v-else
            class="center success_operation"
            data-testid="TableMaterial-MaterialRows-StatusOrdered"
          >
            Заказано
          </td>
          <!-- Статус -->
          <td
            class="center min_width"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MaterialRows-DescriptionLinkLink"
          >
            <img
              src="@/assets/img/link.jpg"
              class="link_img"
              atl="Показать"
              @click="openDescription(item?.description)"
            />
          </td>
          <!-- Примечание -->
        </tr>
      </tbody>
    </table>

    <ModalMaterialParent
      :mat_id="state.mat_id"
      v-if="state.mat_id"
      :data-testid="`TableMaterial-ModalMaterialParent${state.mat_id}`"
      :key="state.materialParentKey"
    />
    <ModalShipmentsToMaterial
      :shipments="state.shipments"
      :shipments_key="state.shipments_key"
      :izd="state.material"
      :key="state.shipments_key"
      v-if="state.shipments_key"
      :data-testid="`TableMaterial-ModalShipmentsToMaterial${state.shipments_key}`"
    />
    <ModalDescription
      v-if="state.showDescriptionModal"
      :open-modal="state.showDescriptionModal"
      :data-testid="`TableMaterial-ModalDescription`"
      :parametrs="state.description"
      @close="state.showDescriptionModal = false"
    />
    <Loader
      v-if="state.loader"
      :description="'Получение Материала'"
      data-testid="TableMaterial-ModalGetMaterial"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalShipmentsToMaterial from '@/components/Sclad/DeficitMaterial/ModalShipmentsToMaterial.vue';
import ModalMaterialParent from '@/components/Sclad/DeficitMaterial/ModalMaterialParent.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import { reactive, onMounted, computed } from 'vue';
import { useDeficitStore } from '@/stores/deficit';
import { useMaterialStore } from '@/stores/material';
import { ITableMaterialProps } from '@/components/Sclad/DeficitMaterial/interfaces/interfaces';
import { eSelectSpan } from '@sep-erp-server/zod-shared';

const emits = defineEmits(['unmount-material']);
const deficitStore = useDeficitStore();
const materialStore = useMaterialStore();

const props = withDefaults(defineProps<ITableMaterialProps>(), {
  type_view: 'def',
  sortByWorkings: 'all'
});

const state = reactive({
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
  showDescriptionModal: false,

  loader: false,
  getAllMaterials: computed(() => materialStore.getAllMaterials)
});

const setMaterial = (material, span) => {
  if (
    state.material &&
    state.material.id == material.id &&
    state.span_material
  ) {
    state.material = null;
    return (state.span_material = null);
  }

  state.span_material = eSelectSpan(state.span_material, span);
  state.material = material;
  emits('unmount-material', state.material);
};

const openShipmentsModal = async material => {
  state.loader = true;
  const res = await deficitStore.getShipmentsForOneMaterial(material.id);
  state.loader = false;

  if (!res) return showMessage('', 'Произошла ошибка.', 'i');
  else if (!res?.length) return showMessage('', 'Нет заказов.', 'i');

  state.material = material;
  state.shipments_key = random(1, 999);
  state.shipments = res;
};

const showRemaningParent = id => {
  if (!id) return false;
  state.mat_id = id;
  state.materialParentKey = random(1, 999);
};

const keySearch = str => {
  materialStore.searchMaterialMutation(str);
};

const openDescription = (description: string) => {
  state.showDescriptionModal = true;
  state.description = description;
};

onMounted(async () => {
  state.loader = true;

  materialStore.clearCascheMaterial();

  await deficitStore.fetchGetAllDeficitPPM({
    working: props.sortByWorkings
  });

  state.loader = false;
});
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
