<template>
  <span
    class="download-spinner"
    role="status"
    aria-label="Загрузка выполняется"
  ></span>
</template>

<style scoped>
.download-spinner {
  display: inline-block;
  flex: 0 0 24px;
  width: 24px;
  height: 24px;
  position: relative;
}
.download-spinner::after {
  content: '';
  position: absolute;
  inset: 0;
  box-sizing: border-box;
  border: 2px solid var(--border-table, #e7e7e7);
  border-top-color: var(--text-link, #407bff);
  border-radius: 50%;
  animation: download-spin 0.8s linear infinite;
}
@keyframes download-spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .download-spinner::after {
    animation-duration: 2s;
  }
}
</style>
