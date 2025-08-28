import { ISwitchEmitItem, ISwtichItem } from '@/extensions/interface/interface';
import { ref } from 'vue';

/**
 * Composable функция для обработки YSwitch компонента с заменой значение на другое имя
 */
const useSwitch = <T>(arrSwitchEntity: ISwtichItem<T>[]) => {
  /**
   * Из возвращаем необходимое значение при событии
   * @param choosed
   * @returns
   */

  const types = ref(arrSwitchEntity.map(item => item.label));

  const handleSwitch = (choosed: ISwitchEmitItem<T>): T | undefined => {
    const type = arrSwitchEntity.find(type => type.label === choosed.value);

    return type?.value;
  };

  return {
    types,
    handleSwitch
  };
};

export default useSwitch;
