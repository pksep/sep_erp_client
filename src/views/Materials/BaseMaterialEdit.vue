<template>
  <Loader v-if="state.loader" />
  <CreatorMaterial
    :is="ActionEntityTypes.material"
    v-else
    ref="materialRef"
    v-model="state.entity"
    data-tour-id="BaseMaterialEdit-Main"
    :action
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создать копирование'} материала`"
    @save="saveMaterial"
    @unmount-support="startThisTour"
  />
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { baseMaterialEditTour } from './base-material-edit.tour';
import { reactive, computed, onMounted, useTemplateRef } from 'vue';
import { onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import { useMaterialStore } from '@/stores/material';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import CreatorMaterial from '@/views/Materials/CreatorMaterial.vue';
import type { IMaterialEditorProvider } from './interfaces/interfaces';
import { showMessage } from '@/utils';
import Loader from '@/UI/Loader.vue';

const route = useRoute();
const router = useRouter();
const materialStore = useMaterialStore();

const state = reactive({
  formData: null,
  isEditTypeSubtype: false,
  attention: false,
  loader: false,
  entity: {
    name: '',
    deliveryTime: 0,
    costPrice: 0,
    mountUsed: '',
    min_remaining: '',
    description: '',
    id: null,
    documents: [],
    attention: false,
    responsible: null,
    rootParentId: 0,
    parentId: 0,
    providers: [] as IMaterialEditorProvider[],
    unitsMeasurement: [],
    characteristics: null,
    accessory: {},
    typeMaterial: null
  },
  getOneMaterial: computed(() => materialStore.getOneMaterial)
});

const action = computed<ActionsEnum>(() => {
  if (route.name === 'material-add') {
    return ActionsEnum.create;
  }

  if (route.params.copy === 'false') {
    return ActionsEnum.update;
  } else {
    return ActionsEnum.copy;
  }
});

const materialRef = useTemplateRef('materialRef');

/** Подтверждает сохранённые цены после успешной записи материала. */
const saveMaterial = async (
  formData: FormData,
  confirmCompanyPrices: () => void
): Promise<void> => {
  try {
    const res = await materialStore.createNewMaterial(formData);
    if (res) {
      if (route.params.copy === 'false') {
        confirmCompanyPrices();
        showMessage('', `Материал успешно обновлен`, 's');
        materialRef.value?.init();
      } else {
        showMessage('', `Материал успешно создан`, 's');

        setTimeout(() => {
          router.push({
            name: 'material-edit',
            params: {
              copy: 'false',
              id: res.id
            }
          });
        }, 1000);
      }
    }
  } catch (error) {
    showMessage(
      '',
      error instanceof Error
        ? error.message
        : 'Произошла ошибка при сохранении материала',
      'e'
    );
  }
};

const exit = () => router.back();

const checkedUpdate = async (id: number) => {
  state.loader = true;
  state.isEditTypeSubtype = false;
  const material = await materialStore.fetchGetOneMaterial({
    id: id,
    light: true
  });
  state.loader = false;
  if (!material) return exit();

  state.loader = true;
  const includes = await materialStore.getIncludeForMaterial({
    id: material.id,
    includes: ['documents', 'companies', 'detals', 'cbeds', 'products']
  });
  state.loader = false;

  state.entity.id = state.getOneMaterial.id;
  state.entity.name = state.getOneMaterial.name;
  state.entity.description = state.getOneMaterial.description;
  state.entity.parentId = state.getOneMaterial.subtypeMaterial.id;
  state.entity.rootParentId = state.getOneMaterial.typeMaterial.id;
  state.entity.deliveryTime = state.getOneMaterial.deliveryTime;
  state.entity.costPrice = material.costPrice ?? 0;
  state.entity.attention = state.getOneMaterial.attention;
  state.entity.unitsMeasurement = state.getOneMaterial.units_measurement;
  state.entity.characteristics = state.getOneMaterial.characteristics;
  state.entity.typeMaterial = state.getOneMaterial.typeMaterial;

  state.entity.documents = includes.documents;
  state.entity.providers = (includes.companies ?? []).map(company => {
    // У старых связей цена наследуется от материала.
    const unitPrice = company.CompaniesMaterials?.unitPrice ?? undefined;

    return { ...company, unitPrice, savedUnitPrice: unitPrice };
  });
  state.entity.accessory = {
    buyers: includes.companies,
    detals: includes.detals,
    cbeds: includes.cbeds,
    products: includes.products
  };
};
/**
 * Показываем характеристику по ключу
 */

const getMaterial = async (id: number): Promise<void> => {
  const res = await materialStore.fetchGetOneMaterial({
    id,
    light: true
  });

  if (!res) {
    router.push({ name: 'not-found' });
    return;
  }

  await checkedUpdate(id);
};
onMounted(async () => {
  // Доступ к странице определяется правом просмотра в meta маршрута.
  // Право изменения отдельно управляет кнопкой сохранения в редакторе.
  if (!route.params?.id) return router.back();

  state.loader = true;
  await getMaterial(Number(route.params?.id));
  state.loader = false;
});

onBeforeRouteUpdate(async to => {
  await getMaterial(Number(to.params?.id));
});

const { startThisTour } = useTour(
  'base-material-edit-tour',
  baseMaterialEditTour
);
</script>
