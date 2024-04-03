<template>
  <div>
    <h3>Комплектация Изделий на план</h3>
    <div class="table_block">
      <TableComplect type="prod"/>
    </div>
    <Loader v-if="loader" />
  </div>
</template>
<script>
import TableComplect from '@/components/Sclad/Complect/TableComplect';

export default {
  components: {
    TableComplect,
  },
};
</script>
<style scoped>
.block {
  padding: 5px;
}
.block .btn {
  margin: 0px;
}
#operation > p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}
</style>
