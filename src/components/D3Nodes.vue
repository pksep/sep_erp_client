<template>
  <svg ref="svgRef" id="d3graphly" class="dark" />
</template>

<script setup>
/**
 * [TemplateDiscovery]:
 * База деталей => Краткая информация о детали => иконка поделиться
 * [DiscoveryConditions]:
 * Кликнуть дважды на "колонку Деталь (Тип Д)" => "модальное окно и в нем иконка поделиться."
 */

import { reactive, onMounted, ref } from 'vue';
import { ForceSimulation } from '@livereader/graphly-d3';
import BlockTemplates from '@/utils/templatesD3/block-templates';

// const props = defineProps({
//   id_object: Number,
//   type_object: String
// });

const state = reactive({
  graph: {
    nodes: [
      {
        id: 'node2',
        shape: {
          type: 'BlockTemplates',
          scale: 1
        },
        // "spawn": {
        //   "source": "node1",
        //   "angle": 0,
        //   "distance": 200
        // },
        payload: {
          status: 'yellow',
          name: 'Выпресовочник сквозной Пш 398 А',
          id: 12,
          type_object: 'Деталь',
          designation: 'designation test'
        }
      }
    ],
    links: [
      // {
      //   "source": "node2",
      //   "target": "node3",
      //   "type": "solid",
      //   "directed": true,
      //   "label": "",
      //   "strength": "weak"
      // },
    ]
  }
});

const svgRef = ref(null);

onMounted(() => {
  const svg = svgRef.value;
  const simulation = new ForceSimulation(svg);
  simulation.templateStore.add('BlockTemplates', BlockTemplates);

  simulation.render({
    ...state.graph
  });
});
</script>

<style>
#d3graphly {
  width: 100vw;
  height: 100vh;
  position: absolute;
  overflow-x: hidden;
  overflow-y: hidden;
  background: #222326;
  top: 0;
  left: 0;
  z-index: 999;
}
</style>
