import useDeliverySwitch from '@/extensions/delivery/use-delivery-switch';

const useProviderOrderSupplyTable = () => {
  const {
    handleSwitchEntity,
    handleSwitchInstrument,
    handleSwitchMaterial,
    switchInstrumentType,
    switchMaterialType,
    switchTypeEntity
  } = useDeliverySwitch();

  return {
    switchInstrumentType,
    switchMaterialType,
    switchTypeEntity,
    handleSwitchEntity,
    handleSwitchInstrument,
    handleSwitchMaterial
  };
};

export default useProviderOrderSupplyTable;
