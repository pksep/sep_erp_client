<template>
  <div class="main-dive">
    <h3>{{ titlePage }}</h3>
    <div class="cont">
      <TableMaterial
        :title="'Тип (Тип профиля заготовки)'"
        :alltypeM="alltypeM"
        :type="'type'"
        @clickMat="clickMat"
      />
      <div class="btn-control">
        <button
          v-if="
            getRoleAccesses.accesses.settings.childrens.material
              .changeEverything ||
            getRoleAccesses.accesses.settings.childrens.material.changeYour
          "
          class="btn-add btn-small"
          @click="createEditMat('TYPE')"
        >
          Создать
        </button>
        <button
          class="btn-small"
          @click="createEditMat('TYPE', 'edit')"
          v-if="
            getRoleAccesses.accesses.settings.childrens.material
              .changeEverything ||
            getRoleAccesses.accesses.settings.childrens.material.changeYour
          "
        >
          Редактировать
        </button>
        <button
          class="btn-small"
          @click="removeItem('TYPE')"
          v-if="
            getRoleAccesses.accesses.settings.childrens.material
              .changeEverything ||
            getRoleAccesses.accesses.settings.childrens.material.changeYour
          "
        >
          Удалить
        </button>
      </div>
    </div>
    <div class="cont">
      <TableMaterial
        :title="'Подтип (Материал заготовки)'"
        :alltypeM="allPodTypeM"
        :type="'podT'"
        @clickMat="clickMat"
      />
      <div class="btn-control">
        <button
          class="btn-add btn-small"
          @click="createEditMat('PODTYPE')"
          v-if="
            getRoleAccesses.accesses.settings.childrens.material
              .changeEverything ||
            getRoleAccesses.accesses.settings.childrens.material.changeYour
          "
        >
          Создать
        </button>
        <button
          class="btn-small"
          @click="createEditMat('PODTYPE', 'edit')"
          v-if="
            getRoleAccesses.accesses.settings.childrens.material
              .changeEverything ||
            getRoleAccesses.accesses.settings.childrens.material.changeYour
          "
        >
          Редактировать
        </button>
        <button
          class="btn-small"
          @click="removePodType"
          v-if="
            getRoleAccesses.accesses.settings.childrens.material
              .changeEverything ||
            getRoleAccesses.accesses.settings.childrens.material.changeYour
          "
        >
          Удалить
        </button>
      </div>
    </div>
    <AddEditMat
      @unmount='unmount'
      :typeObject='typeObject'
      :material='selectInstance'
      v-if='keyModals'
      :key='keyModals'
      :instance='instance'
    />
    <Loader v-if="loader" />
  </div>
</template>
<script>
import { random } from 'lodash';
import AddEditMat from '@/components/Materials/AddEditMat';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import TableMaterial from '@/components/Materials/TableMaterial';
import { showMessage } from '../../js';

export default {
  data() {
    return {
      titlePage: '',
      loader: false,
      keyModals: null,

      material: null,
      podType: null,

      typeObject: 'TYPE', // PODTYPE
      selectInstance: null,
      instance: 1,
    }
  },
  computed: mapGetters(['alltypeM', 'allPodTypeM', 'getRoleAccesses']),
  components: {
    AddEditMat,
    TableMaterial,
  },
  methods: {
    ...mapActions([
      'createTypeM',
      'getAllTypeMaterial',
      'updateTypeM',
      'removeMaterial',
      'createPodType',
      'deletePodType',
      'updatePodMaterial',
      'getAllPodTypeMaterial',
    ]),
    ...mapMutations(['getInstansMaterial', 'throwInstans']),
    async unmount(res) {
      console.log(res);
      if (!res) return 0;

      const data = {
        name: res.name,
      };

      this.loader = true;
      if (this.typeObject === 'TYPE') {
        data.characteristics = res?.characteristics;

        if (res?.material) {
          data.id = res.material?.id;

          await this.updateTypeM(data);
        } else await this.createTypeM(data);
      }

      if (this.typeObject === 'PODTYPE') {
        data.density = res.density;
        data.instansMaterial = this.instance;
        data.parentMaterialId = this.material.id;

        if (res?.material) {
          data.id = res.material?.id;

          await this.updatePodMaterial(data);
        } else await this.createPodType(data);
      }

      this.loader = false;
    },
    createEditMat(typeMat, typeOpen = 'create') {
      this.typeObject = typeMat;
      if (typeOpen === 'create') {
        this.selectInstance = null;
        if (typeMat === 'PODTYPE' && !this.material) {
          return showMessage('', 'Сначала выберите тип', 'i')
        }
      }

      if (typeOpen === 'edit') {
        if (typeMat === 'TYPE') this.selectInstance = this.material;
        else if (typeMat === 'PODTYPE') {
          this.selectInstance = this.podType;
        }
        else this.selectInstance = null;
      }

      this.keyModals = random(1, 999);
    },
    clickMat(mat, type) {
      if (type == 'type') this.material = mat;
      if (type == 'podT') this.podType = mat;
    },
    removePodType() {
      if (!this.podType) return null;
      this.deletePodType(this.podType.id);
    },
    removeItem(type = 'TYPE') {
      if (!this.material) return 0;

      if (type == 'TYPE') {
        this.removeMaterial(this.material.id);
        this.material = null;
      }
    },
  },
  async mounted() {
    this.titlePage = '';

    const instance = Number(this.$route.params.instance);
    console.log('this.$route.params: ', this.$route.params);
    if ([1, 2, 3].includes(instance)) {
      this.getInstansMaterial(instance);
      if (instance == 1) this.titlePage = '3. Материалы (типы и подтипы)';
      if (instance == 2) this.titlePage = '4. Покупные Детали (типы и подтипы)';
      if (instance == 3)
        this.titlePage = '5. Расходные материалы (типы и подтипы)';
    }

    this.instance = instance;

    this.throwInstans();
    await this.getAllTypeMaterial();
    await this.getAllPodTypeMaterial();
  },
};
</script>

<style scoped></style>
