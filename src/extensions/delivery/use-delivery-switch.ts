import useSwitch from '@/extensions/use-switch';
import { RecourcesEntityEnum } from '@/utils/enums';

const useDeliverySwitch = () => {
  const { type: switchTypeEntity, handleSwitch: handleSwitchEntity } =
    useSwitch([
      {
        label: 'Материалы',
        value: RecourcesEntityEnum.material
      },
      {
        label: 'Инструмент',
        value: RecourcesEntityEnum.instrument
      },
      {
        label: 'Оборудование',
        value: RecourcesEntityEnum.equipment
      },
      {
        label: 'Техника и инвентарь',
        value: RecourcesEntityEnum.inventary
      }
    ]);

  const { type: switchMaterialType, handleSwitch: handleSwitchMaterial } =
    useSwitch([
      {
        label: 'Все',
        value: 'all'
      },
      {
        label: 'Материалы для деталей',
        value: 'forDetal'
      },
      {
        label: 'Покупные детали',
        value: 'buying'
      },
      {
        label: 'Расходные материалы',
        value: 'consumables'
      }
    ]);

  const { type: switchInstrumentType, handleSwitch: handleSwitchInstrument } =
    useSwitch([
      {
        label: 'Все',
        value: 'all'
      },
      {
        label: 'Материалы для деталей',
        value: 'forDetal'
      },
      {
        label: 'Покупные детали',
        value: 'buying'
      },
      {
        label: 'Расходные материалы',
        value: 'consumables'
      }
    ]);

  return {
    switchInstrumentType,
    switchMaterialType,
    switchTypeEntity,
    handleSwitchEntity,
    handleSwitchInstrument,
    handleSwitchMaterial
  };
};

export default useDeliverySwitch;
