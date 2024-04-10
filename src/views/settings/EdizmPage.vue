<template>
  <div>
    <h3>2. {{ $t('views.settings.unitsOfMeasurement') }}</h3>
    <div class="cont">
      <table class="edizm-table" style="width: 400px">
        <tr>
          <th>Краткая запись</th>
          <th>Полная запись</th>
        </tr>
        <tbody v-for="type in allTypeEdizm" :key="type.id">
          <tr>
            <th colspan="2" scope="colgroup">
              {{ $tt('typeUnits', type.name) }}
            </th>
          </tr>
          <tr
            v-for="edizm in type.edizm"
            :key="edizm"
            @click="selectItems(edizm)"
            class="td-row"
          >
            <td>{{ $tt('unitDefignation', edizm.name) }}</td>
            <td>{{ $tt('unitDefignation', edizm.short_name) }}</td>
          </tr>
          <tr>
            <td>...</td>
            <td>...</td>
          </tr>
        </tbody>
      </table>

      <div v-if="false" class="btn-control">
        <button class="btn-add btn-small" @click="addEdizm('create')">
          Создать
        </button>
        <button class="btn-small" @click="addEdizm('edit')">
          Редактировать
        </button>
        <button class="btn-small" @click="delitEdizm">Удалить</button>
      </div>
    </div>
    <AddEdizm
      @unmount="unmount"
      :parametrs="parametrs"
      v-if="showIs"
      :key="keyModals"
    />
  </div>
</template>

<script>
import { random } from 'lodash';
import { mapGetters, mapActions } from 'vuex';
import AddEdizm from '@/components/Edizm/AddEdizm';

export default {
  data() {
    return {
      typeapp: 'create',
      showIs: false,
      keyModals: random(20, 999),
      parametrs: {},
      itemsSelect: null
    };
  },
  computed: mapGetters(['allEdizm', 'allTypeEdizm', 'getRoleAccesses']),
  components: { AddEdizm },
  methods: {
    ...mapActions([
      'getAllTypeEdizm',
      'createEdizm',
      'removeEdizm',
      'updateEdizm'
    ]),
    addEdizm(tip) {
      this.keyModals = random(20, 999);
      this.showIs = true;
      if (tip == 'create') {
        this.parametrs = {
          type: tip,
          typeE: this.allTypeEdizm
        };
        return 0;
      }
      if (tip == 'edit' && this.itemsSelect) {
        this.parametrs = {
          type: tip,
          obj: this.itemsSelect
        };
      }
    },
    unmount(res) {
      if (!res) return 0;

      if (res.type == 'create') {
        this.createEdizm(res);
      }
      if (res.type == 'edit') {
        this.updateEdizm(res);
      }
    },
    selectItems(edizm) {
      this.itemsSelect = edizm;
    },
    delitEdizm() {
      if (!this.itemsSelect) return 0;
      this.removeEdizm(this.itemsSelect.id);
    }
  },
  async mounted() {
    await this.getAllTypeEdizm();
  }
};
</script>
<style>
.cont {
  width: max-content;
}
.edizm-table th {
  text-align: start;
}
.edizm-table {
  width: 400px;
}
</style>
