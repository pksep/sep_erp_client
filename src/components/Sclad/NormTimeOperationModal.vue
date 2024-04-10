<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Норма времени по операциям</h3>
        <div class="block">
          <table v-if="operations.length">
            <tr>
              <th>Операция</th>
              <th>Норма времени, ч</th>
            </tr>
            <tr v-for="operation of operations" :key="operation">
              <td>{{ operation.full_name }}</td>
              <td class="center">{{ oneIzdTime(operation) }}</td>
            </tr>
          </table>
          <span v-else>В технологическом процессе нет операций</span>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { mapActions } from 'vuex';
import MixModal from '@/mixins/mixmodal';
import { OperationTime } from '@/js/operation';

export default {
  props: ['type', 'izdelie'],
  data() {
    return {
      tp: null,
      operations: []
    };
  },
  mixins: [MixModal],
  methods: {
    ...mapActions([
      'fetchTechProcess',
      'getOneCbedTechProcess',
      'getOneDetalTechProcess',
      'getOneProductTechProcess'
    ]),
    oneIzdTime(operation) {
      const ot = new OperationTime(operation);
      return ot.count;
    }
  },
  async mounted() {
    const { type } = this.$props;

    if (type == 'cbed') {
      const { techProcesses } = await this.getOneCbedTechProcess(
        this.$props.izdelie.id
      );
      this.tp = techProcesses;
    } else if (type == 'det') {
      const { techProcesses } = await this.getOneDetalTechProcess(
        this.$props.izdelie.id
      );
      this.tp = techProcesses;
    } else if (type == 'prod') {
      const { techProcesses } = await this.getOneProductTechProcess(
        this.$props.izdelie.id
      );
      console.log(techProcesses);
      this.tp = techProcesses;
    } else return this.destroyModalF();

    if (this.tp && this.tp?.id) {
      this.tp = await this.fetchTechProcess(this.tp.id);
      if (this.tp) this.operations = this.tp.operations;
    }
  }
};
</script>

<style scoped>
table {
  width: 100%;
  margin-bottom: 50px;
}
.block input {
  width: 50px;
}
.block * {
  margin: 3px;
}
.block {
  display: flex;
}
.block p {
  display: flex;
  align-items: center;
  font-size: 13px;
}
textarea {
  height: 130px;
}
</style>
