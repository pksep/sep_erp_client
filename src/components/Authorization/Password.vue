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
import { reactive } from 'vue';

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

fieldset.input-yui-kit.authorization__input {
  &::before {
    border-radius: 12px;
    border-color: #66666659;
  }
  height: auto;
}

fieldset.input-yui-kit :deep(input.input-yui-kit__input) {
  padding-top: 15px;
  padding-bottom: 17px;
  padding-left: 15px;
  font-size: 16px;
}

.authorization__inputs__password {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #666666;
  & svg.icon-yui-kit {
    color: var(--grey6);
    cursor: pointer;
  }
}

.authorization__label {
  color: var(--text-grey);
}
</style>
