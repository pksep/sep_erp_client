<template>
  <div
    class="main_filter exclamation"
    data-testid="QuickFilter-FilterContainer-Container"
  >
    <span
      class="tooltip"
      @click="emits('attention')"
      data-testid="QuickFilter-AttentionTooltip-Container"
    >
      <unicon
        name="exclamation"
        fill="red"
        data-testid="QuickFilter-AttentionTooltip-Icon"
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
        name="align-center-v"
        fill="blue"
        width="20"
        data-testid="QuickFilter-Tooltip-Icon"
      />
      <span class="tooltiptext" data-testid="QuickFilter-Tooltip-Text"
        >Соритировать по дате создания</span
      >
    </span>
    <span
      class="tooltip"
      @click="emits('my_object')"
      v-if="!props.hide_filter_responsibil"
      data-testid="QuickFilter-Tooltip-Responsibl"
    >
      <unicon
        name="okta"
        fill="black"
        width="20"
        data-testid="QuickFilter-Tooltip-Icon"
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
  hide_filter_responsibil: true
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
