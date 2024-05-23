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
      <button type="button" class="button" @click="goBack">
        <span class="text"
          ><img src="@/assets/img/arrow-left.svg" alt="" />Вернуться</span
        >
      </button>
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
  grid-template-rows: 80% 20%;
}

.inner img {
  max-height: 80vh;
  margin: 0 auto;
}

.inner button {
  max-height: 20vh;
}

button.button {
  display: flex;
  margin: 0 auto;
  min-height: 74px;
  color: #ffffff !important;
  justify-content: center;
  align-items: center;
  width: 432px;
  background-color: #70a6ff;
  border-radius: 9px;
  padding: 5px 10px;
  position: relative;
  box-sizing: border-box;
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
