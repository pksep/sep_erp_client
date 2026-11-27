<template>
  <YTooltip
    v-if="editorHref"
    class="catalog-editor"
    hint="Открыть в редакторе СЭП"
    position="bottom-right"
  >
    <YButton
      aria-label="Открыть в редакторе СЭП"
      class="catalog-editor__button"
      :size="props.compact ? 'small' : 'medium'"
      :type="props.compact ? 'ghost' : 'outline'"
      @click="openEditor"
    >
      <YIcon
        aria-hidden="true"
        name="external-link"
        :height="props.compact ? 18 : undefined"
        :width="props.compact ? 18 : undefined"
      />
    </YButton>
  </YTooltip>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { openInNewTab } from '@pksep/zod-shared';
import { usePermissionsStore } from '@/stores/permissions';
import { getCatalogEntityViewPermission } from '@/utils/permissions/permission-policies';
import type { CatalogEditorButtonProps } from './interface/catalog-editor-button';

const props = defineProps<CatalogEditorButtonProps>();
const router = useRouter();
const permissions = usePermissionsStore();

/** Ведёт на штатный маршрут объекта с учётом права на просмотр справочника. */
const editorHref = computed<string | undefined>(() => {
  const permission = getCatalogEntityViewPermission(props.objectType);
  if (!permission || !permissions.canRequirement(permission)) return;

  return router.resolve({
    name: `${props.objectType}-edit`,
    params: { copy: 'false', id: props.objectId }
  }).href;
});

/** Открывает редактор отдельно, чтобы сохранить текущую страницу приложения. */
function openEditor(): void {
  if (editorHref.value) openInNewTab(editorHref.value);
}
</script>

<style scoped>
.catalog-editor {
  display: none;
  flex: none;
}

@media (min-width: 1025px) and (hover: hover) and (pointer: fine) {
  .catalog-editor {
    display: block;
  }
}

.catalog-editor__button.medium {
  padding: 8px 12px;
}
</style>
