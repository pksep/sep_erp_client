<template>
  <div>
    <h1>Страница не найдена</h1>
    <div>
      <img
        style="
          display: block;
          width: 100%;
          object-fit: cover;
          margin-bottom: 57px;
        "
        src="@/assets/img/404-bg.svg"
        alt="404 not found"
      />
    </div>
    <button type="button" class="button" @click="goBack">
      <span class="text">Вернуться</span>
    </button>
  </div>
</template>

<script setup>
const goBack = () => {
  window.history.back();
};
</script>

<style scope>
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
  position: relative;
  font-family: 'UniversLTCYR-55Roman', sans-serif;
  font-size: 25px;
}
.text::before {
  content: '';
  position: absolute;
  display: block;
  width: 25px;
  height: 25px;
  top: 50%;
  transform: translateY(-50%);
  left: -30px;
  background-image: url('@/assets/img/arrow-left.svg');
  background-position: center;
  background-repeat: no-repeat;
  background-size: cover;
}
</style>
