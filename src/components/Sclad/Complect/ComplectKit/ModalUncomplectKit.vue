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
          <p data-testid="ModalUncomplectKit-AssemblyName">
            <strong>Наименование: </strong>
            <span npo-copy>{{ state.assembly?.cbed?.name }}</span>
          </p>
          <p data-testid="ModalUncomplectKit-AssemblyDesignation">
            <strong>Обозначение: </strong>
            <span npo-copy>{{ state.assembly?.cbed?.designation }}</span>
          </p>
          <h3 data-testid="ModalUncomplectKit-AssembledKitsTitle">
            Скомплектованные наборы
          </h3>
          <div
            v-for="(item, inx) of state.assemblyKits"
            :key="inx"
            class="block"
            data-testid="ModalUncomplectKit-AssemblyBlock"
          >
            <h3 data-testid="ModalUncomplectKit-AssemblyTitle">
              Набор для разкомплектовки № {{ inx + 1 }}
            </h3>
            <table data-testid="ModalUncomplectKit-AssemblyTable">
              <thead data-testid="ModalUncomplectKit-AssemblyTableHead">
                <tr data-testid="ModalUncomplectKit-AssemblyTableHeader">
                  <td
                    class="center"
                    data-testid="ModalUncomplectKit-AssemblyTableHeaderKitNumber"
                  >
                    № Набора
                  </td>
                  <td
                    class="center"
                    data-testid="ModalUncomplectKit-AssemblyTableHeaderKitQuantity"
                  >
                    Кол-во в наборе
                  </td>
                  <td
                    class="center"
                    data-testid="ModalUncomplectKit-AssemblyTableHeaderKitTransferred"
                  >
                    Передано на сборку
                  </td>
                  <td
                    class="center"
                    data-testid="ModalUncomplectKit-AssemblyTableHeaderKitTransferred"
                  >
                    Оприходовано
                  </td>
                  <td
                    class="center"
                    data-testid="ModalUncomplectKit-AssemblyTableHeaderUncomplect"
                  >
                    К разкомплектовке
                  </td>
                </tr>
              </thead>
              <tbody data-testid="ModalUncomplectKit-AssemblyTableBody">
                <tr data-testid="ModalUncomplectKit-AssemblyTableRow">
                  <td
                    class="cetner"
                    data-testid="ModalUncomplectKit-AssemblyTableKitOrder"
                  >
                    {{
                      item?.number_order ||
                      new Date(item?.createdAt).toLocaleDateString('ru-RU')
                    }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalUncomplectKit-AssemblyTableKitCollected"
                  >
                    {{ item.kolvo_collected }}
                  </td>
                  <!-- Кол-во в наборе -->
                  <td
                    class="center"
                    data-testid="ModalUncomplectKit-AssemblyTableKitSubmitted"
                  >
                    {{ item.kolvo_submitted }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalUncomplectKit-AssemblyTableKitSubmitted"
                  >
                    {{ item.quantity_received }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalUncomplectKit-AssemblyTableKitInput"
                  >
                    <input
                      type="number"
                      :max="item.kolvo_collected"
                      min="0"
                      :disabled="item.kolvo_collected <= 0"
                      :value="item.uncomplectQuntity"
                      @change="
                        event => {
                          checkMaxUncomplektQuantity(event, item);
                        }
                      "
                    />
                  </td>
                </tr>
              </tbody>
            </table>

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
const props = withDefaults(defineProps<IModalUncomplectKitProps>(), {});

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  loader: false,
  assembly: null,
  assemblyKits: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  )
});

const checkMaxUncomplektQuantity = (event, kit) => {
  const newNumber = Number(event.target.value);
  if (
    kit.kolvo_collected - kit.quantity_received >= newNumber &&
    newNumber > -1
  ) {
    kit.uncomplectQuntity = newNumber;
  } else {
    event.target.value = kit.uncomplectQuntity;
    showMessage(
      '',
      `Вы не можете разкомплектовать больше, чем ${kit.kolvo_collected - kit.quantity_received}`,
      'w'
    );
  }
};

const startToWokring = async (inx: number): Promise<void> => {
  const assembly_kit = state.assemblyKits[inx];

  const { uncomplectQuntity, id } = assembly_kit;

  state.loader = true;
  const res = await assembleStore.fetchAssemblyKitBan({
    kit_id: id,
    uncomplect_quntity: uncomplectQuntity
  });
  state.loader = false;

  if (res) showMessage('', 'Сборочный набор изменен', 's');
  else showMessage('', 'Произошла ошибка при обновлении', 'e');
  return destroyModalF('unmount');
};

onMounted(async () => {
  state.loader = true;

  state.assembly = {
    ...props.selectKit,
    assembly_kits: props.selectKit.assembly_kits.map(kit => {
      kit.uncomplectQuntity = kit.kolvo_collected - kit.quantity_received;
      return kit;
    })
  };
  state.assemblyKits = state.assembly.assembly_kits;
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
