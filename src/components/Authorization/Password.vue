<template>
  <div class="authorization__inputs">
    <div class="authorization__inputs__password">
      <label class="authorization__label" for="password">Пароль</label>
      <YIcon
        name="eye"
        @click="changeType"
        v-if="state.typePassword === 'text'"
      />
      <YIcon
        name="eyeOff"
        @click="changeType"
        v-if="state.typePassword === 'password'"
      />
    </div>
    <YInput
      class="authorization__input"
      :type="state.typePassword"
      name="password"
      id="password"
      placeholder="Введите пароль"
      v-model="password"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';

const state = reactive({
  typePassword: 'password'
});

const password = defineModel();

const changeType = (): void =>
  (state.typePassword = state.typePassword != 'text' ? 'text' : 'password');
</script>

<style scoped>
.authorization__inputs {
  display: grid;
  gap: 4px;
}

.input-yui-kit.initial::before {
  border-color: var(--grey7) !important;
}

fieldset.authorization__input {
  border-radius: 12px;
}

.authorization__inputs__password {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #666666;
}

.authorization__label {
  color: var(--text-grey);
}
</style>
