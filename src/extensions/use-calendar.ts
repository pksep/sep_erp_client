import { isDate } from 'lodash';
import { IRangeForDatePicker } from 'sep-yui';
import { ref } from 'vue';

const useCalendar = (
  options: {
    defaultRange?: IRangeForDatePicker;
    defaultDate?: Date;
  } = {}
) => {
  const date = ref<Date | null>(options.defaultDate);
  const range = ref<IRangeForDatePicker>(
    options.defaultRange || { start: new Date(), end: new Date() }
  );

  const handleChange = (value: IRangeForDatePicker | Date | null): void => {
    if (value !== null) {
      if (typeof value === 'object' && 'start' in value && 'end' in value) {
        range.value = value;
        console.log('range', range.value);
      }
      if (isDate(value)) {
        date.value = value;
      }
    }
  };

  return {
    range,
    date,
    handleChange
  };
};

export default useCalendar;
