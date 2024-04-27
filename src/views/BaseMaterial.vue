<template>
  <div>
    <div class="nav-base-file-page">
      <div class="left-div-bfp">
        <h3>База материалов</h3>
        <div class="nav-base-file-page">
          <div class="cont">
            <MaterialTableList @set_material="unmount_set_material" />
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
          <TableNode v-if="material" :izd="material" />
        </div>
      </div>
      <Loader v-if="loader" />
    </div>
  </div>
</template>
<script>
import { showMessage } from '@/js/';
import { mapGetters, mapActions } from 'vuex';
import MaterialTableList from '@/components/Materials/MaterialTableList';
import TableNode from '@/components/Materials/TableNode';

export default {
  data() {
    return {
      material: null,
      loader: false
    };
  },
  components: {
    MaterialTableList,
    TableNode
  },
  computed: {
    ...mapGetters(['hasRoleAcess']),
    hasAcess() {
      return this.hasRoleAcess('baseMaterial', 'changeEverything');
    }
  },
  methods: {
    ...mapActions(['bannedMaterial']),
    unmount_set_material(material) {
      this.material = material;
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
      if (!this.material.id) return 0;

      this.loader = true;
      const res = await this.bannedMaterial(this.material.id);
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
