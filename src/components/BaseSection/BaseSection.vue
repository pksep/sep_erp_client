<template>
  <section data-testid="BaseSection" class="base-section">
    <slot />
  </section>
</template>

<script setup lang="ts">
defineOptions({
  name: 'BaseSection'
});
</script>

<style scoped>
.base-section {
  padding: 15px;
  border-radius: 10px;

  background-color: #ffffff;
}
</style>
