<template>
  <section class="accessory" :data-testid="props.dataTestid">
    <h3
      class="accessory__headings"
      data-tour-id="Accessory-Heading"
      :data-testid="`${props.dataTestid}-Title`"
    >
      Принадлежность
    </h3>

    <template
      v-for="(accessory, inx) of state.infoAccessories"
      :key="accessory.name"
    >
      <YAccordion
        v-if="accessory.entries?.length"
        :data-testid="`${props.dataTestid}-Accordion${inx}`"
        @toggle="updateGroupTourTarget"
      >
        <template v-slot:summary>
          {{ accessory.name }} ({{ accessory.entries?.length }})
        </template>
        <div
          class="accessory__tables"
          :data-testid="`${props.dataTestid}-Accordion${inx}-TableWrapper`"
        >
          <YTable
            class="table-yui-kit"
            :data-testid="`${props.dataTestid}-Accordion${inx}-Table`"
          >
            <template #head>
              <YHeadTableRow
                class="table-yui-kit__tr"
                :data-testid="`${props.dataTestid}-Thead-TableRow`"
              >
                <YTableTh
                  class="table-yui-kit__th table-yui-kit__th-number"
                  data-tour-id="Accessory-Column-Number"
                  :data-testid="`${props.dataTestid}-Thead-Number`"
                >
                  №
                </YTableTh>
                <template
                  v-for="(column, inx) of accessory.tableColumns"
                  :key="column.title"
                >
                  <YTableTh
                    v-if="column.title !== '№'"
                    class="table-yui-kit__th"
                    :data-testid="`${props.dataTestid}-Thead-Cell${inx}`"
                    :data-tour-id="`Accessory-Column-${column.data}`"
                  >
                    {{ column.title }}
                  </YTableTh>
                </template>
              </YHeadTableRow>
            </template>

            <template #body>
              <YTableRow
                v-for="(product, index) in accessory.entries"
                :key="product.id"
                v-permission-disabled="
                  getCatalogEntityViewPermission(accessory.entityType)
                "
                class="table-yui-kit__tr"
                :data-testid="`${props.dataTestid}-Tbody-TableRow`"
                @click="
                  e =>
                    accessory.hasOwnProperty('clickFn')
                      ? accessory.clickFn(e, product)
                      : null
                "
              >
                <YTableTd
                  class="table-yui-kit__td center"
                  :data-testid="`${props.dataTestid}-Tbody-Number`"
                >
                  {{ +index + 1 }}
                </YTableTd>
                <template
                  v-for="(column, i) in accessory.tableColumns"
                  :key="column.title"
                >
                  <YTableTd
                    v-if="column.data != 'date_shipments'"
                    class="table-yui-kit__td"
                    :data-testid="`${props.dataTestid}-Tbody-Cell${index}`"
                  >
                    <TableNameCell
                      :attention="
                        i === accessory.tableColumns.length - 1 &&
                        product?.attention
                      "
                      :description="product?.description"
                      :discontinued="
                        i === accessory.tableColumns.length - 1 &&
                        product.discontinued
                      "
                      :is-link="false"
                    >
                      {{ product[column.data] }}
                    </TableNameCell>
                  </YTableTd>
                  <YTableTd
                    v-else
                    class="table-yui-kit__td"
                    :data-testid="`${props.dataTestid}-Tbody-Cell${index}`"
                  >
                    {{ getLocalDate(product[column.data], '-') }}
                  </YTableTd>
                </template>
              </YTableRow>
            </template>
          </YTable>
        </div>
      </YAccordion>
    </template>
  </section>
  <ModalDetal
    :id="state.parametrs.detal"
    :data-testid="`${props.dataTestid}-ModalDetal`"
    :open="state.show.detal"
    @unmount-close="closeModal(ActionEntityTypes.detal)"
  />
  <ModalEquipment
    :id="state.parametrs.equipment"
    :data-testid="`${props.dataTestid}-ModalEquipment`"
    :open="state.show.equipment"
    @unmount-close="closeModal(ActionEntityTypes.equipment)"
  />
  <ModalCompany
    :id="state.parametrs.company"
    :data-testid="`${props.dataTestid}-ModalProvider`"
    :open="state.show.company"
    @close="closeModal(ActionEntityTypes.company)"
  />
  <ModalCbed
    :id="state.parametrs.cbed"
    :data-testid="`${props.dataTestid}-ModalCbed`"
    :open="state.show.cbed"
    @unmount-close="closeModal(ActionEntityTypes.cbed)"
  />
  <ModalProduct
    :id="state.parametrs.product"
    :data-testid="`${props.dataTestid}-ModalProduct`"
    :open="state.show.product"
    @unmount-close="closeModal(ActionEntityTypes.product)"
  />
  <ModalMaterialInformation
    :id="state.parametrs.material"
    :data-testid="`${props.dataTestid}-ModalMaterial`"
    :open="state.show.material"
    @unmount-close="closeModal(ActionEntityTypes.material)"
  />
  <ModalInstrumentInformation
    :id="state.parametrs.instrument"
    :data-testid="`${props.dataTestid}-ModalEquipment`"
    :open="state.show.instrument"
    @unmount-close="closeModal(ActionEntityTypes.instrument)"
  />
  <ModalInventaryInformation
    :id="state.parametrs.inventary"
    :data-testid="`${props.dataTestid}-ModalEquipment`"
    :open="state.show.inventary"
    @unmount-close="closeModal(ActionEntityTypes.inventary)"
  />
</template>

<script setup lang="ts">
import { defineAsyncComponent, onMounted, reactive, watch } from 'vue';
import {
  ActionEntityTypes,
  eSelectSpan,
  ModelCbed,
  ModelDetal,
  ModelEquipment,
  ModelInstrument,
  ModelInventary,
  ModelMaterial,
  ModelProduct,
  type ModelCompany
} from '@pksep/zod-shared';
import useSpecification from '@/api/specification';
import { useAccessories } from '@/extensions/items/use-info-accessories';
import type { IAccessoryProps } from './interface/interface';
import { getLocalDate } from '@/utils/date/date-to-locale';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalEquipment = defineAsyncComponent(
  () => import('@/components/Equipment/ModalInformation.vue')
);
const ModalCompany = defineAsyncComponent(
  () => import('@/components/Company/ModalCompany.vue')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalMaterialInformation = defineAsyncComponent(
  () => import('@/components/Materials/ModalMaterialInformation.vue')
);
const ModalInstrumentInformation = defineAsyncComponent(
  () => import('@/components/Instrument/ModalInstrumentInformation.vue')
);
const ModalInventaryInformation = defineAsyncComponent(
  () => import('@/components/Inventary/ModalInformation.vue')
);

const { fetchGetAttributesFromIds } = useSpecification();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

const props = withDefaults(defineProps<IAccessoryProps>(), {
  dataTestid: 'Accessory'
});

/** Добавляет группу в тур, когда её таблица видна. */
const updateGroupTourTarget = (event: Event): void => {
  const group = event.currentTarget;
  if (!(group instanceof HTMLDetailsElement)) return;

  // Закрытая группа остаётся в DOM, поэтому убираем её из целей тура.
  if (group.open) group.dataset.tourId = 'Accessory-OpenGroup';
  else group.removeAttribute('data-tour-id');
};

const state = reactive({
  tr: null,
  parametrs: {
    detal: null,
    product: null,
    cbed: null,
    equipment: null,
    instrument: null,
    company: null,
    material: null,
    inventary: null
  },
  show: {
    inventary: false,
    instrument: false,
    equipment: false,
    detal: false,
    material: false,
    cbed: false,
    product: false,
    company: false,
    provider: false
  },
  isShowCbedModal: false,
  isShowProductModal: false,
  infoAccessories: useAccessories({
    entries: props.items,
    functions: {
      products: (e, product) => setProducts(product, e),
      cbeds: (e, cbed) => setCbeds(cbed, e),
      equipments: (e, equipment) => setEq(equipment, e),
      providers: (e, provider) => setProvider(e, provider),
      materials: (e, material) => setMaterial(material, e),
      detals: (e, detal) => setDetals(detal, e),
      instrument: (e, instrument) => setInstrument(instrument, e),
      inventary: (e, inventary) => setInventary(inventary, e),
      tr: e => setTr(e)
    }
  })
});

const setTr = (e: HTMLElement): void => {
  state.tr = eSelectSpan(state.tr, e, 'active');
};

const setDetals = (detal: ModelDetal, e: HTMLElement): void => {
  if (!canViewCatalogEntity(ActionEntityTypes.detal)) return;
  setTr(e);
  state.show.detal = true;
  state.parametrs.detal = detal.id;
};

const setEq = (eq: ModelEquipment, e: HTMLElement): void => {
  if (!canViewCatalogEntity(ActionEntityTypes.equipment)) return;
  setTr(e);
  state.show.equipment = true;
  state.parametrs.equipment = eq.id;
};

const setProvider = (e: HTMLElement, company: ModelCompany): void => {
  if (!canViewCatalogEntity(ActionEntityTypes.company)) return;
  setTr(e);
  state.show.company = true;
  state.parametrs.company = company.id;
};

const setProducts = (product: ModelProduct, e: HTMLElement): void => {
  if (!canViewCatalogEntity(ActionEntityTypes.product)) return;
  setTr(e);
  state.show.product = true;
  state.parametrs.product = product.id;
};

const setCbeds = (cbed: ModelCbed, e: HTMLElement): void => {
  if (!canViewCatalogEntity(ActionEntityTypes.cbed)) return;
  setTr(e);
  state.show.cbed = true;
  state.parametrs.cbed = cbed.id;
};

const setMaterial = (mat: ModelMaterial, e: HTMLElement): void => {
  if (!canViewCatalogEntity(ActionEntityTypes.material)) return;
  setTr(e);
  state.show.material = true;
  state.parametrs.material = mat.id;
};

const setInstrument = (instr: ModelInstrument, e: HTMLElement): void => {
  if (!canViewCatalogEntity(ActionEntityTypes.instrument)) return;
  setTr(e);
  state.show.instrument = true;
  state.parametrs.instrument = instr.id;
};

const setInventary = (inv: ModelInventary, e: HTMLElement): void => {
  if (!canViewCatalogEntity(ActionEntityTypes.inventary)) return;
  setTr(e);
  state.show.inventary = true;
  state.parametrs.inventary = inv.id;
};

watch(
  () => props.items,
  value => {
    state.infoAccessories = useAccessories({
      entries: value,
      functions: {
        products: (e, product) => setProducts(product, e),
        cbeds: (e, cbed) => setCbeds(cbed, e),
        equipments: (e, equipment) => setEq(equipment, e),
        providers: (e, provider) => setProvider(provider, e),
        detals: (e, detal) => setDetals(detal, e),
        materials: (e, material) => setMaterial(material, e),
        instrument: (e, instrument) => setInstrument(instrument, e),
        inventary: (e, inventary) => setInventary(inventary, e),
        tr: e => setTr(e)
      }
    });
  },
  { deep: true }
);

const closeModal = (entityType: ActionEntityTypes): void => {
  state.show[entityType] = false;
  state.parametrs[entityType] = null;
};

onMounted(async () => {
  const cbedIds = state.infoAccessories[1]?.entries?.map(item => item.id) || [];
  const detalIds =
    state.infoAccessories[2]?.entries?.map(item => item.id) || [];
  if (cbedIds.length || detalIds.length) {
    const attributes = await fetchGetAttributesFromIds({
      cbedIds,
      detalIds,
      materialIds: [],
      attributes: [
        'id',
        'discontinued',
        'name',
        'attention',
        'description',
        'designation'
      ]
    });

    if (cbedIds.length) {
      state.infoAccessories[1].entries = attributes.cbeds.slice(0);
    }

    if (detalIds.length) {
      state.infoAccessories[2].entries = attributes.detals.slice(0);
    }
  }
});
</script>

<style scoped>
.accessory {
  display: grid;
  gap: 10px;
}

.accessory__tables {
  overflow: hidden;
  height: auto;
  margin-top: 5px;
  margin-left: 0;
  margin-bottom: 0;
  padding: 0 15px;
  & th {
    width: 100%;
    height: 40px;
  }

  & td {
    height: 40px;
  }
  & .table-yui-kit__th-number {
    width: 50px;
  }
}

.accessory__headings {
  font-size: 20px;
  color: var(--text-primary);
}

table.table-yui-kit {
  --background: white;
  margin: 0;
  border: none;
  table-layout: fixed;
  font-size: 14px;
}
td.table-yui-kit__td:not(:first-child) {
  text-align: left;
}

table.table-yui-kit tr.table-yui-kit__tr {
  &:hover,
  &.active {
    cursor: pointer;

    background-color: var(--table-surface-pressed) !important;
    --background: var(--table-surface-pressed) !important;
  }
}

table.table-yui-kit thead tr.table-yui-kit__tr {
  &:hover,
  &.active {
    background-color: white !important;
  }
}

table.table-yui-kit td.table-yui-kit__td {
}

table.table-yui-kit th.table-yui-kit__th {
  font-size: 14px;
  padding: 11px 8px;
}

.table-yui-kit__td-left {
  text-align: left;
}

button.button-yui-kit {
  font-size: 14px;
  padding: 11.5px 13px;
  gap: 10px;
}
</style>
