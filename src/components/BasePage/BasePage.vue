<template>
  <main class="base-page" data-testid="BasePage">
    <h3
      v-if="$slots.title"
      class="base-page__title"
      data-testid="BasePage-Title"
    >
      <slot name="title" />
    </h3>
    <slot />
  </main>
</template>

<script setup lang="ts">
defineOptions({
  name: 'BasePage'
});
</script>

<style scoped>
.base-page__title {
  padding: 10px 0 15px 0;
  margin: 0;
  font-size: var(--base-page-font-size, 18px);
  font-weight: 400;
  line-height: 100%;
  letter-spacing: 0;
  color: #181818;
}
</style>
