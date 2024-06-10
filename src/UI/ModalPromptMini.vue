<template>
  <div class="mini_modal_background"></div>
  <div class="mini-modal">
    <div class="cross" @click="emits('unmount', false)">
      <span>{{ props.text }}</span>
      <unicon name="times" fill="gray" />
    </div>
    <div class="btn-control">
      <button class="btn-small btn-del" @click="emits('unmount', false)">
        Отмена
      </button>
      <button class="btn-small btn-add" @click="emits('unmount', true)">
        Подтвердить
      </button>
    </div>
  </div>
</template>

<script setup>
/**
 * [TemplateDiscovery]:
 * /filebase База файлов
 * [DiscoveryConditions]:
 * Кликнул на "В архив"
 */

const props = defineProps({
  text: {
    type: Array,
    default: () => []
  }
});
const emits = defineEmits(['unmount']);
</script>

<style scoped>
button {
  width: 47%;
  height: 30px;
}
</style>
