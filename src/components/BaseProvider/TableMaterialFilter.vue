<template>
  <div
    class="scroll-table"
    style="width: 100%; display: flex; height: fit-content"
  >
    <table style="width: 33%; height: max-content">
      <tr>
        <th>Тип</th>
      </tr>
      <tr>
        <td>
          <Search :placeholder="`Поиск `" @unmount="searchByType" />
        </td>
      </tr>
      <tr
        v-for="t in getMaterialTProvider"
        :key="t"
        class="td-row"
        @click="e => handleMaterialTypeProvider(t, e.target)"
      >
        <td>{{ t.materials[0].name }}</td>
      </tr>
    </table>
    <table style="width: 33%; height: max-content">
      <tr>
        <th>Подтип</th>
      </tr>
      <tr>
        <td>
          <Search :placeholder="`Поиск `" @unmount="searchBySubtype" />
        </td>
      </tr>
      <tr
        v-for="t in getMaterialPTProvider"
        :key="t"
        class="td-row"
        @click="e => handleMaterialSybtypeProvider(t, e.target)"
      >
        <td>{{ t.name }}</td>
      </tr>
    </table>
    <table style="width: 33%; height: max-content">
      <tr>
        <th>Наименование</th>
      </tr>
      <tr>
        <td>
          <Search :placeholder="`Поиск `" @unmount="searchByName" />
        </td>
      </tr>
      <tr
        class="td-row"
        v-for="t in getMaterialProvider"
        :key="t"
        @click="e => handleMaterialProvider(t, e.target)"
      >
        <td>{{ t.name }}</td>
      </tr>
    </table>
  </div>
  <MiniLoader v-if="loader" />
</template>
<script>
import { eSelectSpan } from '@/js/methods';
import { mapGetters, mapActions, mapMutations } from 'vuex';

export default {
  props: ['id_product', 'is_empty'],
  data() {
    return {
      loader: false,
      span_gt: null,
      span_gpt: null,
      span_gppt: null
    };
  },
  computed: mapGetters([
    'getMaterialProvider',
    'getMaterialTProvider',
    'getMaterialPTProvider'
  ]),
  methods: {
    ...mapActions(['fetchAllProviderMaterialById']),
    ...mapMutations([
      'searchProviderMaterial',
      'searchProviderTMaterial',
      'searchProviderPTMaterial',
      'clearMaterialCurrentProducts'
    ]),
    searchByName(val) {
      this.searchProviderMaterial(val);
    },
    searchByType(val) {
      this.searchProviderTMaterial(val);
    },
    searchBySubtype(val) {
      this.searchProviderPTMaterial(val);
    },
    handleMaterialTypeProvider(mat, span) {
      this.span_gt = eSelectSpan(this.span_gt, span);
    },
    handleMaterialSybtypeProvider(mat, span) {
      this.span_gpt = eSelectSpan(this.span_gpt, span);
    },
    handleMaterialProvider(mat, span) {
      this.span_gppt = eSelectSpan(this.span_gppt, span);
      this.$emit('unmount_material', mat);
    }
  },
  async mounted() {
    this.loader = true;

    if (this.$props.id_product) {
      await this.fetchAllProviderMaterialById(this.$props.id_product);
    }

    if (this.$props.is_empty) this.clearMaterialCurrentProducts();

    this.loader = false;
  }
};
</script>
