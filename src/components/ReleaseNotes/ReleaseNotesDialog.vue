<template>
  <dialog
    v-if="update"
    ref="dialog"
    aria-labelledby="erp-release-notes-title"
    class="release-notes-dialog"
    data-testid="ReleaseNotesDialog"
    @close="update = null"
  >
    <header class="release-notes-dialog__header">
      <h2 id="erp-release-notes-title">Что нового</h2>
      <p>{{ update.versionLabel }}</p>
    </header>

    <div class="release-notes-dialog__body">
      <section v-for="release in update.releases" :key="release.version">
        <h3 v-if="update.versionLabel !== release.version">
          {{ release.version }}
        </h3>
        <ul>
          <li v-for="(change, index) in release.changes" :key="index">
            {{ change }}
          </li>
        </ul>
      </section>
    </div>

    <footer class="release-notes-dialog__footer">
      <YButton autofocus @click="dialog?.close()">Понятно</YButton>
    </footer>
  </dialog>
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';
import markdown from '../../../RELEASE_NOTES.md?raw';
import { readErpReleaseUpdate } from '@/utils/release-notes';
import type { IErpReleaseUpdate } from '@/utils/interface/release-notes';

const props = defineProps<{ ready: boolean }>();
const dialog = ref<HTMLDialogElement | null>(null);
const update = ref<IErpReleaseUpdate | null>(null);
let didCheck = false;

/** Проверяет версию, когда основной интерфейс закончил загрузку. */
const showReleaseNotes = async (ready: boolean): Promise<void> => {
  if (!ready || didCheck) return;

  didCheck = true;

  try {
    // Проверка и запись происходят вместе до открытия диалога.
    update.value = readErpReleaseUpdate(window.localStorage, markdown);
  } catch {
    // Если браузер запретил хранилище, основной интерфейс остаётся доступен.
    return;
  }

  if (!update.value) return;

  // Даём Vue отрисовать содержимое перед вызовом нативного диалога.
  await nextTick();
  dialog.value?.showModal();
};

watch(() => props.ready, showReleaseNotes, { immediate: true, flush: 'post' });
</script>

<style scoped>
.release-notes-dialog {
  box-sizing: border-box;
  width: min(520px, calc(100vw - 32px));
  max-height: min(640px, calc(100vh - 40px));
  max-height: min(640px, calc(100dvh - 40px));
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--border-hover);
  border-radius: 12px;
  background: var(--surface-overlay);
  color: var(--text-primary);
}

.release-notes-dialog[open] {
  display: flex;
  flex-direction: column;
}

.release-notes-dialog::backdrop {
  background: var(--background-color-40);
}

.release-notes-dialog__header,
.release-notes-dialog__footer {
  padding: 18px 24px;
}

.release-notes-dialog__header h2 {
  margin: 0;
  font-size: 22px;
  line-height: 1.25;
}

.release-notes-dialog__header p {
  margin: 6px 0 0;
  color: var(--text-secondary);
  font-size: 14px;
}

.release-notes-dialog__body {
  display: grid;
  min-height: 0;
  gap: 18px;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 0 24px;
  font-size: 15px;
  line-height: 1.5;
}

.release-notes-dialog__body h3 {
  margin: 0 0 8px;
  font-size: 14px;
}

.release-notes-dialog__body ul {
  margin: 0;
  padding-inline-start: 20px;
}

.release-notes-dialog__body li + li {
  margin-top: 8px;
}

.release-notes-dialog__footer {
  display: flex;
  justify-content: flex-end;
}
</style>
