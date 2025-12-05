<template>
  <div class="main_filter exclamation" :data-testid="props.dataTestid">
    <span
      class="tooltip"
      @click="emits('attention')"
      data-testid="QuickFilter-AttentionTooltip-Container"
    >
      <unicon
        data-testid="QuickFilter-AttentionTooltip-Icon"
        fill="red"
        name="exclamation"
      />
      <span class="tooltiptext" data-testid="QuickFilter-AttentionTooltip-Text"
        >Соритировать по отметке</span
      >
    </span>
    <span
      class="tooltip"
      @click="emits('date_first')"
      data-testid="QuickFilter-Tooltip-DateFirst"
    >
      <unicon
        data-testid="QuickFilter-Tooltip-Icon"
        fill="blue"
        name="align-center-v"
        width="20"
      />
      <span class="tooltiptext" data-testid="QuickFilter-Tooltip-Text"
        >Соритировать по дате создания</span
      >
    </span>
    <span
      v-if="!props.hide_filter_responsibil"
      class="tooltip"
      @click="emits('my_object')"
      data-testid="QuickFilter-Tooltip-Responsibl"
    >
      <unicon
        data-testid="QuickFilter-Tooltip-Icon"
        fill="black"
        name="okta"
        width="20"
      />
      <span class="tooltiptext" data-testid="QuickFilter-Tooltip-Text"
        >Показать мои</span
      >
    </span>
  </div>
</template>
<script setup lang="ts">
import { IQuickFilterProps } from '@/UI/interfaces/interfaces';

const props = withDefaults(defineProps<IQuickFilterProps>(), {
  hide_filter_responsibil: true,
  dataTestid: 'QuickFilter'
});
const emits = defineEmits(['attention', 'date_first', 'my_object']);
</script>

<style scoped>
.main_filter {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
