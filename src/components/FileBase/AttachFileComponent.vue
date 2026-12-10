<template>
  <section
    class="attach-file-component"
    :class="{ 'attach-file-component--horizontal': props.horizontal }"
    :data-testid="props.dataTestid"
  >
    <MediaSlider
      v-if="state.entity?.documents?.length"
      ref="mediaSliderRef"
      class="attach-file-component__slider"
      data-tour-id="AttachFileComponent-Preview"
      :data="filteringDocuments"
      :data-testid="`${props.dataTestid}-MediaSlider`"
    />

    <div class="attach-file-component__functional">
      <div
        v-if="state.entity?.documents?.length"
        class="editor__table-document"
        :data-testid="`${props.dataTestid}-Document`"
      >
        <TableDocument
          show-all
          :change-slide="changeSlide"
          :data-testid="`${props.dataTestid}-DocumentTable`"
          :documents="filteringDocuments"
          :enable-change="state.isEdit"
          :permission-resource="props.permissionResource"
          @unmount="unmountFileModal"
        />
      </div>

      <div
        v-if="state.isEdit"
        v-permission-disabled="attachPermission"
        class="attach-file-component__dnd"
        data-tour-id="AttachFileComponent-DragAndDrop"
        :data-testid="`${props.dataTestid}-DragAndDrop-Wrapper`"
      >
        <FileLoader
          :attachment-entity-type="attachmentEntityType"
          :data-testid="`${props.dataTestid}-DragAndDrop`"
          :type="props.type"
          :upload-permission="attachPermission"
          @unmount="fileUnmount"
        />
      </div>
      <YButton
        v-if="state.isEdit"
        v-permission-disabled="addFromLibraryPermission"
        class="attach-file-component__btn no-print"
        data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"
        size="small"
        :data-testid="`${props.dataTestid}-AddFileButton`"
        @click="addFileModal"
      >
        <YIcon height="16" name="plus16" width="16" />
        Добавить из базы
      </YButton>
    </div>
    <ModalBaseFiles
      v-if="state.fileModal"
      :data-testid="`${props.dataTestid}-ModalBaseFiles`"
      :fileArrModal="state.entity.documents"
      :permission-resource="props.permissionResource"
      @close="state.fileModal = false"
      @unmount="unmountFileModal"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';

import TableDocument from '@/components/FileBase/TableDocument.vue';
import FileLoader from '@/UI/FileLoader.vue';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles.vue';
import { ModelDocuments } from '@pksep/zod-shared';
import type { IAttachFileComponent } from '@/components/Contact/interfaces/interface';
import type { IPermissionDisabledDirectiveValue } from '@/utils/directives/interface/v-permission-disabled.interface';
import {
  getAddFromFileLibraryPolicy,
  getDocumentEntityTypeByPermissionResource
} from '@/utils/permissions/permission-policies';

const props = withDefaults(defineProps<IAttachFileComponent>(), {
  editable: false,
  horizontal: false,
  dataTestid: 'AttachFileComponent',
  type: 'primary'
});

const emit = defineEmits(['delete-documents']);
const entity = defineModel<ModelDocuments[]>();
const state = reactive({
  isEdit: props.editable,
  fileModal: false,
  entity: {
    documents: []
  }
});

const filteringDocuments = computed(() => {
  return state.entity.documents
    .filter(d => !d.ban)
    .sort((a, b) => Number(b.ava) - Number(a.ava));
});

const attachPermission = computed<
  IPermissionDisabledDirectiveValue | undefined
>(() =>
  props.permissionResource
    ? { resource: props.permissionResource, action: 'attach' }
    : undefined
);

const attachmentEntityType = computed(() =>
  getDocumentEntityTypeByPermissionResource(props.permissionResource)
);

const addFromLibraryPermission = computed(() =>
  getAddFromFileLibraryPolicy(props.permissionResource)
);

const mediaSliderRef = ref(null);

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};

const fileUnmount = (res: { files: ModelDocuments[] }): void =>
  res?.files.forEach(file => state.entity.documents.push(file));

const unmountFileModal = (res, deletedDocumentIds: number[] = []): void => {
  if (res)
    state.entity.documents = res.map(file => ({
      ...file,
      path: file.path
    }));

  entity.value = state.entity.documents;

  if (deletedDocumentIds.length) emit('delete-documents', deletedDocumentIds);
};

const addFileModal = (): void => {
  state.fileModal = true;
};

watch(
  () => props.editable,
  () => {
    state.isEdit = props.editable;
  }
);

watch(
  entity,
  () => {
    state.entity.documents = entity.value || [];
  },
  { immediate: true }
);

onMounted(() => {
  state.entity.documents = entity.value || [];
});

onUnmounted(() => {
  state.entity.documents = [];
});
</script>

<style scoped>
.attach-file-component {
  margin-top: 10px;
  display: grid;
  align-content: start;
  gap: 10px;

  --background-attachment: var(--surface-input-primary);
}

.attach-file-component__functional {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.attach-file-component__btn {
  align-self: flex-end;
  justify-self: right;
}

.attach-file-component__dnd {
  height: 64px;
  background: var(
    --background-attachment,
    var(--surface-input-secondary)
  ) !important;
  border-radius: 5px;
}

.attach-file-component--horizontal {
  display: flex;
  gap: 10px;
}

.attach-file-component--horizontal .attach-file-component__slider {
  width: 480px;
}

.attach-file-component--horizontal .attach-file-component__functional {
  width: 480px;
  display: grid;
  gap: 10px;
  flex: none;
}

:deep(.table-yui-kit__tr) {
  --background: var(--surface-overlay);
}
</style>
