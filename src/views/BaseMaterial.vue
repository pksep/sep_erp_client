<template>
  <div>
    <div class="nav-base-file-page">
      <div class="left-div-bfp">
        <h3>База материалов</h3>
        <div class="cont">
          <MaterialTableList @set_material="onmount_set_material_id" />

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
      <!-- <TableNode v-if="this.material" :izd="material" />
      <OpensFile
        :parametrs="itemFiles"
        v-if="itemFiles != null"
        :key="keyWhenModalGenerateFileOpen"
      /> -->
      <Loader v-if="loader" />
    </div>
  </div>
</template>
<script>
import random from 'lodash';
import { showMessage } from '@/js/';
// import OpensFile from '@/components/FileBase/OpenFile';
// import TableNode from '@/components/Materials/TableNode';
import { mapGetters, mapActions } from 'vuex';
import MaterialTableList from '@/components/Materials/MaterialTableList';

export default {
  data() {
    return {
      materialId: null,
      // itemFiles: null,
      keyWhenModalGenerateFileOpen: random(10, 999),

      loader: false
    };
  },
  components: {
    MaterialTableList
    // OpensFile,
    // TableNode
  },
  computed: {
    ...mapGetters(['hasRoleAcess']),
    hasAcess() {
      return this.hasRoleAcess('baseMaterial', 'changeEverything');
    }
  },
  methods: {
    ...mapActions(['bannedMaterial']),
    onmount_set_material_id(materialId) {
      console.log(materialId);
      this.materialId = materialId;
    },

    editMaterial() {
      if (!this.materialId) return 0;
      this.$router.push({
        path: `/material/add/edit/${this.materialId}`
      });
    },
    createCopy() {
      if (!this.materialId) return 0;
      this.$router.push({
        path: `/material/add/copy/${this.materialId}`
      });
    },
    async banPPM() {
      if (!this.materialId) return 0;

      this.loader = true;
      const res = await this.bannedMaterial(this.materialId);
      if (!res) return showMessage('', 'Произошла ошибка', 'e');
      showMessage('', 'Материал перемещен в архив', 's');
      this.loader = false;
    }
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
