<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Операция: {{ props.operation?.full_name }}</h3>

        <TableOperationBodyAssemble
          v-if="props.workType === WorkingType.ass"
          :type_operation_id="props.operation.tOperationId"
          :name_operaiton="props.operation.full_name"
          :filter-by-ids="props.filterByIds"
          :set-responsible-users="true"
          :user-for-responsibles="props.operation.selectedUsers"
          @unmountResponsibleUsers="
            value =>
              emits('unmountResponsibleUsers', {
                value,
                tOperationId: props.operation.tOperationId
              })
          "
        />

        <TableOperationBodyMetallworking
          :set-responsible-users="true"
          v-if="props.workType === WorkingType.metall"
          :type_operation_id="props.operation.tOperationId"
          :name_operaiton="props.operation.full_name"
          :filter-by-ids="props.filterByIds"
          :user-for-responsibles="props.operation.selectedUsers"
          @unmountResponsibleUsers="
            value =>
              emits('unmountResponsibleUsers', {
                value,
                tOperationId: props.operation.tOperationId
              })
          "
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /create-production-task Создать производственное задание
 * [DiscoveryConditions]:
 * Выбрать мо или сборку, сформировать операции, нажать на любую операцию
 */
import { useModal } from '@/extensions/use-modal';
import { IModalOperationProps } from './interfaces/modal-operation';
import { WorkingType } from '@/stores/production-task';
import TableOperationBodyAssemble from '@/components/Assembly/TableOperationBody.vue';
import TableOperationBodyMetallworking from '@/components/Metalloworking/TableOperationBody.vue';

const emits = defineEmits(['unmount', 'unmountResponsibleUsers']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalOperationProps>(), {});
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
