<template>
  <div :data-testid="props.dataTestid">
    <h3 data-testid="ComplectationTable-Header-Complectation">Комплектация</h3>
    <table
      v-if="state.load"
      style="width: 100%"
      data-testid="ComplectationTable-Table-Root"
    >
      <thead data-testid="ComplectationTable-Thead-Header">
        <tr class="fixed_table" data-testid="ComplectationTable-Tr-RowHeader">
          <th data-testid="ComplectationTable-Th-Designation">Обозначение</th>
          <th data-testid="ComplectationTable-Th-Name">Наименование</th>
          <th data-testid="ComplectationTable-Th-Units">Ед.</th>
          <th data-testid="ComplectationTable-Th-QuantityPerSB">
            Кол-во на 1 СБ
          </th>
          <th data-testid="ComplectationTable-Th-Demand">Потребность</th>
          <th data-testid="ComplectationTable-Th-TotalQuantity">
            Кол-во всего, шт
          </th>
          <th data-testid="ComplectationTable-Th-TotalDeficit">
            Дефицит всего, шт.
          </th>
        </tr>
      </thead>
      <tbody data-testid="ComplectationTable-Tbody-Body">
        <tr
          v-for="komp of state.komplect"
          :key="komp"
          :data-testid="`ComplectationTable-Tr-RowItem${komp.id}`"
        >
          <td data-testid="ComplectationTable-Td-Designation">
            {{ komp.designation }}
          </td>
          <td data-testid="ComplectationTable-Td-Name">{{ komp.name }}</td>
          <td class="center" data-testid="ComplectationTable-Td-Units">
            <span
              v-if="komp.units == 1"
              data-testid="ComplectationTable-Span-UnitsSh"
            >
              шт</span
            >
            <span
              v-if="komp.units == 2"
              data-testid="ComplectationTable-Span-UnitsL"
            >
              л
            </span>
            <span
              v-if="komp.units == 3"
              data-testid="ComplectationTable-Span-UnitsKg"
            >
              кг</span
            >
            <span
              v-if="komp.units == 4"
              data-testid="ComplectationTable-Span-UnitsM"
            >
              м
            </span>
            <span
              v-if="komp.units == 5"
              data-testid="ComplectationTable-Span-UnitsM3"
            >
              м.куб</span
            >
          </td>
          <td class="center" data-testid="ComplectationTable-Td-Quantity">
            {{ komp.quantity }}
          </td>
          <td class="center" data-testid="ComplectationTable-Td-Demand">
            {{ Number(state.production_ordered) * Number(komp.quantity) }}
          </td>
          <td class="center" data-testid="ComplectationTable-Td-TotalQuantity">
            {{ komp.kol_all }}
          </td>
          <td class="center" data-testid="ComplectationTable-Td-TotalDeficit">
            {{ komp.dificit }}
          </td>
        </tr>
      </tbody>
    </table>
    <MiniLoader v-else data-testid="ComplectationTable-Component-MiniLoader" />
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

const props = withDefaults(defineProps<IComplectationTableProps>(), {
  dataTestid: 'ComplectationTable-Container-Root'
});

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
