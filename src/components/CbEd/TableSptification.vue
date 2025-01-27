<template>
  <div>
    <table class="tables_bf" data-testid="TableSptification-Table">
      <thead data-testid="TableSptification-Thead">
        <tr>
          <th data-testid="TableSptification-Header-№">№</th>
          <th data-testid="TableSptification-Header-Обозначение">
            Обозначение
          </th>
          <th data-testid="TableSptification-Header-Наименование">
            Наименование
          </th>
          <th data-testid="TableSptification-Header-Ед">Ед.</th>
          <th data-testid="TableSptification-Header-Кол-вл">Кол-вл</th>
        </tr>
        <tr>
          <th
            colspan="4"
            data-testid="TableSptification-Header-СборочныеЕдиницы"
          >
            Сборочные Единицы (Тип СБ)
          </th>
        </tr>
      </thead>
      <tbody data-testid="TableSptification-Tbody">
        <tr
          v-for="(cb, inx) in props.listCbed"
          class="td-row"
          :key="cb.id"
          @click="openCbed(cb.id)"
          data-testid="TableSptification-Row-СборочныеЕдиницы-{{ cb.designation }}"
        >
          <td>{{ inx + 1 }}</td>
          <td>{{ cb.designation }}</td>
          <td>{{ cb.name }}</td>
          <td>
            <span v-if="cb.units == 1" data-testid="TableSptification-Unit-шт">
              шт</span
            >
            <span v-if="cb.units == 2" data-testid="TableSptification-Unit-л">
              л
            </span>
            <span v-if="cb.units == 3" data-testid="TableSptification-Unit-кг">
              кг</span
            >
            <span v-if="cb.units == 4" data-testid="TableSptification-Unit-м">
              м
            </span>
            <span
              v-if="cb.units == 5"
              data-testid="TableSptification-Unit-м.куб"
            >
              м.куб</span
            >
          </td>
          <td class="center">{{ cb.quantity }}</td>
        </tr>
        <tr>
          <th colspan="4" data-testid="TableSptification-Header-Детали">
            Детали (Тип Д)
          </th>
        </tr>
        <tr
          v-for="(detal, inx) in props.listDetal"
          :key="detal.id"
          @click="openDetal(detal.id)"
          class="td-row"
          data-testid="TableSptification-Row-Детали-{{ detal.designation }}"
        >
          <td>{{ inx + 1 }}</td>
          <td>{{ detal.designation }}</td>
          <td>{{ detal.name }}</td>
          <td>
            <span
              v-if="detal.units == 1"
              data-testid="TableSptification-Unit-шт"
            >
              шт</span
            >
            <span
              v-if="detal.units == 2"
              data-testid="TableSptification-Unit-л"
            >
              л
            </span>
            <span
              v-if="detal.units == 3"
              data-testid="TableSptification-Unit-кг"
            >
              кг</span
            >
            <span
              v-if="detal.units == 4"
              data-testid="TableSptification-Unit-м"
            >
              м
            </span>
            <span
              v-if="detal.units == 5"
              data-testid="TableSptification-Unit-м.куб"
            >
              м.куб</span
            >
          </td>
          <td class="center">{{ detal.quantity }}</td>
        </tr>
        <tr>
          <th
            colspan="4"
            data-testid="TableSptification-Header-СтандартныеДетали"
          >
            Стандартные или покупные детали (Тип ПД)
          </th>
        </tr>
        <tr
          v-for="(material, inx) in props.listPokDet"
          class="td-row"
          @click="openMaterial(material.id)"
          :key="material.id"
          data-testid="TableSptification-Row-СтандартныеДетали-{{ material.designation }}"
        >
          <td>{{ inx + 1 }}</td>
          <td>{{ material.designation }}</td>
          <td>{{ material.name }}</td>
          <td>
            <span
              v-if="material.units == 1"
              data-testid="TableSptification-Unit-шт"
            >
              шт</span
            >
            <span
              v-if="material.units == 2"
              data-testid="TableSptification-Unit-л"
            >
              л
            </span>
            <span
              v-if="material.units == 3"
              data-testid="TableSptification-Unit-кг"
            >
              кг</span
            >
            <span
              v-if="material.units == 4"
              data-testid="TableSptification-Unit-м"
            >
              м
            </span>
            <span
              v-if="material.units == 5"
              data-testid="TableSptification-Unit-м.куб"
            >
              м.куб</span
            >
          </td>
          <td class="center">{{ material.quantity }}</td>
        </tr>
        <tr>
          <th
            colspan="4"
            data-testid="TableSptification-Header-РасходныеМатериалы"
          >
            Расходные материалы (Тип РМ)
          </th>
        </tr>
        <tr
          v-for="(material, inx) in props.materialList"
          class="td-row"
          @click="openMaterial(material.id)"
          :key="material.id"
          data-testid="TableSptification-Row-РасходныеМатериалы-{{ material.designation }}"
        >
          <td>{{ inx + 1 }}</td>
          <td>{{ material.designation }}</td>
          <td>{{ material.name }}</td>
          <td>
            <span
              v-if="material.units == 1"
              data-testid="TableSptification-Unit-шт"
            >
              шт</span
            >
            <span
              v-if="material.units == 2"
              data-testid="TableSptification-Unit-л"
            >
              л
            </span>
            <span
              v-if="material.units == 3"
              data-testid="TableSptification-Unit-кг"
            >
              кг</span
            >
            <span
              v-if="material.units == 4"
              data-testid="TableSptification-Unit-м"
            >
              м
            </span>
            <span
              v-if="material.units == 5"
              data-testid="TableSptification-Unit-м.куб"
            >
              м.куб</span
            >
          </td>
          <td class="center">{{ material.quantity }}</td>
        </tr>
      </tbody>
    </table>
    <button
      style="width: 98%"
      v-if="props.izd"
      @click="openModalComplect"
      class="btn"
      data-testid="TableSptification-Button-ПолнаяСпецификация"
    >
      Полная спецификация
    </button>
    <ModalCbed
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      v-if="state.parametrs_cbed"
      data-testid="TableSptification-ModalCbed"
    />
    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
      data-testid="TableSptification-ModalDetal"
    />
    <ModalMaterialInformation
      :key="state.material_key"
      v-if="state.material_id"
      :id="state.material_id"
      data-testid="TableSptification-ModalMaterialInformation"
    />
    <ModalComplect
      v-if="state.show_complect_modal && props.izd"
      :key="state.key_complect_modal"
      :parametrs="{ type: props.type_izd, obj: props.izd }"
      data-testid="TableSptification-ModalComplect"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalComplect from '@/components/BaseProduct/ModalComplect';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation';
import { reactive, defineAsyncComponent } from 'vue';
import { ITableSptificationProps } from '@/components/CbEd/interfaces/interfaces';

const props = withDefaults(defineProps<ITableSptificationProps>(), {
  listDetal: () => [],
  listCbed: () => [],
  materialList: () => [],
  listPokDet: () => []
});

const state = reactive({
  parametrs_detal: null,
  detalModalKey: random(1, 999),
  cbedModalKey: random(1, 999),
  parametrs_cbed: null,
  material_key: random(1, 999),
  material_id: null,

  show_complect_modal: false,
  key_complect_modal: random(1, 999)
});

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal')
);

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed')
);

const openModalComplect = () => {
  state.show_complect_modal = true;
  state.key_complect_modal = random(1, 999);
};

const openCbed = id => {
  if (!id) return false;
  state.cbedModalKey = random(1, 999);
  state.parametrs_cbed = id;
};

const openDetal = id => {
  if (!id) return false;
  state.parametrs_detal = id;
  state.detalModalKey = random(1, 999);
};

const openMaterial = id => {
  state.material_key = random(1, 999);
  state.material_id = id;
};
</script>

<style scoped>
.tables_bf {
  width: 100%;
}
</style>
