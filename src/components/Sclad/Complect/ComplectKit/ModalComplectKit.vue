<template>
  <div
    class="right-menu-modal informat"
    data-testid="ModalComplectKit-Container"
  >
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalComplectKit-LeftClose"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalComplectKit-RightContent">
      <div :style="hiddens" data-testid="ModalComplectKit-Hiddens">
        <div data-testid="ModalComplectKit-ContentWrapper">
          <div
            v-for="(item, inx) of state.assembles"
            :key="inx"
            class="block"
            data-testid="ModalComplectKit-AssemblyBlock"
          >
            <h3 data-testid="ModalComplectKit-AssemblyTitle">
              Отметка о передачи набора на сборку № {{ inx + 1 }}
            </h3>
            <p c data-testid="ModalComplectKit-AssemblyName">
              <strong>Наименование: </strong>
              <span npo-copy>{{ item?.cbed?.name }}</span>
            </p>
            <p data-testid="ModalComplectKit-AssemblyDesignation">
              <strong>Обозначение: </strong>
              <span npo-copy>{{ item?.cbed?.designation }}</span>
            </p>

            <p data-testid="ModalComplectKit-AssemblyRequired">
              <strong>Необходимо: </strong>
              <span>{{ item?.collected }}</span>
            </p>
            <p data-testid="ModalComplectKit-AssemblyTransferred">
              <strong>Передано: </strong>
              <span>{{ item?.collected }}</span>
            </p>
            <p data-testid="ModalComplectKit-AssemblyRemaining">
              <strong>Осталось: </strong>
              <span>{{ item?.collected - item?.collected }}</span>
            </p>

            <h3 data-testid="ModalComplectKit-FillFieldsTitle">
              Поля для заполнения
            </h3>

            <table data-testid="ModalComplectKit-AssemblyTable">
              <thead data-testid="ModalComplectKit-AssemblyTableHead">
                <tr data-testid="ModalComplectKit-AssemblyTableHeader">
                  <td data-testid="ModalComplectKit-AssemblyTableHeaderNumber">
                    №
                  </td>
                  <td
                    data-testid="ModalComplectKit-AssemblyTableHeaderKitNumber"
                  >
                    № Набора
                  </td>
                  <td
                    data-testid="ModalComplectKit-AssemblyTableHeaderKitQuantity"
                  >
                    Кол-во в наборе
                  </td>
                  <td
                    data-testid="ModalComplectKit-AssemblyTableHeaderKitTransferred"
                  >
                    Передано на сборку
                  </td>
                  <td
                    data-testid="ModalComplectKit-AssemblyTableHeaderReceiver"
                  >
                    Получатель
                  </td>
                  <td data-testid="ModalComplectKit-AssemblyTableHeaderSelect">
                    Выделить
                  </td>
                </tr>
              </thead>
              <tbody data-testid="ModalComplectKit-AssemblyTableBody">
                <tr
                  v-for="(kit, inxKit) of item.assembly_kits"
                  :key="kit.id"
                  data-testid="ModalComplectKit-AssemblyTableRow"
                >
                  <td
                    class="center"
                    data-testid="ModalComplectKit-AssemblyTableKitNumber"
                  >
                    {{ inxKit + 1 }}
                  </td>
                  <td
                    class="cetner"
                    data-testid="ModalComplectKit-AssemblyTableKitOrder"
                  >
                    {{
                      kit?.number_order ||
                      new Date(kit?.createdAt).toLocaleDateString('ru-RU')
                    }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalComplectKit-AssemblyTableKitCollected"
                  >
                    {{ kit.kolvo_collected }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalComplectKit-AssemblyTableKitSubmitted"
                  >
                    {{ kit.kolvo_submitted }}
                  </td>
                  <td
                    class="center hover href"
                    @click="selectUser(kit)"
                    data-testid="ModalComplectKit-AssemblyTableKitReceiver"
                  >
                    {{ showReceivingInitial(kit) }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalComplectKit-AssemblyTableKitInput"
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
            <p data-testid="ModalComplectKit-AssemblyKitQuantityInfo">
              кол-во наборов для передачи (не более, чем скомплектовано, по
              умолчанию кол-во, равное кол-ву наборов):
            </p>
            <p data-testid="ModalComplectKit-PrintButton">
              <button class="btn-small">Распечатать накладную</button>
            </p>
            <p data-testid="ModalComplectKit-AttachScanButton">
              <label for="id_add_files" class="btn-small"
                >ПРИКРЕПИТЬ СКАН НАКЛАДНОЙ</label
              >
              <input
                name="id_add_files"
                id="id_add_files"
                type="file"
                style="display: none"
                @change="e => addDock(e, inx)"
                data-testid="ModalComplectKit-AttachScanInput"
              />
            </p>

            <div
              class="btn-control"
              v-if="state.hasAcess"
              data-testid="ModalComplectKit-StartButtonContainer"
            >
              <button
                class="btn-small btn-add"
                @click="startToWokring(inx)"
                data-testid="ModalComplectKit-StartButton"
              >
                ПРОВЕСТИ
              </button>
            </div>
            <hr data-testid="ModalComplectKit-HorizontalRule" />
          </div>
        </div>
      </div>
    </div>
  </div>

  <ModalUsersList
    v-if="state.keyModalUser"
    :key="state.keyModalUser"
    :get_one="true"
    @unmount="unmount_user"
    data-testid="ModalComplectKit-ModalUsersList"
  />
  <ModalAddFile
    v-if="state.docFiles.length"
    :key="state.keyWhenModalGenerate"
    :parametrs="state.docFiles"
    @unmount="unmount_add_file"
    :return_files="'push'"
    :typeGetFile="'getfile'"
    data-testid="ModalComplectKit-ModalAddFile"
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
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import ModalUsersList from '@/components/Users/ModalListUser';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useAssembleStore } from '@/stores/assemble';
import { useUsersStore } from '@/stores/users';
import { IModalComplectKitProps } from '@/components/Sclad/Complect/interfaces/interfaces';

const usersStore = useUsersStore();
const assembleStore = useAssembleStore();
const authStore = useAuthStore();
const emit = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalComplectKitProps>(), {
  arr: () => []
});

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  loader: false,
  keyModalUser: 0,
  selectUserIndex: 0,
  assembles: [],
  docFiles: [],
  selectKit: null,
  keyWhenModalGenerate: 0,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  ),
  getUsers: computed(() => usersStore.getUsers)
});

const unmount_add_file = fd => {
  if (fd?.formData) state.assembles[state.selectUserIndex].fd = fd.formData;
  else state.assembles[state.selectUserIndex].fd = new FormData();
};

const unmount_user = user => {
  if (user) state.selectKit.receiving_user_id = user.id;
  else state.selectKit.receiving_user_id = null;
};

const addDock = (val, inx) => {
  if (!val?.target?.files) return null;
  [...val.target.files].forEach(f => state.docFiles.push(f));

  (state.keyWhenModalGenerate = random(1, 999)), 1000;
  state.selectUserIndex = inx;
};

const selectUser = kit => {
  state.keyModalUser = random(1, 999);
  state.selectKit = kit;
};

const showReceivingInitial = kit => {
  if (!kit) return 'Не выбран';

  for (const item of state.getUsers) {
    if (item.id === kit?.receiving_user_id) return item.login;
  }

  return 'Не выбран';
};

const startToWokring = async inx => {
  const fd = state.assembles[inx]?.fd
    ? state.assembles[inx]?.fd
    : new FormData();
  const { assembly_kits } = state.assembles[inx];

  for (const kit of assembly_kits) {
    const { description, receiving_user_id, setValue, id } = kit;
    if (!setValue) continue;

    fd.append('description', description || '');
    fd.append('receiving_user_id', receiving_user_id || 0);
    fd.append('id_kit', id);
    fd.append('added_quantity', kit.setValue);

    state.loader = true;
    const res = await assembleStore.fetchUpdateAssembleKit(fd);
    state.loader = false;

    if (res) return showMessage('', 'Сборочный набор изменен', 's');
    else return showMessage('', 'Произошла ошибка при обновлении', 'e');
  }
};

onMounted(async () => {
  state.loader = true;

  state.assembles = props.arr.map(item => {
    item.assembly_kits = item.assembly_kits.map(kit => {
      kit.setValue = 0;
      return kit;
    });

    return item;
  });
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });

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
