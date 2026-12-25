import useDelivery from '@/api/delivery';
import type { TCreateDeliveryPosition } from '@/api/interface/delivery.interface';
import useDeliverChoosedTable from '@/components/Delivery/extensions/use-delivery-choosed-table';
import { IDeliveryItem } from '@/components/Delivery/interface';
import type { IUseDeliverySupplyFormOptions } from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import type { ISupplierOrderGroup } from '@/components/Sclad/OrderSuppliers/interfaces/supplier-order-distribution';
import useCalendar from '@/extensions/use-calendar';
import { useEdizmStore } from '@/stores/edizm';
import { showMessage } from '@/utils';
import { getUTCDate } from '@/utils/date/get-utc-date';
import { isClientError } from '@pksep/reqi';
import {
  calculateByMeasurementRate,
  EnumEntityDeliveryItem,
  ModelCompany,
  ModelDeliveries,
  ModelDocuments
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { computed, onMounted, reactive, ref, shallowRef, watch } from 'vue';

const useDeliverySupplyForm = (options: IUseDeliverySupplyFormOptions = {}) => {
  const edizmStore = useEdizmStore();

  const { allTypeEdizm } = storeToRefs(edizmStore);
  const {
    fetchNewDeliveries,
    fetchNewMaterialDeficitDelivery,
    fetchDeliveryMaterialPrices
  } = useDelivery();
  const { date, handleChange: handleCalendar } = useCalendar({
    defaultDate: new Date()
  });

  const {
    state: stateDilveryTable,
    addDeliveryItem,
    getDeliveryItem,
    deleteDeliveryItem,
    replacementDeliveryItem
  } = useDeliverChoosedTable(date);

  const state = reactive<{
    description: string;
    documents: ModelDocuments[];
    numberAccount: string;
    nds: number;
    company: ModelCompany | null;
  }>({
    description: '',
    documents: [],
    numberAccount: '',
    nds: 20,
    company: null
  });

  const stateErrors = reactive<{
    deliveryItems: string;
    company: string;
    numberAccount: string;
    amounts: string;
  }>({
    company: '',
    deliveryItems: '',
    numberAccount: '',
    amounts: ''
  });

  const priceByMaterial = shallowRef(new Map<number, number>());
  const isLoadingPrices = ref(false);
  const materialIds = computed(() =>
    stateDilveryTable.items
      .filter(
        item =>
          item.type === EnumEntityDeliveryItem.material &&
          (state.company || item.costPrice === undefined)
      )
      .map(item => item.entityId)
      .join(',')
  );

  watch(
    [() => state.company?.id, materialIds],
    async ([companyId, ids], _, onCleanup): Promise<void> => {
      priceByMaterial.value = new Map();
      isLoadingPrices.value = Boolean(ids);
      if (!ids) return;

      let active = true;
      onCleanup(() => {
        active = false;
      });

      try {
        const prices = await fetchDeliveryMaterialPrices(
          companyId,
          ids.split(',').map(Number)
        );
        // Первый ответ может прийти уже после смены поставщика или состава заказа.
        if (active)
          priceByMaterial.value = new Map(
            prices.map(price => [price.materialId, price.unitPrice])
          );
      } catch {
        if (active)
          showMessage('', 'Не удалось загрузить цены материалов', 'w');
      } finally {
        if (active) isLoadingPrices.value = false;
      }
    }
  );

  /** Сумма материала считается по цене за штуку с учётом ЕИ позиции. */
  const getItemSum = (item: IDeliveryItem, supplierPrice?: number): number => {
    if (item.type !== EnumEntityDeliveryItem.material || item.sumOverridden)
      return item.sum;

    const unitPriceCents = Math.round(
      (supplierPrice ??
        priceByMaterial.value.get(item.entityId) ??
        item.costPrice ??
        0) * 100
    );
    const rate = calculateByMeasurementRate(
      item.unitsMeasurement ?? [],
      item.unitId
    );
    const quantityInPieces =
      rate > 0 ? Math.round(Number(item.quantity) / rate) : 0;

    return (unitPriceCents * quantityInPieces) / 100;
  };

  /** Суммирует один заказ и округляет НДС по правилам сервера. */
  const getTotalAmount = (
    items: IDeliveryItem[],
    nds: number,
    getSum: (item: IDeliveryItem) => number
  ): number => {
    const subtotal = items.reduce(
      (cents, item) => cents + BigInt(Math.round(getSum(item) * 100)),
      BigInt(0)
    );
    // НДС округляется от общей суммы, чтобы копейки совпадали с сохранённым итогом.
    const ndsCents =
      (subtotal * BigInt(Math.round(nds * 100)) + BigInt(5000)) / BigInt(10000);

    return Number(subtotal + ndsCents) / 100;
  };

  const totalAmount = computed(() =>
    getTotalAmount(stateDilveryTable.items, state.nds, getItemSum)
  );

  const unmountDescription = (description: string): void => {
    state.description = description;
  };

  const unmountDocuments = (documents: ModelDocuments[]): void => {
    state.documents = documents;
  };

  const unmountChangeProvider = (company: ModelCompany): void => {
    state.company = company;
  };

  /**
   * Обрабатывает очистку поставщика
   */
  const unmountClearProvider = (): void => {
    state.company = null;
  };

  /**
   * Созданает заказ от поставщика
   * @returns
   */
  const createDelivery = async (): Promise<ModelDeliveries | null> => {
    const isCorrect = isCorrectForm();

    // если в форме ошибка, то показываем ее
    if (!isCorrect) {
      showErros();
      return null;
    }

    try {
      const delivery = await submitDelivery(
        buildDeliveryOrder(
          {
            company: state.company,
            items: stateDilveryTable.items,
            numberAccount: state.numberAccount,
            nds: state.nds,
            getItemSum
          },
          options.getMaterialPurchaseRequestIds?.()
        )
      );

      showMessage('', 'Доставка создана', 's');

      return delivery;
    } catch (error) {
      if (isClientError(error)) {
        showMessage('', error.message, 'w');
      }
    }
  };

  /** Снимает значения формы для одного заказа до отправки. */
  const buildDeliveryOrder = (
    group: ISupplierOrderGroup,
    materialPurchaseRequestIds?: number[]
  ): TCreateDeliveryOrder => {
    return {
      materialPurchaseRequestIds,
      count: getTotalAmount(group.items, group.nds, group.getItemSum),
      dateShipments: getUTCDate(date.value).toString(),
      positions: getDeliveryPositions(group.items),
      description: state.description,
      nds: Number(group.nds),
      numberCheck: group.numberAccount,
      companyId: group.company.id,
      documentsIds: state.documents.map(document => document.id)
    };
  };

  /** Отправляет один заказ через обычную форму либо вход из дефицита. */
  const submitDelivery = (
    data: TCreateDeliveryOrder
  ): Promise<ModelDeliveries | null> =>
    options.isMaterialDeficitOrder
      ? fetchNewMaterialDeficitDelivery(data)
      : fetchNewDeliveries(data);

  const getDeliveryPositionEntityFields = (
    item: IDeliveryItem
  ): Pick<
    TCreateDeliveryPosition,
    'materialId' | 'equipmentId' | 'instrumentId' | 'inventaryId'
  > => {
    switch (item.type) {
      case EnumEntityDeliveryItem.material:
        return {
          materialId: item.entityId,
          equipmentId: undefined,
          instrumentId: undefined,
          inventaryId: undefined
        };
      case EnumEntityDeliveryItem.equipment:
        return {
          materialId: undefined,
          equipmentId: item.entityId,
          instrumentId: undefined,
          inventaryId: undefined
        };
      case EnumEntityDeliveryItem.instrument:
        return {
          materialId: undefined,
          equipmentId: undefined,
          instrumentId: item.entityId,
          inventaryId: undefined
        };
      case EnumEntityDeliveryItem.inventary:
        return {
          materialId: undefined,
          equipmentId: undefined,
          instrumentId: undefined,
          inventaryId: item.entityId
        };
      default:
        return {
          materialId: undefined,
          equipmentId: undefined,
          instrumentId: undefined,
          inventaryId: undefined
        };
    }
  };

  const getDeliveryPositions = (
    items: IDeliveryItem[]
  ): TCreateDeliveryPosition[] =>
    items.map<TCreateDeliveryPosition>(item => {
      const unitMeasurementId = item.unitId || 1;

      return {
        ...getDeliveryPositionEntityFields(item),
        description: item.description,
        entityType: item.type,
        plannedDeliveryDate: item.plannedDeliveryDate
          ? new Date(getUTCDate(item.plannedDeliveryDate)).toISOString()
          : undefined,
        orderedQuantity: Number(item.quantity),
        // Сервер получает ручную сумму или рассчитывает позицию по актуальной цене.
        totalAmount:
          item.type === EnumEntityDeliveryItem.material && !item.sumOverridden
            ? undefined
            : item.sum,
        unitMeasurementId
      };
    });

  /**
   * Проверяет на корректность данных в форме
   * @returns
   */
  const isCorrectForm = (): boolean => {
    // очищаем ошибки, если они были
    clearErrors();
    let isCorrect = true;

    // создаем массив функций проверок
    const checks: (() => boolean)[] = [
      checkProvider,
      checkDeliveryItems,
      checkAccounts,
      checkAmounts
    ];

    // проходимся в массиве по функция и проверяем данные
    for (const check of checks) {
      const isCurrentCheck = check();

      if (isCorrect) isCorrect = isCurrentCheck;
    }

    return isCorrect;
  };

  const checkProvider = (): boolean => {
    if (!state.company) {
      stateErrors.company = 'Необходимо выбрать поставщика';
    }
    return Boolean(state.company);
  };

  const checkDeliveryItems = (): boolean => {
    const countAvailable = stateDilveryTable.items.filter(
      item => item.quantity > 0
    ).length;

    if (countAvailable > 0) return true;

    stateErrors.deliveryItems =
      'Хотя бы у 1 элемента количество должно быть больше 0';
    return false;
  };

  const checkAccounts = (): boolean => {
    if (!state.numberAccount) {
      stateErrors.numberAccount = 'Необходимо ввести номер счета';
    }

    return Boolean(state.numberAccount);
  };

  /** Проверяет денежные поля перед отправкой заказа. */
  const checkAmounts = (): boolean => {
    const values = [
      state.nds,
      ...stateDilveryTable.items.map(item => getItemSum(item))
    ];

    if (
      values.some(
        value =>
          !Number.isFinite(value) ||
          value < 0 ||
          Math.round(value * 100) / 100 !== value
      )
    ) {
      stateErrors.amounts =
        'Сумма и НДС должны быть неотрицательными, с точностью до двух знаков';
    } else if (totalAmount.value > 999_999_999_999.99) {
      stateErrors.amounts = 'Сумма заказа с НДС превышает допустимую';
    }

    return !stateErrors.amounts;
  };

  /**
   * Сбрасывает данные формы
   */
  const resetForm = (): void => {
    state.description = '';
    state.documents = [];
    state.numberAccount = '';
    state.nds = 20;
    state.company = null;
    clearErrors();
  };

  const showErros = (): void => {
    const errorsMessage = Object.values(stateErrors).filter(
      message => message !== ''
    );

    showMessage('', errorsMessage[0], 'w');
  };

  const clearErrors = (): void => {
    stateErrors.deliveryItems = '';
    stateErrors.company = '';
    stateErrors.numberAccount = '';
    stateErrors.amounts = '';
  };

  onMounted(async () => {
    if (allTypeEdizm.value.length === 0) {
      await edizmStore.getAllTypeEdizm();
    }
  });

  return {
    state,
    stateDilveryTable,
    date,
    handleCalendar,
    unmountDescription,
    unmountDocuments,
    unmountClearProvider,
    unmountChangeProvider,
    addDeliveryItem,
    getDeliveryItem,
    deleteDeliveryItem,
    resetForm,
    replacementDeliveryItem,
    createDelivery,
    getItemSum: (item: IDeliveryItem): number => getItemSum(item),
    getSupplierItemSum: getItemSum,
    getTotalAmount,
    buildDeliveryOrder,
    submitDelivery,
    isLoadingPrices,
    totalAmount
  };
};

export default useDeliverySupplyForm;
