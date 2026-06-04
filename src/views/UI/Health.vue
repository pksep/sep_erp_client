<template>
  <div class="health">
    <div class="health__text">Сервис доступен</div>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: 'Health'
});
</script>

<style scoped>
.health {
  width: 100%;
  height: 100dvh;

  display: flex;
  align-items: center;
  justify-content: center;
}
.health__text {
}
</style>
