<template>
  <section class="attach-file-component" :data-testid="props.dataTestid">
    <template v-if="state.entity.documents?.length">
      <MediaSlider
        :data="state.entity.documents.filter(d => !d.ban)"
        ref="mediaSliderRef"
        :data-testid="`${props.dataTestid}-MediaSlider`"
      />
    </template>

    <div class="attach-file-component__functional">
      <template v-if="state.entity.documents?.length">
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
      </template>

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
    <ModalBaseFiles
      v-if="state.fileModal"
      :fileArrModal="state.entity.documents"
      @unmount="unmountFileModal"
      @close="state.fileModal = false"
      :data-testid="`${props.dataTestid}-ModalBaseFiles`"
    />
  </section>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref, watch } from 'vue';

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
      path: file.path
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

onUnmounted(() => {
  state.entity = { documents: [] };
});
</script>

<style scoped>
.attach-file-component__btn {
  align-self: flex-end;
}

.attach-file-component__dnd {
  height: 64px;
  background: var(--background-attachment, #f8f9fd) !important;
  border-radius: 5px;
}

.attach-file-component :deep(:is(label.dnd-yui-kit__label, div.dnd-yui-kit)) {
  background: inherit;
}

.attach-file-component {
  margin-top: 10px;
  display: grid;
  align-content: start;
  gap: 10px;
}

.attach-file-component__functional {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>
