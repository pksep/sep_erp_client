<template>
  <table class="table-base-detal">
    <tr>
      <th colspan="2" style='font-size: 12px'>Кол-во: {{ allCbed.length }}</th>
    </tr>
    <tbody class='fixed_table_10'>
      <tr>
        <th colspan="2" scope="col">Сборочная единица (Тип СБ)</th>
      </tr>
      <tr>
        <th>Артикул</th>
        <th>Наименование</th>
      </tr>   
      <tr>
        <td colspan="2">
          <Search 
            :placeholder="'Поиск по Артиклу и Наименованию'"
            @unmount='keySearch' 
          />
        </td>
      </tr>
    </tbody>
    <tr 
      v-for='cb in allCbed' 
      :key='cb'
      class='td-row'
      @click='e => setObject(cb, e.target.parentElement)'
      >
      <td>{{ cb.articl }}</td>
      <td>{{ cb.name }}
        <span class='exclamation_item' v-if='cb.attention'>!</span>
      </td>
    </tr>
  </table>
  <CbedModalInfo
    :id='open_cbed'
    :key='cbedModalKey'
    v-if='open_cbed'
    />
</template>
<script>
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import { mapGetters, mapMutations} from 'vuex';
import CbedModalInfo from '@/components/CbEd/CbedModal';

export default {
  data() {
    return {
      selected: null,
      tr: null,

      open_cbed: null,
      cbedModalKey: null,
    }
  },
  components: {
    CbedModalInfo
  },
  computed: mapGetters(['allCbed']),
  methods: {
    ...mapMutations(['searchCbed']),
    async setObject(cbed, e) {
      this.selected = cbed;
      this.tr = eSelectSpan(this.tr, e);

      if (!cbed.id) return false;
      this.open_cbed = cbed.id;
      this.cbedModalKey = random(1, 999);
    },
    keySearch(str) {
      this.searchCbed(String(str));
    }
  }
}

</script>

<style>
  .table_content {
    width: fit-content !important;
  }
  </style>