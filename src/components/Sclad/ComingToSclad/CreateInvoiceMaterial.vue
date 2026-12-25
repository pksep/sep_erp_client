<template>
  <CreatorMaterial
    :is="ActionEntityTypes.material"
    v-model="draft"
    data-tour-id="CreateInvoiceMaterial-Main"
    title="Создание материала"
    embedded
    :action="ActionsEnum.create"
    :saving="saving"
    @cancel="emit('cancel')"
    @save="save"
    @unmount-support="startThisTour"
  />
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { ActionsEnum } from '@/layouts/enums/enums';
import { useMaterialStore } from '@/stores/material';
import { showMessage } from '@/utils';
import CreatorMaterial from '@/views/Materials/CreatorMaterial.vue';
import { createMaterialDraft } from '@/views/Materials/extensions/create-material-draft';
import { ActionEntityTypes, type ModelMaterial } from '@pksep/zod-shared';
import { onBeforeUnmount, ref } from 'vue';
import { createInvoiceMaterialTour } from './create-invoice-material.tour';
import type { ICreateInvoiceMaterialProps } from './interfaces/interfaces';

const props = defineProps<ICreateInvoiceMaterialProps>();
const emit = defineEmits<{ cancel: []; created: [material: ModelMaterial] }>();
const { startThisTour } = useTour(
  'receipt-create-material',
  createInvoiceMaterialTour
);
const materialStore = useMaterialStore();
const draft = ref(createMaterialDraft(props.name.trim()));
const saving = ref(false);
let active = true;
onBeforeUnmount(() => {
  active = false;
});

/** Сохраняет карточку через штатный каталог и возвращает подтверждённый материал в приход. */
async function save(form: FormData): Promise<void> {
  if (saving.value || !active) return;

  saving.value = true;
  try {
    const material = await materialStore.createNewMaterial(form);
    if (!material?.id) throw new Error('Не удалось создать материал');
    if (active) emit('created', material);
  } catch (error) {
    if (active)
      showMessage(
        '',
        error instanceof Error ? error.message : 'Не удалось создать материал',
        'e'
      );
  } finally {
    if (active) saving.value = false;
  }
}
</script>
