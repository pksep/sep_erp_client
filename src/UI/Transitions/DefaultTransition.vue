<template>
  <Transition name="fade">
    <slot></slot>
  </Transition>
</template>

<script setup lang="ts">
defineOptions({
  name: 'DefaultTransition'
});
</script>

<style>
.fade-leave-active,
.fade-enter-active {
  transition: all 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.fade-enter-to,
.fade-leave-from {
  opacity: 1;
}
</style>
