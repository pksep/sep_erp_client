<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="2" style="font-size: 12px">
        Кол-во: {{ allDetal().length }}
      </th>
    </tr>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="2" scope="col">Деталь (Тип Д)</th>
      </tr>
      <tr>
        <th>Артикул</th>
        <th>Наименование</th>
      </tr>
      <tr>
        <td colspan="2">
          <Search
            :placeholder="'Поиск по Артиклу и Наименованию'"
            @unmount="keySearch"
          />
        </td>
      </tr>
    </tbody>
    <tr
      v-for="detal in allDetal()"
      :key="detal"
      class="td-row"
      @click="(e) => setObject(detal, e.target.parentElement)"
    >
      <td>{{ detal.articl }}</td>
      <td>
        {{ detal.name }}
        <span class="exclamation_item" v-if="detal.attention">!</span>
      </td>
    </tr>
  </table>

  <DetalModal
    :key="detalModalKey"
    v-if="parametrs_detal"
    :acess="hasRoleAcess('archive', 'changeEverything')"
    :id="parametrs_detal"
  />
</template>
<script>
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import { mapGetters, mapMutations } from 'vuex';
import DetalModal from '@/components/BaseDetal/DetalModal';

export default {
  data() {
    return {
      selected: null,
      tr: null,

      detalModalKey: null,
      parametrs_detal: null,
    };
  },
  components: {
    DetalModal,
  },
  computed: mapGetters(['allDetal', 'hasRoleAcess']),
  methods: {
    ...mapMutations(['filterDetalToArticle']),
    async setObject(detal, e) {
      this.selected = detal;
      this.tr = eSelectSpan(this.tr, e);

      if (!detal.id) return false;
      this.parametrs_detal = detal.id;
      this.detalModalKey = random(1, 999);
    },
    keySearch(str) {
      this.filterDetalToArticle(String(str));
    },
  },
};
</script>

<style>
.table_content {
  width: fit-content !important;
}
</style>
