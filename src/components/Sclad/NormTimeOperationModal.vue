<template>
<div class="right-menu-modal">
  <div :class='destroyModalLeft' @click="destroyModalF('unmount')"></div>
  <div :class='destroyModalRight'>
    <div :style="hiddens" >
      <h3>Норма времени по операциям</h3>
			<div class="block">
				<table v-if='operations.length'>
					<tr>
						<th>Операция</th>
						<th>Норма времени, ч</th>
					</tr>
          <tr v-for='operation of operations' :key="operation">
            <td>{{ operation.full_name }}</td>
            <td class='center'>{{ oneIzdTime(operation) }}</td>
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
      operations: []
    }
  },
  mixins: [MixModal],
  methods: {
    ...mapActions(['fetchTechProcess', 'getOneCbEdById', 'getOneDetalTechProcess']),
    oneIzdTime(operation) {
			const ot = new OperationTime(operation);
			return ot.count;
		},
  },
  async mounted() {
    let izd;
    if (this.$props.type == 'cb')
      izd = await this.getOneCbEdById(this.$props.izdelie.id);
    if (this.$props.type == 'det') {
      const { techProcesses } = await this.getOneDetalTechProcess(this.$props.izdelie.id);
      if (techProcesses) izd.techProcesses = techProcesses;
    }

    if (izd.techProcesses && izd.techProcesses.id) {
      const tp = await this.fetchTechProcess(izd.techProcesses.id);
      if(tp) this.operations = tp.operations;
    } 
  },
}
</script>

<style scoped>
.out-btn-control {
  width: 96%;
}
table{ 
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