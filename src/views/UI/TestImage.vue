<template>
  <div>
    <AttachFileComponent v-model="documents" editable />
  </div>
</template>

<script setup lang="ts">
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import { useProductStore } from '@/stores/product';
import { ModuleInclude } from '@pksep/zod-shared';
import { onMounted, ref } from 'vue';

const productStore = useProductStore();
const documents = ref([]);

onMounted(async () => {
  const res = await productStore.getAllProductById({
    id: 2,
    modelsInclude: [ModuleInclude.document]
  });

  documents.value = res.documents;
});
</script>

<style scoped></style>
