<template>
  <section
    class="attach-file-component"
    :class="{ 'attach-file-component--horizontal': props.horizontal }"
    :data-testid="props.dataTestid"
  >
    <MediaSlider
      v-if="state.entity?.documents?.length"
      class="attach-file-component__slider"
      :data="state.entity.documents.filter(d => !d.ban)"
      ref="mediaSliderRef"
      :data-testid="`${props.dataTestid}-MediaSlider`"
    />

    <div class="attach-file-component__functional">
      <div
        class="editor__table-document"
        v-if="state.entity?.documents?.length"
        :data-testid="`${props.dataTestid}-Document`"
      >
        <TableDocument
          :documents="state.entity.documents.filter(d => !d.ban)"
          :change-slide="changeSlide"
          show-all
          :enable-change="state.isEdit"
          @unmount="unmountFileModal"
          :data-testid="`${props.dataTestid}-DocumentTable`"
        />
      </div>

      <div
        class="attach-file-component__dnd"
        v-if="state.isEdit"
        :data-testid="`${props.dataTestid}-DragAndDrop-Wrapper`"
      >
        <FileLoader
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
import FileLoader from '@/UI/FileLoader.vue';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles.vue';
import { ModelDocuments } from '@sep-erp-server/zod-shared';
import type { IAttachFileComponent } from '@/components/Contact/interfaces/interface';

const props = withDefaults(defineProps<IAttachFileComponent>(), {
  editable: false,
  horizontal: false,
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

const fileUnmount = (res: { files: ModelDocuments[] }): void =>
  res?.files.forEach(file => state.entity.documents.push(file));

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

onMounted(() => {
  state.entity = { documents: entity };
});

onUnmounted(() => {
  state.entity = { documents: [] };
});
</script>

<style scoped>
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

.attach-file-component__btn {
  align-self: flex-end;
  justify-self: right;
}

.attach-file-component__dnd {
  height: 64px;
  background: var(--background-attachment, #f8f9fd) !important;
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

:deep(:is(label.dnd-yui-kit__label, div.dnd-yui-kit)) {
  background: inherit;
}

:deep(.table-yui-kit__tr) {
  --background: var(--white);
}
</style>
