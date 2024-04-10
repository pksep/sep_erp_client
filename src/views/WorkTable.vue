<template>
  <div>
    <div>
      <div>
        <IssueForMe />
      </div>
    </div>
    <div class="block-two">
      <h3>План по операциям</h3>
      <MiniNavigation
        @unmount="filterTypeWorkers"
        :default_item="false"
        :arrData="['Металлообработка', 'Сборка']"
      />
      <div class="operation-block">
        <div
          class="type-operation"
          v-for="(operation, inx) of getTypeOperations"
          :key="operation"
          @click="openWorkerByOperation(operation)"
        >
          <span>{{ inx + 1 }}.</span>
          <span
            >{{ operation.name }}
            <span>({{ operation.couns_working }})</span></span
          >
        </div>
      </div>
    </div>

    <!-- <TableResultWorkers
      v-if='!loader'
      :metall='getMetaloworkings'
    /> -->

    <Loader v-if="loader" />
  </div>
</template>

<script>
import { dateIncrementHors } from '@/js/';
import { mapGetters, mapActions } from 'vuex';
import IssueForMe from '@/components/Issue/IssueForMe';
// import TableResultWorkers from '@/components/ResultWork/Table';

export default {
  data() {
    return {
      srokList: ['Срочно', 'Нормально', 'Отложено', 'На контроль'],
      loader: true,

      isWorker: 1 // 1 - metall, 2 - ass
    };
  },
  components: {
    // TableResultWorkers,
    IssueForMe
  },
  computed: mapGetters([
    'getAuth',
    'getTypeOperations'
    // 'getMetaloworkings'
  ]),
  methods: {
    ...mapActions([
      'fetchIssueList',
      'getAllTypeOperationsStatic'
      // 'fetchResultWorkMetall'
    ]),
    dateIncrementHors(date, hors) {
      const dat = dateIncrementHors(date, hors);
      return `${dat.day}.${dat.mount}.${dat.year}`;
    },
    incrementDay(date, hors) {
      const dat = dateIncrementHors(date, hors);
      return `${dat.iterationHors}`;
    },
    openWorkerByOperation(oper) {
      const str =
        this.isWorker === 1
          ? '/metalloworking/operation-metall/'
          : '/assembly/operation-assemble/';
      this.$router.push({ path: `${str}${oper.id}/${oper.name}` });
    },
    async filterTypeWorkers(unmount) {
      if (unmount === 2) this.isWorker = 1;
      else if (unmount === 3) this.isWorker = 2;

      this.loader = true;
      await this.getAllTypeOperationsStatic({
        forWorking: this.isWorker == 1 ? 'metal' : 'ass'
      });

      this.loader = false;
    }
  },
  async mounted() {
    this.loader = true;
    if (this.getAuth && this.getAuth.id)
      await this.fetchIssueList(this.getAuth.id);

    await this.getAllTypeOperationsStatic({
      forWorking: 'metal'
    });
    // await this.fetchResultWorkMetall();
    this.loader = false;
  }
};
</script>

<style>
.select-small {
  width: 98%;
}
.container {
  flex-direction: column;
  padding: 10px;
  margin: 40px;
  margin-left: 210px;
  padding-top: 40px;
}
table {
  border: 1px solid #d3d3d3;
  border-collapse: collapse;
  margin-top: 10px;
  font-size: 16px;
}
.wort-page-table {
  font-size: 16px;
}
th {
  border: 1px solid #d3d3d3;
}
td {
  border: 1px solid #d3d3d3;
}
.block-one {
  width: max-content;
}
.block-one > .scroll-table {
  width: inherit;
}
</style>
