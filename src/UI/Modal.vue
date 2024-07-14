<template>
  <div class="modal-wrapper">
    <div class="modal-overlay" @click="showModal"></div>
    <div class="modal-body">
      <slot name="modal-body"></slot>
    </div>
  </div>
</template>
<script setup lang="ts">
import { reactive, onMounted, onUnmounted } from 'vue';

const props = defineProps({});

const emit = defineEmits(['showModal']);

const state = reactive({
  modalShow: props.modalShow
});

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    state.modalShow = false;
    emit('showModal', state.modalShow);
  }
};

const showModal = () => {
  emit('showModal', state.modalShow);
};

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>
<style lang="scss" scoped>
.modal-body {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 101;
}

.modal-overlay {
  width: 100vw;
  height: 100vh;
  z-index: 100;
  opacity: 0.39;
  background-color: $GREY-1C263563;
}

.modal-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 111;
}

.modal {
  position: fixed;
  z-index: 10;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  padding: 64px 41px;
  background-color: $BLUE-F2F7FF;
  border-radius: 15px;
}

.modal-list {
  display: flex;
  list-style: none;
  margin: 0;
  gap: 20px;
  color: $BLUE-77A6FF;

  span {
    color: $GREY-282828;
  }
}

.modal-item {
  p {
    display: flex;
    align-items: center;
    gap: 9px;
    background-color: $WHITE;
    padding: 10px;
    cursor: pointer;
    box-shadow: 0 4px 10px 0 rgba(0, 0, 0, 0.05);
    border: 1px solid $TRANSPARENT;
    border-radius: 15px;
    width: 162px;
    min-height: 135px;
    text-align: center;
    justify-content: center;

    &:hover,
    &:active,
    &:focus {
      border: 1px solid $BLUE-9CBEFF;
    }

    svg {
      flex-shrink: 0;
    }
  }
}
</style>
