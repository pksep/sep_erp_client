import { compareMaterialPurchaseSuppliers } from '@/api/material-purchase-requests';
import type { IMaterialPurchaseSupplier } from '@/api/interface/material-purchase-request.interface';
import type { IDeliveryItem } from '@/components/Delivery/interface';
import type {
  ISupplierOrderCompany,
  ISupplierOrderGroup
} from '../interfaces/supplier-order-distribution';
import { computed, reactive, ref, shallowRef, watch } from 'vue';

/** Собирает черновики заказов поверх одного списка выбранных материалов. */
export function useSupplierOrderDistribution(
  isEnabled: () => boolean,
  getItems: () => IDeliveryItem[],
  getAccount: () => string,
  getNds: () => number,
  getSupplierItemSum: (item: IDeliveryItem, unitPrice?: number) => number
) {
  const loading = ref(false);
  const error = ref(false);
  const reload = ref(0);
  const assignments = reactive(new Map<number, ISupplierOrderCompany>());
  const extraCompanies = reactive(new Map<number, ISupplierOrderCompany>());
  const accounts = reactive(new Map<number, string>());
  const taxes = reactive(new Map<number, number>());
  const offersByMaterial = shallowRef(
    new Map<number, IMaterialPurchaseSupplier[]>()
  );

  const materialIds = computed(() =>
    isEnabled()
      ? getItems()
          .map(item => item.entityId)
          .join(',')
      : ''
  );
  const unassignedItems = computed(() =>
    getItems().filter(item => !assignments.has(item.entityId))
  );
  const companies = computed(() => {
    const entries = new Map(extraCompanies);

    for (const offers of offersByMaterial.value.values()) {
      for (const offer of offers) {
        entries.set(offer.companyId, {
          id: offer.companyId,
          name: offer.companyName
        });
      }
    }

    return [...entries.values()].sort((a, b) =>
      a.name.localeCompare(b.name, 'ru')
    );
  });
  const groups = computed<ISupplierOrderGroup[]>(() => {
    const byCompany = new Map<number, IDeliveryItem[]>();

    for (const item of getItems()) {
      const company = assignments.get(item.entityId);
      if (!company) continue;

      const groupItems = byCompany.get(company.id) ?? [];
      groupItems.push(item);
      byCompany.set(company.id, groupItems);
    }

    return companies.value.map(company => ({
      company,
      items: byCompany.get(company.id) ?? [],
      numberAccount: accounts.get(company.id) ?? getAccount(),
      nds: taxes.get(company.id) ?? getNds(),
      getItemSum: item =>
        getSupplierItemSum(
          item,
          offersByMaterial.value
            .get(item.entityId)
            ?.find(offer => offer.companyId === company.id)?.unitPrice ??
            undefined
        )
    }));
  });

  watch([materialIds, reload], async ([ids], _, onCleanup) => {
    loading.value = Boolean(ids);
    error.value = false;
    if (!ids) {
      offersByMaterial.value = new Map();
      return;
    }

    let active = true;
    onCleanup(() => {
      active = false;
    });

    // У сравнения поставщиков есть предел на число материалов в запросе.
    const materials = ids.split(',').map(Number);
    const offers = new Map<number, IMaterialPurchaseSupplier[]>();
    try {
      for (let offset = 0; active && offset < materials.length; offset += 200) {
        const comparison = await compareMaterialPurchaseSuppliers(
          materials.slice(offset, offset + 200)
        );
        for (const offer of comparison.suppliers) {
          const materialOffers = offers.get(offer.materialId) ?? [];
          materialOffers.push(offer);
          offers.set(offer.materialId, materialOffers);
        }
      }
      if (active) offersByMaterial.value = offers;
    } catch {
      if (active) error.value = true;
    } finally {
      if (active) loading.value = false;
    }
  });

  /** Переносит существующую позицию со всеми заполненными полями. */
  function assign(materialId: number, company: ISupplierOrderCompany): void {
    extraCompanies.set(company.id, company);
    assignments.set(materialId, company);
  }

  /** Начинает новый черновик с пустыми назначениями и реквизитами. */
  function reset(): void {
    assignments.clear();
    extraCompanies.clear();
    accounts.clear();
    taxes.clear();
    offersByMaterial.value = new Map();
  }

  return {
    loading,
    error,
    reload,
    unassignedItems,
    groups,
    offersByMaterial,
    assignments,
    accounts,
    taxes,
    assign,
    reset
  };
}
