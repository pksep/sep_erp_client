<template>
  <section class="attach-file-component" :data-testid="props.dataTestid">
    <MediaSlider
      v-if="state.entity.documents.length"
      class="media-slider"
      :data="state.entity.documents.filter(d => !d.ban)"
      ref="mediaSliderRef"
      :data-testid="`${props.dataTestid}-MediaSlider`"
    />
    <div class="media-info">
      <div
        class="editor__table-document"
        :data-testid="`${props.dataTestid}-Document`"
      >
        <TableDocument
          :documents="state.entity.documents.filter(d => !d.ban)"
          :change-slide="changeSlide"
          show-all
          :data-testid="`${props.dataTestid}-DocumentTable`"
          :enable-change="state.isEdit"
          @unmount="unmountFileModal"
        />
      </div>

      <div
        class="attach-file-component__dnd"
        v-if="state.isEdit"
        :data-testid="`${props.dataTestid}-DragAndDrop-Wrapper`"
      >
        <DragAndDrop
          title="Прикрепить документ"
          @unmount="fileUnmount"
          :data-testid="`${props.dataTestid}-DragAndDrop`"
        />
      </div>
      <YButton
        @click="addFileModal"
        class="attach-file-component__btn"
        size="small"
        :data-testid="`${props.dataTestid}-AddFileButton`"
        v-if="state.isEdit"
      >
        <YIcon width="16" height="16" name="plus16" />
        Добавить из базы
      </YButton>
    </div>
  </section>
  <ModalBaseFiles
    v-if="state.fileModal"
    :fileArrModal="state.entity.documents"
    @unmount="unmountFileModal"
    @close="state.fileModal = false"
    :data-testid="`${props.dataTestid}-ModalBaseFiles`"
  />
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue';

import TableDocument from '@/components/FileBase/TableDocument.vue';
import DragAndDrop from '@/UI/DragDropFile.vue';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { ModelDocuments } from '@sep-erp-server/zod-shared';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles.vue';

import type { IAttachFileComponent } from '@/components/Contact/interfaces/interface';

const props = withDefaults(defineProps<IAttachFileComponent>(), {
  editable: false,
  dataTestid: 'AttachFileComponent'
});

const entity = defineModel();
const state = reactive({
  isEdit: props.editable,
  fileModal: false,
  entity: {
    documents: []
  }
});

const mediaSliderRef = ref(null);

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};

const fileUnmount = (res: ModelDocuments): Promise<void> =>
  res?.files.map(file => state.entity.documents.push(file));

const unmountFileModal = (res): void => {
  if (res)
    state.entity.documents = res.map(file => ({
      ...file,
      path: file.path.includes(PATH_TO_FILE_CDN)
        ? file.path
        : PATH_TO_FILE_CDN + file.path
    }));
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

onMounted(async () => {
  state.entity = { documents: entity };
});
</script>

<style scoped>
.attach-file-component__btn {
  justify-self: end;
}

.attach-file-component__dnd {
  height: 64px;
  border-radius: 5px;
}

.attach-file-component {
  margin-top: 10px;
  display: flex;
  align-content: start;
  gap: 10px;

  & .media-slider {
    width: 480px;
  }

  & .media-info {
    width: 480px;
    display: grid;
    gap: 10px;
  }
}
:deep(.drag-and-drop) {
  --background: var(--white) !important;
}

:deep(.table-yui-kit__tr) {
  --background: var(--white);
}
</style>
