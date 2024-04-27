<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Добавление материала</h3>

        <div class="body_table_instr">
          <MaterialTableList
            @set_material="unmount_set_material"
            :defaultInstans="this.$props.instanMaterial"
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
            <tr v-for="item of materialList" :key="item.mat">
              <td class="td_kolvo" v-if="!matLightList">
                <input
                  class="inputs-small"
                  @change="e => changeArt(e.target, item)"
                  type="text"
                  :value="item.art"
                />
              </td>
              <td>{{ item.mat.name }}</td>
              <td v-if="!matLightList" class="center">
                <select
                  class="select-small"
                  @change="e => selecter(e.target, item)"
                >
                  <option :value="1" v-if="showUnitByInx(item, 0)">шт</option>
                  <option :value="2" v-if="showUnitByInx(item, 1)">л</option>
                  <option :value="3" v-if="showUnitByInx(item, 2)">кг</option>
                  <option :value="4" v-if="showUnitByInx(item, 3)">м</option>
                  <option :value="5" v-if="showUnitByInx(item, 4)">
                    м.куб
                  </option>
                </select>
              </td>
              <td class="td_kolvo" v-if="!matLightList">
                <input
                  class="inputs-small"
                  @change="e => changeKolvo(e.target, item)"
                  type="number"
                  :value="item.kol"
                />
              </td>
              <td class="delete_span" @click="delMat(item.mat.id)">удалить</td>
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
  </div>
</template>
<script>
import { random } from 'lodash';
import MixModal from '@/mixins/mixmodal';
import { mapActions, mapGetters } from 'vuex';
import MaterialTableList from '@/components/Materials/MaterialTableList';

export default {
  props: ['getOneMaterial', 'matLightList', 'instanMaterial', 'allMaterial'],
  data() {
    return {
      material: null,
      keyWhenModalGenerateFileOpen: random(10, 999),
      materialList: [],
      materialListId: []
    };
  },
  mixins: [MixModal],
  computed: {
    ...mapGetters(['hasRoleAcess']),
    hasAcess() {
      return this.hasRoleAcess('baseMaterial', 'changeEverything');
    }
  },
  components: { MaterialTableList },
  methods: {
    ...mapActions(['fetchGetOneMaterial']),
    unmount_set_material(newMaterial) {
      this.material = newMaterial;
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
    showUnitByInx(item, _inx) {
      const units_measurement = item?.mat?.units_measurement;
      if (!units_measurement || !units_measurement[_inx]) return false;

      return units_measurement[_inx]?.used;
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
    }
  },
  async mounted() {
    if (this.$props.allMaterial) {
      for (const item of this.$props.allMaterial) {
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
