<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>
          {{ is_type === 'ass' ? 'Сборочные единицы' : 'Детали' }} по операциям
        </h3>
        <span>Всего: {{ operation_stack.length }}</span>
        <div class="operation-block">
          <div
            class="type-operation"
            v-for="oper of operation_stack"
            :key="oper"
            @click="showOperation(oper)"
          >
            <span>{{ oper.id }}.</span>
            <span
              >{{ oper.name }} <span>({{ oper.couns_working }})</span></span
            >
          </div>
        </div>
      </div>
    </div>
    <Loader v-if="loader" />
  </div>
</template>

<script>
import MixModal from '@/mixins/mixmodal';
import { mapActions, mapGetters } from 'vuex';

export default {
  props: {
    parametrs: {
      default: () => []
    },
    is_type: String, // 'metall' : 'ass'
    working_arr: {
      default: () => []
    },
    onlySelected: {
      default: false
    }
  },
  data() {
    return {
      operation_stack: [],
      loader: false
    };
  },
  mixins: [MixModal],
  computed: mapGetters(['getTypeOperations']),
  methods: {
    ...mapActions(['getAllTypeOperationsStatic']),
    showOperation(oper) {
      if (this.onlySelected) {
        this.$emit('unmount', oper);
        return this.destroyModalF();
      }

      if (this.is_type === 'ass')
        this.$router.replace({
          path: `/assembly/operation-assemble/${oper.id}/${oper.name}`
        });
      if (this.is_type === 'metall')
        this.$router.replace({
          path: `/metalloworking/operation-metall/${oper.id}/${oper.name}`
        });
    },
    filterOperation() {
      for (const item of this.working_arr) {
        if (!item.tech_process || !item.tech_process.operations) continue;

        for (const oper of item.tech_process.operations) {
          for (const ot of this.getTypeOperations) {
            if (oper.name == ot.id) {
              let check = true;
              for (const os of this.operation_stack) {
                if (os.id == ot.id) check = false;
              }

              if (check) this.operation_stack.push(ot);
              else check = true;
            }
          }
        }
      }
      this.operationFilter();
    },
    operationFilter() {
      if (!this.operation_stack.length) return false;
      for (const inx in this.operation_stack) {
        for (const j in this.operation_stack) {
          if (this.operation_stack[inx].id < this.operation_stack[j].id) {
            const variabl = this.operation_stack[inx];
            this.operation_stack[inx] = this.operation_stack[j];
            this.operation_stack[j] = variabl;
          }
        }
      }
    }
  },
  async mounted() {
    this.loader = true;

    await this.getAllTypeOperationsStatic({
      forWorking: this.is_type
    });

    this.loader = false;

    if (this.working_arr.length) this.filterOperation();
    else if (this.parametrs.length) this.operation_stack = this.parametrs;
    else this.operation_stack = this.getTypeOperations;
  }
};
</script>

<style scoped>
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  height: 100vh;
  width: 70%;
}
.left-block-modal {
  width: 30%;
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
    width: 70%;
  }
}
@keyframes width-right {
  from {
    width: 0%;
  }
  to {
    width: 30%;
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
    width: 30vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 70vw;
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
