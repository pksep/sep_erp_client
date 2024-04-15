<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Добавление материала</h3>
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
        <div class="body_table_instr">
          <TableMaterial
            :alltypeMaterials="alltypeMaterials"
            :title="
              instanMaterial != 0 && instanMaterial != 1
                ? 'Тип (Категория)'
                : 'Тип (Тип профиля заготовки)'
            "
            :type="'type'"
            @clickMat="clickMat"
            @search="searchTypeMaterial"
          />
          <TableMaterial
            :alltypeMaterials="allSubTypeMaterial"
            :title="
              instanMaterial != 0 && instanMaterial != 1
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
            @search="searchM"
            @clickMat="clickMat"
            @dbClickMat="openMaterial"
          />
        </div>
        <div
          class="btn-control body_table_instr"
          v-if="hasAcess && !getOneMaterial"
        >
          <button class="btn-small btn-add" @click="addMaterialToList">
            Выбрать
          </button>
        </div>
        <div v-if="materialList.length > 0 && !getOneMaterial">
          <table>
            <tr>
              <th v-if="!matLightList">Артикул</th>
              <th>Выбранное</th>
              <th v-if="!matLightList">ЕИ</th>
              <th v-if="!matLightList">Количество</th>
              <th>Действие</th>
            </tr>
            <tr v-for="mat of materialList" :key="mat.mat">
              <td class="td_kolvo" v-if="!matLightList">
                <input
                  class="inputs-small"
                  @change="e => changeArt(e.target, mat)"
                  type="text"
                  :value="mat.art"
                />
              </td>
              <td>{{ mat.mat.name }}</td>
              <td v-if="!matLightList" class="center">
                <select
                  class="select-small"
                  @change="e => selecter(e.target, mat)"
                >
                  <option :value="1" v-if="mat.mat?.units_measurement[0]?.used">
                    шт
                  </option>
                  <option :value="2" v-if="mat.mat?.units_measurement[1]?.used">
                    л
                  </option>
                  <option :value="3" v-if="mat.mat?.units_measurement[2]?.used">
                    кг
                  </option>
                  <option :value="4" v-if="mat.mat?.units_measurement[3]?.used">
                    м
                  </option>
                  <option :value="5" v-if="mat.mat?.units_measurement[4]?.used">
                    м.куб
                  </option>
                </select>
              </td>
              <td class="td_kolvo" v-if="!matLightList">
                <input
                  class="inputs-small"
                  @change="e => changeKolvo(e.target, mat)"
                  type="number"
                  :value="mat.kol"
                />
              </td>
              <td class="delete_span" @click="delMat(mat.mat.id)">удалить</td>
            </tr>
          </table>
        </div>
        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control wh_70p" v-if="hasAcess">
            <button
              class="btn-status"
              @click="destroyModalF"
              v-if="!getOneMaterial"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="addMaterials"
              v-if="!getOneMaterial"
            >
              Добавить выбранное
            </button>
            <button class="btn-status" @click="exit" v-if="getOneMaterial">
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="returnOneMaterial"
              v-if="getOneMaterial"
            >
              Добавить выбранное
            </button>
          </div>
        </div>
      </div>
    </div>
    <MaterialInformation
      :key="material_key"
      v-if="material_id"
      :id="material_id"
    />
  </div>
</template>
<script>
import { random } from 'lodash';
import MixModal from '@/mixins/mixmodal';
import { eSelectSpan } from '@/js/methods';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import TableMaterial from '@/components/Materials/TableMaterial';
import MaterialInformation from '@/components/Materials/MaterialInformation';

export default {
  props: ['allMaterial', 'instanMaterial', 'getOneMaterial', 'matLightList'],
  data() {
    return {
      typeMaterial: null,
      subtypeMaterial: null,
      material: null,
      itemFiles: null,
      keyWhenModalGenerateFileOpen: random(10, 999),
      materialList: [],
      materialListId: [],

      material_key: random(1, 999),
      material_id: null
    };
  },
  mixins: [MixModal],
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
  components: { TableMaterial, MaterialInformation },
  methods: {
    ...mapActions([
      'getAllTypeMaterial',
      'getOneSubType',
      'fetchGetOneMaterial',
      'getAllPodTypeMaterial'
    ]),
    ...mapMutations([
      'filterMaterialBySubtype',
      'filterMaterialBySubtype',
      'getInstansMaterial',
      'toEmptyMaterials',
      'searchTypeMutation',
      'searchSubtypeMaterial',
      'searchMaterialMutation',
      'setOneTypeMaterialMytation'
    ]),

    async clickMat(mat, type) {
      if (type == 'type') {
        this.typeMaterial = mat;
        this.setOneTypeMaterialMytation(mat);
        if (this.$props.instanMaterial == 2 || this.$props.instanMaterial == 3)
          this.filterMaterialBySubtype(mat.subtypeMaterial);
      }

      if (type == 'subtypeMaterial') this.getOneSubType(mat.id);
      if (type == 'material') {
        this.material = mat;
        const material = await this.fetchGetOneMaterial({
          id: mat.id,
          light: true
        });
        this.material = material;
      }
    },
    instansMaterial(instans, span) {
      if (!this.span) this.span = this.$refs.all;
      if (span.classList.contains('active')) return 0;

      this.span = eSelectSpan(this.span, span, 'active');

      this.getInstansMaterial(instans);
      this.instansLet = instans;
    },
    addMaterialToList() {
      if (!this.material) return 0;

      // Проверяем на дублирование
      let add = true;
      if (this.materialList.length > 0) {
        for (const mat of this.materialList) {
          if (mat.mat.id == this.material.id) add = false;
        }
      }
      if (!add) return false;

      const { units_measurement } = this.material;
      let ez = 1;

      if (units_measurement)
        for (const units of units_measurement) {
          if (units.used) ez = units.units_type;
        }

      this.materialListId.push(this.material.id);
      this.materialList.push({
        art: '',
        mat: this.material,
        kol: 1,
        ez: ez
      });
    },
    delMat(id) {
      this.materialList = this.materialList.filter(mat => mat.mat.id != id);
      this.materialListId = this.materialListId.filter(mat => mat != id);
    },
    addMaterials() {
      for (const mat in this.materialList) {
        if (!Number(this.materialList[mat].ez)) {
          let count = 1;
          for (const obj in this.materialList[mat].ez) {
            if (this.materialList[mat].ez[obj]) {
              this.materialList[mat].ez = count;
              break;
            }
            count++;
          }
        }
      }
      this.destroyModalF();
      this.$emit('unmount_material', {
        materialListId: this.materialListId,
        materialList: this.materialList
      });
    },
    returnOneMaterial() {
      if (!this.material) return 0;
      this.$emit('unmount_material', {
        material: this.material
      });
      this.destroyModalF();
    },
    exit() {
      this.$emit('unmount_material', {
        material: null
      });
      this.destroyModalF();
    },
    changeKolvo(val, mat) {
      mat.kol = val.value;
    },
    changeArt(val, mat) {
      mat.art = val.value;
    },
    selecter(val, mat) {
      mat.ez = val.value;
    },
    searchTypeMaterial(val) {
      this.searchTypeMutation(val);
    },
    searchPT(val) {
      this.searchSubtypeMaterial(val);
    },
    searchM(val) {
      this.searchMaterialMutation(val);
    },
    openMaterial(mat) {
      this.material_key = random(1, 999);
      this.material_id = mat.id;
    }
  },
  async mounted() {
    this.toEmptyMaterials();

    await this.getAllTypeMaterial();
    await this.getAllPodTypeMaterial();
    if (this.$props.instanMaterial)
      this.getInstansMaterial(this.$props.instanMaterial);
    if (this.$props.allMaterial) {
      for (const item of this.$props.allMaterial) {
        // Пробегаемся по всем переданным материалам и если у них нет поля units_measurement
        // Идем на сервер и вытаскимваем это поле
        if (!item.mat?.units_measurement) {
          const material = await this.fetchGetOneMaterial({
            id: item.mat?.id,
            light: true
          });
          if (material)
            this.materialList.push({
              ...item,
              mat: {
                ...item.mat,
                units_measurement: material.units_measurement
              }
            });
        } else this.materialList.push(item);

        this.materialListId.push(item.mat.id);
      }
    }
  }
};
</script>

<style scoped>
.inputs-small {
  width: 100px;
  max-width: 97%;
  text-align: center;
}
.body_table_instr {
  width: 1150px;
  display: flex;
}
.table_rek {
  width: 420px;
}
.table-filter-bproveder th {
  width: 158px;
}
.left-block-bprovider {
  width: 528px;
  float: left;
}
.left-block-bprovider .btn-control {
  margin-top: 20px;
}
.right-block-bprovider {
  margin-left: 20px;
  width: 1030px;
}
.block {
  display: flex;
  flex-direction: column;
}
.flex-box-main {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
}
.first-block-description p {
  margin-left: 5px;
  float: left;
  width: 30%;
}
.first-block-description input {
  width: 150px;
}
textarea {
  height: 90px;
  width: 350px;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
.block-d-r {
  display: flex;
  flex-wrap: wrap;
  padding: 10px;
}
.block-d-r > div > div {
  margin: 5px;
  margin-top: 10px;
  margin-left: 5px;
}
.block-d-r > div {
  width: 50%;
}
.block-d-r th {
  text-align: start;
}
.btn-black {
  width: max-content;
  height: 45px;
}
.endgroup {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  align-items: flex-end;
}
.provider_table {
  width: 520px;
}

.main-fb-modal-block p {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 64%;
  justify-content: space-between;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
.fb-img-block {
  width: 36%;
  float: left;
  height: 190px;
}
.scroll-table {
  width: 98%;
  height: 78vh;
}
.out-btn-control {
  margin-top: 10px;
}
.span-type-files {
  width: 100%;
  display: flex;
  height: 100%;
  justify-content: center;
  align-items: center;
  font-size: 70px;
  color: #606060;
  background: #a4a4a4;
}
.imgShow-modal {
  height: 100%;
  width: 100%;
}
.imgShow-modal-div {
  display: flex;
  justify-content: center;
  widows: 100%;
  height: 100%;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  height: 100vh;
  width: 80%;
}
.left-block-modal {
  width: 20%;
  height: 10000px;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1%;
  }
  to {
    width: 80%;
  }
}
@keyframes width-right {
  from {
    width: 0%;
  }
  to {
    width: 20%;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 20vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 80vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
