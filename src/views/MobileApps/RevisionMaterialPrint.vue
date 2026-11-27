<template>
  <SectionBlock class="revision-material-print">
    <div class="revision-material-print__option">
      <YCheckbox
        v-model="showPhoto"
        aria-label="Показать фото"
        data-testid="RevisionPrint-ShowPhoto"
        :disabled="!photoReady"
      />
      <span>Показать фото</span>
    </div>
    <div ref="printable" class="revision-material-print__label">
      <a ref="qrLink" aria-label="Открыть операцию с материалом" :href="value">
        <QrcodeVue render-as="svg" :margin="4" :size="224" :value="value" />
      </a>
      <strong>{{ materialName }}</strong>
      <img
        v-if="photoUrl"
        v-show="showPhoto && photoReady"
        ref="photo"
        class="revision-material-print__photo"
        crossorigin="use-credentials"
        :alt="materialName"
        :src="photoUrl"
        @error="disablePhoto"
        @load="photoReady = true"
      />
    </div>
    <div class="revision-material-print__actions">
      <YButton :disabled="exporting" @click="exportLabel">
        Экспорт в DOCX
      </YButton>
      <YButton @click="printLabel">
        <template #left-icon>
          <YIcon aria-hidden="true" name="printer" :height="16" :width="16" />
        </template>
        Печать
      </YButton>
    </div>
  </SectionBlock>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import QrcodeVue from 'qrcode.vue';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import { showMessage } from '@/utils';
import { printElementInPage } from '@/utils/print/print-element-in-page';

const props = defineProps<{
  materialName: string;
  photoUrl?: string;
  value: string;
}>();

const printable = ref<HTMLElement | null>(null);
const qrLink = ref<HTMLAnchorElement | null>(null);
const photo = ref<HTMLImageElement | null>(null);
const photoReady = ref(false);
const showPhoto = ref(false);
const exporting = ref(false);

/** Снимает галочку, если главное фото недоступно для предпросмотра. */
function disablePhoto(): void {
  photoReady.value = false;
  showPhoto.value = false;
}

/** Передаёт этикетку в штатную печать страницы СЭП. */
function printLabel(): void {
  if (!printable.value) return;

  const label = printable.value.cloneNode(true) as HTMLElement;

  // В печатную разметку попадает только выбранное фото.
  if (!showPhoto.value || !photoReady.value)
    label.querySelector('img')?.remove();

  printElementInPage({
    printable: label,
    documentTitle: props.materialName,
    style: `
      @media print {
        @page { margin: 12mm; }
        .revision-material-print__label {
          position: fixed;
          inset: 0;
          align-content: center;
          color: #000;
          background: #fff;
        }
      }
    `
  });
}

/** Скачивает этикетку Word с фото, выбранным в предпросмотре. */
async function exportLabel(): Promise<void> {
  const qr = qrLink.value?.querySelector('svg');
  if (!qr || exporting.value) return;

  const selectedPhoto =
    showPhoto.value && photoReady.value ? photo.value : null;
  exporting.value = true;

  try {
    // Генератор Word загружается только при экспорте.
    const { downloadRevisionLabel } = await import('./revision-label-docx');
    await downloadRevisionLabel(props.materialName, qr, selectedPhoto);
  } catch {
    showMessage('', 'Не удалось экспортировать QR-код в DOCX', 'e');
  } finally {
    exporting.value = false;
  }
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

.revision-material-print__photo {
  max-width: 100%;
  max-height: 240px;
  object-fit: contain;
}

.revision-material-print__option {
  display: flex;
  align-items: center;
  gap: 10px;
}

.revision-material-print__option :deep(.checkbox__icon) {
  pointer-events: none;
}

.revision-material-print__actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.revision-material-print__actions > button {
  justify-content: center;
}
</style>
