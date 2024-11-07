<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div>
          <div v-for="(item, inx) of state.assembles" :key="inx" class="block">
            <h3>Набор для разкомплектовки № {{ inx + 1 }}</h3>
            <p>
              <strong>Наименование: </strong>
              <span npo-copy>{{ item?.cbed?.name }}</span>
            </p>
            <p>
              <strong>Обозначение: </strong>
              <span npo-copy>{{ item?.cbed?.designation }}</span>
            </p>

            <h3>Скомплектованные наборы</h3>

            <table>
              <thead>
                <tr>
                  <td>№</td>
                  <td>№ Набора</td>
                  <td>Кол-во в наборе</td>
                  <td>Передано на сборку</td>
                  <td>Разкомплектовать</td>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(kit, inxKit) of item.assembly_kits" :key="kit.id">
                  <td class="center">{{ inxKit + 1 }}</td>
                  <td class="cetner">
                    {{
                      kit?.number_order ||
                      new Date(kit?.createdAt).toLocaleDateString('ru-RU')
                    }}
                  </td>
                  <td class="center">{{ kit.kolvo_collected }}</td>
                  <td class="center">{{ kit.kolvo_submitted }}</td>
                  <td class="center">
                    <input
                      type="number"
                      :max="kit.kolvo_collected"
                      min="0"
                      :disabled="kit.kolvo_collected <= 0"
                      :value="kit.uncomplectQuntity"
                      @change="
                        event => {
                          checkMaxUncomplektQuantity(event, kit);
                        }
                      "
                    />
                  </td>
                </tr>
              </tbody>
            </table>

            <p>
              Наборы не разкомплектуются если поле "Разкомплектовать" будут
              равняться нулю
            </p>

            <div class="btn-control" v-if="state.hasAcess">
              <button class="btn-small btn-add" @click="startToWokring(inx)">
                Разкомплектовать
              </button>
            </div>
            <hr />
          </div>
        </div>
      </div>
    </div>
  </div>

  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /complect_kit/0 Скомплектованные наборы
 * [DiscoveryConditions]:
 * Кликнул на "отметку выбора" - "кнопка Разкомплектовать"
 */

import { showMessage } from '@/utils';
import { useModal } from '@/extensions/use-modal';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useAssembleStore } from '@/stores/assemble';
import { IModalUncomplectKitProps } from '@/components/Sclad/Complect/interfaces/interfaces';

const assembleStore = useAssembleStore();
const authStore = useAuthStore();
const emit = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalUncomplectKitProps>(), {
  arr: () => []
});

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  loader: false,
  assembles: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  )
});

const checkMaxUncomplektQuantity = (event, kit) => {
  const newNumber = Number(event.target.value);
  if (kit.kolvo_collected >= newNumber && newNumber > -1) {
    kit.uncomplectQuntity = newNumber;
  } else {
    event.target.value = kit.uncomplectQuntity;
    showMessage(
      '',
      `Вы не можете разкомплектовать больше, чем ${kit.kolvo_collected}`,
      'w'
    );
  }
};

const startToWokring = async inx => {
  const { assembly_kits, id: assembly_id } = state.assembles[inx];

  for (const kit of assembly_kits) {
    const { uncomplectQuntity, id } = kit;

    if (!uncomplectQuntity) continue;

    state.loader = true;
    const res = await assembleStore.fetchAssemblyKitBan({
      kit_id: id,
      uncomplect_quntity: uncomplectQuntity
    });
    state.loader = false;

    state.assembles = state.assembles.filter(a => assembly_id != a.id);

    if (res) showMessage('', 'Сборочный набор изменен', 's');
    else showMessage('', 'Произошла ошибка при обновлении', 'e');

    if (state.assembles.length <= 0) return destroyModalF();
  }
};

onMounted(async () => {
  state.loader = true;

  state.assembles = props.arr.map(item => {
    item.assembly_kits = item.assembly_kits.map(kit => {
      kit.uncomplectQuntity = kit.kolvo_collected;
      return kit;
    });

    return item;
  });

  state.loader = false;
});
</script>

<style scoped>
.block {
  margin-top: 10px;
}

.flex {
  flex-direction: column;
}
label {
  text-align: center;
  padding: 10px;
}
</style>
