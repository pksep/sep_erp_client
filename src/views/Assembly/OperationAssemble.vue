<template>
  <div
    data-testid="OperationAssemble-Container"
    :style="{ position: 'relative' }"
  >
    <h3 data-testid="OperationAssemble-Title">
      Операция: {{ state.name_operaiton }}
    </h3>
    <TableOperationBody
      v-if="state.type_operation_id && state.name_operaiton"
      :type_operation_id="state.type_operation_id"
      :name_operaiton="state.name_operaiton"
      data-testid="OperationAssemble-TableOperationBody"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import TableOperationBody from '@/components/Assembly/TableOperationBody';

const router = useRouter();
const route = useRoute();

const state = reactive({
  name_operaiton: null,
  type_operation_id: null
});

onMounted(async () => {
  state.type_operation_id = route.params.operation;
  state.name_operaiton = route.params.name_operation;
  if (!state.type_operation_id || !state.name_operaiton) return router.back();
});
</script>
<style scoped>
th {
  word-break: break-all;
}
</style>
