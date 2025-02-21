<template>
  <section class="attach-file-component">
    <template v-if="state.obj.documents?.length">
      <MediaSlider :data="state.obj.documents" ref="mediaSliderRef" />
      <div class="editor__table-document">
        <TableDocument
          :documents="state.obj.documents"
          :change-slide="changeSlide"
          show-all
          :enable-change="state.isEdit"
          @unmount="unmountFileModal"
        />
      </div>
    </template>

    <div class="attach-file-component__dnd" v-if="state.isEdit">
      <DragAndDrop
        title="Прикрепить документ"
        type-get-file="getfile"
        @unmount="fileUnmount"
      />
    </div>
    <YButton
      @click="addFileModal"
      class="attach-file-component__btn"
      size="small"
      v-if="state.isEdit"
    >
      <template v-slot:left-icon>
        <YIcon width="16" height="16" name="plus" />
      </template>
      Добавить из базы
    </YButton>

    <ModalBaseFiles
      v-if="state.fileModal"
      :fileArrModal="state.obj.documents"
      @unmount="unmountFileModal"
      @close="state.fileModal = false"
    />
  </section>
</template>

<script setup lang="ts">
import TableDocument from '@/components/FileBase/TableDocument.vue';
import DragAndDrop from '@/UI/DragDropFile.vue';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import { onMounted, reactive, ref, watch } from 'vue';
import { IAttachFileComponent } from '@/components/Contact/interfaces/interface';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { ModelDocuments } from '@sep-erp-server/zod-shared';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles.vue';

const props = withDefaults(defineProps<IAttachFileComponent>(), {
  editable: false
});

const obj = defineModel();
const state = reactive({
  isEdit: props.editable,
  fileModal: false,
  obj: {
    documents: []
  }
});

const mediaSliderRef = ref(null);

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};

const fileUnmount = (res: ModelDocuments): Promise<void> =>
  res?.files.map(file => state.obj.documents.push(file));

const unmountFileModal = (res): void => {
  if (res)
    state.obj.documents = res.map(file => ({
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
  state.obj = { documents: obj };
});
</script>

<style scoped>
.attach-file-component__btn {
  justify-self: end;
}

.attach-file-component__dnd {
  height: 64px;
  background: #f8f9fd !important;
  border-radius: 5px;
}

.attach-file-component {
  margin-top: 10px;
  display: grid;
  align-content: start;
  gap: 10px;
  background: var(--white);
}
</style>
