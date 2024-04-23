<template>
  <div class="main-dive">
    <h3>{{ titlePage }}</h3>
    <div class="cont">
      <DynamicComponentTable
        :title="'Тип (Тип профиля заготовки)'"
        :items="alltypeMaterials"
        :type="'type'"
        @search="searchTypeMutation"
        @clickMat="clickMat"
      />
      <div class="btn-control" v-if="hasAcess">
        <button class="btn-add btn-small" @click="createEditMat('TYPE')">
          Создать
        </button>
        <button class="btn-small" @click="createEditMat('TYPE', 'edit')">
          Редактировать
        </button>
        <button class="btn-small" @click="removeItem('TYPE')">Удалить</button>
      </div>
    </div>
    <div class="cont">
      <DynamicComponentTable
        :title="'Подтип (Материал заготовки)'"
        :items="allSubTypeMaterial"
        :type="'SUBTYPE'"
        @clickMat="clickMat"
        @search="searchSubtypeMaterial"
      />
      <div class="btn-control" v-if="hasAcess">
        <button class="btn-add btn-small" @click="createEditMat('SUBTYPE')">
          Создать
        </button>
        <button class="btn-small" @click="createEditMat('SUBTYPE', 'edit')">
          Редактировать
        </button>
        <button class="btn-small" @click="removeSubtype">Удалить</button>
      </div>
    </div>
    <AddEditMat
      @unmount="unmount"
      :typeObject="typeObject"
      :typeMaterial="selectInstance"
      v-if="keyModals"
      :key="keyModals"
      :type_open="modalOpentype"
      :instance="instance"
    />
    <Loader v-if="loader" />
  </div>
</template>
<script>
import { random } from 'lodash';
import AddEditMat from '@/components/Materials/AddEditMat';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import DynamicComponentTable from '@/UI/DynamicComponentTable';
import { showMessage } from '../../js';

export default {
  data() {
    return {
      titlePage: '',
      loader: false,
      keyModals: null,
      modalOpentype: null,

      material: null,
      subtype: null,

      typeObject: 'TYPE', // SUBTYPE
      selectInstance: null,
      instance: 1
    };
  },
  computed: {
    ...mapGetters(['alltypeMaterials', 'allSubTypeMaterial', 'hasRoleAcess']),
    hasAcess() {
      return this.hasRoleAcess(
        'settings',
        'changeEverything',
        'material',
        true
      );
    }
  },
  components: {
    AddEditMat,
    DynamicComponentTable
  },
  methods: {
    ...mapActions([
      'createMaterialType',
      'getAllTypeMaterial',
      'updateTypeMaterial',
      'removeMaterialType',
      'createSubType',
      'deleteSubtype',
      'updateSubtypeMaterial',
      'getAllSubtypeMaterial'
    ]),
    ...mapMutations([
      'getInstansMaterial',
      'throwInstans',
      'searchTypeMutation',
      'searchSubtypeMaterial'
    ]),

    async unmount(res) {
      if (!res) return 0;
      const data = {
        name: res.name
      };

      this.loader = true;
      if (this.typeObject === 'TYPE') {
        data.characteristics = res?.characteristics;

        if (res?.typeMaterial) {
          data.id = res.typeMaterial?.id;

          await this.updateTypeMaterial(data);
        } else await this.createMaterialType(data);
      }

      if (this.typeObject === 'SUBTYPE') {
        data.density = res.density;
        data.instance_type = this.instance;
        data.parentMaterialId = this.material?.id;

        if (res?.typeMaterial) {
          data.parentMaterialId = null;
          data.id = res.typeMaterial?.id;

          await this.updateSubtypeMaterial(data);
        } else await this.createSubType(data);
      }

      this.loader = false;
    },
    createEditMat(typeMat, typeOpen = 'create') {
      this.typeObject = typeMat;
      if (typeOpen === 'create') {
        this.selectInstance = null;
        if (typeMat === 'SUBTYPE' && !this.material) {
          return showMessage('', 'Сначала выберите тип', 'i');
        }
      }

      if (typeOpen === 'edit') {
        if (typeMat === 'TYPE') this.selectInstance = this.material;
        else if (typeMat === 'SUBTYPE') {
          this.selectInstance = this.subtype;
        } else this.selectInstance = null;
      }
      this.modalOpentype = typeOpen;
      this.keyModals = random(1, 999);
    },
    clickMat(mat, type) {
      if (type == 'type') this.material = mat;
      if (type == 'SUBTYPE') this.subtype = mat;
    },
    removeSubtype() {
      if (!this.subtype) return null;
      this.deleteSubtype(this.subtype.id);
    },
    removeItem(type = 'TYPE') {
      if (!this.material) return 0;

      if (type == 'TYPE') {
        this.removeMaterialType(this.material.id);
        this.material = null;
      }
    }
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
    await this.getAllSubtypeMaterial();
  }
};
</script>

<style scoped></style>
