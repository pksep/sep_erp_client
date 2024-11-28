<template>
  <div class="node-table">
    <div class="node-table__accessory">
      <template v-if="checkIsArrayExist(state.infoAccessories)">
        <Accessory :items="props.file" />
      </template>
      <div v-else class="node-table__no-accessory">
        <span>Принадлежности нет</span>
      </div>
    </div>
    <div class="node-table__btns" v-if="flags.saveToExcel">
      <YButton type="outline" size="small">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="upload-cloud" />
        </template>
        Сохранить в виде отчета EXEL
      </YButton>
    </div>
  </div>
</template>
<script setup lang="ts">
import { reactive } from 'vue';
import { useFeatureFlags } from '@/extensions/use-feature-flags';
import Accessory from '@/components/Accessory/Accessory';
import { useAccessories } from '@/extensions/items/use-info-accessories';
import type { INodeTableProps } from '@/components/FileBase/interfaces/interfaces';

const flags = useFeatureFlags();

const props = withDefaults(defineProps<INodeTableProps>(), {});

const state = reactive({
  infoAccessories: useAccessories({
    entries: props.file,
    functions: null
  })
});

const checkIsArrayExist = (arr: any[]): boolean =>
  arr.map(el => el.entries?.length).reduce((acc, a) => acc + a, 0) > 0;
</script>

<style scoped>
.node-table {
  display: grid;
  border-radius: 5px;
  margin-bottom: 50px;
  background: white;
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
  display: flex;
  flex-direction: column;
  padding: 0 20px 20px;
  border-radius: 5px;
  overflow: auto;
  & :global(h3.accessory__headings) {
    align-self: center;
    color: #181818;
    margin-top: 15px;
    font-size: 20px;
    margin-bottom: 15px;
  }
}

.node-table__no-accessory {
  align-self: center;
}
</style>
