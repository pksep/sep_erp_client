<template>
  <div
    class="right-menu-modal informat"
    data-testid="ModalUncomplectKit-Container"
  >
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalUncomplectKit-LeftClose"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalUncomplectKit-RightContent"
    >
      <div :style="hiddens" data-testid="ModalUncomplectKit-Hiddens">
        <div data-testid="ModalUncomplectKit-ContentWrapper">
          <div
            v-for="(item, inx) of state.assembles"
            :key="inx"
            class="block"
            data-testid="ModalUncomplectKit-AssemblyBlock"
          >
            <h3 data-testid="ModalUncomplectKit-AssemblyTitle">
              Набор для разкомплектовки № {{ inx + 1 }}
            </h3>
            <p data-testid="ModalUncomplectKit-AssemblyName">
              <strong>Наименование: </strong>
              <span npo-copy>{{ item?.cbed?.name }}</span>
            </p>
            <p data-testid="ModalUncomplectKit-AssemblyDesignation">
              <strong>Обозначение: </strong>
              <span npo-copy>{{ item?.cbed?.designation }}</span>
            </p>

            <h3 data-testid="ModalUncomplectKit-AssembledKitsTitle">
              Скомплектованные наборы
            </h3>

            <table data-testid="ModalUncomplectKit-AssemblyTable">
              <thead data-testid="ModalUncomplectKit-AssemblyTableHead">
                <tr data-testid="ModalUncomplectKit-AssemblyTableHeader">
                  <td
                    data-testid="ModalUncomplectKit-AssemblyTableHeaderNumber"
                  >
                    №
                  </td>
                  <td
                    data-testid="ModalUncomplectKit-AssemblyTableHeaderKitNumber"
                  >
                    № Набора
                  </td>
                  <td
                    data-testid="ModalUncomplectKit-AssemblyTableHeaderKitQuantity"
                  >
                    Кол-во в наборе
                  </td>
                  <td
                    data-testid="ModalUncomplectKit-AssemblyTableHeaderKitTransferred"
                  >
                    Передано на сборку
                  </td>
                  <td
                    data-testid="ModalUncomplectKit-AssemblyTableHeaderUncomplect"
                  >
                    Разкомплектовать
                  </td>
                </tr>
              </thead>
              <tbody data-testid="ModalUncomplectKit-AssemblyTableBody">
                <tr
                  v-for="(kit, inxKit) of item.assembly_kits"
                  :key="kit.id"
                  data-testid="ModalUncomplectKit-AssemblyTableRow"
                >
                  <td
                    class="center"
                    data-testid="ModalUncomplectKit-AssemblyTableKitNumber"
                  >
                    {{ inxKit + 1 }}
                  </td>
                  <td
                    class="cetner"
                    data-testid="ModalUncomplectKit-AssemblyTableKitOrder"
                  >
                    {{
                      kit?.number_order ||
                      new Date(kit?.createdAt).toLocaleDateString('ru-RU')
                    }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalUncomplectKit-AssemblyTableKitCollected"
                  >
                    {{ kit.kolvo_collected }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalUncomplectKit-AssemblyTableKitSubmitted"
                  >
                    {{ kit.kolvo_submitted }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalUncomplectKit-AssemblyTableKitInput"
                  >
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

            <p data-testid="ModalUncomplectKit-UncomplectInfo">
              Наборы не разкомплектуются если поле "Разкомплектовать" будут
              равняться нулю
            </p>

            <div
              class="btn-control"
              v-if="state.hasAcess"
              data-testid="ModalUncomplectKit-UncomplectButtonContainer"
            >
              <button
                class="btn-small btn-add"
                @click="startToWokring(inx)"
                data-testid="ModalUncomplectKit-UncomplectButton"
              >
                Разкомплектовать
              </button>
            </div>
            <hr data-testid="ModalUncomplectKit-HorizontalRule" />
          </div>
        </div>
      </div>
    </div>
  </div>

  <Loader v-if="state.loader" data-testid="ModalUncomplectKit-Loader" />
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
