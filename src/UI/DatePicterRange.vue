<template>
  <div class="picter" :data-testid="props.dataTestid">
    <DatePicker
      :masks="state.masks"
      v-model="state.range"
      is-range
      color="gray"
      locale="ru"
      data-testid="DatePicterRange-DatePicker-Component"
    >
      <template v-slot="{ inputValue, inputEvents }">
        <div
          class="block-picter"
          data-testid="DatePicterRange-BlockPicter-root"
        >
          <span data-testid="DatePicterRange-BlockPicter-Period"
            >Период, с:</span
          >
          <input
            :value="inputValue.start"
            v-on="inputEvents.start"
            data-testid="DatePicterRange-BlockPicter-InputValueStart"
          />
          <span data-testid="DatePicterRange-BlockPicter-From">по: </span>
          <input
            :value="inputValue.end"
            v-on="inputEvents.end"
            data-testid="DatePicterRange-BlockPicter-InputValueEnd"
          />
          <button
            class="btn-small"
            @click="clearDate"
            data-testid="DatePicterRange-BlockPicter-PeriodButton"
            id="btn-small"
          >
            Сбросить
          </button>
        </div>
      </template>
    </DatePicker>
  </div>
</template>
<script setup lang="ts">
import { onMounted, onUpdated, reactive, watch } from 'vue';
import { IDatePicterRangeProps } from '@/UI/interfaces/interfaces';
import { comparison, dateToFormat } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<IDatePicterRangeProps>(), {
  fromTodayTime: false,
  set_ranges: null
});

const emits = defineEmits(['unmount', 'unmount_handler']);
const isCurrentDate = props.fromTodayTime
  ? convertUTCToLocal(new Date(new Date().setHours(0, 0, 0, 0)))
  : convertUTCToLocal(
      new Date(new Date().setFullYear(new Date().getFullYear() - 40)).setHours(
        0,
        0,
        0,
        0
      )
    );
const state = reactive({
  masks: {
    input: 'DD.MM.YYYY'
  },

  range: {
    start: isCurrentDate,
    end: new Date(new Date().setHours(23, 59, 59, 999))
  }
});

watch(
  () => state.range,
  async newVal => {
    const data = {
      start: convertUTCToLocal(newVal.start),
      end: convertUTCToLocal(newVal.end)
    };
    emits('unmount', data);
    emits('unmount_handler', data);
  },
  { deep: true }
);

function convertUTCToLocal(utcDateString) {
  const date = new Date(utcDateString);

  const timezoneOffsetMinutes = date.getTimezoneOffset();
  const timezoneOffsetHours = -timezoneOffsetMinutes / 60;

  const offsetMs = timezoneOffsetHours * 60 * 60 * 1000;
  const localDate = new Date(date.getTime() + offsetMs);

  const isoString = localDate.toISOString();

  return isoString;
}

const clearDate = () => {
  const date40YearsAgo = new Date();
  date40YearsAgo.setFullYear(date40YearsAgo.getFullYear() - 40);
  state.range = { start: date40YearsAgo, end: new Date() };
};

onUpdated(() => {
  if (props.set_ranges) {
    // Сравниваем если пропс == с уже заданым - ничего не делаем.

    if (
      comparison(
        dateToFormat(state.range.start),
        dateToFormat(props.set_ranges.start)
      ) &&
      comparison(
        dateToFormat(state.range.end),
        dateToFormat(props.set_ranges.end)
      )
    )
      return false;

    state.range = props.set_ranges;
  }
});

onMounted(() => {
  emits('unmount', state.range);
});
</script>

<style scoped>
input {
  width: 75px;
}
.picter {
  widows: fit-content;
}
.block-picter * {
  margin-left: 8px;
}
</style>
