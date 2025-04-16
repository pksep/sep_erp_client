<template>
  <div class="right-menu-modal informat" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalComplectKit-LeftClose"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalComplectKit-RightContent">
      <div :style="hiddens" data-testid="ModalComplectKit-Hiddens">
        <div data-testid="ModalComplectKit-ContentWrapper">
          <p data-testid="ModalComplectKit-AssemblyName">
            <strong>Наименование: </strong>
            <span npo-copy>{{ state.assembly?.cbed?.name }}</span>
          </p>
          <p data-testid="ModalComplectKit-AssemblyDesignation">
            <strong>Обозначение: </strong>
            <span npo-copy>{{ state.assembly?.cbed?.designation }}</span>
          </p>

          <p data-testid="ModalComplectKit-AssemblyRequired">
            <strong>Необходимо: </strong>
            <span>{{ state.assembly?.collected }}</span>
          </p>
          <p data-testid="ModalComplectKit-AssemblyTransferred">
            <strong>Передано: </strong>
            <span>{{ state.assembly?.collected }}</span>
          </p>
          <p data-testid="ModalComplectKit-AssemblyRemaining">
            <strong>Осталось: </strong>
            <span>{{
              state.assembly?.collected - state.assembly?.collected
            }}</span>
          </p>
          <p data-testid="ModalComplectKit-AssemblyKitQuantityInfo">
            кол-во наборов для передачи (не более, чем скомплектовано, по
            умолчанию кол-во, равное кол-ву наборов):
          </p>
          <h3 data-testid="ModalComplectKit-FillFieldsTitle">
            Поля для заполнения
          </h3>
          <div
            v-for="(kit, inxKit) of state.assemblyKit"
            :key="kit.id"
            class="block"
            :data-testid="`ModalComplectKit-AssemblyBlock${kit.id}`"
          >
            <table :data-testid="`ModalComplectKit-AssemblyTable${kit.id}`">
              <thead
                :data-testid="`ModalComplectKit-AssemblyTableHead${kit.id}`"
              >
                <tr
                  :data-testid="`ModalComplectKit-AssemblyTableHeader${kit.id}`"
                >
                  <td
                    :data-testid="`ModalComplectKit-AssemblyTableHeaderKitNumber${kit.id}`"
                  >
                    № Набора
                  </td>
                  <td
                    :data-testid="`ModalComplectKit-AssemblyTableHeaderKitQuantity${kit.id}`"
                  >
                    Кол-во в наборе
                  </td>
                  <td
                    :data-testid="`ModalComplectKit-AssemblyTableHeaderKitTransferred${kit.id}`"
                  >
                    Передано на сборку
                  </td>
                  <td
                    :data-testid="`ModalComplectKit-AssemblyTableHeaderReceiver${kit.id}`"
                  >
                    Получатель
                  </td>
                  <td
                    :data-testid="`ModalComplectKit-AssemblyTableHeaderSelect${kit.id}`"
                  >
                    Выделить
                  </td>
                </tr>
              </thead>
              <tbody
                :data-testid="`ModalComplectKit-AssemblyTableBody${kit.id}`"
              >
                <tr :data-testid="`ModalComplectKit-AssemblyTableRow${kit.id}`">
                  <td
                    class="cetner"
                    :data-testid="`ModalComplectKit-AssemblyTableKitOrder${kit.id}`"
                  >
                    {{
                      kit?.number_order ||
                      new Date(kit?.createdAt).toLocaleDateString('ru-RU')
                    }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComplectKit-AssemblyTableKitCollected${kit.id}`"
                  >
                    {{ kit.kolvo_collected }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComplectKit-AssemblyTableKitSubmitted${kit.id}`"
                  >
                    {{ kit.kolvo_submitted }}
                  </td>
                  <td
                    class="center hover href"
                    @click="selectUser(kit)"
                    :data-testid="`ModalComplectKit-AssemblyTableKitReceiver${kit.id}`"
                  >
                    {{ showReceivingInitial(kit) }}
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalComplectKit-AssemblyTableKitInput${kit.id}`"
                  >
                    <input
                      type="number"
                      :max="kit.kolvo_collected - kit.kolvo_submitted"
                      min="0"
                      :disabled="kit.kolvo_collected - kit.kolvo_submitted <= 0"
                      v-model="kit.setValue"
                    />
                  </td>
                </tr>
              </tbody>
            </table>

            <div
              class="btn-control"
              v-if="state.hasAcess"
              :data-testid="`ModalComplectKit-StartButtonContainer${kit.id}`"
            >
              <button
                class="btn-small btn-add"
                @click="startToWokring(inxKit)"
                :data-testid="`ModalComplectKit-StartButton${kit.id}`"
              >
                ПРОВЕСТИ
              </button>
            </div>
            <hr data-testid="`ModalComplectKit-HorizontalRule${kit.id}`" />
          </div>
        </div>
      </div>
    </div>
  </div>

  <ModalUsersList
    v-if="state.showModalUser"
    :open-modal="state.showModalUser"
    @close="state.showModalUser = false"
    :get-one="true"
    :users-list="[state.selectKit.receiving_user_id]"
    @unmount="unmountUser"
    :data-testid="`ModalComplectKit-ModalUsersList${state.keyModalUser}`"
  />

  <Loader v-if="state.loader" data-testid="ModalComplectKit-Loader" />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Скомплектованные наборы
 * [DiscoveryConditions]:
 *  Кликнул "  Передать на сборку"
 */

import { random } from 'lodash';
import { showMessage } from '@/utils';
import { useModal } from '@/extensions/use-modal';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useAssembleStore } from '@/stores/assemble';
import { useUsersStore } from '@/stores/users';
import { IModalComplectKitProps } from '@/components/Sclad/Complect/interfaces/interfaces';
import { ModelUser } from '@sep-erp-server/zod-shared';
import { ModelAssembleKit } from '@sep-erp-server/zod-shared';

const usersStore = useUsersStore();
const assembleStore = useAssembleStore();
const authStore = useAuthStore();
const emit = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalComplectKitProps>(), {});

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  loader: false,
  keyModalUser: 0,
  selectUserIndex: 0,
  assembly: null,
  assemblyKit: [],
  docFiles: [],
  showModalUser: false,
  selectKit: null,
  keyWhenModalGenerate: 0,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  ),
  getUsers: computed(() => usersStore.getUsers)
});

const unmountUser = (user: ModelUser): void => {
  if (user) state.selectKit.receiving_user_id = user.id;
  else state.selectKit.receiving_user_id = null;

  state.keyModalUser = null;
};

const selectUser = (kit: ModelAssembleKit): void => {
  state.keyModalUser = random(1, 999);
  state.showModalUser = true;
  state.selectKit = kit;
};

const showReceivingInitial = (kit: ModelAssembleKit): string => {
  if (!kit) return 'Не выбран';

  for (const item of state.getUsers) {
    if (item.id === kit?.receiving_user_id) return item.login;
  }

  return 'Не выбран';
};

const startToWokring = async (inx: number): Promise<void> => {
  const assembly_kit = state.assemblyKit[inx];
  const formData = new FormData();
  const { description, receiving_user_id, setValue, id } = assembly_kit;

  if (!setValue) {
    showMessage('', 'Не выбрано значение', 'w');
    return destroyModalF('unmount');
  }

  formData.append('description', description || '');
  formData.append('receiving_user_id', receiving_user_id || 0);
  formData.append('id_kit', id);
  formData.append('added_quantity', assembly_kit.setValue);

  state.loader = true;
  const res = await assembleStore.fetchUpdateAssembleKit(formData);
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
      kit.setValue = 0;
      return kit;
    })
  };
  state.assemblyKit = state.assembly.assembly_kits;
  await usersStore.getAllUsers({ light: true, checkedCaсhе: false });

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
