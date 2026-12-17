<template>
  <Loader v-if="state.loader" />
  <CreatorEquipment
    :is="ActionEntityTypes.equipment"
    v-else
    v-model="state.entity"
    data-tour-id="BaseEquipmentEdit-Main"
    route-name="equipment-edit"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создать копирование'} оборудования`"
    @save="saveEquipment"
    @unmount-support="startThisTour"
  />
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { baseEquipmentEditTour } from './base-equipment-edit.tour';
import { computed, onMounted, reactive } from 'vue';
import { useRouter, useRoute, onBeforeRouteUpdate } from 'vue-router';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import { showMessage } from '@/utils';
import CreatorEquipment from '@/views/Equipment/CreatorEquipment.vue';
import { useEquipmentStore } from '@/stores/equipment';
import Loader from '@/UI/Loader.vue';
import { EquipmentPreviewKindSchema } from '@pksep/zod-shared/dist/equipment/schemas/equipment-preview.schema';
import type { EquipmentPreviewKind } from '@pksep/zod-shared/dist/equipment/schemas/equipment-preview.schema';

const route = useRoute();
const router = useRouter();
const equipmentStore = useEquipmentStore();
const state = reactive({
  formData: null,
  itemFiles: null,
  showProvider: false,
  entity: {
    name: '',
    previewKind: 'generic' as EquipmentPreviewKind | null,
    deliveryTime: '',
    invNymber: '',
    min_remaining: '',
    description: '',
    id: null,
    documents: [],
    attention: false,
    isCnc: false,
    responsible: null,
    rootParentId: 0,
    parentId: 0,
    providers: [],
    nameInstrument: [],
    rootParent: null,
    parent: null,
    typeOperationId: null,
    typeOperations: []
  },
  loader: false,
  getOneNameEquipment: computed(() => equipmentStore.equipment)
});

const saveEquipment = async (formData: FormData): Promise<void> => {
  if (route.params.copy === 'false') {
    await equipmentStore.updateEquipment(formData);
    showMessage('', `Оборудование успешно обновлено`, 's');
  } else {
    const res = await equipmentStore.createEquipment(formData);
    showMessage('', `Оборудование успешно создано`, 's');

    setTimeout(() => {
      router.push({
        name: 'equipment-edit',
        params: {
          copy: 'false',
          id: res.id
        }
      });
    });
  }
};

/** Загружает поля карточки и её превью для обычного редактирования и создания копии. */
const checkedUpdate = async (): Promise<void> => {
  state.entity.id = state.getOneNameEquipment.id;

  state.entity.name = state.getOneNameEquipment.name;

  const preview = EquipmentPreviewKindSchema.nullable().safeParse(
    state.getOneNameEquipment.previewKind
  );
  state.entity.previewKind = preview.success ? preview.data : 'generic';

  state.entity.deliveryTime = state.getOneNameEquipment.deliveryTime;
  state.entity.invNymber = state.getOneNameEquipment.invNymber;
  state.entity.min_remaining = state.getOneNameEquipment.min_remaining;
  state.entity.description = state.getOneNameEquipment.description;
  state.entity.documents = state.getOneNameEquipment.documents;
  state.entity.attention = state.getOneNameEquipment.attention;
  state.entity.isCnc =
    'isCnc' in state.getOneNameEquipment &&
    state.getOneNameEquipment.isCnc === true;
  state.entity.responsible = state.getOneNameEquipment.responsibleId;
  state.entity.rootParentId = state.getOneNameEquipment.rootParentId;
  state.entity.parentId = state.getOneNameEquipment.equipmentPTypeId;
  state.entity.rootParent = state.getOneNameEquipment.equipmentType;
  state.entity.parent = state.getOneNameEquipment.equipmentPType;
  state.entity.providers = state.getOneNameEquipment.companies;
  state.entity.nameInstrument = state.getOneNameEquipment.nameInstrument;
  state.entity.typeOperationId = state.getOneNameEquipment.type_operation_id;
  state.entity.typeOperations = state.getOneNameEquipment.typeOperations;
};

const getEquipment = async (id: number): Promise<void> => {
  const res = await equipmentStore.fetchOneEquipment(id);

  if (!res) {
    router.push({ name: 'not-found' });
    return;
  }
  await checkedUpdate();
};

onMounted(async () => {
  // Маршрут уже защищён разрешением просмотра; изменение контролирует кнопка.
  if (!route.params?.id) return router.back();

  state.loader = true;
  await getEquipment(Number(route.params?.id));
  state.loader = false;
});

onBeforeRouteUpdate(async to => {
  state.loader = true;

  await getEquipment(Number(to.params?.id));
  state.loader = false;
});

const { startThisTour } = useTour(
  'base-equipment-edit-tour',
  baseEquipmentEditTour
);
</script>
