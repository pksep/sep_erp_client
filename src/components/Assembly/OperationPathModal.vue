<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Путь сборочной единицы</h3>
        <div class="block">
          <table>
            <tr>
              <th>№ Заказа</th>
              <th>Срок отгрузки</th>
              <th>Кол-во, шт</th>
              <th>Готовность %</th>
              <th>Готовность к сборке</th>
            </tr>
            <tr v-for="ship of shipments || []" :key="ship.id">
              <td>{{ ship?.number_order }}</td>
              <td>{{ ship?.date_shipments }}</td>
              <td class="center">{{ ship?.kol }}</td>
              <td class="center">{{ 0 }}</td>
              <td class="center">{{ 0 }}</td>
            </tr>
          </table>
        </div>

        <ComplectationCbed
          :izdel="assemble.cbed"
          v-if="assemble.cbed"
        />

        <div class="pb_100">
          <OperationTable
            ref="operationTable"
            @unmount_mark="unmount_select_mark"
            @unmount_operation="unmount_select_operation"
            :tp="props_tp"
            :izdeles="props_izdeles"
            v-if="props_tp"
          />
        </div>
        <div class="container__out-btn-control">
          <div
            class="btn-control out-btn-control"
            style="position: fixed; bottom: 10px; width: 58%"
          >
            <button class="btn-status btn-black" style="height: 0px">
              Печать
            </button>
            <button
              v-if="markSelected?.id"
              class="btn-status btn-black"
              style="height: 0px"
              @click="deleteMarkChild"
            >
              В архив
            </button>
            <button
              v-if="selectedOperation?.id"
              class="btn-status btn-black"
              style="height: 0px"
              @click="addMarkChild"
            >
              Добавить Отметку
            </button>
          </div>
        </div>
      </div>
    </div>
    <Loader v-if="loader" />
  </div>
</template>

<script>
import { mapActions } from 'vuex';
import MixModal from '@/mixins/mixmodal';
import ComplectationCbed from './ComplectationTable';
import OperationTable from '@/components/Sclad/OperationPathInfo';
import { showMessage } from '../../js';

export default {
  props: {
    assemble: {}
  },
  data() {
    return {
      shipments: [],
      tp: null,

      loader: false,
      props_tp: null,
      props_izdeles: null,

      typeOperation: null,

      markSelected: null,
      selectedOperation: null,
      loader: false
    };
  },
  components: { OperationTable, ComplectationCbed },
  mixins: [MixModal],
  methods: {
    ...mapActions(['fetchAllShipmentsById']),
    unmount_select_operation(operation) {
      console.log('unmount_select_operation: ', operation);
      if (!operation.id) return;

      this.markSelected = null;
      this.selectedOperation = operation;
    },
    unmount_select_mark(mark) {
      console.log('unmount_select_mark: ', mark);
      if (!mark.id) return;

      this.selectedOperation = null;
      this.markSelected = mark;
    },
    deleteMarkChild() {
      if (!this.markSelected?.id)
        return showMessage('', 'Отметка выполнения не выбрана', 'w');

      this.$refs.operationTable.deleteMarkChild(this.markSelected.id);

      if (this.markSelected?.oper_id && this.props_tp) {
        const parentOperation = this.props_tp?.operations.find(
          oper => oper.id === this.markSelected.oper_id
        );
        if (parentOperation?.marks)
          parentOperation.marks = parentOperation.marks?.filter(
            mark => mark.id !== this.markSelected.id
          );
      }
    },
    addMarkChild() {
      if (!this.selectedOperation?.id) return;
      this.$refs.operationTable.addMark(this.selectedOperation);
    }
  },
  async mounted() {
    this.loader = true;
    if (this.assemble?.tech_process) {
      this.props_izdeles = this.assemble;
      this.props_tp = this.assemble.tech_process;
    }

    for (const item of this.assemble?.cbed?.shipments || []) {
      const ships = await this.fetchAllShipmentsById({
        id: item.id,
        light: true
      });
      if (ships) this.shipments.push(ships);
    }
    this.loader = false;
  }
};
</script>

<style scoped>
.table-end {
  margin-bottom: 100px;
}
.span-type-files-pdf {
  height: 500px;
}
#viewer-frame-pdf {
  width: 100%;
  height: 100%;
}
.abnf {
  padding: 10px;
  cursor: pointer;
}
.slider {
  margin: 5px;
  display: flex;
  justify-content: space-between;
  align-content: center;
  padding: 10px;
  user-select: none;
}
.left-block {
  width: 40%;
}
.left-block p {
  margin-top: 8px;
}
.left-block p span {
  padding: 2px;
}
.right-block {
  width: 60%;
  display: flex;
  justify-content: flex-end;
  flex-direction: column;
}
textarea {
  height: 90px;
  width: 90%;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
h4 {
  font-weight: inherit;
  font-size: 20px;
}
.main-fb-modal-block p {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  justify-content: space-between;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
.fb-img-block {
  width: 100%;
  height: 300px;
}
.out-btn-control {
  margin-top: 10px;
}
table {
  width: 100%;
}
table th {
  text-align: start;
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
  max-width: 100%;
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
  width: 80%;
}
.left-block-modal {
  width: 40%;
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
    width: 80%;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 60%;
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
    width: 40%;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 40%;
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
