<template>
  <div
    data-testid="OperationMetall-Container-RelativePosition"
    :style="{ position: 'relative' }"
  >
    <h3 data-testid="OperationMetall-Heading-OperationName">
      Операция: {{ state.name_operaiton }}
    </h3>
    <TableOperationBody
      v-if="state.type_operation_id && state.name_operaiton"
      :type_operation_id="state.type_operation_id"
      :name_operaiton="state.name_operaiton"
      data-testid="OperationMetall-TableOperationBody-TypeAndName"
    />
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { onMounted, reactive } from 'vue';
import TableOperationBody from '@/components/Metalloworking/TableOperationBody.vue';

const route = useRoute();
const router = useRouter();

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
