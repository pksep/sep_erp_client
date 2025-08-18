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
import { comparison, dataFormat } from '@sep-erp-server/zod-shared';

console.warn(
  `[DEPRECATED] Use YCalendar with rangs prop instead of DatePicterRange.`
);

const props = withDefaults(defineProps<IDatePicterRangeProps>(), {
  fromTodayTime: false,
  set_ranges: null
});

const emits = defineEmits(['unmount', 'unmount_handler']);
const isCurrentDate = props.fromTodayTime
  ? new Date(new Date().setHours(0, 0, 0, 0))
  : new Date(new Date().setFullYear(new Date().getFullYear() - 40));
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
  () => {
    const data = {
      start: new Date(
        Date.UTC(
          new Date(state.range.start).getUTCFullYear(),
          new Date(state.range.start).getUTCMonth(),
          new Date(state.range.start).getUTCDate(),
          0,
          0,
          0,
          0
        )
      ),
      end: new Date(
        Date.UTC(
          new Date(state.range.end).getUTCFullYear(),
          new Date(state.range.end).getUTCMonth(),
          new Date(state.range.end).getUTCDate(),
          23,
          59,
          59,
          999
        )
      )
    };
    emits('unmount', data);
    emits('unmount_handler', data);
  },
  { deep: true }
);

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
        dataFormat(state.range.start),
        dataFormat(props.set_ranges.start)
      ) &&
      comparison(dataFormat(state.range.end), dataFormat(props.set_ranges.end))
    )
      return false;

    state.range = props.set_ranges;
  }
});

onMounted(() => emits('unmount', state.range));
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
