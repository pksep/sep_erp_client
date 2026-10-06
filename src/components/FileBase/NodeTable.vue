<template>
  <div class="node-table" :data-testid="props.dataTestid">
    <div
      class="node-table__accessory"
      data-tour-id="BaseFile-AccessoriesWrapper"
      :data-testid="`${props.dataTestid}-Accessory-Wrapper`"
    >
      <template
        v-if="
          state.infoAccessories
            .map(item => item.entries)
            .some(arr => arr?.length > 0)
        "
      >
        <Accessory
          data-tour-id="BaseFile-Accessories"
          :data-testid="`${props.dataTestid}-Accessory`"
          :items="props.file"
        />
      </template>
      <div
        v-else
        class="node-table__no-accessory"
        :data-testid="`${props.dataTestid}-NoAccessory-Wrapper`"
      >
        <span :data-testid="`${props.dataTestid}-NoAccessory-Title`"
          >Принадлежности нет</span
        >
      </div>
    </div>
    <div
      v-if="flags.saveToExcel"
      class="node-table__btns"
      :data-testid="`${props.dataTestid}-NodeTable-Buttons`"
    >
      <YButton
        data-tour-id="NodeTable-Button-SohranitVVideOtchetaExel-1"
        size="small"
        type="outline"
        :data-testid="`${props.dataTestid}-NodeTable-SaveToExcel`"
      >
        <template v-slot:left-icon>
          <YIcon height="16" name="upload-cloud" width="16" />
        </template>
        Сохранить в виде отчета EXEL
      </YButton>
    </div>
  </div>
</template>
<script setup lang="ts">
import { reactive, watch } from 'vue';
import { useFeatureFlags } from '@/extensions/use-feature-flags';
import Accessory from '@/components/Accessory/Accessory.vue';
import { useAccessories } from '@/extensions/items/use-info-accessories';
import type { INodeTableProps } from '@/components/FileBase/interfaces/interfaces';

const flags = useFeatureFlags();

const props = withDefaults(defineProps<INodeTableProps>(), {
  dataTestid: 'NodeTable'
});

const state = reactive({
  infoAccessories: useAccessories({
    entries: props.file,
    functions: null
  })
});

watch(
  () => props.file,
  value => {
    state.infoAccessories = useAccessories({
      entries: value,
      functions: null
    });
  },
  { deep: true }
);
</script>

<style scoped>
.node-table {
  height: 100%;
  display: grid;
  border-radius: 5px;
  background: var(--surface-overlay);
  &:has(.node-table__no-accessory) {
    align-items: center;
    font-size: 18px;
  }
  & .node-table__btns {
    margin-top: 0.625rem;
    justify-self: end;
  }
  & .node-table__scroll {
    border-radius: 5px;
  }
}

.node-table__accessory {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 0 20px 20px;
  border-radius: 5px;
  overflow: auto;
  &:has(.node-table__no-accessory) {
    padding: 0;
  }
  & :global(h3.accessory__headings) {
    justify-self: center;
    margin-top: 15px;
    margin-bottom: 15px;
  }
}

.node-table__accessory:has(.node-table__no-accessory) {
  justify-content: center;
}

.node-table__no-accessory {
  align-self: center;
}
</style>
