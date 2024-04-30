<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <TableNode
          v-if="props.izd"
          :izd="props.izd"
          :css="'full'"
          :no_show_izd="props.no_show_izd"
          :no_show_cb="props.no_show_cb"
          :no_show_det="props.no_show_det"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import TableNode from '@/components/Materials/TableNode';
import { useModal } from '../../mixins/composable/useModal';

const emits = defineEmits(['unmount']);
const props = defineProps(['izd', 'no_show_izd', 'no_show_cb', 'no_show_det']);

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);
</script>

<style scoped>
textarea {
  height: 130px;
  width: 99%;
}
</style>
