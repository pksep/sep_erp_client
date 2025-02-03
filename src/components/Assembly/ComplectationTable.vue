<template>
  <div data-testid="ComplectationTable-root">
    <h3 data-testid="ComplectationTable-komplektatsiya">Комплектация</h3>
    <table
      v-if="state.load"
      style="width: 100%"
      data-testid="ComplectationTable-table"
    >
      <thead data-testid="ComplectationTable-thead">
        <tr class="fixed_table" data-testid="ComplectationTable-tr">
          <th data-testid="ComplectationTable-th-oboznachenie">Обозначение</th>
          <th data-testid="ComplectationTable-th-naimenovanie">Наименование</th>
          <th data-testid="ComplectationTable-th-ed">Ед.</th>
          <th data-testid="ComplectationTable-th-kol-vo-na-1-sb">
            Кол-во на 1 СБ
          </th>
          <th data-testid="ComplectationTable-th-potrebnost">Потребность</th>
          <th data-testid="ComplectationTable-th-kol-vo-vsego">
            Кол-во всего, шт
          </th>
          <th data-testid="ComplectationTable-th-deficit-vsego">
            Дефицит всего, шт.
          </th>
        </tr>
      </thead>
      <tbody data-testid="ComplectationTable-tbody">
        <tr
          v-for="komp of state.komplect"
          :key="komp"
          data-testid="ComplectationTable-tr-komp"
        >
          <td data-testid="ComplectationTable-td-designation">
            {{ komp.designation }}
          </td>
          <td data-testid="ComplectationTable-td-name">{{ komp.name }}</td>
          <td class="center" data-testid="ComplectationTable-td-units">
            <span
              v-if="komp.units == 1"
              data-testid="ComplectationTable-span-sh"
            >
              шт</span
            >
            <span
              v-if="komp.units == 2"
              data-testid="ComplectationTable-span-l"
            >
              л
            </span>
            <span
              v-if="komp.units == 3"
              data-testid="ComplectationTable-span-kg"
            >
              кг</span
            >
            <span
              v-if="komp.units == 4"
              data-testid="ComplectationTable-span-m"
            >
              м
            </span>
            <span
              v-if="komp.units == 5"
              data-testid="ComplectationTable-span-m3"
            >
              м.куб</span
            >
          </td>
          <td class="center" data-testid="ComplectationTable-td-quantity">
            {{ komp.quantity }}
          </td>
          <td class="center" data-testid="ComplectationTable-td-potrebnost">
            {{ Number(state.production_ordered) * Number(komp.quantity) }}
          </td>
          <td class="center" data-testid="ComplectationTable-td-kol-vsego">
            {{ komp.kol_all }}
          </td>
          <td class="center" data-testid="ComplectationTable-td-deficit-vsego">
            {{ komp.dificit }}
          </td>
        </tr>
      </tbody>
    </table>
    <MiniLoader v-else data-testid="ComplectationTable-mini-loader" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { IComplectationTableProps } from '@/components/Assembly/interfaces/interfaces';

const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();

const props = withDefaults(defineProps<IComplectationTableProps>(), {});

const state = reactive({
  load: false,
  komplect: [],
  production_ordered: 0
});

onMounted(async () => {
  if (!props.izdel) return false;
  state.production_ordered = props.izdel.production_ordered;

  if (props.izdel.listCbed) {
    try {
      const cb = props.izdel.listCbed;
      for (const iz of cb) {
        const cbed = await cbedStore.getOneCbEdById({
          id: iz.id
        });
        if (!cbed) continue;
        state.komplect.push({
          type: 'СБ',
          designation: iz.designation,
          name: iz.name,
          quantity: iz.quantity,
          units: iz.units,
          kol_all: cbed.quantity,
          dificit: cbed.deficit
        });
      }
    } catch (e) {
      console.error(e);
    }
  }
  if (props.izdel.listDetal) {
    try {
      const det = props.izdel.listDetal;
      for (const iz of det) {
        const detal = await detalStore.getOneDetal({
          id: iz.id
        });
        if (!detal) continue;

        state.komplect.push({
          type: 'Д',
          designation: iz.designation,
          name: iz.name,
          quantity: iz.quantity,
          units: iz.units,
          kol_all: detal.quantity,
          dificit: detal.deficit
        });
      }
    } catch (e) {
      console.error(e);
    }
  }
  if (props.izdel.listPokDet) {
    try {
      const pd = props.izdel.listPokDet;
      for (const iz of pd) {
        const mat = await materialStore.fetchGetOneMaterial({
          id: iz.id,
          light: true
        });
        if (!mat) continue;
        state.komplect.push({
          type: 'ПД',
          designation: iz.designation,
          name: iz.name,
          quantity: iz.quantity,
          units: iz.units,
          kol_all: mat.quantity,
          dificit: mat.quantity - mat.shipments_kolvo
        });
      }
    } catch (e) {
      console.error(e);
    }
  }
  if (props.izdel.materialList) {
    try {
      const ml = props.izdel.materialList;

      for (const iz of ml) {
        const mat = await materialStore.fetchGetOneMaterial({
          id: iz.id,
          light: true
        });
        if (!mat) continue;

        state.komplect.push({
          type: 'РМ',
          designation: iz.designation,
          name: iz.name,
          quantity: iz.quantity,
          units: iz.units,
          kol_all: mat.quantity,
          dificit: mat.quantity - mat.shipments_kolvo
        });
      }
    } catch (e) {
      console.error(e);
    }
  }
  state.load = true;
});
</script>
