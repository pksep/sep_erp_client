<template>
  <SectionBlock class="revision-material-print">
    <div ref="printable" class="revision-material-print__label">
      <a aria-label="Открыть операцию с материалом" :href="value">
        <QrcodeVue render-as="svg" :margin="4" :size="224" :value="value" />
      </a>
      <strong>{{ materialName }}</strong>
      <span>{{ actionLabel }}</span>
    </div>
    <YButton class="revision-material-print__button" @click="printLabel">
      <template #left-icon>
        <YIcon aria-hidden="true" name="printer" :height="16" :width="16" />
      </template>
      Печать
    </YButton>
  </SectionBlock>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import QrcodeVue from 'qrcode.vue';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import { printElementInPage } from '@/utils/print/print-element-in-page';

const props = defineProps<{
  materialName: string;
  actionLabel: string;
  value: string;
}>();

const printable = ref<HTMLElement | null>(null);

/** Передаёт этикетку в штатную печать страницы СЭП. */
function printLabel(): void {
  const label = printable.value?.cloneNode(true);
  if (!(label instanceof HTMLElement)) return;

  printElementInPage({
    printable: label,
    documentTitle: props.materialName,
    style: `
      @media print {
        @page { margin: 12mm; }
        .revision-material-print__label {
          color: #000;
          background: #fff;
          break-inside: avoid;
        }
      }
    `
  });
}
</script>

<style scoped>
.revision-material-print__label {
  display: grid;
  justify-items: center;
  gap: 8px;
  text-align: center;
  overflow-wrap: anywhere;
}

.revision-material-print__label :deep(svg) {
  display: block;
  max-width: 100%;
  height: auto;
}

.revision-material-print__button {
  justify-content: center;
}
</style>
