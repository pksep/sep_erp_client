<template>
  <div class="right-menu-modal">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount', description)"
    ></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Примечание</h3>
        <textarea maxlength="250" v-model="description"></textarea>
      </div>
    </div>
  </div>
</template>
<script>
import MixModal from '@/mixins/mixmodal';

export default {
  props: {
    parametrs: {
      type: String
    }
  },
  data() {
    return {
      description: 'Нет Примечания'
    };
  },
  mixins: [MixModal],
  mounted() {
    if (this.parametrs) this.description = this.parametrs;
  }
};
</script>
