<template>
  <div class="right-menu-modal">
    <div :class='destroyModalLeft' @click="destroyModalF('unmount', description)"></div>
    <div :class='destroyModalRight'>
      <div :style="hiddens" >
        <h3>Примечание</h3>
        <textarea maxlength='250' v-model='description'></textarea>
      </div>
    </div>
  </div>
</template>
<script>
import MixModal from '@/mixins/mixmodal';

export default {
  props: ['parametrs'],
  data() {
    return {
			description: ''
    }
  },
  mixins: [MixModal],
  mounted() {
		if (this.$props.parametrs)
			this.description = this.$props.parametrs;
    else this.description = 'Нет Примечания';
  },
}
</script>

<style scoped>
textarea {
  height: 130px;
  width: 99%;
}
</style>