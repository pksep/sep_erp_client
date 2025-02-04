<template>
  <div class="wrapper" data-testid="NotFound-wrapper">
    <div class="inner" data-testid="NotFound-inner">
      <img
        style="
          display: block;
          max-width: 100%;
          object-fit: contain;
          margin-bottom: 57px;
        "
        src="@/assets/img/404-bg.svg"
        alt="404 not found"
        data-testid="NotFound-image"
      />
      <div class="button-notfound" data-testid="NotFound-button-notfound">
        <Button @click="goBack" data-testid="NotFound-button">
          <Icon name="arrowLeft" data-testid="NotFound-icon" />
          <span data-testid="NotFound-span">Вернуться</span>
        </Button>
      </div>
    </div>
  </div>
</template>

<script setup>
const goBack = () => {
  window.history.back();
};
</script>

<style scope>
.wrapper {
  width: 100vw;
  height: 100vh;
  position: fixed;
  z-index: 100000;
  scroll-y: auto;
  top: 0;
  left: 0;
  background-color: #ffffff;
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

  button.button-ui-kit {
    width: 100%;
    min-height: 70px;
    padding: 21px 21px;
    justify-content: center;
    color: white;
    font-size: 24px;
    font-family: Inter, sans-serif;
    gap: 11px;
  }
}

.text {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 9px;
  font-family: 'UniversLTCYR-55Roman', sans-serif;
  font-size: 25px;
}

.text img {
  width: 25px;
  height: 25px;
  object-fit: contain;
  margin-top: 4px;
}
</style>
