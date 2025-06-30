import useCalendar from '@/extensions/use-calendar';
import { IExtenstionOptions } from '@/utils/extensions/interface';

const useConsumptionScladTable = (options?: IExtenstionOptions) => {
  const { range, handleChange: handleRange } = useCalendar({
    defaultRange: {
      start: new Date(),
      end: new Date()
    }
  });

  const fetchConsumptions = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {};

    if (options.decorators?.fetch) {
      return await options.decorators.fetch(func)();
    }

    return func();
  };

  return {
    handleRange,
    range,
    fetchConsumptions
  };
};

export default useConsumptionScladTable;
