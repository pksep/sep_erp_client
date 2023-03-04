<template>
	<svg ref="d3graphly" id="d3graphly" class="dark">
	</svg>
</template>

<script>
import '@livereader/graphly-d3-vue/dist/style.css';
import { ForceSimulation } from '@livereader/graphly-d3';
import BlockTemplates from "@/js/templatesD3/BlockTemplates";

export default {
	props: {
		id_object: Number,
		type_object: String,
	},
	data() {
		return {
			graph: {
				"nodes": [
    // {
    //   "id": "node1",
    //   "shape": {
    //     "type": "BlockTemplates",
    //     "scale": 0.6
    //   },
    //   "anchor": {
    //     "type": "soft",
    //     "x": 0,
    //     "y": 150
    //   },
    //   "payload": {
    //     "status": "yellow",
    //     "name": "test1",
    //     "id": 12,
		// 		"type_object": "type_object test",
		// 		"articl": "articl test"
    //   }
    // },
    {
      "id": "node2",
      "shape": {
        "type": "BlockTemplates",
        "scale": 1
      },
      // "spawn": {
      //   "source": "node1",
      //   "angle": 0,
      //   "distance": 200
      // },
      "payload": {
        "status": "yellow",
        "name": "Выпресовочник сквозной Пш 398 А",
        "id": 12,
				"type_object": "Деталь",
				"articl": "articl test"
      }
    },
		{
      "id": "node3",
      "shape": {
        "type": "BlockTemplates",
        "scale": 1
      },
      "spawn": {
        "source": "node2",
        "angle": -90,
        "distance": 5
      },
      "payload": {
        "status": "yellow",
        "name": "Выпресовочник сквозной Пш 398 А",
        "id": 12,
				"type_object": "Деталь",
				"articl": "articl test"
      }
		},
		{
      "id": "node4",
      "shape": {
        "type": "BlockTemplates",
        "scale": 1
      },
      "spawn": {
        "source": "node2",
        "angle": -150,
        "distance": 5
      },
      "payload": {
        "status": "yellow",
        "name": "Выпресовочник сквозной Пш 398 А",
        "id": 12,
				"type_object": "Деталь",
				"articl": "articl test"
      }
		}
  ],
  "links": [
    {
      "source": "node2",
      "target": "node3",
      "type": "solid",
      "directed": true,
      "label": "",
      "strength": "weak"
    },
		{
      "source": "node2",
      "target": "node4",
      "type": "solid",
      "directed": true,
      "label": "",
      "strength": "weak"
    }
  ]
			}
		}
	},
	mounted() {

		const svg = this.$refs.d3graphly;
		console.log(svg);
		const simulation = new ForceSimulation(svg);
		console.log(simulation);
		simulation.templateStore.add("BlockTemplates", BlockTemplates);

		simulation.render({
			...this.graph
		});
		
	}
}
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