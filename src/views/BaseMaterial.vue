<template>
  <div>
    <div class="nav-base-file-page">
      <div class="left-div-bfp">
        <h3>База материалов</h3>
        <div class="type-issue">
          <span
            ref="all"
            class="active"
            @click="e => instansMaterial(0, e.target)"
            >Все</span
          >
          <span @click="e => instansMaterial(1, e.target)"
            >Материалы для деталей</span
          >
          <span @click="e => instansMaterial(2, e.target)"
            >Покупные детали</span
          >
          <span @click="e => instansMaterial(3, e.target)"
            >Расходные материалы</span
          >
        </div>
        <div class="cont">
          <div>
            <TableMaterial
              :alltypeMaterials="alltypeMaterials"
              :title="
                instansLet != 0 && instansLet != 1
                  ? 'Тип (Категория)'
                  : 'Тип (Тип профиля заготовки)'
              "
              :type="'typeMaterial'"
              @search="searchTypeMaterial"
              @clickMat="clickMat"
            />
            <TableMaterial
              :alltypeMaterials="allSubTypeMaterial"
              :title="
                instansLet != 0 && instansLet != 1
                  ? 'Подтип (Материал)'
                  : 'Подтип (Материал заготовки)'
              "
              :type="'subtypeMaterial'"
              @search="searchPT"
              @clickMat="clickMat"
            />
            <TableMaterial
              :alltypeMaterials="getOneSubtypeMaterial"
              :title="'Наименование (Марка / типоразмер)'"
              :type="'material'"
              :attention="true"
              @unmount_attention="unmount_attention"
              @sortToDate="sortToDate"
              :hide_filter_responsibil="true"
              @search="searchM"
              @clickMat="clickMat"
            />
          </div>
          <div class="btn-control" style="margin-top: 10px" v-if="hasAcess">
            <button
              class="btn-small btn-add"
              @click="$router.push({ path: `/material/add/create/0` })"
            >
              Создать
            </button>
            <button class="btn-small btn-add" @click="createCopy">
              Создать копированием
            </button>
            <button class="btn-small" @click="editMaterial">
              Редактировать
            </button>
          </div>
          <div class="btn-control" v-if="hasAcess">
            <button class="btn-small" @click="banPPM">В архив</button>
          </div>
        </div>
      </div>
      <TableNode v-if="this.material" :izd="material" />
      <OpensFile
        :parametrs="itemFiles"
        v-if="itemFiles != null"
        :key="keyWhenModalGenerateFileOpen"
      />
      <Loader v-if="loader" />
    </div>
  </div>
</template>
<script>
import random from 'lodash';
import { showMessage } from '@/js/';
import OpensFile from '@/components/FileBase/OpenFile';
import TableNode from '@/components/Materials/TableNode';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import TableMaterial from '@/components/Materials/TableMaterial';

export default {
  data() {
    return {
      typeMaterial: null,
      subtypeMaterial: null,
      material: null,
      itemFiles: null,
      keyWhenModalGenerateFileOpen: random(10, 999),
      span: null,
      instansLet: 0,

      loader: false
    };
  },
  components: { TableMaterial, OpensFile, TableNode },
  computed: {
    ...mapGetters([
      'alltypeMaterials',
      'allSubTypeMaterial',
      'getOneSubtypeMaterial',
      'hasRoleAcess'
    ]),
    hasAcess() {
      return this.hasRoleAcess('baseMaterial', 'changeEverything');
    }
  },
  methods: {
    ...mapActions([
      'getAllTypeMaterial',
      'getOneSubType',
      'bannedMaterial',
      'fetchGetOneMaterial',
      'getAllPodTypeMaterial',
      'fetchGetAllMaterials',
      'getIncludeForMaterial'
    ]),
    ...mapMutations([
      'filterByNameMaterial',
      'filterMaterialBySubtype',
      'getInstansMaterial',
      'searchTypeMutation',
      'searchSubtypeMaterial',
      'searchMaterialMutation',
      'clearCascheMaterial',
      'filterToAttentionMat',
      'setOneTypeMaterialMytation',
      'filterMaterialToDate'
    ]),

    instansMaterial(instans, span) {
      if (!this.span) this.span = this.$refs.all;
      if (span.classList.contains('active')) return 0;
      this.span.classList.remove('active');
      span.classList.add('active');
      this.span = span;

      this.getInstansMaterial(instans);
      this.instansLet = instans;
    },
    unmount_attention() {
      this.filterToAttentionMat();
    },
    sortToDate() {
      this.filterMaterialToDate();
    },
    async clickMat(mat, type) {
      this.loader = true;

      if (type == 'typeMaterial') {
        this.typeMaterial = mat;
        this.setOneTypeMaterialMytation(mat);
        this.filterByNameMaterial(mat);
        if (
          mat.subtypeMaterial &&
          mat.subtypeMaterial.length &&
          this.instansLet != 1
        )
          this.filterMaterialBySubtype(mat.subtypeMaterial);
        else await this.getAllPodTypeMaterial(1);
      }

      if (type == 'subtypeMaterial') await this.getOneSubType(mat.id);
      if (type == 'material') {
        this.material = mat;
        const material = await this.fetchGetOneMaterial({
          id: mat.id,
          light: true
        });

        const includes = await this.getIncludeForMaterial({
          id: material.id,
          includes: ['documents', 'detals', 'cbeds', 'products', 'providers']
        });
        this.material = material;

        if (includes) {
          this.material.documents = includes.documents;
          this.material.detals = includes.detals;
          this.material.cbeds = includes.cbeds;
          this.material.products = includes.products;
          this.material.providers = includes.providers;
        }

        if (this.material.documents && this.material.documents.length > 0) {
          this.itemFiles = this.material.documents;
          this.keyWhenModalGenerateFileOpen = random(10, 999);
        }
      }

      this.loader = false;
    },
    editMaterial() {
      if (!this.material) return 0;
      this.$router.push({
        path: `/material/add/edit/${this.material.id}`
      });
    },
    createCopy() {
      if (!this.material) return 0;
      this.$router.push({
        path: `/material/add/copy/${this.material.id}`
      });
    },
    async banPPM() {
      if (!this.material) return 0;

      this.loader = true;
      const res = await this.bannedMaterial(this.material.id);
      if (!res) return showMessage('', 'Произошла ошибка', 'e');
      showMessage('', 'Материал перемещен в архив', 's');
      this.loader = false;
    },
    searchTypeMaterial(str) {
      this.searchTypeMutation(str);
    },
    searchPT(str) {
      this.searchSubtypeMaterial(str);
    },
    searchM(str) {
      this.searchMaterialMutation(str);
    }
  },
  async mounted() {
    this.loader = true;

    this.clearCascheMaterial();
    await this.getAllTypeMaterial();
    await this.getAllPodTypeMaterial();
    await this.fetchGetAllMaterials();

    this.loader = false;
  }
};
</script>
<style scoped>
.cont {
  display: flex;
  flex-direction: column;
}

.nav-base-file-page {
  display: flex;
}
</style>
