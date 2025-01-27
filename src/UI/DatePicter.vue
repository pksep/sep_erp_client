<template>
  <div class="picter" data-testid="DatePicter-DatePicter-root">
    <DatePicker
      v-model="state.date"
      locale="ru"
      color="gray"
      :masks="state.masks"
      data-testid="DatePicter-DatePicker-Component"
    >
      <template #default="{ inputValue, inputEvents }">
        <input
          :disabled="props.isDisabled"
          :value="inputValue"
          v-on="inputEvents"
          data-testid="DatePicter-DatePicker-Input"
        />
      </template>
    </DatePicker>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import { IDatePicterProps } from '@/UI/interfaces/interfaces';
import { toFormatString } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<IDatePicterProps>(), {
  isDisabled: false
});

const emits = defineEmits(['unmount']);

const state = reactive({
  date: new Date().toLocaleDateString('ru-RU') as Date | string,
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

watch(
  () => props.dateStart,
  () => {
    const dateFormat = new Date(toFormatString(props.dateStart));
    state.date = dateFormat;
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
