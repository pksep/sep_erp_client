import { ref } from 'vue';

/**
 * Composable функция для обработки YSwitch компонента с заменой значение на другое имя
 */
const useSwitch = <T>(arrSwitchEntity: { label: string; value: T }[]) => {
  /**
   * Из возвращаем необходимое значение при событии
   * @param choosed
   * @returns
   */

  const type = ref(arrSwitchEntity.map(item => item.label));

  const handleSwitch = (choosed: {
    index: number;
    value: T;
  }): T | undefined => {
    const type = arrSwitchEntity.find(type => type.label === choosed.value);

    return type?.value;
  };

  return {
    type,
    handleSwitch
  };
};

export default useSwitch;
