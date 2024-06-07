<template>
  <div class="picter">
    <DatePicker
      v-model="state.date"
      locale="ru"
      color="gray"
      :masks="state.masks"
    >
      <template #default="{ inputValue, inputEvents }">
        <input :value="inputValue" v-on="inputEvents" />
      </template>
    </DatePicker>
  </div>
</template>
<script setup>
import { onMounted, reactive, watch, defineProps } from 'vue';
import { toFormatString } from '../js';

const props = defineProps({
  // Задается только 1 раз,
  // Формат DD.MM.YYYY
  dateStart: {
    type: String
  },
  noFormat: {
    type: Boolean,
    default: false
  }
});

const emits = defineEmits(['unmount']);

const state = reactive({
  date: new Date().toLocaleDateString('ru-RU'),
  modelAttribute: {
    dot: true
  },
  masks: {
    input: 'DD.MM.YYYY'
  },

  notWatch: false
});

watch(
  () => state.date,
  (newVal, oldVal) => {
    const compar = new Date(oldVal).getTime() == new Date(newVal).getTime();
    if (compar) return false;

    const dFormat = new Date(newVal).toLocaleDateString('ru-RU');

    if (!state.notWatch) {
      const date = props.noFormat ? newVal : dFormat;
      emits('unmount', date);
    } else state.notWatch = false;
  }
);

onMounted(() => {
  if (props.dateStart) {
    state.notWatch = true;
    const dateFormat = new Date(toFormatString(props.dateStart));
    state.date = dateFormat;
  }
});
</script>

<style scoped>
input {
  width: 120px;
  font-size: 20px;
}
.picter {
  widows: fit-content;
}
</style>
