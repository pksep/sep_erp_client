<template>
  <div>
    <h3>Комплектация</h3>
    <table v-if="load" style="width: 100%">
      <tr class="fixed_table">
        <th>Артикул</th>
        <th>Наименование</th>
        <th>Ед.</th>
        <th>Кол-во на 1 СБ</th>
        <th>Потребность</th>
        <th>Кол-во всего, шт</th>
        <th>Дефицит всего, шт.</th>
      </tr>
      <tr v-for="komp of komplect" :key="komp">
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
        <td class="center">{{ Number(assemble_kolvo) * Number(komp.kol) }}</td>
        <td class="center">{{ komp.kol_all }}</td>
        <td class="center">{{ komp.dificit }}</td>
      </tr>
    </table>
    <MiniLoader v-else />
  </div>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  props: {
    izdel: {}
  },
  data() {
    return {
      load: false,
      komplect: [],

      assemble_kolvo: 0
    };
  },
  methods: {
    ...mapActions(['getOneCbEdById', 'getOneDetal', 'fetchGetOneMaterial'])
  },
  async mounted() {
    if (!this.izdel) return false;
    this.assemble_kolvo = this.izdel.assemble_kolvo;

    if (this.izdel.listCbed) {
      try {
        const cb = JSON.parse(this.izdel.listCbed);
        for (const iz of cb) {
          const cbed = await this.getOneCbEdById(iz.cb.id);
          if (!cbed) continue;
          this.komplect.push({
            type: 'СБ',
            art: iz.art,
            name: iz.cb.name,
            kol: iz.kol,
            ez: iz.ez,
            kol_all: cbed.cbed_kolvo,
            dificit: cbed.deficit
          });
        }
      } catch (e) {
        console.error(e);
      }
    }
    if (this.izdel.listDetal) {
      try {
        const det = JSON.parse(this.izdel.listDetal);
        for (const iz of det) {
          const detal = await this.getOneDetal(iz.det.id);
          if (!detal) continue;

          this.komplect.push({
            type: 'Д',
            art: iz.art,
            name: iz.det.name,
            kol: iz.kol,
            ez: iz.ez,
            kol_all: detal.detal_kolvo,
            dificit: detal.deficit
          });
        }
      } catch (e) {
        console.error(e);
      }
    }
    if (this.izdel.listPokDet) {
      try {
        const pd = JSON.parse(this.izdel.listPokDet);
        for (const iz of pd) {
          const mat = await this.fetchGetOneMaterial({
            id: iz.mat.id,
            light: true
          });
          if (!mat) continue;
          this.komplect.push({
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
    if (this.izdel.materialList) {
      try {
        const ml = JSON.parse(this.izdel.materialList);

        for (const iz of ml) {
          const mat = await this.fetchGetOneMaterial({
            id: iz.mat.id,
            light: true
          });
          if (!mat) continue;

          this.komplect.push({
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
    this.load = true;
  }
};
</script>
