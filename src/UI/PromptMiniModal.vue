<template>
  <div class="mini_modal_background"></div>
  <div class="mini-modal">
    <div class="cross" @click="exitModal(false)">
      <span>{{ text }}</span>
      <unicon name="times" fill="gray" />
    </div>
    <div class="btn-control">
      <button class="btn-small btn-del" @click="exitModal(false)">
        Отмена
      </button>
      <button class="btn-small btn-add" @click="exitModal(true)">
        Подтвердить
      </button>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    text: {}
  },
  methods: {
    exitModal(bols) {
      this.$emit('unmount', bols);
    }
  }
};
</script>

<style scoped>
button {
  width: 47%;
  height: 30px;
}
</style>
