<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <TableNode
          v-if="izd"
          :izd="izd"
          :css="'full'"
          :no_show_izd="no_show_izd"
          :no_show_cb="no_show_cb"
          :no_show_det="no_show_det"
        />
      </div>
    </div>
  </div>
</template>

<script>
import MixModal from '../../mixins/mixmodal';
import TableNode from '@/components/Materials/TableNode';

export default {
  props: ['izd', 'no_show_izd', 'no_show_cb', 'no_show_det'],
  data() {
    return {};
  },
  mixins: [MixModal],
  components: { TableNode }
};
</script>

<style scoped>
textarea {
  height: 130px;
  width: 99%;
}
</style>
