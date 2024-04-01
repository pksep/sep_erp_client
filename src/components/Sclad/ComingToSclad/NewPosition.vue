<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Добавить поставку</h3>
        <TableObjects @unmount="unmount_table" />

        <div v-if="position_list.length">
          <table style="width: 90%">
            <tr>
              <th>Выбранное</th>
              <th>Тип</th>
              <th>Кол-во, м</th>
              <th style="cursor: pointer" @click="allItemsDel">
                <unicon name="glass-tea" fill="#ee0942d0" width="20" />
              </th>
            </tr>
            <tr v-for="pos of position_list" :key="pos">
              <td>{{ pos.name }}</td>
              <td>{{ returnTypePosition(pos.type) }}</td>
              <td class="center">{{ pos.kol }}</td>
              <td
                class="center_block checkbox_parent"
                style="border: none; border-bottom: 1px solid #e4e4e4ce"
              >
                <p class="checkbox_block_del" @click="delProd(pos)"></p>
              </td>
            </tr>
          </table>
        </div>

        <div class="container__out-btn-control">
          <div
            class="btn-control out-btn-control"
            v-if="
              hasRoleAcess(
                'sclad',
                'changeEverything',
                'receiptsWarehouseForSuppliersAndProduction',
                true,
              )
            "
          >
            <button class="btn-status" @click="destroyModalF">Отменить</button>
            <button class="btn-status btn-black" @click="pushMaterial">
              Добавить выбранное
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script scoped>
import { mapGetters } from 'vuex';
import MixModal from '../../../mixins/mixmodal';
import { returnTypePosition } from '@/js/methods';
import TableObjects from '@/components/Sclad/MatEqInstrTechTable';

export default {
  data() {
    return {
      position_list: [],

      loader: false,
    };
  },
  computed: mapGetters(['hasRoleAcess']),
  components: {
    TableObjects,
  },
  mixins: [MixModal],
  methods: {
    unmount_table(data) {
      if (!data) return false;

      const { obj, type } = data;

      let check = true;
      for (const mat of this.position_list) {
        if (mat.obj.id == obj.id && mat.type == type) check = false;
      }
      // units_measurement
      if (check)
        this.position_list.push({
          kol: 1,
          name: obj.name,
          obj: obj,
          type: type,
        });
      else check = true;
    },
    returnTypePosition(type) {
      return returnTypePosition(type)[0];
    },
    delProd(mat) {
      const arr = [];
      for (const item of this.position_list) {
        if (item.obj.id == mat.obj.id && item.obj.type == mat.obj.type)
          continue;
        arr.push(item);
      }
      this.position_list = arr;
    },
    allItemsDel() {
      this.position_list = [];
    },
    pushMaterial() {
      this.$emit('unmount', this.position_list);
      this.destroyModalF();
    },
  },
};
</script>

<style scoped>
.out-btn-control {
  position: fixed;
  bottom: 10px;
  width: 36%;
}
.table_material {
  display: flex;
  height: 500px;
  width: 880px;
}
.checkbox_parent {
  height: 15px;
}
table {
  height: fit-content;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 60vw;
}
.left-block-modal {
  width: 40vw;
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
    width: 1vw;
  }
  to {
    width: 60vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 40vw;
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
    width: 60vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 40vw;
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
