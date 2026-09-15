<template>
  <div
    :class="`archive-table archive-table__${props.data?.type}`"
    :data-testid="`${props.dataTestid}`"
  >
    <div
      class="archive-table__data-items"
      :data-testid="`${props.dataTestid}-Count`"
      :data-tour-id="props.dataTourId ? `${props.dataTourId}-Count` : undefined"
    >
      <span> Кол-во: </span>
      <span class="data-items__count"> {{ state.count }} </span>
    </div>
    <UniTable
      class="archive-table__table"
      translation-prefix="archiveTable"
      :data="{
        ...state,
        searchString: props.searchValue || '',
        type: props?.data?.type,
        placeholder: props?.data?.placeholder
      }"
      :is-error-fetch="props.isErrorFetch"
      :is-loading="props.isLoading"
      :link-cell-labels="linkCellLabels"
      :data-tour-id="props.dataTourId"
      @unmount-click="handleClickRow"
      @unmount-refresh="unmountRefreshTable"
      @unmount-scroll="unmountScroll"
      @unmount-search="unmountSearch"
    />
    <Teleport to="body">
      <template v-if="props.data?.type === ActionEntityTypes.detal">
        <ModalDetal
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalDetal`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.product">
        <ModalProduct
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalProduct`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.cbed">
        <ModalCbed
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalCbed`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.material">
        <ModalMaterialInformation
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalMaterial`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.equipment">
        <ModalEquipmentInformation
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalEquipment`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.inventary">
        <ModalInventaryInformation
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalInventary`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.document">
        <ModalOpenFile
          :data-testid="`${props.dataTestid}-ModalOpenFile`"
          :open="state.open"
          :parametrs="state.parameter"
          @unmount-close="closeModal"
        />
      </template>
    </Teleport>
  </div>
</template>
<script setup lang="ts" generic="T">
import {  onUnmounted,  watch,  onMounted,  defineAsyncComponent,  computed} from 'vue';import { useArchiveTable } from './extenstions/use-archive-folder';import type {  IArchiveTableProps,  IArchiveTableEmits} from './interfaces/interfaces';import { ActionEntityTypes } from '@pksep/zod-shared';import UniTable from '@/UI/UniTable.vue';const ModalProduct = defineAsyncComponent(  () => import('@/components/BaseProduct/ModalProduct.vue'));const ModalDetal = defineAsyncComponent(  () => import('@/components/BaseDetal/ModalDetal.vue'));const ModalCbed = defineAsyncComponent(  () => import('@/components/CbEd/ModalCbed.vue'));const ModalMaterialInformation = defineAsyncComponent(  () => import('@/components/Materials/ModalMaterialInformation.vue'));const ModalEquipmentInformation = defineAsyncComponent(  () => import('@/components/Equipment/ModalInformation.vue'));const ModalInventaryInformation = defineAsyncComponent(  () => import('@/components/Inventary/ModalInformation.vue'));const ModalOpenFile = defineAsyncComponent(  () => import('@/components/FileBase/ModalOpenFile.vue'));const props = withDefaults(defineProps<IArchiveTableProps<T>>(), {  dataTestid: `TableArchive`,  isErrorFetch: false,  isLoading: false});const { state, closeModal, processTableData, openModal } = useArchiveTable({  filters: {    searchString: props.searchValue  }});const emits = defineEmits<IArchiveTableEmits>();const typesWithShortInformation = new Set<ActionEntityTypes>([  ActionEntityTypes.product,  ActionEntityTypes.cbed,  ActionEntityTypes.detal,  ActionEntityTypes.material]);const linkCellLabels = computed(() => {  if (!props.data?.type || !typesWithShortInformation.has(props.data.type)) {    return [];  }  return ['name'];});const clearState = (): void => {  state.parameter = null;  state.body = null;  state.header = null;};const unmountScroll = (event: Event): void => {  emits('unmount-scroll', event);};const unmountSearch = (str: string): void => {  emits('unmount-search', str);};/** * Запрашивает повторную загрузку архива у родительского экрана. */const unmountRefreshTable = (): void => {  // Родитель повторяет запрос для выбранной категории и текущего поиска.  emits('unmount-refresh');};const handleClickRow = (item: { id?: number }): void => {  if (!props.data?.type || !typesWithShortInformation.has(props.data.type)) {    return;  }  if (!item?.id) {    return;  }  openModal({ id: item.id });};watch(  () => props.data,  () => {    clearState();    processTableData(props.data);  });onUnmounted(() => {  clearState();});onMounted(() => {  clearState();  processTableData(props.data);});
</script>
<style scoped>
.archive-table,
.archive-table__table {
  width: 100%;
  min-width: 0;
  max-width: 100%;
}
:deep(.uni-table__table) {
  width: 100%;
  max-width: 100%;
  table-layout: fixed;
}
.archive-table__data-items {
  display: flex;
  background-color: var(--surface-overlay);
}
.archive-table__data-items {
  display: flex;
  background-color: var(--white);
  margin-bottom: 10px;
  border-radius: 5px;
  padding: 10px 15px;
  gap: 10px;
  & .data-items__count {
    color: var(--text-primary);
  }
  & span {
    color: var(--text-secondary);
    font-size: 16px;
  }
}
:deep(.uni-table__wrapper) {
  padding: 15px;
  padding-right: 6px;
  border-radius: 5px;
  display: grid;
  align-content: start;
  justify-items: center;
  height: calc(100vh - 268px);
  gap: 15px;
  color: var(--text-primary);
  background-color: var(--surface-overlay);
}
h3.archive-table__title {
  font-size: 16px;
  color: var(--primary-color);
  font-weight: bold;
  margin: 0;
}
:deep(.uni-table__th.table-th) {
  line-height: 100%;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 8px;
}
</style>
<template>
  <div
    :class="`archive-table archive-table__${props.data?.type}`"
    :data-testid="`${props.dataTestid}`"
  >
    <div
      class="archive-table__data-items"
      :data-testid="`${props.dataTestid}-Count`"
    >
      <span> Кол-во: </span>
      <span class="data-items__count"> {{ state.count }} </span>
    </div>
    <UniTable
      class="archive-table__table"
      translation-prefix="archiveTable"
      :data="{
        ...state,
        searchString: props.searchValue || '',
        type: props?.data?.type,
        placeholder: props?.data?.placeholder
      }"
      :is-error-fetch="props.isErrorFetch"
      :is-loading="props.isLoading"
      :link-cell-labels="linkCellLabels"
      :link-permission="getCatalogEntityViewPermission(props.data?.type)"
      @unmount-click="handleClickRow"
      @unmount-refresh="unmountRefreshTable"
      @unmount-scroll="unmountScroll"
      @unmount-search="unmountSearch"
    />
    <Teleport to="body">
      <template v-if="props.data?.type === ActionEntityTypes.detal">
        <ModalDetal
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalDetal`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.product">
        <ModalProduct
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalProduct`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.cbed">
        <ModalCbed
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalCbed`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.material">
        <ModalMaterialInformation
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalMaterial`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.equipment">
        <ModalEquipmentInformation
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalEquipment`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.inventary">
        <ModalInventaryInformation
          :id="state.parameter"
          :data-testid="`${props.dataTestid}-ModalInventary`"
          :open="state.open"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data?.type === ActionEntityTypes.document">
        <ModalOpenFile
          :data-testid="`${props.dataTestid}-ModalOpenFile`"
          :open="state.open"
          :parametrs="state.parameter"
          @unmount-close="closeModal"
        />
      </template>
    </Teleport>
  </div>
</template>
<script setup lang="ts" generic="T">
import {  onUnmounted,  watch,  onMounted,  defineAsyncComponent,  computed} from 'vue';import { useArchiveTable } from './extenstions/use-archive-folder';import type {  IArchiveTableProps,  IArchiveTableEmits} from './interfaces/interfaces';import { ActionEntityTypes } from '@pksep/zod-shared';import UniTable from '@/UI/UniTable.vue';import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';const ModalProduct = defineAsyncComponent(  () => import('@/components/BaseProduct/ModalProduct.vue'));const ModalDetal = defineAsyncComponent(  () => import('@/components/BaseDetal/ModalDetal.vue'));const ModalCbed = defineAsyncComponent(  () => import('@/components/CbEd/ModalCbed.vue'));const ModalMaterialInformation = defineAsyncComponent(  () => import('@/components/Materials/ModalMaterialInformation.vue'));const ModalEquipmentInformation = defineAsyncComponent(  () => import('@/components/Equipment/ModalInformation.vue'));const ModalInventaryInformation = defineAsyncComponent(  () => import('@/components/Inventary/ModalInformation.vue'));const ModalOpenFile = defineAsyncComponent(  () => import('@/components/FileBase/ModalOpenFile.vue'));const props = withDefaults(defineProps<IArchiveTableProps<T>>(), {  dataTestid: `TableArchive`,  isErrorFetch: false,  isLoading: false});const { canViewCatalogEntity, getCatalogEntityViewPermission } =  useCatalogEntityPermissions();const { state, closeModal, processTableData, openModal } = useArchiveTable({  filters: {    searchString: props.searchValue  }});const emits = defineEmits<IArchiveTableEmits>();const typesWithShortInformation = new Set<ActionEntityTypes>([  ActionEntityTypes.product,  ActionEntityTypes.cbed,  ActionEntityTypes.detal,  ActionEntityTypes.material]);const linkCellLabels = computed(() => {  if (!props.data?.type || !typesWithShortInformation.has(props.data.type)) {    return [];  }  return ['name'];});const clearState = (): void => {  state.parameter = null;  state.body = null;  state.header = null;};const unmountScroll = (event: Event): void => {  emits('unmount-scroll', event);};const unmountSearch = (str: string): void => {  emits('unmount-search', str);};/** * Запрашивает повторную загрузку архива у родительского экрана. */const unmountRefreshTable = (): void => {  // Родитель повторяет запрос для выбранной категории и текущего поиска.  emits('unmount-refresh');};const handleClickRow = (item: { id?: number }): void => {  if (!props.data?.type || !typesWithShortInformation.has(props.data.type)) {    return;  }  if (!item?.id) {    return;  }  if (!canViewCatalogEntity(props.data.type)) return;  openModal({ id: item.id });};watch(  () => props.data,  () => {    clearState();    processTableData(props.data);  });onUnmounted(() => {  clearState();});onMounted(() => {  clearState();  processTableData(props.data);});
</script>
<style scoped>
.archive-table,
.archive-table__table {
  width: 100%;
  min-width: 0;
  max-width: 100%;
}
:deep(.uni-table__table) {
  width: 100%;
  max-width: 100%;
  table-layout: fixed;
}
.archive-table__data-items {
  display: flex;
  background-color: var(--surface-overlay);
}
.archive-table__data-items {
  display: flex;
  background-color: var(--white);
  margin-bottom: 10px;
  border-radius: 5px;
  padding: 10px 15px;
  gap: 10px;
  & .data-items__count {
    color: var(--text-primary);
  }
  & span {
    color: var(--text-secondary);
    font-size: 16px;
  }
}
:deep(.uni-table__wrapper) {
  padding: 15px;
  padding-right: 6px;
  border-radius: 5px;
  display: grid;
  align-content: start;
  justify-items: center;
  height: calc(100vh - 268px);
  gap: 15px;
  color: var(--text-primary);
  background-color: var(--surface-overlay);
}
h3.archive-table__title {
  font-size: 16px;
  color: var(--primary-color);
  font-weight: bold;
  margin: 0;
}
:deep(.uni-table__th.table-th) {
  line-height: 100%;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 8px;
}
</style>
