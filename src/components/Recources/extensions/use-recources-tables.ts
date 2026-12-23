import useRecourcesEntityTable from '@/components/Recources/extensions/use-recources-entity-table';
import useRecourcesSubtypeTable from '@/components/Recources/extensions/use-recources-subtype-table';
import useRecourcesTypeTable from '@/components/Recources/extensions/use-recources-type-table';
import { ISwitchEmitItem, ISwtichItem } from '@/extensions/interface/interface';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import {
  EnumEntityDeliveryItem,
  InstansMaterial,
  InstansTypeInstrument
} from '@pksep/zod-shared';
import { computed, reactive, watch } from 'vue';
import type { IMaterialCatalogCountFilters } from '@/api/interface/material.interface';

/**
 * Composible фунция для подгрузки таблиц ресурсов
 * @param options
 * @param isLoadEntity флаг нужно ли подгружать данные сущностей
 * @returns
 */
const useRecourcesTables = (
  options?: IExtenstionOptions & {
    switches?: () => EnumEntityDeliveryItem[] | undefined;
    filters?: {
      selectedTypeId?: number;
      excludedMaterialIds?: () => number[] | undefined;
    };
  },
  isLoadEntity: boolean = true
) => {
  const defaultSwitches: ISwtichItem<EnumEntityDeliveryItem>[] = [
    {
      label: 'Материалы',
      value: EnumEntityDeliveryItem.material
    },
    {
      label: 'Инструмент',
      value: EnumEntityDeliveryItem.instrument
    },
    {
      label: 'Оборудование',
      value: EnumEntityDeliveryItem.equipment
    },
    {
      label: 'Техника и инвентарь',
      value: EnumEntityDeliveryItem.inventary
    }
  ];

  const optionsSwitches = computed(() => {
    const switches = options?.switches?.();
    return switches
      ? switches.flatMap(value =>
          defaultSwitches.filter(item => item.value === value)
        )
      : defaultSwitches;
  });
  const switchTypesEntity = computed(() =>
    optionsSwitches.value.map(item => item.label)
  );

  const state = reactive<{
    type: EnumEntityDeliveryItem;
    materialType: InstansMaterial;
    instumentType: InstansTypeInstrument;
    showDeficitOnly: boolean;
  }>({
    type: optionsSwitches.value[0]?.value ?? EnumEntityDeliveryItem.material,
    materialType: InstansMaterial.all,
    instumentType: InstansTypeInstrument.all,
    showDeficitOnly: false
  });

  const {
    state: stateEntity,
    callPagination: callPaginationEntity,
    unmountSearch: unmountSearchEntity,
    fetchRecourceEntity
  } = useRecourcesEntityTable(
    {
      type: () => state.type,
      instance: () =>
        state.type === EnumEntityDeliveryItem.material
          ? state.materialType
          : state.instumentType,
      showDeficitOnly: () => state.showDeficitOnly,
      excludedMaterialIds: options?.filters?.excludedMaterialIds
    },
    options,
    isLoadEntity
  );

  const materialCounts = computed<IMaterialCatalogCountFilters | undefined>(
    () =>
      state.type === EnumEntityDeliveryItem.material
        ? {
            includeMaterialCounts: true,
            materialSearchString: stateEntity.searchString,
            excludedMaterialIds: options?.filters?.excludedMaterialIds?.()
          }
        : undefined
  );

  const {
    state: stateType,
    switchMaterialTypes,
    switchInstrumentTypes,
    handleSwitchMaterial,
    handleSwitchInstrument,
    fetchRecourceType,
    callPagination: callPaginationType,
    unmountSearch: unmountSearchType
  } = useRecourcesTypeTable(
    {
      type: () => state.type,
      materialCounts,
      instance: () => {
        if (state.type === EnumEntityDeliveryItem.material) {
          return state.materialType;
        } else {
          return state.instumentType;
        }
      }
    },
    options
  );

  const {
    state: stateSubtype,
    fetchRecourceSubtype,
    callPagination: callPaginationSubtype,
    unmountSearch: unmountSearchSubtype
  } = useRecourcesSubtypeTable(
    {
      type: () => state.type,
      materialCounts,
      instance: () => {
        if (state.type === EnumEntityDeliveryItem.material) {
          return state.materialType;
        } else {
          return state.instumentType;
        }
      },
      selectedTypeId: options?.filters?.selectedTypeId
    },
    options
  );

  const fetchTypeItems = async (): Promise<void> => {
    await fetchRecourceType();
  };

  const fetchSubtypeItems = async (): Promise<void> => {
    await fetchRecourceSubtype();
  };

  const selectedEntityLabel = computed(
    () => optionsSwitches.value.find(item => item.value === state.type)?.label
  );

  /** Сбрасывает фильтры другого типа только при смене категории каталога. */
  function changeEntityType(newType: EnumEntityDeliveryItem): void {
    if (state.type === newType) return;

    state.instumentType = InstansTypeInstrument.all;
    state.materialType = InstansMaterial.all;
    stateEntity.selectedId = null;
    state.type = newType;
  }

  watch(optionsSwitches, switches => {
    if (!switches.some(item => item.value === state.type)) {
      changeEntityType(switches[0]?.value ?? EnumEntityDeliveryItem.material);
    }
  });

  /**
   * Обрабатывает изменения типа сущности в switch
   * @param item
   */
  const unmountSwitchEntity = (
    item: ISwitchEmitItem<EnumEntityDeliveryItem>
  ): EnumEntityDeliveryItem => {
    const newType = optionsSwitches.value.find(
      option => option.label === item.value
    )?.value;
    if (newType !== undefined) changeEntityType(newType);

    return state.type;
  };

  /**
   * Обрабатывает изменения типа материала в switch
   * @param item
   */
  const unmountSwitchMaterial = (
    item: ISwitchEmitItem<InstansMaterial>
  ): InstansMaterial => {
    const newInstance = handleSwitchMaterial(item);
    state.materialType = newInstance;

    return newInstance;
  };

  /**
   * Обрабатывает изменения типа инструмента в switch
   * @param item
   */
  const unmountSwitchInstrument = (
    item: ISwitchEmitItem<InstansTypeInstrument>
  ): InstansTypeInstrument => {
    const newInstance = handleSwitchInstrument(item);
    state.instumentType = handleSwitchInstrument(item);

    return newInstance;
  };

  return {
    state,
    stateType,
    stateSubtype,
    stateEntity,
    switchInstrumentTypes,
    switchMaterialTypes,
    switchTypesEntity,
    selectedEntityLabel,
    unmountSwitchEntity,
    unmountSwitchMaterial,
    unmountSwitchInstrument,
    unmountSearchType,
    unmountSearchSubtype,
    unmountSearchEntity,
    fetchTypeItems,
    fetchSubtypeItems,
    fetchRecourceEntity,
    callPaginationSubtype,
    callPaginationType,
    callPaginationEntity
  };
};

export default useRecourcesTables;
