<!-- компонент не работает. нужно определить функцию getRowspanCount из миксина -->
<template>
  <div class="table_body">
    <table id="tablebody">
      <tbody class="fixed_table_10">
        <tr>
          <th
            class="center"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-Number-Index"
          >
            №
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-Name-Name"
          >
            Наименование
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-Orders-Orders"
          >
            Заказы
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-Belonging-Belonging"
          >
            Принадлежность
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-Unit-Unit"
          >
            ЕИ
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-Deficit-Deficit"
          >
            Дефицит
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-WarehouseRequirement-WarehouseRequirement"
          >
            Потребность по заказам склада
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def' || props.type_view == 'plan'"
            data-testid="TableMaterial-PlanDeficit-PlanDeficit"
          >
            Дефицит на план
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-CostPerUnit-CostPerUnit"
          >
            Стоимость 1 ЕД
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-DeficitCost-DeficitCost"
          >
            Стоимость Дефицита
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-CustomerDeficit-CustomerDeficit"
          >
            Дефицит по заказ покупателя
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-CustomerRequirement-CustomerRequirement"
          >
            Потребность по заказам покупателя
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-Balance-Balance"
          >
            Остаток
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-MinBalance-MinBalance"
          >
            Минимальный остаток
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-RecommendedBalance-RecommendedBalance"
          >
            Рекомендуемый Остаток
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-RecommendedOrder-RecommendedOrder"
          >
            Рекомендуемый заказ
          </th>
          <th
            class="min_width-50"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-IncomingQuantity-IncomingQuantity"
          >
            Приход. кол-во
          </th>
          <th class="min_width-50" v-if="props.type_view == 'def'">
            Дата планируемого прихода
          </th>
          <th class="min_width-50" v-if="props.type_view == 'def'">
            Остаток с учетом заказов покупателя и прихода
          </th>
          <th class="min_width-50" v-if="props.type_view == 'def'">Статус</th>
          <th class="min_width-50" v-if="props.type_view == 'def'">
            Примечание
          </th>
        </tr>
        <tr>
          <td colspan="1" data-testid="TableMaterial-Search-Label">Поиск:</td>
          <td colspan="5" data-testid="TableMaterial-Search-Input">
            <Search
              :placeholder="'Поиск по Наименованию'"
              @unmount="keySearch"
            />
          </td>
          <td colspan="15" data-testid="TableMaterial-Search-Empty"></td>
        </tr>
      </tbody>
      <tbody v-for="(item, inx) of state.getAllMaterials" :key="item.id">
        <tr>
          <td
            class="center"
            :rowspan="getRowspanCount(item)"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-RowIndex-Index"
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
            data-testid="TableMaterial-RowName-Name"
          >
            {{ item.name }}
          </td>
          <td
            class="center"
            @click="openShipmentsModal(item)"
            :rowspan="getRowspanCount(item)"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-ShipmentsLink-Link"
          >
            <img src="@/assets/img/link.jpg" class="link_img" atl="Показать" />
          </td>
          <td
            class="center"
            @click="showRemaningParent(item.id)"
            :rowspan="getRowspanCount(item)"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-RemainingParentLink-Link"
          >
            <img src="@/assets/img/link.jpg" class="link_img" atl="Показать" />
          </td>
          <!-- Принадлежность -->
        </tr>

        <tr v-for="it of getRowspanCount(item) - 1" :key="it">
          <td
            class="center"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-Unit-Unit"
          >
            {{ getUnit(item, it) }}
          </td>
          <!-- Единица измерения -->
          <td
            class="center min_width"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-Deficit-Deficit"
          >
            {{ getDeficit(item, it) }}
          </td>
          <!-- Дефицит -->
          <td
            class="center min_width href"
            v-if="props.type_view == 'def' || props.type_view == 'mini'"
            data-testid="TableMaterial-WarehouseRequirement-WarehouseRequirement"
          >
            {{ warehouseRequirement(item, it) }}
          </td>
          <!-- Потребность по заказам склада -->
          <td
            class="center min_width"
            v-if="props.type_view == 'def' || props.type_view == 'plan'"
            data-testid="TableMaterial-PlanDeficit-PlanDeficit"
          >
            {{ getDeficit(item, it) }}
          </td>
          <!-- Дефицит на план -->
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
            data-testid="TableMaterial-DateComing-DateComing"
          >
            {{ getDateComing(item, it) }}
          </td>
          <!-- Дата планируемого прихода -->
          <td
            class="center min_width"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-BalanceAfterIncome-BalanceAfterIncome"
          >
            {{ getPlanBalabceAfterIncomePlan(item, it) }}
          </td>
          <!-- Остаток с учетом заказов покупателя и прихода -->
          <td
            v-if="!getStatus(item, it)"
            class="center work_operation"
            data-testid="TableMaterial-Status-NotOrdered"
          >
            Не заказано
          </td>
          <!-- Статус -->
          <td
            v-else
            class="center success_operation"
            data-testid="TableMaterial-Status-Ordered"
          >
            Заказано
          </td>
          <!-- Статус -->

          <td
            class="center min_width"
            v-if="props.type_view == 'def'"
            data-testid="TableMaterial-DescriptionLink-Link"
          >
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

    <ModalMaterialParent
      :mat_id="state.mat_id"
      v-if="state.mat_id"
      :key="state.materialParentKey"
    />
    <ModalShipmentsToMaterial
      :shipments="state.shipments"
      :shipments_key="state.shipments_key"
      :izd="state.material"
      :key="state.shipments_key"
      v-if="state.shipments_key"
    />
    <ModalDescription
      v-if="state.descriptionKey"
      :key="state.descriptionKey"
      :parametrs="state.description"
    />
    <Loader v-if="state.loader" :description="'Получение Материала'" />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalShipmentsToMaterial from '@/components/Sclad/DeficitMaterial/ModalShipmentsToMaterial';
import ModalMaterialParent from '@/components/Sclad/DeficitMaterial/ModalMaterialParent';
import ModalDescription from '@/UI/ModalDescription';
import { reactive, onMounted, computed } from 'vue';
import { useDeficitStore } from '@/stores/deficit';
import { useMaterialStore } from '@/stores/material';
import { ITableMaterialProps } from '@/components/Sclad/DeficitMaterial/interfaces/interfaces';
import { eSelectSpan } from '@sep-erp-server/zod-shared';

const emits = defineEmits(['unmount_material']);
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
  descriptionKey: null,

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
  emits('unmount_material', state.material);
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

const openDescription = description => {
  state.descriptionKey = random(1, 999);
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
