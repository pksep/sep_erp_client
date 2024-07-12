<template>
  <div class="wrapper">
    <div class="inner">
      <img
        style="
          display: block;
          max-width: 100%;
          object-fit: contain;
          margin-bottom: 57px;
        "
        src="@/assets/img/404-bg.svg"
        alt="404 not found"
      />
      <div class="button-notfound">
        <YButton @click="goBack">
          <YIcon name="arrowLeft" />
          <span>Вернуться</span>
        </YButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const goBack = (): void => {
  window.history.back();
};
</script>

<style lang="scss" scope>
.wrapper {
  width: 100vw;
  height: 100vh;
  position: fixed;
  z-index: 100000;
  scroll-y: auto;
  top: 0;
  left: 0;
  background-color: $WHITE;
}

.inner {
  display: grid;
  gap: 20px;
  grid-template-rows: 80vh 20%;
}

.inner img {
  max-height: 80vh;
  margin: 0 auto;
}

.button-notfound {
  min-width: 430px;
  justify-self: center;

  button.button-yui-kit {
    width: 100%;
    min-height: 70px;
    padding: 21px 21px;
    justify-content: center;
    color: $WHITE;
    font-size: 24px;
    font-family: $PRIMARY-FONT;
    gap: 11px;
  }
}
</style>
