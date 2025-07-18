<template>
  <div class="picter" :data-testid="props.dataTestid">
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

console.warn(`[DEPRECATED] Use YCalendar instead of DatePicter.`);

const props = withDefaults(defineProps<IDatePicterProps>(), {
  isDisabled: false
});

const emit = defineEmits(['unmount']);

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
    if (newVal === null) return;
    const compar = new Date(oldVal).getTime() == new Date(newVal).getTime();
    if (compar) return false;
    const dFormat = new Date(newVal).toLocaleDateString('ru-RU');
    if (!state.notWatch) {
      const date = props.noFormat ? newVal : dFormat;

      emit('unmount', date);
    } else state.notWatch = false;
  }
);

onMounted(() => {
  if (props.dateStart || props.dateStart === null) {
    state.notWatch = props.dateStart !== null;
    const dateFormat = new Date(toFormatString(props.dateStart));
    state.date = props.dateStart !== null ? dateFormat : null;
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
