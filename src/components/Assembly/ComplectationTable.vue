<template>
  <div>
    <h3>Комплектация</h3>
    <table v-if="state.load" style="width: 100%">
      <tr class="fixed_table">
        <th>Артикул</th>
        <th>Наименование</th>
        <th>Ед.</th>
        <th>Кол-во на 1 СБ</th>
        <th>Потребность</th>
        <th>Кол-во всего, шт</th>
        <th>Дефицит всего, шт.</th>
      </tr>
      <tr v-for="komp of state.komplect" :key="komp">
        <td>{{ komp.art }}</td>
        <td>{{ komp.name }}</td>
        <td class="center">
          <span v-if="komp.ez == 1"> шт</span>
          <span v-if="komp.ez == 2"> л </span>
          <span v-if="komp.ez == 3"> кг</span>
          <span v-if="komp.ez == 4"> м </span>
          <span v-if="komp.ez == 5"> м.куб</span>
        </td>
        <td class="center">{{ komp.kol }}</td>
        <td class="center">
          {{ Number(state.assemble_kolvo) * Number(komp.kol) }}
        </td>
        <td class="center">{{ komp.kol_all }}</td>
        <td class="center">{{ komp.dificit }}</td>
      </tr>
    </table>
    <MiniLoader v-else />
  </div>
</template>

<script setup>
import { onMounted, reactive } from 'vue';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';

const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const materialStore = useMaterialStore();

const props = defineProps({ izdel: {} });

const state = reactive({
  load: false,
  komplect: [],
  assemble_kolvo: 0
});

onMounted(async () => {
  if (!props.izdel) return false;
  state.assemble_kolvo = props.izdel.assemble_kolvo;

  if (props.izdel.listCbed) {
    try {
      const cb = JSON.parse(props.izdel.listCbed);
      for (const iz of cb) {
        const cbed = await cbedStore.getOneCbEdById(iz.cb.id);
        if (!cbed) continue;
        state.komplect.push({
          type: 'СБ',
          art: iz.art,
          name: iz.cb.name,
          kol: iz.kol,
          ez: iz.ez,
          kol_all: cbed.cbed_quantity,
          dificit: cbed.deficit
        });
      }
    } catch (e) {
      console.error(e);
    }
  }
  if (props.izdel.listDetal) {
    try {
      const det = JSON.parse(props.izdel.listDetal);
      for (const iz of det) {
        const detal = await detalStore.getOneDetal(iz.det.id);
        if (!detal) continue;

        state.komplect.push({
          type: 'Д',
          art: iz.art,
          name: iz.det.name,
          kol: iz.kol,
          ez: iz.ez,
          kol_all: detal.detal_quantity,
          dificit: detal.deficit
        });
      }
    } catch (e) {
      console.error(e);
    }
  }
  if (props.izdel.listPokDet) {
    try {
      const pd = JSON.parse(props.izdel.listPokDet);
      for (const iz of pd) {
        const mat = await materialStore.fetchGetOneMaterial({
          id: iz.mat.id,
          light: true
        });
        if (!mat) continue;
        state.komplect.push({
          type: 'ПД',
          art: iz.art,
          name: iz.mat.name,
          kol: iz.kol,
          ez: iz.ez,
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
      const ml = JSON.parse(props.izdel.materialList);

      for (const iz of ml) {
        const mat = await materialStore.fetchGetOneMaterial({
          id: iz.mat.id,
          light: true
        });
        if (!mat) continue;

        state.komplect.push({
          type: 'РМ',
          art: iz.art,
          name: iz.mat.name,
          kol: iz.kol,
          ez: iz.ez,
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
